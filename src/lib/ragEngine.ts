import {
  REGULATORY_KB,
  RegulatoryClause,
  ACTIVE_CAMPAIGNS,
} from "@/data/regulatoryKB";

export interface CitedChunk {
  clause: RegulatoryClause;
  score: number;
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
  sicily: ["italy", "it", "mase", "mazara", "capitaneria", "vinca", "territorial", "basel"],
  italy: ["it", "mase", "capitaneria", "vinca", "ispra", "sicily", "demanio"],
  cadiz: ["es", "spain", "apbc", "andalusia", "sira", "miteco", "basel", "r4", "offloading"],
  spain: ["es", "miteco", "dpmt", "costas", "cadiz", "posidonia", "sira"],
  uk: ["united", "kingdom", "mmo", "crown", "estate", "tce", "surrender", "mcaa", "bond", "licence"],
  crown: ["uk", "tce", "surrender", "deed", "lease", "bond", "mmo", "as-left"],
  france: ["fr", "premar", "prefecture", "dirm", "ddtm", "eau", "dpm", "manhole", "ofb"],
  french: ["fr", "premar", "dirm", "ddtm", "eau", "dpm", "manhole"],
  greece: ["gr", "ypen", "antiquities", "eua", "hellenic", "crete", "hnhs", "navtex"],
  greek: ["gr", "ypen", "antiquities", "eua", "hellenic", "crete"],
  repeater: ["repeaters", "basel", "pic", "a1180", "hazardous", "beryllium", "annex", "amber"],
  repeaters: ["repeater", "basel", "pic", "a1180", "hazardous", "beryllium", "annex", "cadiz"],
  basel: ["pic", "a1180", "b1115", "annex", "transboundary", "miteco", "shipment", "cadiz"],
  lease: ["surrender", "dpmt", "dpm", "crown", "demanio", "bond", "manhole", "terminate"],
  terminate: ["surrender", "deed", "extinguishment", "lease", "bond", "dpm", "dpmt"],
  manhole: ["bmh", "shore-end", "beach", "dpm", "dpmt", "eau", "grouting"],
  unclos: ["icpc", "article", "79", "crossing", "500m", "eez", "freedom"],
  icpc: ["unclos", "crossing", "recommendation", "500m", "out-of-service"],
  crossing: ["icpc", "unclos", "500m", "hvdc", "active"],
  natura: ["2000", "vinca", "posidonia", "hra", "ein", "eom", "mase", "ofb"],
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
    .slice(0, 10);
  if (sortedTerms.length === 0) return excerpt;

  const escaped = sortedTerms.map((t) =>
    t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const regex = new RegExp(`\\b(${escaped.join("|")}[a-z0-9]*)`, "gi");
  return excerpt.replace(regex, "**$1**");
}

/**
 * Hybrid BM25 + Field-Weighted Semantic Retriever
 */
export function retrieveRegulatoryClauses(
  query: string,
  topK = 4
): CitedChunk[] {
  const rawTokens = tokenize(query);
  const { primary, expanded } = expandQueryTokens(rawTokens);

  if (expanded.length === 0) {
    return REGULATORY_KB.slice(0, topK).map((clause) => ({
      clause,
      score: 1.0,
      matchedTerms: [],
      highlightedExcerpt: clause.verbatimExcerpt,
    }));
  }

  // Precompute document token stats for BM25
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
      clause.keyRequirements.join(" "),
      clause.keywords.join(" "),
    ].join(" ");
    const docTokens = tokenize(fullText);
    return {
      clause,
      docTokens,
      titleLower: clause.title.toLowerCase(),
      keywordsLower: clause.keywords.join(" ").toLowerCase(),
      legalLower: clause.legalReference.toLowerCase(),
      excerptLower: clause.verbatimExcerpt.toLowerCase(),
    };
  });

  const avgDl =
    docs.reduce((acc, d) => acc + d.docTokens.length, 0) / docs.length;
  const k1 = 1.5;
  const b = 0.75;
  const N = docs.length;

  const scored: CitedChunk[] = docs.map((d) => {
    let score = 0;
    const matched = new Set<string>();
    const dl = d.docTokens.length;

    for (const term of expanded) {
      const isPrimary = primary.includes(term);
      const weightMultiplier = isPrimary ? 1.8 : 0.85;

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

        if (d.titleLower.includes(term)) score += 2.2 * weightMultiplier;
        if (d.keywordsLower.includes(term)) score += 1.9 * weightMultiplier;
        if (d.legalLower.includes(term)) score += 1.5 * weightMultiplier;

        if (d.excerptLower.includes(term) || d.titleLower.includes(term)) {
          matched.add(term);
        }
      }
    }

    const matchedArr = Array.from(matched);
    return {
      clause: d.clause,
      score: Number(score.toFixed(2)),
      matchedTerms: matchedArr,
      highlightedExcerpt: highlightExcerpt(
        d.clause.verbatimExcerpt,
        matchedArr
      ),
    };
  });

  return scored
    .filter((item) => item.score > 0.4)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

/**
 * Deterministic Structured Legal Synthesis (Mode 1 - Zero Config)
 */
export function synthesizeLocalRagResponse(
  query: string,
  citations: CitedChunk[]
): RagQueryResult {
  const start = performance.now();

  if (citations.length === 0) {
    const fallback = retrieveRegulatoryClauses("basel unclos icpc cadiz", 3);
    return {
      answerMarkdown:
        "No exact single-jurisdiction match was found for your query. Below are the core baseline frameworks governing OEC submarine cable recovery under **UNCLOS Article 79**, **ICPC Recommendation No. 1**, and **Basel Convention** transboundary movements to Cádiz.",
      citations: fallback,
      mode: "local-bm25",
      latencyMs: Math.max(12, Math.round(performance.now() - start)),
    };
  }

  const top = citations[0].clause;
  const qLower = query.toLowerCase();

  // Check if any active OEC campaign is directly impacted
  const relatedCampaigns = ACTIVE_CAMPAIGNS.filter((c) => {
    return (
      citations.some(
        (cit) =>
          cit.clause.jurisdiction !== "BASEL" &&
          cit.clause.jurisdiction !== "ICPC_UNCLOS" &&
          c.countries.includes(cit.clause.jurisdiction)
      ) ||
      (qLower.includes("sicily") && c.id === "CMP-2026-01") ||
      (qLower.includes("crown estate") && c.countries.includes("UK")) ||
      (qLower.includes("crete") && c.countries.includes("GR")) ||
      (qLower.includes("france") && c.countries.includes("FR"))
    );
  }).slice(0, 2);

  const lines: string[] = [];

  lines.push(
    `### Regulatory Determination — ${top.title} \`[${top.id}]\``
  );

  lines.push(
    `**Executive Summary:** ${top.summary} [${top.id}]` +
      (citations[1]
        ? ` In parallel, **${citations[1].clause.authority}** requirements under *${citations[1].clause.legalReference}* apply [${citations[1].clause.id}].`
        : "")
  );

  lines.push("");
  lines.push("#### Mandatory Compliance Steps & Legal Basis");

  citations.forEach((cit, idx) => {
    const c = cit.clause;
    lines.push(
      `${idx + 1}. **${c.jurisdictionLabel} — ${c.authority}** \`[${c.id}]\`  \n` +
        `   *Legal Basis:* ${c.legalReference} • *Statutory Lead Time:* **${c.leadTimeDays}**`
    );
    c.keyRequirements.slice(0, 3).forEach((req) => {
      lines.push(`   - ${req}`);
    });
  });

  if (relatedCampaigns.length > 0) {
    lines.push("");
    lines.push("#### Impact on Active OEC Campaigns & *C/S Elli F* Schedule");
    relatedCampaigns.forEach((camp) => {
      const riskTag =
        camp.daysUntilElliFWindow < 30
          ? `⚠️ **VESSEL DELAY RISK (${camp.daysUntilElliFWindow}d to Elli F mobilization — €36.5k/day standby)**`
          : `Window in ${camp.daysUntilElliFWindow}d`;
      lines.push(
        `- **${camp.cableSystemName}** (\`${camp.id}\`, Bond held: €${camp.totalBondEUR.toLocaleString("en-IE")}): Currently at **${camp.currentStage}** (${camp.overallStatus}) — ${riskTag}.`
      );
    });
  }

  return {
    answerMarkdown: lines.join("\n"),
    citations,
    mode: "local-bm25",
    latencyMs: Math.max(18, Math.round(performance.now() - start)),
  };
}

export const QUICK_PROMPTS: { label: string; prompt: string; tag: string }[] = [
  {
    tag: "BASEL / IT → ES",
    label: "Shipping repeaters from Sicily to Cádiz?",
    prompt:
      "What Basel Convention procedure applies to shipping repeaters from Sicily to Cadiz?",
  },
  {
    tag: "UK / TCE & MMO",
    label: "Terminate a UK Crown Estate shore-end lease?",
    prompt:
      "Steps to terminate a UK Crown Estate shore-end lease and release the financial bond?",
  },
  {
    tag: "FRANCE / DPM",
    label: "French Beach Manhole & Loi sur l'Eau removal?",
    prompt:
      "What permits apply in France EEZ and DPM for shore-end cable and Beach Manhole removal under Loi sur l'Eau?",
  },
  {
    tag: "BASEL CODES",
    label: "B1115 cable vs. A1180 repeaters & bitumen?",
    prompt:
      "How does Basel classify unrepeatered trunk cables (B1115) versus hazardous repeaters (A1180) and coal-tar bitumen armor?",
  },
  {
    tag: "UNCLOS / ICPC",
    label: "Active HVDC/fiber crossing & EEZ rights?",
    prompt:
      "What are OEC's rights under UNCLOS Article 79 and ICPC Recommendation No. 1 when crossing active subsea cables?",
  },
  {
    tag: "GREECE / YPEN",
    label: "Crete shore-end & Underwater Antiquities?",
    prompt:
      "What approvals are required in Greece EEZ for submarine cable recovery near Crete and Natura 2000 zones?",
  },
];
