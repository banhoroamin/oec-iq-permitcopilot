import {
  REGULATORY_KB,
  RegulatoryClause,
  ACTIVE_CAMPAIGNS,
} from "@/data/regulatoryKB";

export interface CitedChunk {
  clause: RegulatoryClause;
  score: number;
  confidencePct: number;
  matchedTerms: string[];
  highlightedExcerpt: string;
}

export interface RagQueryResult {
  answerMarkdown: string;
  citations: CitedChunk[];
  mode: "local-bm25" | "llm-synthesized";
  latencyMs: number;
}

const STOPWORDS = new Set([
  "what",
  "which",
  "where",
  "when",
  "how",
  "does",
  "from",
  "into",
  "with",
  "that",
  "this",
  "for",
  "the",
  "and",
  "are",
  "steps",
  "apply",
  "applies",
  "procedure",
  "required",
  "need",
  "under",
  "about",
  "can",
  "shipping",
]);

const DOMAIN_SYNONYMS: Record<string, string[]> = {
  sicily: ["italy", "it", "mase", "mazara", "capitaneria", "vinca", "territorial", "basel", "demanio"],
  italy: ["it", "mase", "capitaneria", "vinca", "ispra", "sicily", "demanio", "cauzione", "fideiussione"],
  cadiz: ["es", "spain", "apbc", "andalusia", "sira", "miteco", "basel", "r4", "offloading", "zona", "franca"],
  spain: ["es", "miteco", "dpmt", "costas", "cadiz", "posidonia", "sira", "fianza"],
  uk: ["united", "kingdom", "mmo", "crown", "estate", "tce", "surrender", "mcaa", "bond", "licence", "hra"],
  crown: ["uk", "tce", "surrender", "deed", "lease", "bond", "mmo", "as-left", "escrow"],
  france: ["fr", "premar", "prefecture", "dirm", "ddtm", "eau", "dpm", "manhole", "ofb", "recolement", "iota"],
  french: ["fr", "premar", "dirm", "ddtm", "eau", "dpm", "manhole", "iota"],
  greece: ["gr", "ypen", "antiquities", "eua", "hellenic", "crete", "hnhs", "navtex", "aigialos", "eom"],
  greek: ["gr", "ypen", "antiquities", "eua", "hellenic", "crete", "eom"],
  repeater: ["repeaters", "basel", "pic", "a1180", "hazardous", "beryllium", "beo", "annex", "amber", "diwass"],
  repeaters: ["repeater", "basel", "pic", "a1180", "hazardous", "beryllium", "beo", "annex", "cadiz"],
  basel: ["pic", "a1180", "b1115", "a1190", "annex", "transboundary", "miteco", "shipment", "cadiz", "diwass"],
  bitumen: ["a1190", "pah", "coal", "tar", "17 04 10", "b1115", "coaxial"],
  lease: ["surrender", "dpmt", "dpm", "crown", "demanio", "bond", "manhole", "terminate", "aigialos", "recolement"],
  terminate: ["surrender", "deed", "extinguishment", "lease", "bond", "dpm", "dpmt", "riconsegna", "recolement"],
  manhole: ["bmh", "shore-end", "beach", "dpm", "dpmt", "eau", "grouting", "chambre"],
  unclos: ["icpc", "article", "79", "58", "114", "crossing", "500m", "eez", "freedom"],
  icpc: ["unclos", "crossing", "recommendation", "500m", "out-of-service", "hvdc"],
  crossing: ["icpc", "unclos", "500m", "hvdc", "active", "cut-back", "bridge"],
  natura: ["2000", "vinca", "posidonia", "hra", "ein", "eom", "mase", "ofb", "1120"],
  high: ["seas", "12", "nm", "territorial", "first", "landing", "dueport"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9à-ÿ*-]+/gi, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function expandQueryTokens(tokens: string[]): {
  primary: string[];
  expanded: string[];
} {
  const expandedSet = new Set<string>(tokens);
  for (const token of tokens) {
    const syns = DOMAIN_SYNONYMS[token];
    if (syns) {
      syns.forEach((s) => expandedSet.add(s));
    }
  }
  return {
    primary: tokens,
    expanded: Array.from(expandedSet),
  };
}

function highlightExcerpt(excerpt: string, matchedTerms: string[]): string {
  if (matchedTerms.length === 0) return excerpt;
  const sortedTerms = [...matchedTerms]
    .filter((t) => t.length >= 3)
    .sort((a, b) => b.length - a.length)
    .slice(0, 12);
  if (sortedTerms.length === 0) return excerpt;

  const escaped = sortedTerms.map((t) =>
    t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const regex = new RegExp(`\\b(${escaped.join("|")}[a-z0-9]*)`, "gi");
  return excerpt.replace(regex, "**$1**");
}

/**
 * Hybrid BM25 + Field-Weighted Maritime Legal Retriever
 */
export function retrieveRegulatoryClauses(
  query: string,
  topK = 5
): CitedChunk[] {
  const rawTokens = tokenize(query);
  const { primary, expanded } = expandQueryTokens(rawTokens);

  if (expanded.length === 0) {
    return REGULATORY_KB.slice(0, topK).map((clause) => ({
      clause,
      score: 1.0,
      confidencePct: 85,
      matchedTerms: [],
      highlightedExcerpt: clause.verbatimExcerpt,
    }));
  }

  const docs = REGULATORY_KB.map((clause) => {
    const fullText = [
      clause.id,
      clause.title,
      clause.domain,
      clause.jurisdictionLabel,
      clause.authority,
      clause.legalReference,
      clause.summary,
      clause.verbatimExcerpt,
      clause.penaltyOrBondTrigger,
      clause.wasteOrTechnicalCodes.join(" "),
      clause.keyRequirements.join(" "),
      clause.keywords.join(" "),
    ].join(" ");
    const docTokens = tokenize(fullText);
    return {
      clause,
      docTokens,
      titleLower: clause.title.toLowerCase(),
      keywordsLower: clause.keywords.join(" ").toLowerCase(),
      codesLower: clause.wasteOrTechnicalCodes.join(" ").toLowerCase(),
      legalLower: clause.legalReference.toLowerCase(),
      excerptLower: clause.verbatimExcerpt.toLowerCase(),
    };
  });

  const avgDl =
    docs.reduce((acc, d) => acc + d.docTokens.length, 0) / docs.length;
  const k1 = 1.5;
  const b = 0.75;
  const N = docs.length;

  const rawScored = docs.map((d) => {
    let score = 0;
    const matched = new Set<string>();
    const dl = d.docTokens.length;

    for (const term of expanded) {
      const isPrimary = primary.includes(term);
      const weightMultiplier = isPrimary ? 1.9 : 0.8;

      const tf = d.docTokens.filter(
        (tok) => tok === term || tok.startsWith(term)
      ).length;

      if (tf > 0) {
        const df = docs.filter((other) =>
          other.docTokens.some((tok) => tok === term || tok.startsWith(term))
        ).length;

        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const bm25Term =
          idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / avgDl))));

        score += bm25Term * weightMultiplier;

        if (d.titleLower.includes(term)) score += 2.4 * weightMultiplier;
        if (d.keywordsLower.includes(term)) score += 2.0 * weightMultiplier;
        if (d.codesLower.includes(term)) score += 2.2 * weightMultiplier;
        if (d.legalLower.includes(term)) score += 1.6 * weightMultiplier;

        if (d.excerptLower.includes(term) || d.titleLower.includes(term)) {
          matched.add(term);
        }
      }
    }

    return {
      clause: d.clause,
      score: Number(score.toFixed(2)),
      matchedTerms: Array.from(matched),
    };
  });

  const filtered = rawScored
    .filter((item) => item.score > 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  const maxScore = filtered[0]?.score || 1;

  return filtered.map((item, idx) => {
    const ratio = item.score / maxScore;
    const confidencePct = Math.min(
      99,
      Math.max(64, Math.round(74 + ratio * 24 - idx * 2))
    );
    return {
      clause: item.clause,
      score: item.score,
      confidencePct,
      matchedTerms: item.matchedTerms,
      highlightedExcerpt: highlightExcerpt(
        item.clause.verbatimExcerpt,
        item.matchedTerms
      ),
    };
  });
}

/**
 * Deterministic Multi-Clause Legal Synthesis + Live Campaign Dossier Cross-Check (Mode 1)
 */
export function synthesizeLocalRagResponse(
  query: string,
  citations: CitedChunk[]
): RagQueryResult {
  const start = performance.now();

  if (citations.length === 0) {
    const fallback = retrieveRegulatoryClauses("basel unclos icpc cadiz", 4);
    return {
      answerMarkdown:
        "No single-clause match exceeded threshold. Displaying OEC's baseline legal frameworks across **UNCLOS Article 79**, **ICPC Recommendation No. 1**, and **Basel Convention** transboundary movements to Cádiz.",
      citations: fallback,
      mode: "local-bm25",
      latencyMs: Math.max(12, Math.round(performance.now() - start)),
    };
  }

  const top = citations[0].clause;
  const qLower = query.toLowerCase();

  // Match specific campaign names or jurisdictions
  const relatedCampaigns = ACTIVE_CAMPAIGNS.filter((c) => {
    if (
      qLower.includes(c.cableSystemName.toLowerCase().split(" ")[0]) ||
      qLower.includes(c.id.toLowerCase())
    ) {
      return true;
    }
    if (qLower.includes("sicily") && c.id === "CMP-2026-01") return true;
    if (qLower.includes("crown estate") && c.countries.includes("UK")) return true;
    if (qLower.includes("bitumen") && c.id === "CMP-2026-06") return true;
    if (qLower.includes("crete") && c.id === "CMP-2026-03") return true;

    return citations.slice(0, 2).some(
      (cit) =>
        cit.clause.jurisdiction !== "BASEL" &&
        cit.clause.jurisdiction !== "ICPC_UNCLOS" &&
        c.countries.includes(cit.clause.jurisdiction)
    );
  }).slice(0, 2);

  const lines: string[] = [];

  lines.push(
    `### Legal & Operational Determination — ${top.title} \`[${top.id}]\``
  );

  lines.push(
    `**Counsel Synthesis:** ${top.summary} [${top.id}]` +
      (citations[1]
        ? ` Concurrently, **${citations[1].clause.authority}** mandates compliance with *${citations[1].clause.legalReference}* [${citations[1].clause.id}].`
        : "")
  );

  const allCodes = Array.from(
    new Set(citations.slice(0, 3).flatMap((c) => c.clause.wasteOrTechnicalCodes))
  );
  if (allCodes.length > 0) {
    lines.push(
      `**Applicable Statutory / Waste Codes:** ${allCodes
        .map((code) => `\`${code}\``)
        .join(" • ")}`
    );
  }

  lines.push("");
  lines.push("#### Jurisdictional Procedure & Mandatory Gates");

  citations.slice(0, 3).forEach((cit, idx) => {
    const c = cit.clause;
    lines.push(
      `${idx + 1}. **${c.jurisdictionLabel} — ${c.authority}** [${c.id}]  \n` +
        `   *Legal Basis:* ${c.legalReference} • *Statutory SLA:* **${c.leadTimeDays}**`
    );
    c.keyRequirements.slice(0, 3).forEach((req) => {
      lines.push(`   - ${req}`);
    });
    lines.push(`   - *Bond / Enforcement Trigger:* ${c.penaltyOrBondTrigger}`);
  });

  if (relatedCampaigns.length > 0) {
    lines.push("");
    lines.push("#### Cross-Check Against Active OEC Portfolio & *C/S Elli F* Schedule");
    relatedCampaigns.forEach((camp) => {
      const riskStr =
        camp.daysUntilElliFWindow < 30 && camp.overallStatus !== "Approved"
          ? `⚠️ **CRITICAL DELAY RISK (${camp.daysUntilElliFWindow}d to Elli F mobilization — €36.5k/day standby)**`
          : `Mobilization in ${camp.daysUntilElliFWindow}d (${camp.overallStatus})`;

      const blockerPermit = camp.permits.find((p) => p.blockingReason);
      lines.push(
        `- **${camp.cableSystemName}** (\`${camp.id}\`, Bond locked: **€${camp.totalBondEUR.toLocaleString(
          "en-IE"
        )}**, Scrap value: **€${(
          camp.materialCircularity.estimatedCadizScrapValueEUR / 1_000_000
        ).toFixed(2)}M**): ${riskStr}.` +
          (blockerPermit?.unblockActionPlan
            ? ` *Recommended Unblock:* ${blockerPermit.unblockActionPlan}`
            : "")
      );
    });
  }

  return {
    answerMarkdown: lines.join("\n"),
    citations,
    mode: "local-bm25",
    latencyMs: Math.max(14, Math.round(performance.now() - start)),
  };
}

export const QUICK_PROMPTS: { label: string; prompt: string; tag: string }[] = [
  {
    tag: "BASEL / IT → ES",
    label: "Sicily → Cádiz repeaters (12 NM vs High Seas)?",
    prompt:
      "What Basel Convention procedure applies to shipping repeaters from Sicily to Cadiz, and how do 0-12 NM territorial waters differ from High Seas recovery?",
  },
  {
    tag: "UK / TCE & MMO",
    label: "5 steps to surrender a UK Crown Estate lease?",
    prompt:
      "Steps to terminate a UK Crown Estate shore-end lease, pass MMO Band 2 licensing, and unlock the escrow bond?",
  },
  {
    tag: "FRANCE / DPM",
    label: "France Loi sur l'Eau, BMH & PV de Récolement?",
    prompt:
      "What permits apply in France EEZ and DPM for shore-end cable and Beach Manhole removal under Loi sur l'Eau and PREMAR?",
  },
  {
    tag: "A1180 vs A1190",
    label: "Bitumen coal-tar (A1190) vs B1115 & BeO repeaters?",
    prompt:
      "How does Basel classify clean B1115 trunk cable versus coal-tar bitumen outer armor (A1190) and BeO hazardous repeaters (A1180)?",
  },
  {
    tag: "UNCLOS / ICPC",
    label: "HVDC over-crossings (500 m bridge) & Art. 79?",
    prompt:
      "What are OEC's rights under UNCLOS Article 79 beyond 12 NM and ICPC Recommendation No. 1 rules when over-crossed by active HVDC or fiber cables?",
  },
  {
    tag: "GREECE / EUA",
    label: "Crete Underwater Antiquities (EUA) & YPEN EOM?",
    prompt:
      "What approvals are required in Greece EEZ for submarine cable recovery near Crete (Underwater Antiquities EUA, YPEN Natura 2000 EOM, Aigialos)?",
  },
];
