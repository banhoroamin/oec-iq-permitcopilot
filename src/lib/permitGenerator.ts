import { JurisdictionCode, JURISDICTION_META } from "@/data/regulatoryKB";

export type OriginCountry = Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">;

export interface PermitGeneratorInput {
  campaignName: string;
  originCountry: OriginCountry;
  offloadingPort: string;
  hasShoreEndBMH: boolean;
  hasRepeaters: boolean;
  hasCoalTarBitumen: boolean;
  hasNatura2000: boolean;
  estimatedLengthKm: number;
  territorialSea0to12NmKm: number;
  repeaterCount: number;
  activeCrossingsCount: number;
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
  category:
    | "Desktop Study"
    | "Environmental / EIA"
    | "Maritime & Shore-End"
    | "Basel & Cádiz Waste";
  title: string;
  legalBasis: string;
  mandatory: boolean;
  notes: string;
}

export interface MassAndGuaranteeEstimate {
  totalCableTonnes: number;
  copperTonnes: number;
  steelTonnes: number;
  polymerTonnes: number;
  amberHazardousTonnes: number;
  baselFinancialGuaranteeEUR: number;
  estimatedStatutoryFeesEUR: number;
  estimatedElliFOpsDays: number;
  estimatedCadizGrossValueEUR: number;
}

export interface GeneratedPermitPack {
  totalCriticalPathWeeks: number;
  estimatedBondExposureNote: string;
  elliFRiskAdvisory: string;
  massAndGuarantee: MassAndGuaranteeEstimate;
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
    basePermitFeeEUR: number;
  }
> = {
  IT: {
    name: "Italy (EEZ & Territorial Sea)",
    primaryMarineAuth: "Capitaneria di Porto & Marina Militare (IIM)",
    marineLegalRef: "Codice della Navigazione Art. 36 & Ordinanza Sicurezza",
    marineLeadWeeks: 6,
    shoreEndAuth: "Demanio Marittimo Regionale, Soprintendenza & Dogane",
    shoreEndDoc:
      "Demanio Marittimo Verbale di Riconsegna, Archaeology & Cauzione Release",
    shoreEndLegalRef: "Cod. Nav. Art. 49 + D.M. 173/2016 (ISPRA Sediment)",
    shoreEndWeeks: 9,
    naturaDoc:
      "VIncA Level I/II Assessment (Posidonia Habitat 1120* & Pelagos)",
    naturaAuth: "MASE (Ministero dell'Ambiente e della Sicurezza Energetica)",
    naturaWeeks: 11,
    baselDispatchCA: "MASE — Divisione Economia Circolare (Italy Dispatch CA)",
    basePermitFeeEUR: 6400,
  },
  FR: {
    name: "France (EEZ & Domaine Public Maritime)",
    primaryMarineAuth: "Préfecture Maritime (PREMAR Méditerranée / Atlantique)",
    marineLegalRef: "Ordonnance n°2016-1687 (ZEE) & AVURNAV / SHOM Protocol",
    marineLeadWeeks: 8,
    shoreEndAuth: "DDTM / DIRM & DDFiP (Gestionnaire du DPM)",
    shoreEndDoc:
      "Dossier Loi sur l'Eau (Rubrique 4.1.2.0) & PV de Récolement DPM",
    shoreEndLegalRef:
      "Code de l'Environnement Art. L.214-1 & CGPPP Art. R.2124-11",
    shoreEndWeeks: 10,
    naturaDoc: "Évaluation des Incidences Natura 2000 (EIN) & Avis Conforme OFB",
    naturaAuth: "Office Français de la Biodiversité (OFB) & DREAL",
    naturaWeeks: 9,
    baselDispatchCA:
      "Pôle National des Transferts Transfrontaliers de Déchets (PNTTD - Metz)",
    basePermitFeeEUR: 1800,
  },
  UK: {
    name: "United Kingdom (0–12 NM & UK EEZ)",
    primaryMarineAuth: "Marine Management Organisation (MMO) & UKHO / KIS-ORCA",
    marineLegalRef: "Marine and Coastal Access Act 2009 (MCAA Part 4, s.66)",
    marineLeadWeeks: 13,
    shoreEndAuth: "The Crown Estate (TCE) & Local Coastal Authority",
    shoreEndDoc:
      "TCE Deed of Surrender, As-Left Magnetometer Survey (≥0.6m) & Escrow Release",
    shoreEndLegalRef: "Crown Estate Act 1961 + TCE Decommissioning Covenants",
    shoreEndWeeks: 12,
    naturaDoc: "Habitats Regulations Assessment (HRA) & MCZ Stage 1 Assessment",
    naturaAuth: "Natural England / JNCC (28-day statutory consultation)",
    naturaWeeks: 10,
    baselDispatchCA:
      "UK Environment Agency — International Waste Shipments (IWS) Team",
    basePermitFeeEUR: 12500,
  },
  ES: {
    name: "Spain (EEZ & DPMT Costas)",
    primaryMarineAuth: "MITECO (DG de la Costa y el Mar) & Capitanía Marítima",
    marineLegalRef: "Ley 41/2010 de Protección del Medio Marino & RD 79/2019",
    marineLeadWeeks: 8,
    shoreEndAuth: "Demarcación de Costas (MITECO)",
    shoreEndDoc:
      "Proyecto de Extinción de Concesión DPMT & Acta de Reconocimiento Final",
    shoreEndLegalRef: "Ley 22/1988 de Costas Art. 79 (Devolución de Fianza)",
    shoreEndWeeks: 8,
    naturaDoc:
      "Informe de Compatibilidad Estrategias Marinas & Cartografía Posidonia",
    naturaAuth: "MITECO — SG de Biodiversidad Terrestre y Marina",
    naturaWeeks: 9,
    baselDispatchCA:
      "SIRA / eSIR Domestic Electronic Tracking (Junta de Andalucía — Ley 7/2022)",
    basePermitFeeEUR: 2900,
  },
  GR: {
    name: "Greece (Territorial Sea & EEZ)",
    primaryMarineAuth: "Hellenic Coast Guard (Limenarcheio), GEETHA & HNHS",
    marineLegalRef: "HCG Port Works Regulation & HNHS NAVTEX Clearance",
    marineLeadWeeks: 7,
    shoreEndAuth:
      "Ephorate of Underwater Antiquities (EUA) & ETAD / Ktimatiki (Aigialos)",
    shoreEndDoc:
      "EUA Archaeological Seabed Clearance & Aigialos Foreshore Release",
    shoreEndLegalRef:
      "Greek Law 4858/2021 Art. 15 (Antiquities) & Law 2971/2001",
    shoreEndWeeks: 11,
    naturaDoc:
      "Special Ecological Assessment (EOM) for Marine Natura 2000 & Caretta",
    naturaAuth: "YPEN (Ministry of Environment & Energy)",
    naturaWeeks: 10,
    baselDispatchCA: "YPEN — Directorate of Waste Management (Basel PIC)",
    basePermitFeeEUR: 5100,
  },
};

export function generatePermitPack(
  input: PermitGeneratorInput
): GeneratedPermitPack {
  const cfg = COUNTRY_CONFIG[input.originCountry];
  const ganttPhases: GanttPhase[] = [];
  const authorities: AuthorityContact[] = [];
  const documents: RequiredDocumentItem[] = [];

  // Engineering Mass-Balance & Basel Financial Guarantee Calculation
  // Shallow armored (0-12 NM) ~ 5.2 t/km; Deepwater LW/SA ~ 2.6 t/km
  const shallowKm = input.hasShoreEndBMH
    ? Math.min(input.estimatedLengthKm, Math.max(5, input.territorialSea0to12NmKm))
    : 0;
  const deepKm = Math.max(0, input.estimatedLengthKm - shallowKm);

  const cableBodyTonnes = Math.round(shallowKm * 5.2 + deepKm * 2.65);
  const repeaterTonnes = input.hasRepeaters
    ? Number((input.repeaterCount * 0.86).toFixed(1))
    : 0;
  const totalCableTonnes = Math.round(cableBodyTonnes + repeaterTonnes);

  const copperTonnes = Math.round(totalCableTonnes * 0.145);
  const steelTonnes = Math.round(totalCableTonnes * 0.575);
  const polymerTonnes = Math.max(
    0,
    Math.round(totalCableTonnes - copperTonnes - steelTonnes - repeaterTonnes)
  );

  // Bitumen shallow armored mass under A1190 if coal-tar bitumen active
  const bitumenCableTonnes = input.hasCoalTarBitumen
    ? Math.round(Math.max(25, shallowKm) * 5.2)
    : 0;
  const amberHazardousTonnes = Number(
    (repeaterTonnes + bitumenCableTonnes).toFixed(1)
  );

  const isCrossBorder = input.originCountry !== "ES";
  // EU WSR Financial Guarantee formula: Tonnes * (€420 transport + €1,650 R4/hazardous treatment + €280 storage) * 1.20 safety factor
  const baselFinancialGuaranteeEUR =
    isCrossBorder && amberHazardousTonnes > 0
      ? Math.round(amberHazardousTonnes * (420 + 1650 + 280) * 1.2)
      : 0;

  const estimatedStatutoryFeesEUR =
    cfg.basePermitFeeEUR +
    (isCrossBorder && amberHazardousTonnes > 0 ? 2850 : 450);

  // C/S Elli F recovery speed ~ 52 km/day average + 3 days port/offload
  const estimatedElliFOpsDays = Math.max(
    6,
    Math.round(input.estimatedLengthKm / 52) +
      (input.hasShoreEndBMH ? 4 : 2)
  );

  // Gross circular metal/polymer value at Cádiz (~€8,600/t Cu + €320/t Steel + €240/t PE)
  const estimatedCadizGrossValueEUR = Math.round(
    copperTonnes * 8600 + steelTonnes * 320 + polymerTonnes * 240
  );

  const massAndGuarantee: MassAndGuaranteeEstimate = {
    totalCableTonnes,
    copperTonnes,
    steelTonnes,
    polymerTonnes,
    amberHazardousTonnes,
    baselFinancialGuaranteeEUR,
    estimatedStatutoryFeesEUR,
    estimatedElliFOpsDays,
    estimatedCadizGrossValueEUR,
  };

  // Phase 1: Desktop Study, 12 NM Jurisdictional Split & ICPC Crossings
  ganttPhases.push({
    id: "G-01",
    phase: `Desktop Study, 12 NM Split & ${input.activeCrossingsCount} ICPC Crossing Notices`,
    authority: "OEC Subsea Engineering + Active HVDC/Telecom Owners",
    startWeek: 1,
    durationWeeks: input.activeCrossingsCount > 5 ? 6 : 4,
    critical: true,
    referenceCode: "ICPC-CROSSING-02",
  });

  authorities.push({
    name: `ICPC / Active Crossing Owners (${input.activeCrossingsCount} Intersections)`,
    jurisdiction: "UNCLOS Art. 79 & 114 / ICPC Rec. No. 1–3",
    role: "30–60 Day Proximity Agreements & ≥500 m Safety-Bridge Cut-Backs",
    slaLeadTime: input.activeCrossingsCount > 5 ? "6–8 weeks" : "4–6 weeks",
  });

  documents.push(
    {
      id: "DOC-DTS-01",
      category: "Desktop Study",
      title: `As-Laid RPL Jurisdictional Split (${shallowKm} km 0–12 NM Sovereign vs. ${deepKm} km EEZ/High-Seas)`,
      legalBasis: "UNCLOS Art. 58, 79(2)–(4) & Basel High-Seas Direct Landing Rule",
      mandatory: true,
      notes: `Establishes sovereign permit perimeter vs. UNCLOS EEZ freedom and separates foreign 12 NM waste lots onboard C/S Elli F.`,
    },
    {
      id: "DOC-DTS-02",
      category: "Desktop Study",
      title: `ICPC Crossing Decommissioning Notices (${input.activeCrossingsCount} Active Crossings — ±500 m Exclusion)`,
      legalBasis: "ICPC Recommendation No. 1 (13B), No. 2 & No. 3",
      mandatory: true,
      notes:
        "Specifies ROV hydraulic shear coordinates, end-cap sealing, and ≥0.6 m jet-burial of sacrificed safety-bridge stubs beneath live HVDC/telecom assets.",
    }
  );

  // Phase 2: Natura 2000 / EIA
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
      role: "Natura 2000 Appropriate Assessment & Benthic Habitat Clearance",
      slaLeadTime: `${cfg.naturaWeeks} weeks`,
    });

    documents.push({
      id: "DOC-EIA-01",
      category: "Environmental / EIA",
      title: cfg.naturaDoc,
      legalBasis: "EU Habitats Directive 92/43/EEC Art. 6(3) & National Marine Law",
      mandatory: true,
      notes:
        "Includes 0–45 m side-scan/ROV bionomic seagrass mosaic, de-burial sediment plume note, and PAM/MMO cetacean watch protocol.",
    });
  } else {
    documents.push({
      id: "DOC-EIA-01",
      category: "Environmental / EIA",
      title: "UNCLOS Art. 79(3) Pollution-Prevention & Low-Impact Mechanical Recovery Note",
      legalBasis: "UNCLOS Art. 79(3) & MARPOL Annex V",
      mandatory: true,
      notes:
        "Confirms mechanical drum/pan recovery without chemical release or protected habitat intersection.",
    });
  }

  // Phase 3: Primary Marine Operations Permit
  const marineStart = input.hasNatura2000 ? 5 : 3;
  ganttPhases.push({
    id: "G-03",
    phase: "Marine Recovery Licence, Navigation Ordinance & NAVTEX/AVURNAV",
    authority: cfg.primaryMarineAuth,
    startWeek: marineStart,
    durationWeeks: cfg.marineLeadWeeks,
    critical: true,
    referenceCode: `${input.originCountry}-MARINE`,
  });

  authorities.push({
    name: cfg.primaryMarineAuth,
    jurisdiction: cfg.name,
    role: "Seabed Extraction Licence, Maritime Safety Ordinance & Hydrographic Chart Removal",
    slaLeadTime: `${cfg.marineLeadWeeks} weeks`,
  });

  documents.push({
    id: "DOC-MAR-01",
    category: "Maritime & Shore-End",
    title: `C/S Elli F (${estimatedElliFOpsDays}-Day Spread) DP2 Marine Recovery Method Statement`,
    legalBasis: cfg.marineLegalRef,
    mandatory: true,
    notes:
      "Covers grapnel/detrencher configuration, UXO anomaly stop-work protocol, and post-recovery UKHO/SHOM/IHM/IIM/HNHS chart removal filing.",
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
      referenceCode: `${input.originCountry}-BMH-BOND`,
    });

    authorities.push({
      name: cfg.shoreEndAuth,
      jurisdiction: cfg.name,
      role: "Foreshore/0–12 NM Concession Surrender, BMH Grouting & Financial Bond Release",
      slaLeadTime: `${cfg.shoreEndWeeks} weeks`,
    });

    documents.push({
      id: "DOC-MAR-02",
      category: "Maritime & Shore-End",
      title: cfg.shoreEndDoc,
      legalBasis: cfg.shoreEndLegalRef,
      mandatory: true,
      notes:
        "Mandatory to stop annual seabed/foreshore rent accrual and unlock €400k–€1.3M subrogated coastal restoration bond.",
    });
  }

  // Phase 5: Basel Convention / Coal-Tar Bitumen / Cádiz Waste Traceability
  const requiresAmberPIC =
    isCrossBorder && (input.hasRepeaters || input.hasCoalTarBitumen);

  if (requiresAmberPIC) {
    const amberCodes = [
      input.hasRepeaters ? `A1180 (${input.repeaterCount} repeaters)` : null,
      input.hasCoalTarBitumen
        ? `A1190 (${bitumenCableTonnes}t coal-tar bitumen DA)`
        : null,
    ]
      .filter(Boolean)
      .join(" + ");

    ganttPhases.push({
      id: "G-05",
      phase: `Basel Annex IA/IB Amber PIC (${amberCodes} → Cádiz)`,
      authority: `${cfg.baselDispatchCA} + MITECO Spain`,
      startWeek: 4,
      durationWeeks: 11,
      critical: true,
      referenceCode: "BASEL-PIC-01",
    });

    authorities.push({
      name: `${cfg.baselDispatchCA} ↔ MITECO (SG Economía Circular, Madrid)`,
      jurisdiction: "Basel Convention / EU WSR (DIWASS)",
      role: `Bilateral Prior Informed Consent (PIC) for ${amberHazardousTonnes} t Amber-List Subsea Fractions`,
      slaLeadTime: "9–12 weeks (incl. 30-day statutory consent window)",
    });

    documents.push({
      id: "DOC-BSL-01",
      category: "Basel & Cádiz Waste",
      title: `Basel Annex IA/IB PIC Dossier (${amberCodes}) + €${baselFinancialGuaranteeEUR.toLocaleString("en-IE")} Bank Guarantee`,
      legalBasis: "Basel Art. 6, EU WSR Reg. 1013/2006 & Reg. 2024/1157 (DIWASS)",
      mandatory: true,
      notes: `Covers ${amberHazardousTonnes} t hazardous lot; includes OEM BeO/Pb BOM declaration, GC-MS PAH bitumen lab report, and Aval Bancario.`,
    });

    documents.push({
      id: "DOC-BSL-02",
      category: "Basel & Cádiz Waste",
      title: `EU WSR Art. 18 Annex VII Green-List Dossier (${Math.max(0, totalCableTonnes - amberHazardousTonnes).toFixed(0)} t Clean B1115 Cable)`,
      legalBasis: "Basel Annex IX Entry B1115 / EU LoW 17 04 11",
      mandatory: true,
      notes:
        "Applies to clean severed polyethylene/copper/steel trunk cable stored in segregated main cable tanks onboard C/S Elli F.",
    });
  } else if (!isCrossBorder) {
    ganttPhases.push({
      id: "G-05",
      phase: "Spanish Domestic eSIR / SIRA 10-Day Prior Waste Notification (NT + DI)",
      authority: "Junta de Andalucía (SIRA) & Autonomous Community of Origin",
      startWeek: 8,
      durationWeeks: 3,
      critical: false,
      referenceCode: "ES-CADIZ-02",
    });

    documents.push({
      id: "DOC-BSL-01",
      category: "Basel & Cádiz Waste",
      title: "10-Day Notificación Previa (NT) & Documento de Identificación (DI) in SIRA / eSIR",
      legalBasis: "Ley 7/2022 de Residuos y Suelos Contaminados & RD 553/2020",
      mandatory: true,
      notes:
        "100% Spanish origin → Cádiz plant: exempt from cross-border Basel PIC; tracked under domestic LER 17 04 11 / 16 02 13*.",
    });
  } else {
    ganttPhases.push({
      id: "G-05",
      phase: "Basel Annex VII (Art. 18 Green-List B1115) & PAH Bitumen Clearance",
      authority: "APBC Port of Cádiz & Junta de Andalucía (SIRA)",
      startWeek: 7,
      durationWeeks: 3,
      critical: false,
      referenceCode: "BASEL-CLASS-02",
    });

    documents.push({
      id: "DOC-BSL-01",
      category: "Basel & Cádiz Waste",
      title: `EU WSR Art. 18 Annex VII Dossier (${totalCableTonnes.toLocaleString()} t B1115) + GC-MS PAH <50 mg/kg Certificate`,
      legalBasis: "Basel Annex IX B1115 & Ley 7/2022 (SIRA Andalucía)",
      mandatory: true,
      notes:
        "Certifies zero repeaters and PAH-free outer jacket to authorize fast-track Green-List R4 granulation at Cádiz.",
    });
  }

  // Phase 6: Port of Cádiz APBC Offloading, Customs DUA & Weighbridge
  const maxPriorEnd = Math.max(
    ...ganttPhases.map((p) => p.startWeek + p.durationWeeks - 1)
  );

  ganttPhases.push({
    id: "G-06",
    phase: "APBC Cádiz Quay Offload, Customs DUA (>12 NM) & SIRA R4 Weighbridge",
    authority: "APBC Cádiz, Agencia Tributaria (Aduanas) & OEC R4 Plant",
    startWeek: Math.max(1, maxPriorEnd - 1),
    durationWeeks: 2,
    critical: true,
    referenceCode: "ES-CADIZ-02",
  });

  authorities.push({
    name: "Autoridad Portuaria Bahía de Cádiz (APBC), Aduanas & Junta de Andalucía",
    jurisdiction: "Spain (Andalusia)",
    role: "72h DUEPort Clearance, Non-Union >12 NM Customs DUA & Annex IB Block 19 Recovery Sign-Off",
    slaLeadTime: "10–14 days pre-arrival",
  });

  const totalCriticalPathWeeks = Math.max(
    ...ganttPhases.map((p) => p.startWeek + p.durationWeeks - 1)
  );

  const estimatedBondExposureNote = input.hasShoreEndBMH
    ? `Shore-End Lease & BMH active (${shallowKm} km 0–12 NM): Expect €450k–€1.3M coastal bond locked until As-Left Survey & BMH grouting sign-off (${cfg.shoreEndAuth})` +
      (baselFinancialGuaranteeEUR > 0
        ? `, plus €${baselFinancialGuaranteeEUR.toLocaleString("en-IE")} Basel PIC Aval Bancario.`
        : ".")
    : `Offshore EEZ / High-Seas recovery only: Zero coastal foreshore bond transfer` +
      (baselFinancialGuaranteeEUR > 0
        ? `; €${baselFinancialGuaranteeEUR.toLocaleString("en-IE")} Basel transit guarantee applies.`
        : " and zero Basel Amber bank guarantee.");

  const elliFRiskAdvisory =
    totalCriticalPathWeeks >= 14
      ? `HIGH SCHEDULE SENSITIVITY (${totalCriticalPathWeeks}w critical path / ${estimatedElliFOpsDays} vessel ops days): Do NOT lock C/S Elli F firm mobilization (<30d standby = €36,500/day) before Week ${
          totalCriticalPathWeeks - 3
        }. Consider Phase-1 High-Seas (>12 NM) recovery first if 0–12 NM coastal EIA slips.`
      : `STANDARD SCHEDULE (${totalCriticalPathWeeks}w critical path / ${estimatedElliFOpsDays} vessel ops days): Commit C/S Elli F mobilization window once primary marine permit passes completeness check.`;

  const today = "2026-12-21";
  const mdLines: string[] = [
    `# OEC-IQ | DESKTOP STUDY & RECOVERY PERMIT PACK`,
    `**Organization:** Oceanic Environmental Cables GmbH (OEC)  `,
    `**Campaign Title:** ${input.campaignName}  `,
    `**Generated Date:** ${today}  `,
    `**Recovery Vessel:** C/S *Elli F* (Charter Standby Rate: €36,500/day | Est. Campaign Spread: ${estimatedElliFOpsDays} days)  `,
    `**Destination Recycling Plant:** ${input.offloadingPort}`,
    ``,
    `---`,
    ``,
    `## 1. TECHNICAL, LEGAL & CIRCULAR MASS-BALANCE SUMMARY`,
    `| Parameter | Specification |`,
    `| :--- | :--- |`,
    `| **Departure / Coastal Jurisdiction** | ${cfg.name} (${JURISDICTION_META[input.originCountry].short}) |`,
    `| **Total Route Length & 12 NM Split** | ${input.estimatedLengthKm} km total (${shallowKm} km inside 0–12 NM Territorial Sea / ${deepKm} km >12 NM EEZ & High Seas) |`,
    `| **Shore-End & Beach Manhole (BMH)** | ${input.hasShoreEndBMH ? "YES — Full Concession Surrender, BMH Grouting & Bond Release" : "NO — Offshore Cut-and-Recover Only"} |`,
    `| **Submarine Repeaters (A1180)** | ${input.hasRepeaters ? `YES — ${input.repeaterCount} units (${repeaterTonnes} t BeO/Pb screened)` : "NO — Unrepeatered"} |`,
    `| **Coal-Tar Bitumen Armor (A1190)** | ${input.hasCoalTarBitumen ? `YES — Elevated PAH >50 mg/kg BaP (${bitumenCableTonnes} t shallow DA under LoW 17 04 10*)` : "NO — Clean PE Serving (<50 mg/kg BaP, Green-List B1115)"} |`,
    `| **Active Asset Crossings (ICPC)** | ${input.activeCrossingsCount} crossings (±500 m No-Grapnel Safety Bridges) |`,
    `| **Natura 2000 / MPA Intersection** | ${input.hasNatura2000 ? "YES — Appropriate Assessment Mandatory" : "NO — Standard Pollution-Prevention Screening"} |`,
    `| **Estimated Recovery Mass (Cádiz R4)** | **${totalCableTonnes.toLocaleString()} t** (${copperTonnes.toLocaleString()} t Cu • ${steelTonnes.toLocaleString()} t Steel • ${polymerTonnes.toLocaleString()} t LDPE/HDPE) |`,
    `| **Gross Cádiz R4 Circular Value** | **€${estimatedCadizGrossValueEUR.toLocaleString("en-IE")}** |`,
    `| **Required Basel Financial Guarantee** | **€${baselFinancialGuaranteeEUR.toLocaleString("en-IE")}** (EU WSR Art. 6 Aval Bancario) |`,
    `| **Regulatory Critical Path** | **${totalCriticalPathWeeks} Weeks (~${totalCriticalPathWeeks * 7} Calendar Days)** |`,
    ``,
    `> **C/S Elli F Dispatch Advisory:** ${elliFRiskAdvisory}`,
    ``,
    `> **Bond & Liability Exposure:** ${estimatedBondExposureNote}`,
    ``,
    `---`,
    ``,
    `## 2. REGULATORY CRITICAL-PATH GANTT (${totalCriticalPathWeeks} WEEKS)`,
    `| Gate | Workstream / Statutory Filing | Competent Authority | Schedule | Critical | Clause Ref |`,
    `| :--- | :--- | :--- | :--- | :--- | :--- |`,
    ...ganttPhases.map(
      (g) =>
        `| \`${g.id}\` | ${g.phase} | ${g.authority} | W${g.startWeek}–W${
          g.startWeek + g.durationWeeks - 1
        } (${g.durationWeeks}w) | ${g.critical ? "CRITICAL" : "Parallel"} | \`${g.referenceCode}\` |`
    ),
    ``,
    `---`,
    ``,
    `## 3. COMPETENT AUTHORITIES & STATUTORY SLAs`,
    ...authorities.map(
      (a, idx) =>
        `${idx + 1}. **${a.name}** (*${a.jurisdiction}*)  \n   - **Mandate:** ${a.role}  \n   - **Statutory / Operational SLA:** ${a.slaLeadTime}`
    ),
    ``,
    `---`,
    ``,
    `## 4. MANDATORY COMPLIANCE DOSSIER CHECKLIST`,
    ...documents.map(
      (d) =>
        `- [ ] **[${d.category}] ${d.title}** (\`${d.id}\`)  \n  *Legal Basis:* ${d.legalBasis}  \n  *Engineering Note:* ${d.notes}`
    ),
    ``,
    `---`,
    ``,
    `## 5. DESKTOP STUDY (DTS) ENGINEERING CHAPTER SKELETON`,
    `1. **Turn-Key SPA Liability & Financial Surety Perimeter** (Subrogated leases, escrow/aval instruments, surrender notice dates)`,
    `2. **Georeferenced RPL & 12.0 NM Baseline Segmentation** (${shallowKm} km sovereign territorial corridor vs. ${deepKm} km UNCLOS Art. 79 EEZ/High-Seas corridor)`,
    `3. **ICPC Crossing Matrix & Cut-Back Engineering** (${input.activeCrossingsCount} active crossings, ROV shear-cut coordinates, ≥0.6 m stub burial)`,
    `4. **Benthic Habitat, Archaeology & UXO Clearance** (${input.hasNatura2000 ? "Natura 2000 bionomic ROV survey, seagrass zero-drag lift, PAM/MMO cetacean protocol" : "Seabed substrate & UXO desktop screening"})`,
    `5. **Basel WSR & SIRA Chain-of-Custody Plan** (${amberHazardousTonnes} t Amber A1180/A1190 segregated cradles vs. ${(totalCableTonnes - amberHazardousTonnes).toFixed(0)} t B1115 main tanks)`,
    `6. **C/S Elli F Recovery Spread & APBC Cádiz Offloading** (${estimatedElliFOpsDays}-day marine program, DUEPort/DUA customs clearance, 48h weighbridge R4 reconciliation)`,
    ``,
  ];

  return {
    totalCriticalPathWeeks,
    estimatedBondExposureNote,
    elliFRiskAdvisory,
    massAndGuarantee,
    ganttPhases,
    authorities,
    documents,
    markdownBrief: mdLines.join("\n"),
  };
}
