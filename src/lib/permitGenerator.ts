import { JurisdictionCode, JURISDICTION_META } from "@/data/regulatoryKB";

export type OriginCountry = Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">;

export interface PermitGeneratorInput {
  campaignName: string;
  originCountry: OriginCountry;
  offloadingPort: string;
  hasShoreEndBMH: boolean;
  hasRepeaters: boolean;
  hasNatura2000: boolean;
  estimatedLengthKm: number;
  repeaterCount: number;
}

export interface GanttPhase {
  id: string;
  phase: string;
  authority: string;
  startWeek: number;
  durationWeeks: number;
  critical: boolean;
  referenceCode: string;
}

export interface AuthorityContact {
  name: string;
  jurisdiction: string;
  role: string;
  slaLeadTime: string;
}

export interface RequiredDocumentItem {
  id: string;
  category: "Desktop Study" | "Environmental / EIA" | "Maritime & Shore-End" | "Basel & Cádiz Waste";
  title: string;
  legalBasis: string;
  mandatory: boolean;
  notes: string;
}

export interface GeneratedPermitPack {
  totalCriticalPathWeeks: number;
  estimatedBondExposureNote: string;
  elliFRiskAdvisory: string;
  ganttPhases: GanttPhase[];
  authorities: AuthorityContact[];
  documents: RequiredDocumentItem[];
  markdownBrief: string;
}

const COUNTRY_CONFIG: Record<
  OriginCountry,
  {
    name: string;
    primaryMarineAuth: string;
    marineLegalRef: string;
    marineLeadWeeks: number;
    shoreEndAuth: string;
    shoreEndDoc: string;
    shoreEndLegalRef: string;
    shoreEndWeeks: number;
    naturaDoc: string;
    naturaAuth: string;
    naturaWeeks: number;
    baselDispatchCA: string;
  }
> = {
  IT: {
    name: "Italy (EEZ & Territorial Sea)",
    primaryMarineAuth: "Capitaneria di Porto & Marina Militare (IIM)",
    marineLegalRef: "Codice della Navigazione Art. 36 & Ordinanza Sicurezza",
    marineLeadWeeks: 6,
    shoreEndAuth: "Demanio Marittimo Regionale & Agenzia delle Dogane",
    shoreEndDoc: "Demanio Marittimo Concession Extinguishment & BMH Plugging Plan",
    shoreEndLegalRef: "Cod. Nav. Art. 49 + D.M. 173/2016 (ISPRA Sediment)",
    shoreEndWeeks: 9,
    naturaDoc: "VIncA Level I/II Screening (Posidonia Habitat 1120* & Pelagos)",
    naturaAuth: "MASE (Ministero dell'Ambiente e della Sicurezza Energetica)",
    naturaWeeks: 11,
    baselDispatchCA: "MASE — Divisione Economia Circolare (Rome / Regional Export CA)",
  },
  FR: {
    name: "France (EEZ & Domaine Public Maritime)",
    primaryMarineAuth: "Préfecture Maritime (PREMAR Méditerranée / Atlantique)",
    marineLegalRef: "Ordonnance n°2016-1687 (ZEE) & AVURNAV Protocol",
    marineLeadWeeks: 8,
    shoreEndAuth: "DDTM / DIRM (Gestionnaire du Domaine Public Maritime)",
    shoreEndDoc: "Dossier Loi sur l'Eau (Rubrique 4.1.2.0) & Arrêté Fin de Concession DPM",
    shoreEndLegalRef: "Code de l'Environnement Art. L.214-1 & CGPPP Art. L.2124-1",
    shoreEndWeeks: 10,
    naturaDoc: "Évaluation des Incidences Natura 2000 (EIN) & Avis OFB",
    naturaAuth: "Office Français de la Biodiversité (OFB) & DREAL",
    naturaWeeks: 9,
    baselDispatchCA: "Pôle National des Transferts Transfrontaliers de Déchets (PNTTD - Metz)",
  },
  UK: {
    name: "United Kingdom (0–12 NM & UK EEZ)",
    primaryMarineAuth: "Marine Management Organisation (MMO) & UKHO / Kingfisher",
    marineLegalRef: "Marine and Coastal Access Act 2009 (MCAA Part 4, s.66)",
    marineLeadWeeks: 13,
    shoreEndAuth: "The Crown Estate (TCE) & Local Coastal Authority",
    shoreEndDoc: "TCE Deed of Surrender, As-Left Burial Survey (>0.6m) & Escrow Bond Release",
    shoreEndLegalRef: "Crown Estate Act 1961 + TCE Decommissioning Guidelines",
    shoreEndWeeks: 12,
    naturaDoc: "Habitats Regulations Assessment (HRA) & MCZ Stage 1 Assessment",
    naturaAuth: "Natural England / JNCC (28-day statutory consultation)",
    naturaWeeks: 10,
    baselDispatchCA: "UK Environment Agency — International Waste Shipments (IWS) Team",
  },
  ES: {
    name: "Spain (EEZ & DPMT Costas)",
    primaryMarineAuth: "MITECO (DG de la Costa y el Mar) & Capitanía Marítima",
    marineLegalRef: "Ley 41/2010 de Protección del Medio Marino & RD 79/2019",
    marineLeadWeeks: 8,
    shoreEndAuth: "Demarcación de Costas (MITECO)",
    shoreEndDoc: "Proyecto de Extinción de Concesión DPMT & Acta de Reconocimiento Final",
    shoreEndLegalRef: "Ley 22/1988 de Costas Art. 79 (Devolución de Fianza)",
    shoreEndWeeks: 8,
    naturaDoc: "Informe de Compatibilidad Estrategias Marinas & Cartografía Posidonia",
    naturaAuth: "MITECO — Subdirección General de Biodiversidad Terrestre y Marina",
    naturaWeeks: 9,
    baselDispatchCA: "SIRA / eSIR Domestic Transfer (Junta de Andalucía — Ley 7/2022)",
  },
  GR: {
    name: "Greece (Territorial Sea & EEZ)",
    primaryMarineAuth: "Hellenic Coast Guard (Limenarcheio) & HNHS (NAVTEX)",
    marineLegalRef: "HCG Port Works Regulation & Ministry of National Defence Clearance",
    marineLeadWeeks: 7,
    shoreEndAuth: "Ephorate of Underwater Antiquities (EUA) & ETAD Coastal Properties",
    shoreEndDoc: "EUA Archaeological Seabed Clearance & Shore-End Duct Restoration",
    shoreEndLegalRef: "Greek Law 4858/2021 Art. 15 (Underwater Antiquities)",
    shoreEndWeeks: 11,
    naturaDoc: "Special Ecological Assessment (EOM) for Marine Natura 2000",
    naturaAuth: "YPEN (Ministry of Environment & Energy)",
    naturaWeeks: 10,
    baselDispatchCA: "YPEN — Directorate of Waste Management (Transboundary Shipments)",
  },
};

export function generatePermitPack(
  input: PermitGeneratorInput
): GeneratedPermitPack {
  const cfg = COUNTRY_CONFIG[input.originCountry];
  const ganttPhases: GanttPhase[] = [];
  const authorities: AuthorityContact[] = [];
  const documents: RequiredDocumentItem[] = [];

  // Phase 1: Desktop Study & ICPC Crossing Notices (always required)
  ganttPhases.push({
    id: "G-01",
    phase: "Desktop Study, Route RPL Audit & ICPC Crossing Notices",
    authority: "OEC Engineering + Active Cable/Pipeline Owners",
    startWeek: 1,
    durationWeeks: 4,
    critical: true,
    referenceCode: "ICPC-UNCLOS-01",
  });

  authorities.push({
    name: "ICPC / Active Crossing Asset Owners (500 m Buffer)",
    jurisdiction: "UNCLOS Art. 79 / ICPC Rec. No. 1",
    role: "30-to-60-day Non-Objection & Cut-Back Safety Bridge Agreement",
    slaLeadTime: "4–6 weeks",
  });

  documents.push(
    {
      id: "DOC-DTS-01",
      category: "Desktop Study",
      title: "Out-of-Service Desktop Study (DTS) & As-Laid RPL Splice/Repeater Schedule",
      legalBasis: "ICPC Recommendation No. 1 (Issue 13B) & UNCLOS Art. 79",
      mandatory: true,
      notes: `Covers ${input.estimatedLengthKm} km route, historical burial depth, UXO desktop screening, and active cable crossings.`,
    },
    {
      id: "DOC-DTS-02",
      category: "Desktop Study",
      title: "Active Cable & Pipeline 500 m Crossing Decommissioning Notices",
      legalBasis: "ICPC Rec. No. 2 & 3 / UNCLOS Art. 113–115",
      mandatory: true,
      notes: "Formal 30–60 day notices specifying ROV cut-and-seal coordinates outside 500 m exclusion zones.",
    }
  );

  // Phase 2: Natura 2000 / EIA if applicable
  if (input.hasNatura2000) {
    ganttPhases.push({
      id: "G-02",
      phase: cfg.naturaDoc,
      authority: cfg.naturaAuth,
      startWeek: 3,
      durationWeeks: cfg.naturaWeeks,
      critical: true,
      referenceCode: `${input.originCountry}-EIA-N2K`,
    });

    authorities.push({
      name: cfg.naturaAuth,
      jurisdiction: cfg.name,
      role: "Natura 2000 Appropriate Assessment / Marine Habitat Protection",
      slaLeadTime: `${cfg.naturaWeeks} weeks`,
    });

    documents.push({
      id: "DOC-EIA-01",
      category: "Environmental / EIA",
      title: cfg.naturaDoc,
      legalBasis: "EU Habitats Directive 92/43/EEC Art. 6(3) & National Marine Transposition",
      mandatory: true,
      notes: "Includes benthic acoustic survey (Posidonia/coralligenous reefs), turbidity dispersion note, and cetacean soft-start protocol.",
    });
  } else {
    documents.push({
      id: "DOC-EIA-01",
      category: "Environmental / EIA",
      title: "Environmental Screening Note (Non-Natura 2000 Low-Impact Recovery)",
      legalBasis: "UNCLOS Art. 79(3) Pollution Prevention Standard",
      mandatory: true,
      notes: "Demonstrates mechanical grapnel/drum recovery without chemical discharge or protected habitat intersection.",
    });
  }

  // Phase 3: Primary Marine Operations Permit
  const marineStart = input.hasNatura2000 ? 5 : 3;
  ganttPhases.push({
    id: "G-03",
    phase: `EEZ / Territorial Sea Marine Recovery Permit & Notice to Mariners`,
    authority: cfg.primaryMarineAuth,
    startWeek: marineStart,
    durationWeeks: cfg.marineLeadWeeks,
    critical: true,
    referenceCode: `${input.originCountry}-MARINE`,
  });

  authorities.push({
    name: cfg.primaryMarineAuth,
    jurisdiction: cfg.name,
    role: "Maritime Operations Permit, Navigation Safety Ordinance & NAVTEX/AVURNAV",
    slaLeadTime: `${cfg.marineLeadWeeks} weeks`,
  });

  documents.push({
    id: "DOC-MAR-01",
    category: "Maritime & Shore-End",
    title: `C/S Elli F Marine Recovery Method Statement & Navigation Safety Filing`,
    legalBasis: cfg.marineLegalRef,
    mandatory: true,
    notes: "Includes DP2 station-keeping footprint, grapnel/ROV spread, and Hydrographic Office chart update commitment.",
  });

  // Phase 4: Shore-End / Beach Manhole Lease Surrender
  if (input.hasShoreEndBMH) {
    ganttPhases.push({
      id: "G-04",
      phase: cfg.shoreEndDoc,
      authority: cfg.shoreEndAuth,
      startWeek: 4,
      durationWeeks: cfg.shoreEndWeeks,
      critical: true,
      referenceCode: `${input.originCountry}-BMH-LEASE`,
    });

    authorities.push({
      name: cfg.shoreEndAuth,
      jurisdiction: cfg.name,
      role: "Seabed/Coastal Lease Termination, BMH Duct Sealing & Financial Bond Release",
      slaLeadTime: `${cfg.shoreEndWeeks} weeks`,
    });

    documents.push({
      id: "DOC-MAR-02",
      category: "Maritime & Shore-End",
      title: cfg.shoreEndDoc,
      legalBasis: cfg.shoreEndLegalRef,
      mandatory: true,
      notes: "Required to extinguish annual coastal lease liability and unlock transferred OEC financial guarantee/escrow bond.",
    });
  }

  // Phase 5: Basel Convention / Transboundary Waste to Cádiz
  const isCrossBorderToCadiz =
    input.originCountry !== "ES" &&
    input.offloadingPort.toLowerCase().includes("cadiz") ||
    input.originCountry !== "ES";

  if (input.hasRepeaters && isCrossBorderToCadiz) {
    ganttPhases.push({
      id: "G-05",
      phase: `Basel Annex IA/IB PIC Notification (${input.repeaterCount} Repeaters A1180 → ${input.offloadingPort})`,
      authority: `${cfg.baselDispatchCA} + MITECO Spain`,
      startWeek: 4,
      durationWeeks: 11,
      critical: true,
      referenceCode: "BASEL-PIC-01",
    });

    authorities.push({
      name: `${cfg.baselDispatchCA} ↔ MITECO (SG Economía Circular, Spain)`,
      jurisdiction: "Basel Convention / EU WSR",
      role: "Bilateral Prior Informed Consent (PIC) for Amber-List A1180 Submarine Repeaters",
      slaLeadTime: "9–12 weeks (incl. 30-day statutory consent period)",
    });

    documents.push(
      {
        id: "DOC-BSL-01",
        category: "Basel & Cádiz Waste",
        title: `Basel Annex IA Notification & Annex IB Movement Dossier (Entry A1180 / LoW 16 02 13*)`,
        legalBasis: "Basel Convention Art. 6 & EU WSR Reg. 1013/2006 Art. 4–9",
        mandatory: true,
        notes: `Covers ${input.repeaterCount} repeaters/branching units; includes OEM BeO/PCB/Lead declaration and Basel bank guarantee (Aval Bancario).`,
      },
      {
        id: "DOC-BSL-02",
        category: "Basel & Cádiz Waste",
        title: "Annex VII Green-List Information Document (Entry B1115 Severed Trunk Cable)",
        legalBasis: "EU WSR Art. 18 & Basel Annex IX B1115 (PAH/Bitumen Free Certified)",
        mandatory: true,
        notes: "Applies to clean armored polyethylene/copper/steel trunk cable segregated from repeaters onboard C/S Elli F.",
      }
    );
  } else if (input.hasRepeaters && !isCrossBorderToCadiz) {
    ganttPhases.push({
      id: "G-05",
      phase: "Spanish Domestic Hazardous Waste Pre-Notification (SIRA / eSIR NT — LER 16 02 13*)",
      authority: "Junta de Andalucía (SIRA) & Autonomous Community of Origin",
      startWeek: 8,
      durationWeeks: 3,
      critical: false,
      referenceCode: "ES-CADIZ-02",
    });

    documents.push({
      id: "DOC-BSL-01",
      category: "Basel & Cádiz Waste",
      title: "10-Day Prior Transfer Notification (NT) & Documento de Identificación (DI) in SIRA",
      legalBasis: "Ley 7/2022 de Residuos y Suelos Contaminados & Decreto 73/2012 Andalucía",
      mandatory: true,
      notes: `Domestic hazardous tracking for ${input.repeaterCount} repeaters into OEC Cádiz R4/R5 facility.`,
    });
  } else {
    ganttPhases.push({
      id: "G-05",
      phase: "Basel Annex VII (Art. 18 Green-List B1115) & Cádiz SIRA Offloading Filing",
      authority: "APBC Port of Cádiz & Junta de Andalucía (SIRA)",
      startWeek: 7,
      durationWeeks: 3,
      critical: false,
      referenceCode: "BASEL-CLASS-02",
    });

    documents.push({
      id: "DOC-BSL-01",
      category: "Basel & Cádiz Waste",
      title: "EU WSR Art. 18 Annex VII Document (B1115) + PAH/Coal-Tar Bitumen Lab Clearance",
      legalBasis: "Basel Annex IX B1115 & Ley 7/2022 (SIRA Andalucía)",
      mandatory: true,
      notes: "Verifies outer jute/bitumen serving <50 mg/kg Benzo[a]pyrene to qualify for Green-List R4 recycling in Cádiz.",
    });
  }

  // Phase 6: Port of Cádiz Offloading & C/S Elli F Mobilization Gate
  const maxPriorEnd = Math.max(
    ...ganttPhases.map((p) => p.startWeek + p.durationWeeks - 1)
  );

  ganttPhases.push({
    id: "G-06",
    phase: `Port of Cádiz (APBC) Offloading Slot, SIRA DI & C/S Elli F Mobilization Gate`,
    authority: "Autoridad Portuaria Bahía de Cádiz (APBC) & OEC Marine Ops",
    startWeek: Math.max(1, maxPriorEnd - 1),
    durationWeeks: 2,
    critical: true,
    referenceCode: "ES-CADIZ-02",
  });

  authorities.push({
    name: "Autoridad Portuaria de la Bahía de Cádiz (APBC) & Junta de Andalucía (GICA)",
    jurisdiction: "Spain (Andalusia)",
    role: "Quay Discharge Authorization, Customs T1/T2L & SIRA Weighbridge Mass Balance",
    slaLeadTime: "10–14 days pre-arrival",
  });

  const totalCriticalPathWeeks = Math.max(
    ...ganttPhases.map((p) => p.startWeek + p.durationWeeks - 1)
  );

  const estimatedBondExposureNote = input.hasShoreEndBMH
    ? `Shore-End Lease & BMH active: Expect €450k–€1.3M coastal restoration bond locked until Post-Recovery As-Left Survey & BMH duct grouting sign-off (${cfg.shoreEndAuth}).`
    : "Offshore-only recovery (no Shore-End/BMH): Zero coastal DPM/Crown lease bond transfer; only Basel transit bank guarantee applies if repeaters are present.";

  const elliFRiskAdvisory =
    totalCriticalPathWeeks >= 14
      ? `HIGH SCHEDULE SENSITIVITY (${totalCriticalPathWeeks} weeks critical path): Do NOT commit C/S Elli F firm mobilization window (<30d notice = >€35,000/day standby exposure) before Week ${
          totalCriticalPathWeeks - 3
        } written consent.`
      : `MODERATE LEAD TIME (${totalCriticalPathWeeks} weeks critical path): Lock C/S Elli F mobilization window once primary marine permit reaches technical completeness check.`;

  // Build Markdown Export Brief
  const today = "2026-12-21";
  const mdLines: string[] = [
    `# OEC-IQ | DESKTOP STUDY & RECOVERY PERMIT PACK`,
    `**Organization:** Oceanic Environmental Cables GmbH (OEC)  `,
    `**Campaign Title:** ${input.campaignName}  `,
    `**Generated Date:** ${today}  `,
    `**Recovery Vessel:** C/S *Elli F* (Standby Risk Threshold: >€35,000/day)  `,
    `**Primary Recycling Facility:** ${input.offloadingPort} (OEC R4/R5 Plant, Andalusia, Spain)`,
    ``,
    `---`,
    ``,
    `## 1. CAMPAIGN PARAMETERS & LIABILITY SCOPE`,
    `| Parameter | Value |`,
    `| :--- | :--- |`,
    `| **Origin / Coastal Jurisdiction** | ${cfg.name} (${JURISDICTION_META[input.originCountry].short}) |`,
    `| **Offloading & Recycling Port** | ${input.offloadingPort} |`,
    `| **Target Recovery Length** | ${input.estimatedLengthKm} km |`,
    `| **Shore-End & Beach Manhole (BMH)** | ${input.hasShoreEndBMH ? "YES — Full Lease Surrender & BMH Restoration Scope" : "NO — Offshore EEZ / Deepwater Cut-and-Recover Only"} |`,
    `| **Submarine Repeaters / Amplifiers** | ${input.hasRepeaters ? `YES (${input.repeaterCount} units — Amber-List A1180 Screening)` : "NO — Unrepeatered Trunk Cable (Green-List B1115)"} |`,
    `| **Natura 2000 / MPA Intersection** | ${input.hasNatura2000 ? "YES — Appropriate Assessment (VIncA / HRA / EIN / EOM) Mandatory" : "NO — Standard Pollution-Prevention Screening"} |`,
    `| **Estimated Regulatory Critical Path** | **${totalCriticalPathWeeks} Weeks (~${Math.round(totalCriticalPathWeeks * 7)} Calendar Days)** |`,
    ``,
    `> **C/S Elli F Standby Risk Advisory:** ${elliFRiskAdvisory}`,
    ``,
    `> **Financial Bond & Lease Liability Note:** ${estimatedBondExposureNote}`,
    ``,
    `---`,
    ``,
    `## 2. REGULATORY TIMELINE (GANTT SCHEDULE — ${totalCriticalPathWeeks} WEEKS)`,
    `| Phase ID | Workstream / Permit Milestone | Competent Authority | Window | Critical Path | Ref |`,
    `| :--- | :--- | :--- | :--- | :--- | :--- |`,
    ...ganttPhases.map(
      (g) =>
        `| \`${g.id}\` | ${g.phase} | ${g.authority} | W${g.startWeek} → W${
          g.startWeek + g.durationWeeks - 1
        } (${g.durationWeeks}w) | ${g.critical ? "CRITICAL" : "Parallel"} | \`${g.referenceCode}\` |`
    ),
    ``,
    `---`,
    ``,
    `## 3. COMPETENT AUTHORITIES & CONSULTATION MATRIX`,
    ...authorities.map(
      (a, idx) =>
        `${idx + 1}. **${a.name}** (*${a.jurisdiction}*)  \n   - **Mandate:** ${a.role}  \n   - **Statutory / Operational SLA:** ${a.slaLeadTime}`
    ),
    ``,
    `---`,
    ``,
    `## 4. MANDATORY COMPLIANCE CHECKLIST & PERMIT DOSSIER`,
    ...documents.map(
      (d) =>
        `- [ ] **[${d.category}] ${d.title}** (\`${d.id}\`)  \n  *Legal Basis:* ${d.legalBasis}  \n  *Execution Note:* ${d.notes}`
    ),
    ``,
    `---`,
    ``,
    `## 5. DESKTOP STUDY (DTS) SKELETON STRUCTURE FOR ENGINEERING SIGN-OFF`,
    `1. **Executive Liability Transfer Summary** (Turn-key sale & purchase perimeter, transferred bonds, BMH ownership)`,
    `2. **Route Position List (RPL) & Bathymetric Zone Breakdown** (0–12 NM Territorial Sea vs. 12–200 NM EEZ vs. High Seas)`,
    `3. **Active Subsea Asset Crossings** (500 m cut-back bridges, HVDC/telecom owner notices per ICPC Rec. No. 1/2/3)`,
    `4. **Environmental & Seabed Habitat Baseline** (${input.hasNatura2000 ? "Natura 2000 Appropriate Assessment, Posidonia/reef ROV mapping, acoustic mitigations" : "Benthic sediment & low-impact recovery verification"})`,
    `5. **Waste Classification & Basel Chain-of-Custody** (${input.hasRepeaters ? `Offshore segregation of ${input.repeaterCount} A1180 repeaters vs. B1115 trunk cable drums` : "B1115 Green-List certification & PAH bitumen assay"})`,
    `6. **C/S Elli F Marine Recovery & Cádiz Offloading Execution Plan** (APBC quay discharge, SIRA weighbridge reconciliation, post-recovery hydrographic chart removal)`,
    ``,
  ];

  return {
    totalCriticalPathWeeks,
    estimatedBondExposureNote,
    elliFRiskAdvisory,
    ganttPhases,
    authorities,
    documents,
    markdownBrief: mdLines.join("\n"),
  };
}
