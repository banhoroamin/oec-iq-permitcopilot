export type JurisdictionCode =
  | "BASEL"
  | "ES"
  | "IT"
  | "FR"
  | "UK"
  | "GR"
  | "ICPC_UNCLOS";

export type PermitStatus = "Approved" | "In Review" | "Missing EIA" | "Blocked";

export type PipelineStage =
  | "Desktop Study"
  | "EIA"
  | "Marine Licence"
  | "Basel Notification"
  | "Ready for Elli F";

export const PIPELINE_STAGES: PipelineStage[] = [
  "Desktop Study",
  "EIA",
  "Marine Licence",
  "Basel Notification",
  "Ready for Elli F",
];

export interface RegulatoryClause {
  id: string;
  domain: string;
  jurisdiction: JurisdictionCode;
  jurisdictionLabel: string;
  authority: string;
  legalReference: string;
  title: string;
  summary: string;
  verbatimExcerpt: string;
  leadTimeDays: string;
  penaltyOrBondTrigger: string;
  wasteOrTechnicalCodes: string[];
  keyRequirements: string[];
  keywords: string[];
  lastUpdated: string;
}

export interface PermitRecord {
  id: string;
  dossierRef: string;
  name: string;
  jurisdiction: Exclude<JurisdictionCode, "ICPC_UNCLOS">;
  authority: string;
  caseOfficerDept: string;
  status: PermitStatus;
  submittedDate: string;
  targetApprovalDate: string;
  estimatedLeadDays: number;
  statutoryFeeEUR: number;
  blockingReason?: string;
  unblockActionPlan?: string;
}

export interface ShoreEndLease {
  landingPoint: string;
  coordinates: string;
  country: Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">;
  landlordAuthority: string;
  concessionRef: string;
  beachManholeId: string;
  ductLengthMeters: number;
  seabed0to12NmKm: number;
  annualRentEUR: number;
  bondHeldEUR: number;
  bondInstrument: "Bank Guarantee (Aval)" | "Escrow Cash Deposit" | "Parent Insurance Surety";
  releaseCondition: string;
  terminationNoticeMonths: number;
  leaseStatus:
    | "Active Liability"
    | "Termination Notice Filed"
    | "Clearance Pending Inspection";
}

export interface RouteKpSegment {
  segmentId: string;
  kpRange: string;
  zoneType: "0–12 NM Territorial Sea" | "12–200 NM EEZ" | "High Seas / Shelf";
  jurisdiction: Exclude<JurisdictionCode, "BASEL">;
  depthRangeMeters: string;
  cableArmorType: "DA (Double Armor)" | "SA (Single Armor)" | "LWP (Lightweight Protected)" | "LW (Deepwater)";
  burialMethod: "Plough Buried (0.8–1.2m)" | "Jet Buried (0.6m)" | "Articulated Pipe / Rock Berm" | "Surface Laid";
  seabedSubstrate: string;
  repeatersInSegment: number;
  environmentalConstraint: string;
}

export interface SubseaCrossing {
  crossingId: string;
  kpLocation: number;
  intersectedAssetName: string;
  assetType: "Active HVDC Interconnector" | "Active Fiber Optic Trunk" | "Subsea Gas Pipeline";
  assetOwner: string;
  positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)" | "Under-crossing (Clear Lift)";
  cutBackBufferMeters: number;
  noticeStatus: "Signed Non-Objection" | "30-Day Notice Active" | "Engineering Review Pending";
}

export interface CableMaterialCircularity {
  totalEstimatedMassTonnes: number;
  gradeACopperTonnes: number;
  galvanizedArmorSteelTonnes: number;
  ldpeHdpePolymerTonnes: number;
  leadSheathOrHazardousTonnes: number;
  repeaterAssembliesMassTonnes: number;
  repeaterChemistryNote: string;
  estimatedCadizScrapValueEUR: number;
  baselGuaranteeRequiredEUR: number;
}

export interface MapCoordinate {
  lat: number;
  lon: number;
  label: string;
}

export interface DecommissioningCampaign {
  id: string;
  spaContractRef: string;
  acquisitionDate: string;
  cableSystemName: string;
  manufacturerVintage: string;
  codeName: string;
  formerOwner: string;
  routeSummary: string;
  countries: Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">[];
  lengthKm: number;
  repeaterCount: number;
  branchingUnitCount: number;
  hasHazardousRepeaters: boolean;
  bitumenCoalTarRisk: "Low (<15 mg/kg PAH)" | "Elevated (>50 mg/kg PAH — A1190 Screening)" | "None (Modern PE Jacket)";
  natura2000Overlap: boolean;
  offloadingPort: string;
  elliFMobilizationDate: string;
  elliFOperationalDays: number;
  daysUntilElliFWindow: number;
  dailyStandbyRateEUR: number;
  currentStage: PipelineStage;
  stageIndex: number; // 1..5
  overallStatus: PermitStatus;
  totalBondEUR: number;
  avgZEEApprovalDays: number;
  criticalAlert?: string;
  mapWaypoints: MapCoordinate[];
  materialCircularity: CableMaterialCircularity;
  kpSegments: RouteKpSegment[];
  activeCrossings: SubseaCrossing[];
  shoreEndLeases: ShoreEndLease[];
  permits: PermitRecord[];
}

export const JURISDICTION_META: Record<
  JurisdictionCode,
  { label: string; short: string; badgeClass: string; avgApprovalDays: number }
> = {
  BASEL: {
    label: "Basel Convention / EU WSR",
    short: "BASEL",
    badgeClass: "border-purple-500/35 bg-purple-500/12 text-purple-300",
    avgApprovalDays: 65,
  },
  ES: {
    label: "Spain EEZ & Cádiz Port",
    short: "ES",
    badgeClass: "border-amber-500/35 bg-amber-500/12 text-amber-300",
    avgApprovalDays: 58,
  },
  IT: {
    label: "Italy EEZ (MASE / Capitaneria)",
    short: "IT",
    badgeClass: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
    avgApprovalDays: 84,
  },
  FR: {
    label: "France EEZ (PREMAR / DDTM)",
    short: "FR",
    badgeClass: "border-sky-500/35 bg-sky-500/12 text-sky-300",
    avgApprovalDays: 76,
  },
  UK: {
    label: "United Kingdom (MMO / TCE)",
    short: "UK",
    badgeClass: "border-indigo-500/35 bg-indigo-500/12 text-indigo-300",
    avgApprovalDays: 92,
  },
  GR: {
    label: "Greece EEZ (YPEN / EUA)",
    short: "GR",
    badgeClass: "border-cyan-500/35 bg-cyan-500/12 text-cyan-300",
    avgApprovalDays: 72,
  },
  ICPC_UNCLOS: {
    label: "UNCLOS / ICPC",
    short: "UNCLOS/ICPC",
    badgeClass: "border-teal-500/35 bg-teal-500/12 text-teal-300",
    avgApprovalDays: 30,
  },
};

export const REGULATORY_KB: RegulatoryClause[] = [
  // ============================================================================
  // 1. BASEL CONVENTION & EU WASTE SHIPMENT REGULATION (1013/2006 -> 2024/1157)
  // ============================================================================
  {
    id: "BASEL-PIC-01",
    domain: "Transboundary Waste & Recycling (Cádiz)",
    jurisdiction: "BASEL",
    jurisdictionLabel: "Basel Convention & EU WSR (Reg. 1013/2006 & 2024/1157)",
    authority: "MITECO (Spain Import CA) & State of Dispatch Competent Authority",
    legalReference: "Basel Convention Art. 6 (PIC), Annex VIII A1180 & EU WSR Art. 4–9",
    title: "Prior Informed Consent (PIC) for Submarine Repeaters & Branching Units Shipped to Cádiz",
    summary:
      "Submarine optical/coaxial repeaters, branching units (BUs), and equalizers lifted from foreign territorial seas and shipped to OEC's Cádiz recycling plant trigger mandatory Amber-List Prior Informed Consent (Annex IA + Annex IB) whenever BeO ceramics, lead solder, or dielectric oils are present.",
    verbatimExcerpt:
      "Under Article 6 of the Basel Convention and Article 4 of Regulation (EC) No 1013/2006 (transitioning to DIWASS digital notification under Regulation (EU) 2024/1157 by May 2026/2027), prior written notification and consent (PIC) are mandatory for shipments of Amber-listed submarine repeaters classified under Basel Entry A1180 (EU LoW 16 02 13* / 16 02 15*). The notifier (OEC GmbH) must lodge an Annex IA Notification, an Annex IB Movement Document, a legally binding R4/R5 recovery contract with the authorized Cádiz plant, and a financial guarantee calculated per tonne of hazardous assembly prior to vessel departure.",
    leadTimeDays: "60–90 days (30-day statutory consent window post-acknowledgement by MITECO)",
    penaltyOrBondTrigger:
      "Illegal traffic under EU WSR Art. 2(35) / Spanish Ley 7/2022 Art. 108: vessel detention of C/S Elli F + administrative fines €50,001 to €2,000,000 + mandatory repatriation at notifier's expense.",
    wasteOrTechnicalCodes: ["Basel A1180", "LoW 16 02 13*", "Y31 (Lead)", "Y20 (Beryllium BeO)", "OECD GC020"],
    keyRequirements: [
      "Annex IA Notification + Annex IB Movement Document approved in writing by State of Dispatch CA and MITECO (Subdirección General de Economía Circular)",
      "Basel Financial Guarantee (Aval Bancario) calculated via formula:GF = Tonnes × (Transport_€/t + R4_Treatment_€/t + 90d_Storage_€/t) × 1.20 safety factor; released upon Annex IB Block 19 Certificate of Final Recovery",
      "Segregation onboard C/S Elli F: repeaters severed at armor-termination couplings and locked in UN-certified sealed steel cradles separate from B1115 cable tanks",
      "OEM Bill-of-Materials (BOM) declaration screening for Beryllium Oxide (BeO) heat-sinks in pump-laser modules, Pb/Sn solder, PCB oils (Y10), or mercury wetted relays",
    ],
    keywords: [
      "basel",
      "repeaters",
      "cadiz",
      "pic",
      "prior informed consent",
      "a1180",
      "annex ia",
      "annex ib",
      "transboundary",
      "sicily",
      "italy",
      "hazardous",
      "financial guarantee",
      "beryllium",
      "beo",
      "y31",
      "diwass",
      "2024/1157",
      "shipment",
    ],
    lastUpdated: "2026-11-18",
  },
  {
    id: "BASEL-CLASS-02",
    domain: "Transboundary Waste & Recycling (Cádiz)",
    jurisdiction: "BASEL",
    jurisdictionLabel: "Basel Convention Annex VIII / Annex IX",
    authority: "EU Competent Authorities & Junta de Andalucía (GICA)",
    legalReference: "Basel Annex IX Entry B1115 vs. Annex VIII Entry A1190 & EU LoW 17 04 11 / 17 04 10*",
    title: "Classification Boundary: Green-List Trunk Cable (B1115) vs. Coal-Tar Bitumen / Lead-Sheathed Cable (A1190)",
    summary:
      "Modern armored polyethylene/copper/steel trunk cable moves under Green-List Annex VII (B1115 / LoW 17 04 11) once repeaters are severed offshore; however, pre-1995 outer jute/bitumen serving with PAH >50 mg/kg Benzo[a]pyrene or coaxial lead sheaths trigger A1190 / LoW 17 04 10* Amber PIC.",
    verbatimExcerpt:
      "Basel Annex IX Entry B1115 covers 'Waste metal cables coated or insulated with plastics, not included in list A1190, excluding those destined for Annex IVA operations or uncontrolled thermal processes.' Clean LDPE/HDPE, galvanized steel-wire-armored, copper-conductor submarine trunk cable stripped of repeaters qualifies for EU WSR Article 18 (Annex VII Information Document) into Cádiz R4 mechanical granulation. Conversely, legacy analog coaxial cables containing extruded lead sheaths (Y31) or coal-tar bitumen outer serving exceeding 50 mg/kg Benzo[a]pyrene (or >1,000 mg/kg sum EPA-16 PAHs, HP7/HP14) fall under Entry A1190 (LoW 17 04 10*), requiring full Amber-List PIC notification.",
    leadTimeDays: "10–14 days (Annex VII B1115 Green List) vs. 65–85 days (A1190 Amber List)",
    penaltyOrBondTrigger:
      "Misclassification of coal-tar bitumen A1190 cable as B1115 Green-List causes port quarantine at Cádiz Zona Franca and retroactive hazardous waste surcharge.",
    wasteOrTechnicalCodes: ["Basel B1115", "Basel A1190", "LoW 17 04 11", "LoW 17 04 10*", "HP7 / HP14 PAH"],
    keyRequirements: [
      "Pre-recovery chemical core & outer-serving assay (GC-MS EPA-16 PAH screening on pre-1995 bitumen/jute armor; XRF lead-sheath check on vintage coaxial cables)",
      "Offshore cutting & splice-logging protocol onboard C/S Elli F recording exact UTC timestamp and WGS84 GPS coordinates where A1180 repeaters were severed from B1115 trunk cable",
      "Signed Article 18 Annex VII Information Document + R4 Recovery Contract carried in bridge folder and uploaded to DIWASS / SIRA prior to arrival",
    ],
    keywords: [
      "b1115",
      "a1190",
      "a1180",
      "annex vii",
      "green list",
      "amber list",
      "bitumen",
      "coal tar",
      "pah",
      "benzo[a]pyrene",
      "coaxial",
      "lead sheath",
      "classification",
      "17 04 11",
      "17 04 10",
      "cable vs repeaters",
    ],
    lastUpdated: "2026-11-22",
  },
  {
    id: "BASEL-HIGHSEAS-03",
    domain: "Transboundary Waste & Recycling (Cádiz)",
    jurisdiction: "BASEL",
    jurisdictionLabel: "Basel Art. 1(1) & EU WSR Art. 2(35)(g) — High Seas vs. 12 NM Territorial Baseline",
    authority: "MITECO (Spain State of First Landing) & Flag State Administration of C/S Elli F",
    legalReference: "Basel Convention Art. 2(3), Art. 4(2)(d) & EU WSR Reg. 2024/1157 Art. 3 (Marine Recovery)",
    title: "Jurisdictional Split: High Seas / EEZ Direct Landing at Cádiz vs. Foreign 12 NM Territorial Sea Origin",
    summary:
      "Segments lifted beyond any State's 12 NM Territorial Sea and landed directly at Cádiz by C/S Elli F fall under Spain as State of First Landing (no foreign Dispatch PIC), whereas segments lifted inside a foreign 0–12 NM Territorial Sea require bilateral Dispatch-to-Spain PIC.",
    verbatimExcerpt:
      "Where out-of-service submarine cable segments are recovered directly from the High Seas or Continental Shelf/EEZ beyond the 12 NM outer limit of the territorial sea and brought directly to the Port of Cádiz by the recovery vessel without calling or transshipping at an intermediate foreign port, no transboundary movement between two sovereign territories occurs; Spain (MITECO / Junta de Andalucía) exercises direct landing waste jurisdiction. Conversely, any cable or repeater lifted inside a foreign State's 0–12 NM Territorial Sea (e.g., Sicilian, French, Greek, or UK territorial waters) originates under that coastal State's waste jurisdiction and requires bilateral PIC consent before export to Cádiz.",
    leadTimeDays: "20–25 days (Direct High-Seas Landing Filing) vs. 70–90 days (Foreign 0–12 NM Bilateral PIC)",
    penaltyOrBondTrigger:
      "Commingling 0–12 NM foreign territorial repeaters with High-Seas repeaters in the same unsegregated hold subjects the entire vessel cargo to bilateral PIC hold.",
    wasteOrTechnicalCodes: ["UNCLOS 12 NM Baseline", "DUEPort MARPOL", "EU WSR Art. 3"],
    keyRequirements: [
      "Tamper-evident AIS tracklog + Electronic Deck Recovery Log certified by C/S Elli F Master proving exact KP cut-points at the 12.0 NM territorial sea boundary",
      "Physical tank/cradle segregation and dual Cargo Manifests separating Foreign 0–12 NM Territorial Sea lots from >12 NM EEZ/High-Seas lots",
      "72-hour advance Single Maritime Window (DUEPort) cargo & waste notification to Capitanía Marítima de Cádiz and Aduanas (Customs T2L/T1 status)",
    ],
    keywords: [
      "high seas",
      "12 nm",
      "territorial sea",
      "eez",
      "direct landing",
      "cadiz",
      "elli f",
      "sicily",
      "state of dispatch",
      "first landing",
      "dueport",
    ],
    lastUpdated: "2026-10-30",
  },

  // ============================================================================
  // 2. SPAIN EEZ, COSTAS (DPMT) & PORT OF CÁDIZ / ANDALUSIA RECYCLING
  // ============================================================================
  {
    id: "ES-MITECO-01",
    domain: "Spain EEZ & DPMT Shore-End",
    jurisdiction: "ES",
    jurisdictionLabel: "Spain Territorial Sea & EEZ (Demarcaciones Marinas)",
    authority: "MITECO (Dirección General de la Costa y el Mar) & Capitanía Marítima (MITMA)",
    legalReference: "Ley 41/2010 de Protección del Medio Marino, RD 79/2019 & Ley 22/1988 de Costas Art. 78–79",
    title: "MITECO Marine Strategy Compatibility Report & DPMT Concession Bond Release (Spain)",
    summary:
      "Recovery in Spanish waters requires a Favorable Marine Strategy Compatibility Report from MITECO, Posidonia oceanica exclusion compliance (0–40 m), and a formal DPMT Concession Extinguishment Acta to unlock transferred coastal bonds (fianzas).",
    verbatimExcerpt:
      "Pursuant to Ley 41/2010 and Real Decreto 79/2019, physical extraction of out-of-service submarine cables in Spanish marine demarcations (Estrecho y Alborán, Levantino-Balear, Noratlántica, Sudatlántica) requires a prior Informe Favorable de Compatibilidad con las Estrategias Marinas from MITECO. For shore-end removals traversing the Dominio Público Marítimo-Terrestre (DPMT), subrogated concessionaire OEC must execute the approved Proyecto de Desmantelamiento under Article 79 of Ley 22/1988 de Costas; the administrative bond (fianza definitiva) is refunded only after the Demarcación de Costas signs the Acta de Reconocimiento Final verifying beach profile restoration and BMH sealing.",
    leadTimeDays: "55–75 days (MITECO Compatibility) + 30 days (DPMT Acta & Bond Release)",
    penaltyOrBondTrigger:
      "Forfeiture of 100% of DPMT fianza (€300k–€600k) + sanctions up to €600,000 under Ley 41/2010 for unauthorized grapnel/anchor scarring of Posidonia oceanica.",
    wasteOrTechnicalCodes: ["RD 79/2019", "Ley 22/1988 Art. 79", "IHM Avisos a los Navegantes"],
    keyRequirements: [
      "Informe de Compatibilidad con las Estrategias Marinas (RD 79/2019) addressing underwater radiated noise (MSFD Descriptor 11) and seafloor integrity (Descriptor 6)",
      "Side-scan sonar & ROV video survey (0–45 m bathymetry) proving zero grapnel dragging or clump-weight deployment on Posidonia oceanica / Cymodocea nodosa meadows",
      "Capitanía Marítima Maritime Execution Permit + Instituto Hidrográfico de la Marina (IHM Cádiz) Notice to Mariners 15 days pre-recovery",
      "Joint on-site inspection with Demarcación de Costas to sign Acta de Reconocimiento Final and trigger Treasury refund of DPMT fianza",
    ],
    keywords: [
      "spain",
      "miteco",
      "ley de costas",
      "dpmt",
      "posidonia",
      "compatibility",
      "estrategias marinas",
      "bond",
      "fianza",
      "capitania maritima",
      "spanish eez",
      "rd 79/2019",
    ],
    lastUpdated: "2026-11-04",
  },
  {
    id: "ES-CADIZ-02",
    domain: "Spain Cádiz Offloading & Industrial Waste",
    jurisdiction: "ES",
    jurisdictionLabel: "Port of Cádiz (APBC) & Junta de Andalucía",
    authority: "Autoridad Portuaria de la Bahía de Cádiz (APBC) & Junta de Andalucía (GICA / SIRA)",
    legalReference: "Ley 7/2022 de Residuos y Suelos Contaminados, RD 553/2020 & Decreto 73/2012 (Andalucía)",
    title: "Port of Cádiz Quay Offloading, Zona Franca Customs & Andalusian SIRA Mass-Balance Traceability",
    summary:
      "Regulates C/S Elli F cable/repeater discharge at APBC Cádiz quays, non-Union customs clearance when recovered outside EU customs territory, and mandatory 10-day electronic waste pre-notification (NT / DI) in Andalusia's SIRA registry.",
    verbatimExcerpt:
      "Under Ley 7/2022 and Real Decreto 553/2020, every consignment of recovered submarine cables and repeaters discharged at the Port of Cádiz (Muelle de la Zona Franca / Cabezuela-Puerto Real) for R4/R5 recycling in Andalusia must be tracked via the SIRA / eSIR electronic registry. For hazardous fractions (LER 16 02 13* repeaters / 17 04 10* bitumen cables), a Notificación Previa de Traslado (NT) must be lodged 10 calendar days prior to movement, paired with an electronic Documento de Identificación (DI). Furthermore, cables lifted beyond the 12 NM EU Customs Territory require a Customs Import / End-Use Declaration (DUA / T1) with Agencia Tributaria (Aduana de Cádiz) prior to leaving the APBC bonded quay.",
    leadTimeDays: "10–14 days (SIRA NT + APBC Berth & Customs Clearance)",
    penaltyOrBondTrigger:
      "Customs hold on quayside cable pans/containers if non-EU (>12 NM) recovery lacks AIS origin log & DUA waste tariff classification (CN 7404 / 8544 scrap).",
    wasteOrTechnicalCodes: ["LER 17 04 11", "LER 16 02 13*", "LER 17 04 10*", "RD 553/2020 SIRA", "GICA AAI"],
    keyRequirements: [
      "10-day advance Notificación Previa (NT) in Andalusian SIRA / national eSIR portal linking vessel discharge to OEC's Autorización Ambiental Integrada (AAI / GICA)",
      "APBC Heavy-Lift Quay Plan (mobile crane / linear cable engine pan transfer load <45 kN/m²) + Aduana de Cádiz DUA customs clearance for >12 NM recovered tonnage",
      "Certified weighbridge mass-balance reconciliation within 48 hours of discharge to issue Annex IB Block 19 / Annex VII R4 Recovery Certificates",
    ],
    keywords: [
      "cadiz",
      "andalusia",
      "andalucia",
      "apbc",
      "sira",
      "esir",
      "ley 7/2022",
      "rd 553/2020",
      "offloading",
      "port of cadiz",
      "zona franca",
      "customs",
      "aduana",
      "ler 17 04 11",
      "ler 16 02 13",
    ],
    lastUpdated: "2026-11-16",
  },

  // ============================================================================
  // 3. ITALY EEZ (MASE / VINCA / ISPRA / CAPITANERIA / DEMANIO)
  // ============================================================================
  {
    id: "IT-MASE-01",
    domain: "Italy EEZ & Mediterranean Natura 2000",
    jurisdiction: "IT",
    jurisdictionLabel: "Italy Territorial Sea & EEZ (MASE)",
    authority: "MASE (Ministero dell'Ambiente e della Sicurezza Energetica) & ISPRA",
    legalReference: "D.Lgs. 152/2006 (Codice dell'Ambiente), DPR 357/1997 (VIncA) & D.M. 173/2016 (Sedimenti)",
    title: "MASE VIncA Natura 2000 Assessment & ISPRA D.M. 173/2016 De-Burial Sediment Protocol (Italy)",
    summary:
      "Italian subsea cable extraction intersecting or within 2 km of marine ZSC/ZPS Natura 2000 sites (Sicily, Puglia, Liguria/Pelagos) requires VIncA screening/assessment and ISPRA sediment turbidity clearance whenever ROV water-jet de-burial exceeds 0.5 m.",
    verbatimExcerpt:
      "Pursuant to DPR 357/1997 (as amended by National VIncA Guidelines 2019) and D.Lgs. 152/2006, submarine cable decommissioning within or proximate to Italian Natura 2000 sites (specifically Priority Habitat 1120* Posidonia oceanica meadows, 1170 Coralligenous reefs, and the Pelagos Cetacean Sanctuary) requires prior Valutazione di Incidenza Ambientale (VIncA Livello I Screening, escalating to Livello II Appropriate Assessment if jetting occurs <500 m from seagrass). Where hydraulic jetting or mechanical de-burial mobilizes seabed sediments >0.5 m burial depth within the 12 NM strip, chemical-ecotoxicological sediment characterization under D.M. 173/2016 (validated by ISPRA / ARPA Regionale) is mandatory.",
    leadTimeDays: "75–105 days (45d Level I Screening; 90–105d if Level II VIncA / ARPA sampling required)",
    penaltyOrBondTrigger:
      "Criminal environmental stop-work order (Sequestro Preventivo under Codice Penale Art. 452-quinquies / DPR 357/97) if ROV jetting plumes impact Habitat 1120* without VIncA clearance.",
    wasteOrTechnicalCodes: ["DPR 357/1997 VIncA", "Habitat 1120*", "D.M. 173/2016 ISPRA", "ACCOBAMS MMO"],
    keyRequirements: [
      "VIncA Level I/II Dossier with georeferenced ROV/SSS bionomic map (1:2,500 scale) covering 0–50 m coastal approach",
      "ARPA / ISPRA seabed core characterization note (heavy metals, PAHs, PCBs, TBT) if high-pressure ROV jetting de-burial is planned on port approaches",
      "ACCOBAMS-compliant Marine Mammal Observer (MMO) & Passive Acoustic Monitoring (PAM) onboard C/S Elli F inside Strait of Sicily and Pelagos Sanctuary",
    ],
    keywords: [
      "italy",
      "sicily",
      "mase",
      "vinca",
      "natura 2000",
      "ispra",
      "arpa",
      "mazara",
      "otranto",
      "genoa",
      "pelagos",
      "posidonia",
      "1120",
      "dm 173/2016",
      "sediment",
      "italian eez",
    ],
    lastUpdated: "2026-10-24",
  },
  {
    id: "IT-CAPITANERIA-02",
    domain: "Italy Shore-End Concession & Maritime Safety",
    jurisdiction: "IT",
    jurisdictionLabel: "Italy Demanio Marittimo & Capitaneria di Porto",
    authority: "Capitaneria di Porto (Guardia Costiera), Regione / AdSP & Soprintendenza Archeologia",
    legalReference: "Codice della Navigazione Art. 36, 42, 49 & Regolamento Esecuzione Art. 54 (Cauzione)",
    title: "Capitaneria Ordinanza, Demanio Marittimo Lease Termination & Cauzione Bond Release (Italy)",
    summary:
      "Governs Italian coastal concession surrender, underwater archaeology sign-off on historic Sicilian/Adriatic corridors, Capitaneria navigation safety ordinance, and release of the Demanio Marittimo financial surety (cauzione).",
    verbatimExcerpt:
      "To extinguish an Italian Demanio Marittimo coastal cable concession (Art. 36 Cod. Nav.) and recover the pledged financial guarantee (cauzione ex Art. 17 Reg. Cod. Nav. / fideiussione bancaria), the subrogated operator must obtain: (1) Soprintendenza Nazionale per il Patrimonio Culturale Subacqueo clearance for seabed grapnel/trench disturbance, (2) Capitaneria di Porto Ordinanza di Polizia Marittima (filed 30 days pre-arrival), and (3) a formal Verbale di Constatazione e Riconsegna dell'Area Demaniale certifying Beach Manhole (cameretta d'atterraggio) sealing and removal of surf-zone articulated cast-iron split pipes.",
    leadTimeDays: "60–75 days (Soprintendenza + Capitaneria Ordinanza + Demanio Verbale)",
    penaltyOrBondTrigger:
      "Continued accrual of annual Demanio Marittimo canon + retention of €350k–€850k fideiussione until Verbale di Riconsegna is countersigned.",
    wasteOrTechnicalCodes: ["Cod. Nav. Art. 36 & 49", "Fideiussione Art. 17", "IIM Avviso ai Naviganti"],
    keyRequirements: [
      "30-day advance application to local Capitaneria di Porto for Ordinanza di Sicurezza della Navigazione + Istituto Idrografico della Marina (IIM Genoa) chart notice",
      "Soprintendenza Archeologia Subacquea magnetometer/SSS anomaly review (mandatory along Sicily, Calabria, and Puglia ancient shipping lanes)",
      "Agenzia delle Dogane + Regional Basel Dispatch notification for any A1180 repeaters lifted inside Italy's 12 NM territorial waters bound for Cádiz",
      "Signed Verbale di Riconsegna Demaniale post-BMH restoration to release bank surety (fideiussione)",
    ],
    keywords: [
      "capitaneria",
      "capitaneria di porto",
      "demanio",
      "demanio marittimo",
      "cauzione",
      "fideiussione",
      "verbale",
      "soprintendenza",
      "archeologia",
      "sicily",
      "italy",
      "shore-end",
      "lease",
    ],
    lastUpdated: "2026-11-01",
  },

  // ============================================================================
  // 4. FRANCE EEZ & DOMAINE PUBLIC MARITIME (PREMAR / DDTM / LOI SUR L'EAU)
  // ============================================================================
  {
    id: "FR-LOIEAU-01",
    domain: "France Shore-End (DPM & Loi sur l'Eau)",
    jurisdiction: "FR",
    jurisdictionLabel: "France Territorial Sea & Domaine Public Maritime (DPM)",
    authority: "DDTM (Direction Départementale des Territoires et de la Mer), DREAL & OFB",
    legalReference: "Code de l'Environnement Art. L.214-1 à L.214-6 (Rubrique IOTA 4.1.2.0) & CGPPP Art. L.2124-1 / R.2124-1",
    title: "Dossier Loi sur l'Eau, EIN Natura 2000 & DPM Concession Termination for Shore-End / BMH Removal (France)",
    summary:
      "Extracting a shore-end cable and decommissioning a Beach Manhole (Chambre d'Atterrissement) on France's Domaine Public Maritime (DPM) requires a Loi sur l'Eau IOTA filing, an OFB Natura 2000 incidence assessment (EIN), and a Prefectural Arrêté ending the DPM concession.",
    verbatimExcerpt:
      "En application des articles L.214-1 à L.214-6 et R.214-1 du Code de l'Environnement (Nomenclature Loi sur l'Eau — Rubrique 4.1.2.0 Travaux d'aménagement portuaires et autres ouvrages réalisés en contact avec le milieu marin), le retrait d'un atterrissement de câble sous-marin et le comblement/obturation de la chambre de plage (Beach Manhole) sur le Domaine Public Maritime (DPM) relèvent d'un Dossier de Déclaration (coût des travaux < 1,9 M€, instruction légale 2 mois) ou d'Autorisation Environnementale, obligatoirement assorti d'une Évaluation des Incidences Natura 2000 (EIN, Art. R.414-19) soumise à l'avis conforme de l'Office Français de la Biodiversité (OFB). La mainlevée de la caution financière et l'arrêt de la redevance domaniale (DDFiP) exigent un Procès-Verbal de Récolement constatant la remise en état du DPM (Art. R.2124-11 CGPPP).",
    leadTimeDays: "60–90 days (2-month Loi sur l'Eau Déclaration + 30d DPM Récolement)",
    penaltyOrBondTrigger:
      "Ongoing DDFiP annual DPM royalty + retention of financial guarantee (€450k+) until PV de Récolement; up to €150,000 fine (Art. L.415-3 Code Env.) for Posidonia destruction.",
    wasteOrTechnicalCodes: ["IOTA Rubrique 4.1.2.0", "CGPPP Art. R.2124-11", "EIN Art. R.414-19", "PNTTD Metz"],
    keyRequirements: [
      "Dossier de Déclaration Loi sur l'Eau (DDTM) + Évaluation des Incidences Natura 2000 (EIN) cleared by OFB / Parc National (e.g., Calanques Marseille or Iroise Brest)",
      "Strict compliance with Arrêté Préfectoral PREMAR Méditerranée n°123/2019 prohibiting any anchoring, clump-weight, or grapnel drag near Posidonia oceanica",
      "Beach Manhole (chambre d'atterrissement) HDD bore-duct hydraulic bentonite/cement grouting + beach profile topographic survey",
      "Procès-Verbal de Récolement signed by DDTM & DDFiP extinguishing the Convention d'Utilisation du DPM and releasing the bank guarantee",
      "PNTTD (Pôle National des Transferts Transfrontaliers de Déchets, Metz) Dispatch PIC consent if repeaters lifted inside French 12 NM waters are shipped to Cádiz",
    ],
    keywords: [
      "france",
      "french",
      "ddtm",
      "dirm",
      "loi sur l'eau",
      "iota",
      "4.1.2.0",
      "dpm",
      "domaine public maritime",
      "beach manhole",
      "chambre",
      "shore-end",
      "marseille",
      "brest",
      "ofb",
      "pnttd",
      "recolement",
    ],
    lastUpdated: "2026-11-08",
  },
  {
    id: "FR-PREMAR-02",
    domain: "France EEZ & Maritime Operations",
    jurisdiction: "FR",
    jurisdictionLabel: "France EEZ (12–200 NM) — Préfecture Maritime",
    authority: "Préfet Maritime (PREMAR Méditerranée Toulon / PREMAR Atlantique Brest) & SHOM",
    legalReference: "Ordonnance n°2016-1687 du 8 décembre 2016 (Espaces Maritimes) & Décret n°2017-1279",
    title: "Préfecture Maritime EEZ Activity Regime, AVURNAV & Munitions/UXO Protocol (France)",
    summary:
      "Governs offshore recovery operations by C/S Elli F in the French EEZ (12–200 NM), including 90-day advance PREMAR filing, UXO historical munitions clearance (Channel/Atlantic/Med), and SHOM nautical chart updates.",
    verbatimExcerpt:
      "Au-delà de la mer territoriale (12–200 milles nautiques dans la ZEE française), l'Ordonnance n°2016-1687 encadre les interventions sur câbles sous-marins dans le respect de l'article 79 de la CNUDM (UNCLOS). Tout navire récupérateur battant pavillon étranger doit notifier son programme d'opérations au Préfet Maritime (Toulon ou Brest) au moins 60 à 90 jours avant le début des travaux pour émission d'un AVURNAV, vérification des zones historiques de munitions immergées (UXO — Groupe des Plongeurs Démineurs) et transmission finale des tracés relevés au SHOM (Brest).",
    leadTimeDays: "60–75 days (PREMAR Operational Clearance & UXO Desk Check)",
    penaltyOrBondTrigger:
      "Immediate naval suspension of work by Marine Nationale / Sémaphore if operating without active AVURNAV or inside restricted submarine exercise boxes.",
    wasteOrTechnicalCodes: ["Ordonnance 2016-1687", "AVURNAV PREMAR", "SHOM Chart Update"],
    keyRequirements: [
      "Operational Notice to Préfecture Maritime (Division Action de l'État en Mer - AEM) specifying C/S Elli F DP2 coordinates, VHF channels, and recovery spread",
      "Desktop UXO (Unexploded Ordnance) corridor check with PREMAR GPD (Groupe de Plongeurs Démineurs), critical on Brest/Channel and Provence WWII corridors",
      "21-day advance AVURNAV broadcast request + post-recovery As-Left shapefile submission to SHOM within 30 days of completion",
    ],
    keywords: [
      "premar",
      "prefecture maritime",
      "france eez",
      "ordonnance 2016-1687",
      "avurnav",
      "shom",
      "toulon",
      "brest",
      "uxo",
      "atlantic",
    ],
    lastUpdated: "2026-10-29",
  },

  // ============================================================================
  // 5. UNITED KINGDOM EEZ (MMO MARINE LICENCE & THE CROWN ESTATE)
  // ============================================================================
  {
    id: "UK-MMO-01",
    domain: "UK Marine Licensing (0–12 NM & Offshore)",
    jurisdiction: "UK",
    jurisdictionLabel: "United Kingdom Marine Licensing Area (MMO)",
    authority: "Marine Management Organisation (MMO), Natural England / JNCC & Cefas",
    legalReference: "Marine and Coastal Access Act 2009 (MCAA Part 4, s.66 & Exempted Activities Order 2011 Art. 24)",
    title: "MMO Band 2 Marine Licence for Subsea Cable Removal, HRA & MCZ Stage 1 Assessment (UK)",
    summary:
      "While emergency cable repairs enjoy MCAA exemptions, planned decommissioning removal from the UK seabed within 0–12 NM (and jetting/rock-berm disturbances offshore) requires a Band 2 MMO Marine Licence backed by Natural England/JNCC consultation.",
    verbatimExcerpt:
      "Under Part 4, Section 66 of the Marine and Coastal Access Act 2009 (MCAA), using a vessel or ROV to remove objects/substances from the seabed or to deposit disturbed sediment/grout within the UK Marine Area (0–12 NM Territorial Sea, and prescribed deposit/jetting works in the UK Offshore Marine Area) is a licensable marine activity. Note that the Marine Licensing (Exempted Activities) Order 2011 (Article 24) exempts maintenance and emergency repair of active cables, NOT commercial decommissioning removal of out-of-service cables. Applications follow MMO Band 2 (13-week statutory target) and require a Habitats Regulations Assessment (HRA) Shadow Screening / Marine Conservation Zone (MCZ) Stage 1 Assessment reviewed by Natural England (0–12 NM) and JNCC (>12 NM).",
    leadTimeDays: "90–110 days (MMO Band 2 statutory target: 13 weeks incl. 28-day statutory body consultation)",
    penaltyOrBondTrigger:
      "Strict criminal liability offence under MCAA 2009 s.85 for unlicensed seabed cable extraction within 0–12 NM (unlimited fine + MMO Marine Enforcement stop notice).",
    wasteOrTechnicalCodes: ["MCAA 2009 s.66", "MMO Band 2", "HRA / MCZ Stage 1", "KIS-ORCA / UKHO"],
    keyRequirements: [
      "MMO Marine Case Management System (MCMS) Band 2 Application + Cefas sediment contaminant screening if de-burial jetting occurs near estuaries",
      "Shadow HRA & MCZ Assessment (28-day consultation with Natural England / JNCC, critical for Land's End, Isles of Scilly, and Cornwall SAC/MCZ sites)",
      "Local Coastal Authority & Environment Agency Flood Risk Activity Permit (FRAP) if excavating a Beach Manhole within engineered coastal sea defenses",
      "Kingfisher Information Service (KIS-ORCA) & UKHO Admiralty Notice to Mariners before and after recovery (confirming zero snagging hazards for beam trawlers)",
    ],
    keywords: [
      "uk",
      "united kingdom",
      "mmo",
      "marine licence",
      "mcaa 2009",
      "band 2",
      "natural england",
      "jncc",
      "cefas",
      "hra",
      "mcz",
      "exempted activities",
      "kis-orca",
      "cornwall",
    ],
    lastUpdated: "2026-11-15",
  },
  {
    id: "UK-TCE-02",
    domain: "UK Crown Estate Seabed Lease & Bond Surrender",
    jurisdiction: "UK",
    jurisdictionLabel: "United Kingdom Foreshore & 0–12 NM Seabed (The Crown Estate)",
    authority: "The Crown Estate (TCE Marine Consents & Commercial Team) & UK Environment Agency (IWS)",
    legalReference: "Crown Estate Act 1961 & TCE Submarine Cable Lease Standard Decommissioning Covenants",
    title: "5-Step Procedure to Terminate a UK Crown Estate Shore-End Lease & Release Escrow Bonds",
    summary:
      "Terminating annual UK Crown Estate seabed rent and unlocking £800k–£1.3M decommissioning security bonds requires contractual notice, MMO-licensed removal, a verified As-Left Overtrawlability/Burial Survey (>0.6 m stub burial), and a formal Deed of Surrender.",
    verbatimExcerpt:
      "The Crown Estate holds proprietary title to the UK foreshore and territorial seabed out to 12 NM under the Crown Estate Act 1961. Annual seabed lease rent and OEC's subrogated Decommissioning Escrow / Parent Surety Bond remain in full legal force even after a cable goes out of service until a formal Deed of Surrender is executed. To obtain TCE execution of the Deed of Surrender, the tenant must: (1) serve contractual Surrender Notice (typically 6 months) with a Decommissioning Programme, (2) complete seabed removal under a valid MMO Marine Licence, (3) deliver a Post-Recovery As-Left Survey (bathymetry, side-scan sonar, and magnetometer proving zero proud debris and any remaining crossing cut-ends buried ≥0.6 m below natural seabed), (4) certify BMH duct plugging & KIS-ORCA chart removal, and (5) settle apportioned rent and TCE legal/surveyor review fees.",
    leadTimeDays: "45–60 days post-recovery survey (plus 6-month contractual notice window running in parallel with MMO)",
    penaltyOrBondTrigger:
      "Continued liability for £50k–£70k/yr Crown Estate seabed rent + permanent lock on £1M+ Escrow Bond + third-party fishing gear snagging liability on exposed cut ends.",
    wasteOrTechnicalCodes: ["Crown Estate Act 1961", "TCE Deed of Surrender", "UK EA IWS Basel PIC"],
    keyRequirements: [
      "Step 1 — Serve formal Notice of Intention to Surrender & Decommissioning Method Statement to TCE Marine Asset Manager (6 months prior or negotiated early surrender)",
      "Step 2 — Obtain MMO Band 2 Marine Licence & UK Environment Agency (IWS Team) Basel Export PIC for any A1180 repeaters lifted inside UK 12 NM waters bound for Cádiz",
      "Step 3 — Execute shore-end extraction, grout-seal BMH bore pipes, and bury any safety-bridge cut ends ≥0.6 m (or rock-bag with fisheries overtrawlability sign-off)",
      "Step 4 — Submit Post-Recovery As-Left Hydrographic & Magnetometer Survey + KIS-ORCA / UKHO chart update confirmation to TCE's independent marine surveyor",
      "Step 5 — Execute bilateral Deed of Surrender with The Crown Estate, extinguishing future seabed liability and releasing 100% of the Escrow / Bank Bond within 21 days",
    ],
    keywords: [
      "crown estate",
      "tce",
      "surrender",
      "deed of surrender",
      "terminate",
      "shore-end lease",
      "uk",
      "escrow",
      "bond",
      "release",
      "porthcurno",
      "bude",
      "as-left survey",
      "overtrawlability",
      "steps",
    ],
    lastUpdated: "2026-11-19",
  },

  // ============================================================================
  // 6. GREECE EEZ (YPEN / UNDERWATER ANTIQUITIES EUA / HCG)
  // ============================================================================
  {
    id: "GR-YPEN-01",
    domain: "Greece EEZ, Antiquities & Archipelagic Waters",
    jurisdiction: "GR",
    jurisdictionLabel: "Greece Territorial Sea & EEZ (YPEN / Ministry of Culture)",
    authority: "Ephorate of Underwater Antiquities (EUA), YPEN, Hellenic Coast Guard (HCG) & HNHS",
    legalReference: "Greek Law 4858/2021 Art. 15 (Underwater Antiquities), Law 4014/2011 (EOM) & Law 2971/2001 (Aigialos)",
    title: "Ephorate of Underwater Antiquities (EUA) Gate, YPEN Natura 2000 EOM & Aigialos Lease Release (Greece)",
    summary:
      "In Greek waters (Crete, Ionian, Aegean), the primary critical-path blocker is mandatory archaeological clearance from the Ephorate of Underwater Antiquities (EUA), paired with YPEN Special Ecological Assessment (EOM) and ETAD/Ministry of Finance foreshore (Aigialos) bond release.",
    verbatimExcerpt:
      "Under Greek Law 4858/2021 (Article 15) on the Protection of Antiquities, no seabed recovery, grapnel run, or shore-end trenching may occur in Greek territorial waters or continental shelf without prior written authorization from the Ephorate of Underwater Antiquities (Eforeia Enalion Archaiotiton - EUA), which routinely requires high-resolution side-scan sonar anomaly mosaics and an embarked EUA marine archaeologist onboard C/S Elli F for depths <120 m. Concurrently, Law 4014/2011 mandates a Special Ecological Assessment (EOM) approved by YPEN for Natura 2000 zones, Law 2971/2001 governs foreshore (Aigialos & Paralia) BMH concession termination with ETAD/Ktimatiki Ypiresia, and Hellenic Navy Hydrographic Service (HNHS) + Ministry of National Defence foreign-flag clearance is required 20 days prior to NAVTEX broadcast.",
    leadTimeDays: "70–90 days (EUA archaeological mosaic review + YPEN EOM are the critical-path gates)",
    penaltyOrBondTrigger:
      "Immediate HCG (Limenarcheio) vessel arrest and felony antiquities prosecution under Law 4858/2021 if seabed grapnel recovery starts without EUA clearance or embarked observer.",
    wasteOrTechnicalCodes: ["Law 4858/2021 Art. 15 (EUA)", "Law 4014/2011 (EOM)", "Law 2971/2001 (Aigialos)", "HNHS NAVTEX"],
    keyRequirements: [
      "Side-scan sonar & sub-bottom profiler acoustic mosaic submitted to Ephorate of Underwater Antiquities (EUA Athens) + accommodation cabin reserved for EUA observer onboard C/S Elli F",
      "YPEN Special Ecological Assessment (EOM) covering Posidonia oceanica and Loggerhead sea turtle (Caretta caretta) nesting beaches (May–October seasonal shore-end window restriction in Crete/Ionian)",
      "Ministry of National Defence (GEETHA) & HNHS operational clearance for foreign-flagged cable ship + local Limenarcheio Work Permit & NAVTEX",
      "Ktimatiki Ypiresia / ETAD foreshore (Aigialos) inspection protocol releasing coastal restoration letter of guarantee, plus YPEN Waste Directorate Basel PIC for repeaters",
    ],
    keywords: [
      "greece",
      "greek",
      "ypen",
      "crete",
      "chania",
      "antiquities",
      "archaeology",
      "eua",
      "eom",
      "aigialos",
      "etad",
      "caretta",
      "hellenic coast guard",
      "hnhs",
      "navtex",
      "ionian",
    ],
    lastUpdated: "2026-11-06",
  },

  // ============================================================================
  // 7. UNCLOS ARTICLE 79, ICPC RECOMMENDATIONS & MARITIME SAFETY
  // ============================================================================
  {
    id: "ICPC-UNCLOS-01",
    domain: "International Law (UNCLOS EEZ Rights)",
    jurisdiction: "ICPC_UNCLOS",
    jurisdictionLabel: "UNCLOS (1982) Articles 58, 79 & 112–115",
    authority: "Coastal & Flag States under United Nations Convention on the Law of the Sea",
    legalReference: "UNCLOS Art. 58(1), Art. 79(1)–(4) & Art. 113–115 (Submarine Cables Beyond 12 NM)",
    title: "UNCLOS Article 79 Freedom of Cable Operations Beyond 12 NM & Limits on Coastal State Permitting Creep",
    summary:
      "Beyond the 12 NM territorial sea (in the 12–200 NM EEZ and on the Continental Shelf), coastal States CANNOT impose arbitrary construction permits, transit taxes, or concession rents on submarine cable recovery, save for reasonable pollution-prevention measures under Art. 79(3).",
    verbatimExcerpt:
      "Under UNCLOS Articles 58(1) and 79(1)–(2), all States and their authorized operators enjoy the freedom to lay, maintain, and recover submarine cables in the Exclusive Economic Zone (12–200 NM) and on the Continental Shelf. Subject only to reasonable measures for the exploration of the continental shelf, the exploitation of its natural resources, and the prevention, reduction, and control of pollution from pipelines (Art. 79(2)), the coastal State may NOT impede the laying, maintenance, or clean mechanical recovery of submarine cables. By contrast, within the 0–12 NM Territorial Sea (Art. 79(4)), the coastal State exercises full sovereign authority to establish conditions for cables entering its territory, including Marine Licences, DPM/Crown leases, and financial bonds.",
    leadTimeDays: "30–45 days (EEZ Environmental Notification vs. 90+ days 0–12 NM Sovereign Permit)",
    penaltyOrBondTrigger:
      "Protects OEC against unlawful EEZ seabed taxation or abusive >12 NM coastal moratoria while preserving strict indemnity liability under UNCLOS Art. 114 if OEC damages an active cable.",
    wasteOrTechnicalCodes: ["UNCLOS Art. 58", "UNCLOS Art. 79(2)-(4)", "UNCLOS Art. 114 Indemnity"],
    keyRequirements: [
      "Explicitly split every Desktop Study RPL into 0–12.0 NM (Sovereign Territorial Permit Regime) vs. >12.0 NM (UNCLOS Art. 58/79 EEZ Freedom Regime)",
      "File courteous 30–60 day EEZ Operational & Pollution-Prevention Notifications with coastal authorities without conceding sovereign concession/royalty jurisdiction beyond 12 NM",
      "Maintain P&I Club Subsea Cable Damage Liability cover compliant with UNCLOS Article 114 (strict indemnification of repair costs if recovery grapnel hooks a third-party active cable)",
    ],
    keywords: [
      "unclos",
      "article 79",
      "art 79",
      "article 58",
      "article 114",
      "eez",
      "12 nm",
      "freedom",
      "continental shelf",
      "permitting creep",
      "sovereign",
      "rights",
    ],
    lastUpdated: "2026-11-12",
  },
  {
    id: "ICPC-CROSSING-02",
    domain: "ICPC Best Practices & Active Subsea Crossings",
    jurisdiction: "ICPC_UNCLOS",
    jurisdictionLabel: "ICPC Recommendation No. 1 (Issue 13B), No. 2 & No. 3",
    authority: "International Cable Protection Committee (ICPC) & Active Asset Owners (HVDC / Telecom / Pipeline)",
    legalReference: "ICPC Recommendation No. 1 (Out-of-Service Cables) & Rec. No. 2/3 (Cable & Pipeline Crossings)",
    title: "ICPC Recommendation No. 1: Active HVDC/Telecom Crossing Protocol & 500 m Safety Bridge Cut-Backs",
    summary:
      "When an out-of-service OEC cable lies underneath an active fiber-optic cable, HVDC power interconnector, or subsea pipeline, direct pull-through is strictly prohibited; OEC must serve 30–60 day Crossing Notices and leave a buried ≥500 m safety bridge on each side.",
    verbatimExcerpt:
      "Pursuant to ICPC Recommendation No. 1 (Management of Out-of-Service Submarine Cables) and Recommendations No. 2 & 3 (Cable/Pipeline Crossings), an out-of-service cable that is over-crossed by an in-service telecommunication cable, HVDC/HVAC power interconnector, or hydrocarbon pipeline MUST NOT be pulled out from beneath the live asset. The recovery operator must: (1) serve written Crossing Decommissioning Notices to active asset owners 30 to 60 days prior to vessel arrival, (2) establish a minimum 500 m (or water-depth × 2, whichever is greater) No-Grapnel Exclusion Zone on each side of the active asset, (3) perform ROV visual/TSS-350 cut-and-seal outside the exclusion buffer, and (4) bury cut cable ends ≥0.6–1.0 m below seabed so no snagging hazard remains.",
    leadTimeDays: "30–60 days (Bilateral Crossing Non-Objection Agreements)",
    penaltyOrBondTrigger:
      "Severing a live HVDC interconnector or submarine fiber trunk triggers UNCLOS Art. 114 strict liability (€2M–€25M+ marine repair spread & P&I deductible).",
    wasteOrTechnicalCodes: ["ICPC Rec. No. 1 (13B)", "ICPC Rec. No. 2 & 3", "500m Cut-Back Buffer"],
    keyRequirements: [
      "GIS RPL Crossing Matrix identifying every over-crossing vs. under-crossing active telecom cable, HVDC link, and pipeline",
      "Formal 30–60 day Crossing Decommissioning Notice + Proximity Working Agreement with live asset owners (e.g., National Grid, RTE, Terna, Red Eléctrica, Tier-1 telecom consortia)",
      "ROV hydraulic shear cut outside the ≥500 m exclusion radius (leaving ~1.0 km sacrificed in-situ safety bridge beneath over-crossing live assets), end-cap sealing, and ≥0.6 m jet burial of cut stubs",
      "As-Left RPL & cut-point coordinates distributed to active crossing owners, UKHO, SHOM, IHM, IIM, HNHS, and KIS-ORCA within 30 days",
    ],
    keywords: [
      "icpc",
      "recommendation no 1",
      "crossing",
      "crossings",
      "active cable",
      "hvdc",
      "pipeline",
      "500m",
      "500 m",
      "cut-back",
      "safety bridge",
      "over-crossing",
      "grapnel",
      "out-of-service",
    ],
    lastUpdated: "2026-11-20",
  },
];

// ============================================================================
// 6 ACTIVE DECOMMISSIONING CAMPAIGNS — FULL TECHNICAL, LEGAL & FINANCIAL DATA
// ============================================================================
export const ACTIVE_CAMPAIGNS: DecommissioningCampaign[] = [
  {
    id: "CMP-2026-01",
    spaContractRef: "OEC-SPA-2026-014 (Turn-Key Liability Transfer)",
    acquisitionDate: "2026-07-15",
    cableSystemName: "MED-LINK III (Sicily–Cádiz Trunk)",
    manufacturerVintage: "Alcatel Submarcom (1998 — Optical 1st-Gen EDFA)",
    codeName: "OP-TYRRHENIAN",
    formerOwner: "EuroTel Subsea S.p.A.",
    routeSummary: "Mazara del Vallo (IT) → Strait of Sicily → Alboran Sea → Conil/Cádiz (ES)",
    countries: ["IT", "ES"],
    lengthKm: 1840,
    repeaterCount: 28,
    branchingUnitCount: 1,
    hasHazardousRepeaters: true,
    bitumenCoalTarRisk: "Low (<15 mg/kg PAH)",
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca — OEC R4/R5 Plant)",
    elliFMobilizationDate: "2027-01-08",
    elliFOperationalDays: 34,
    daysUntilElliFWindow: 19,
    dailyStandbyRateEUR: 36500,
    currentStage: "Basel Notification",
    stageIndex: 4,
    overallStatus: "Blocked",
    totalBondEUR: 1450000,
    avgZEEApprovalDays: 78,
    criticalAlert:
      "CRITICAL VESSEL DELAY RISK (19d to Elli F window): Italian State-of-Dispatch Basel PIC consent for 8 territorial repeaters (A1180) blocked pending Alcatel OEM BeO ceramic heat-sink mass declaration & MASE VIncA Posidonia ROV addendum at Mazara (KP 0.4–3.2).",
    mapWaypoints: [
      { lat: 37.65, lon: 12.59, label: "Mazara del Vallo BMH (IT)" },
      { lat: 37.2, lon: 9.8, label: "Sicily Channel" },
      { lat: 36.7, lon: 2.1, label: "Algiers Basin High Seas" },
      { lat: 36.1, lon: -4.2, label: "Alboran Sea" },
      { lat: 36.53, lon: -6.29, label: "Cádiz Offload & Conil BMH (ES)" },
    ],
    materialCircularity: {
      totalEstimatedMassTonnes: 4920,
      gradeACopperTonnes: 695,
      galvanizedArmorSteelTonnes: 2840,
      ldpeHdpePolymerTonnes: 1352,
      leadSheathOrHazardousTonnes: 8.4,
      repeaterAssembliesMassTonnes: 24.6,
      repeaterChemistryNote:
        "28× Alcatel S98 repeaters + 1× BU: each housing (850 kg Be-Cu / High-Tensile Steel) contains 980 nm laser pump modules with ~14 g Beryllium Oxide (BeO, Y20) ceramic substrates and Sn63/Pb37 solder (Y31).",
      estimatedCadizScrapValueEUR: 6980000,
      baselGuaranteeRequiredEUR: 94000,
    },
    kpSegments: [
      {
        segmentId: "SEG-ML3-01",
        kpRange: "KP 0.0 – 22.4",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "IT",
        depthRangeMeters: "0 – 185 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Jet Buried (0.6m)",
        seabedSubstrate: "Calcareous sand & Posidonia oceanica (KP 0.4–3.2)",
        repeatersInSegment: 1,
        environmentalConstraint: "IT ZSC ITA010004 Posidonia Habitat 1120* — Zero grapnel drag; diver/ROV float-lift only.",
      },
      {
        segmentId: "SEG-ML3-02",
        kpRange: "KP 22.4 – 310.0",
        zoneType: "12–200 NM EEZ",
        jurisdiction: "IT",
        depthRangeMeters: "185 – 1,140 m",
        cableArmorType: "SA (Single Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "Silty clay shelf (Strait of Sicily)",
        repeatersInSegment: 7,
        environmentalConstraint: "ACCOBAMS Cetacean Migration Corridor — PAM/MMO watch mandatory.",
      },
      {
        segmentId: "SEG-ML3-03",
        kpRange: "KP 310.0 – 1,610.0",
        zoneType: "High Seas / Shelf",
        jurisdiction: "ICPC_UNCLOS",
        depthRangeMeters: "1,140 – 2,780 m",
        cableArmorType: "LW (Deepwater)",
        burialMethod: "Surface Laid",
        seabedSubstrate: "Abyssal pelagic ooze",
        repeatersInSegment: 18,
        environmentalConstraint: "UNCLOS Art. 79 Direct High-Seas Recovery → Cádiz State of First Landing.",
      },
      {
        segmentId: "SEG-ML3-04",
        kpRange: "KP 1,610.0 – 1,840.0",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "ES",
        depthRangeMeters: "1,100 – 0 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "Gulf of Cádiz sandy mud",
        repeatersInSegment: 2,
        environmentalConstraint: "MITECO Sudatlántica Compatibility Approved (PRM-ES-103).",
      },
    ],
    activeCrossings: [
      {
        crossingId: "X-ML3-01",
        kpLocation: 68.4,
        intersectedAssetName: "2Africa Med Trunk (Segment S2)",
        assetType: "Active Fiber Optic Trunk",
        assetOwner: "2Africa Consortium",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 550,
        noticeStatus: "Signed Non-Objection",
      },
      {
        crossingId: "X-ML3-02",
        kpLocation: 142.8,
        intersectedAssetName: "TransMed (Enrico Mattei) Gas Pipelines",
        assetType: "Subsea Gas Pipeline",
        assetOwner: "TMPC / Eni Snam",
        positionRelativeToOEC: "Under-crossing (Clear Lift)",
        cutBackBufferMeters: 750,
        noticeStatus: "Signed Non-Objection",
      },
      {
        crossingId: "X-ML3-03",
        kpLocation: 1588.2,
        intersectedAssetName: "EllaLink / Strait Approach Fiber",
        assetType: "Active Fiber Optic Trunk",
        assetOwner: "EllaLink Ireland",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 500,
        noticeStatus: "30-Day Notice Active",
      },
    ],
    shoreEndLeases: [
      {
        landingPoint: "Mazara del Vallo (Sicily)",
        coordinates: "37°39'04\"N, 12°35'28\"E",
        country: "IT",
        landlordAuthority: "Demanio Marittimo Regione Siciliana / Capitaneria Mazara",
        concessionRef: "CONC-DEM-TP-1998/442",
        beachManholeId: "BMH-IT-MZR-02",
        ductLengthMeters: 340,
        seabed0to12NmKm: 22.4,
        annualRentEUR: 42000,
        bondHeldEUR: 850000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Signed Verbale di Riconsegna Demaniale + VIncA post-lift Posidonia video verification.",
        terminationNoticeMonths: 6,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Conil de la Frontera / Cádiz",
        coordinates: "36°16'41\"N, 06°05'33\"W",
        country: "ES",
        landlordAuthority: "MITECO Demarcación de Costas Andalucía-Atlántico",
        concessionRef: "DPMT-CA-1998/089",
        beachManholeId: "BMH-ES-CNL-01",
        ductLengthMeters: 215,
        seabed0to12NmKm: 24.8,
        annualRentEUR: 29500,
        bondHeldEUR: 600000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Acta de Reconocimiento Final (Ley de Costas Art. 79) post-BMH bentonite grouting.",
        terminationNoticeMonths: 3,
        leaseStatus: "Termination Notice Filed",
      },
    ],
    permits: [
      {
        id: "PRM-IT-101",
        dossierRef: "MASE-VA-2026-009481",
        name: "MASE VIncA Level I/II (Posidonia Habitat 1120* — Mazara)",
        jurisdiction: "IT",
        authority: "MASE / Assessorato Territorio Ambiente Sicilia",
        caseOfficerDept: "Direzione Generale Valutazioni Ambientali (Div. V)",
        status: "Missing EIA",
        submittedDate: "2026-10-04",
        targetApprovalDate: "2027-01-04",
        estimatedLeadDays: 92,
        statutoryFeeEUR: 4500,
        blockingReason: "Supplemental Posidonia ROV video & float-bag lift method requested for KP 0.4–3.2 (0–38 m).",
        unblockActionPlan:
          "Option A: Submit local workboat ROV mosaic by Dec 26; Option B: Defer KP 0–22.4 Italian 12 NM shore-end to Phase 2 and mobilize C/S Elli F on >12 NM High-Seas trunk (1,610 km) on Jan 8 to avoid €36.5k/d standby.",
      },
      {
        id: "PRM-BSL-102",
        dossierRef: "IT018492 / ES-MIT-2026-411",
        name: "Basel Annex IA PIC Notification (IT → ES Cádiz, A1180 Repeaters)",
        jurisdiction: "BASEL",
        authority: "MASE Dispatch CA / MITECO Spain Import CA",
        caseOfficerDept: "Subdirección General de Economía Circular (Madrid)",
        status: "Blocked",
        submittedDate: "2026-10-18",
        targetApprovalDate: "2027-01-06",
        estimatedLeadDays: 80,
        statutoryFeeEUR: 1850,
        blockingReason: "Awaiting Alcatel OEM Beryllium Oxide (BeO) mass sheet & €94,000 Aval Bancario countersignature.",
        unblockActionPlan:
          "File Nokia/ASN heritage BOM affidavit (<15 g BeO encapsulated per repeater) + lodge Santander €94k bank guarantee via DIWASS.",
      },
      {
        id: "PRM-ES-103",
        dossierRef: "MITECO-EM-SUD-2026/118",
        name: "MITECO Marine Strategy Compatibility & APBC Cádiz Offload",
        jurisdiction: "ES",
        authority: "MITECO (DG Costa y el Mar) & APBC Cádiz",
        caseOfficerDept: "SG para la Protección del Mar",
        status: "Approved",
        submittedDate: "2026-09-12",
        targetApprovalDate: "2026-11-15",
        estimatedLeadDays: 64,
        statutoryFeeEUR: 2200,
      },
    ],
  },
  {
    id: "CMP-2026-02",
    spaContractRef: "OEC-SPA-2026-019 (Turn-Key Liability Transfer)",
    acquisitionDate: "2026-08-03",
    cableSystemName: "CELTIC-WAVE 1 (Cornwall–Brest–Santander)",
    manufacturerVintage: "STC Submarine Systems (2000 — DWDM Armored)",
    codeName: "OP-ATLANTIC-ARC",
    formerOwner: "Britannia Global Crossing Ltd.",
    routeSummary: "Porthcurno (UK) → Brest Shelf (FR) → Santander (ES)",
    countries: ["UK", "FR", "ES"],
    lengthKm: 1120,
    repeaterCount: 16,
    branchingUnitCount: 1,
    hasHazardousRepeaters: true,
    bitumenCoalTarRisk: "None (Modern PE Jacket)",
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca — OEC R4/R5 Plant)",
    elliFMobilizationDate: "2027-01-16",
    elliFOperationalDays: 24,
    daysUntilElliFWindow: 27,
    dailyStandbyRateEUR: 36500,
    currentStage: "Marine Licence",
    stageIndex: 3,
    overallStatus: "In Review",
    totalBondEUR: 2180000,
    avgZEEApprovalDays: 88,
    criticalAlert:
      "HIGH VESSEL DELAY RISK (27d to Elli F window): UK MMO Band 2 Marine Licence (MLA/2026/00412) in Natural England 28-day HRA consultation until Jan 11; €1.28M Crown Estate escrow bond locked pending Deed of Surrender.",
    mapWaypoints: [
      { lat: 50.04, lon: -5.65, label: "Porthcurno BMH (UK)" },
      { lat: 48.35, lon: -4.78, label: "Plouzané / Brest BMH (FR)" },
      { lat: 46.1, lon: -4.5, label: "Bay of Biscay Slope" },
      { lat: 43.47, lon: -3.79, label: "Santander BMH (ES)" },
    ],
    materialCircularity: {
      totalEstimatedMassTonnes: 3980,
      gradeACopperTonnes: 510,
      galvanizedArmorSteelTonnes: 2490,
      ldpeHdpePolymerTonnes: 964,
      leadSheathOrHazardousTonnes: 2.1,
      repeaterAssembliesMassTonnes: 13.9,
      repeaterChemistryNote:
        "16× STC optical repeaters + 1× Celtic BU: Pb-Sn PCB solder (Y31) and trace BeO thermal pads; 100% clean HDPE outer serving on heavily armored Celtic Shelf segments.",
      estimatedCadizScrapValueEUR: 5340000,
      baselGuaranteeRequiredEUR: 62000,
    },
    kpSegments: [
      {
        segmentId: "SEG-CW1-01",
        kpRange: "KP 0.0 – 28.5",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "UK",
        depthRangeMeters: "0 – 98 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "Granitic cobbles & coarse sand (Land's End)",
        repeatersInSegment: 0,
        environmentalConstraint: "Land's End & Cape Bank SAC — Natural England HRA consultation closes Jan 11.",
      },
      {
        segmentId: "SEG-CW1-02",
        kpRange: "KP 28.5 – 365.0",
        zoneType: "12–200 NM EEZ",
        jurisdiction: "FR",
        depthRangeMeters: "98 – 175 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "Celtic / Iroise sandwaves + Brest BU branch",
        repeatersInSegment: 6,
        environmentalConstraint: "Parc Naturel Marin d'Iroise & WWII UXO corridor — PREMAR Brest cleared.",
      },
      {
        segmentId: "SEG-CW1-03",
        kpRange: "KP 365.0 – 1,120.0",
        zoneType: "12–200 NM EEZ",
        jurisdiction: "ES",
        depthRangeMeters: "175 – 4,100 – 0 m",
        cableArmorType: "LW (Deepwater)",
        burialMethod: "Surface Laid",
        seabedSubstrate: "Biscay abyssal plain → Cantabrian shelf",
        repeatersInSegment: 10,
        environmentalConstraint: "El Cachucho MPA margin avoided (>4.2 km buffer).",
      },
    ],
    activeCrossings: [
      {
        crossingId: "X-CW1-01",
        kpLocation: 118.5,
        intersectedAssetName: "Grace Hopper Transatlantic Subsea Cable",
        assetType: "Active Fiber Optic Trunk",
        assetOwner: "Google",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 500,
        noticeStatus: "Signed Non-Objection",
      },
      {
        crossingId: "X-CW1-02",
        kpLocation: 892.0,
        intersectedAssetName: "INELFE Biscay Gulf HVDC Interconnector Corridor",
        assetType: "Active HVDC Interconnector",
        assetOwner: "RTE / Red Eléctrica (REE)",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 1000,
        noticeStatus: "Engineering Review Pending",
      },
    ],
    shoreEndLeases: [
      {
        landingPoint: "Porthcurno (Cornwall, UK)",
        coordinates: "50°02'31\"N, 05°39'11\"W",
        country: "UK",
        landlordAuthority: "The Crown Estate (TCE) & Cornwall Council",
        concessionRef: "TCE-MAR-SW-2000/114",
        beachManholeId: "BMH-UK-PTC-04",
        ductLengthMeters: 290,
        seabed0to12NmKm: 28.5,
        annualRentEUR: 68000,
        bondHeldEUR: 1280000,
        bondInstrument: "Escrow Cash Deposit",
        releaseCondition: "TCE Deed of Surrender post-MMO As-Left Magnetometer & Overtrawlability Survey (≥0.6m stub burial).",
        terminationNoticeMonths: 6,
        leaseStatus: "Termination Notice Filed",
      },
      {
        landingPoint: "Plouzané / Brest (Finistère, FR)",
        coordinates: "48°21'12\"N, 04°46'40\"W",
        country: "FR",
        landlordAuthority: "DDTM du Finistère (DPM)",
        concessionRef: "DPM-29-2000/031",
        beachManholeId: "BMH-FR-BRS-02",
        ductLengthMeters: 180,
        seabed0to12NmKm: 23.1,
        annualRentEUR: 34000,
        bondHeldEUR: 520000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Procès-Verbal de Récolement DDTM 29 & DDFiP mainlevée.",
        terminationNoticeMonths: 4,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Santander — El Sardinero N. (ES)",
        coordinates: "43°28'39\"N, 03°47'22\"W",
        country: "ES",
        landlordAuthority: "Demarcación de Costas de Cantabria (MITECO)",
        concessionRef: "DPMT-S-2000/017",
        beachManholeId: "BMH-ES-SDR-01",
        ductLengthMeters: 165,
        seabed0to12NmKm: 21.6,
        annualRentEUR: 24000,
        bondHeldEUR: 380000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Acta de Reconocimiento Final Demarcación de Costas Cantabria.",
        terminationNoticeMonths: 3,
        leaseStatus: "Clearance Pending Inspection",
      },
    ],
    permits: [
      {
        id: "PRM-UK-201",
        dossierRef: "MLA/2026/00412",
        name: "MMO Band 2 Marine Licence & Land's End SAC HRA",
        jurisdiction: "UK",
        authority: "Marine Management Organisation (MMO Newcastle)",
        caseOfficerDept: "Marine Licensing Casework Team (Band 2)",
        status: "In Review",
        submittedDate: "2026-09-29",
        targetApprovalDate: "2027-01-12",
        estimatedLeadDays: 105,
        statutoryFeeEUR: 9400,
        blockingReason: "Natural England 28-day statutory HRA consultation closes Jan 11 (5 days before Elli F window).",
        unblockActionPlan:
          "Pre-agreed rock-berm avoidance condition confirmed with Natural England case officer; begin C/S Elli F recovery from Santander/Biscay northward so UK 12 NM is entered last (Jan 29).",
      },
      {
        id: "PRM-FR-202",
        dossierRef: "DDTM29-IOTA-2026-088",
        name: "Dossier Loi sur l'Eau (4.1.2.0) & PREMAR Atlantique Authorization",
        jurisdiction: "FR",
        authority: "DDTM 29 / Préfecture Maritime Atlantique (Brest)",
        caseOfficerDept: "Service Mer et Littoral / Division AEM",
        status: "Approved",
        submittedDate: "2026-09-10",
        targetApprovalDate: "2026-11-28",
        estimatedLeadDays: 79,
        statutoryFeeEUR: 0,
      },
      {
        id: "PRM-BSL-203",
        dossierRef: "GB00019482 / ES-MIT-2026-439",
        name: "UK EA & PNTTD France → MITECO Basel PIC (16 Repeaters A1180)",
        jurisdiction: "BASEL",
        authority: "UK Environment Agency (IWS) / PNTTD / MITECO",
        caseOfficerDept: "International Waste Shipments Team (Warrington)",
        status: "In Review",
        submittedDate: "2026-10-25",
        targetApprovalDate: "2027-01-10",
        estimatedLeadDays: 77,
        statutoryFeeEUR: 3100,
      },
    ],
  },
  {
    id: "CMP-2026-03",
    spaContractRef: "OEC-SPA-2026-022 (Turn-Key Liability Transfer)",
    acquisitionDate: "2026-09-01",
    cableSystemName: "AEGEAN-CROWN (Crete–Otranto Festoon)",
    manufacturerVintage: "Tyco Submarine Systems (2001 — SL17 Optical)",
    codeName: "OP-IONIAN-BRIDGE",
    formerOwner: "HellasMed Fiber SA",
    routeSummary: "Chania, Crete (GR) → Ionian Abyssal Basin → Otranto, Puglia (IT)",
    countries: ["GR", "IT"],
    lengthKm: 960,
    repeaterCount: 12,
    branchingUnitCount: 0,
    hasHazardousRepeaters: true,
    bitumenCoalTarRisk: "None (Modern PE Jacket)",
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca — OEC R4/R5 Plant)",
    elliFMobilizationDate: "2027-01-14",
    elliFOperationalDays: 19,
    daysUntilElliFWindow: 25,
    dailyStandbyRateEUR: 36500,
    currentStage: "EIA",
    stageIndex: 2,
    overallStatus: "Missing EIA",
    totalBondEUR: 940000,
    avgZEEApprovalDays: 79,
    criticalAlert:
      "VESSEL DELAY RISK (25d to Elli F window): Greek Ephorate of Underwater Antiquities (EUA) acoustic mosaic review & YPEN Special Ecological Assessment (EOM) incomplete for Chania 0–60 m corridor.",
    mapWaypoints: [
      { lat: 35.52, lon: 24.01, label: "Chania BMH, Crete (GR)" },
      { lat: 37.4, lon: 20.6, label: "Hellenic Trench (4,400m)" },
      { lat: 40.14, lon: 18.49, label: "Otranto BMH, Puglia (IT)" },
    ],
    materialCircularity: {
      totalEstimatedMassTonnes: 2480,
      gradeACopperTonnes: 342,
      galvanizedArmorSteelTonnes: 1410,
      ldpeHdpePolymerTonnes: 716,
      leadSheathOrHazardousTonnes: 1.4,
      repeaterAssembliesMassTonnes: 10.6,
      repeaterChemistryNote:
        "12× Tyco SL17 repeaters in Beryllium-Copper pressure housings (high R4 alloy recovery value in Cádiz; requires A1180 PIC due to internal Pb solder & BeO laser mounts).",
      estimatedCadizScrapValueEUR: 3590000,
      baselGuaranteeRequiredEUR: 48000,
    },
    kpSegments: [
      {
        segmentId: "SEG-AC-01",
        kpRange: "KP 0.0 – 19.2",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "GR",
        depthRangeMeters: "0 – 210 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Articulated Pipe / Rock Berm",
        seabedSubstrate: "Rocky reef & Caretta caretta coastal sand",
        repeatersInSegment: 0,
        environmentalConstraint: "GR4340003 Chania Natura 2000 + EUA Underwater Antiquities supervision (<120 m).",
      },
      {
        segmentId: "SEG-AC-02",
        kpRange: "KP 19.2 – 938.0",
        zoneType: "12–200 NM EEZ",
        jurisdiction: "GR",
        depthRangeMeters: "210 – 4,450 – 190 m",
        cableArmorType: "LW (Deepwater)",
        burialMethod: "Surface Laid",
        seabedSubstrate: "Ionian Basin / Matapan Trench",
        repeatersInSegment: 12,
        environmentalConstraint: "Cuvier's beaked whale deep-diving habitat — zero sonar pingers >200 dB.",
      },
      {
        segmentId: "SEG-AC-03",
        kpRange: "KP 938.0 – 960.0",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "IT",
        depthRangeMeters: "190 – 0 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Jet Buried (0.6m)",
        seabedSubstrate: "Adriatic/Otranto sandy marl",
        repeatersInSegment: 0,
        environmentalConstraint: "Capitaneria Gallipoli / Otranto safety ordinance in final sign-off.",
      },
    ],
    activeCrossings: [
      {
        crossingId: "X-AC-01",
        kpLocation: 412.6,
        intersectedAssetName: "BlueMed / Ionian Trunk",
        assetType: "Active Fiber Optic Trunk",
        assetOwner: "Sparkle (TIM)",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 600,
        noticeStatus: "30-Day Notice Active",
      },
    ],
    shoreEndLeases: [
      {
        landingPoint: "Chania — Platanias E. (Crete, GR)",
        coordinates: "35°31'09\"N, 23°56'14\"E",
        country: "GR",
        landlordAuthority: "ETAD (Hellenic Public Properties) / Ktimatiki Chania",
        concessionRef: "AIG-CHQ-2001/054",
        beachManholeId: "BMH-GR-CHQ-01",
        ductLengthMeters: 195,
        seabed0to12NmKm: 19.2,
        annualRentEUR: 31000,
        bondHeldEUR: 490000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Aigialos foreshore restoration protocol + EUA archaeological sign-off.",
        terminationNoticeMonths: 4,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Otranto N. (Puglia, IT)",
        coordinates: "40°09'18\"N, 18°29'07\"E",
        country: "IT",
        landlordAuthority: "Regione Puglia Demanio / Capitaneria Gallipoli",
        concessionRef: "CONC-DEM-LE-2001/112",
        beachManholeId: "BMH-IT-OTR-03",
        ductLengthMeters: 230,
        seabed0to12NmKm: 22.0,
        annualRentEUR: 27000,
        bondHeldEUR: 450000,
        bondInstrument: "Parent Insurance Surety",
        releaseCondition: "Verbale di Riconsegna Regione Puglia + ARPA Puglia turbidity clearance.",
        terminationNoticeMonths: 6,
        leaseStatus: "Active Liability",
      },
    ],
    permits: [
      {
        id: "PRM-GR-301",
        dossierRef: "YPEN/DIPA/2026/88410",
        name: "YPEN Special Ecological Assessment (EOM) & EUA Archaeology Clearance",
        jurisdiction: "GR",
        authority: "YPEN & Ephorate of Underwater Antiquities (Athens)",
        caseOfficerDept: "Eforeia Enalion Archaiotiton / Directorate Env. Licensing",
        status: "Missing EIA",
        submittedDate: "2026-10-28",
        targetApprovalDate: "2027-01-18",
        estimatedLeadDays: 82,
        statutoryFeeEUR: 3200,
        blockingReason: "EUA requested 500 kHz side-scan sonar anomaly mosaic (KP 1.1–8.4) + YPEN EOM Natura 2000 addendum.",
        unblockActionPlan:
          "Reschedule C/S Elli F swapping AEGEAN-CROWN behind CELTIC-WAVE 1 (+24 days buffer) while local Greek survey launch completes KP 1.1–8.4 SSS run.",
      },
      {
        id: "PRM-IT-302",
        dossierRef: "CP-GAL-ORD-2026/109",
        name: "Capitaneria di Porto Gallipoli/Otranto & MASE Screening",
        jurisdiction: "IT",
        authority: "MASE / Capitaneria di Porto Gallipoli",
        caseOfficerDept: "Sezione Tecnica Sicurezza Navigazione",
        status: "In Review",
        submittedDate: "2026-10-15",
        targetApprovalDate: "2027-01-05",
        estimatedLeadDays: 82,
        statutoryFeeEUR: 1900,
      },
    ],
  },
  {
    id: "CMP-2026-04",
    spaContractRef: "OEC-SPA-2026-008 (Turn-Key Liability Transfer)",
    acquisitionDate: "2026-05-20",
    cableSystemName: "LIGURIA-EXPRESS (Marseille–Genoa Unrepeatered)",
    manufacturerVintage: "Pirelli Submarine (2003 — Unrepeatered High-Fiber)",
    codeName: "OP-PELAGOS",
    formerOwner: "Azur Telecom SAS",
    routeSummary: "Marseille Prado (FR) → Pelagos Sanctuary → Genoa Sturla (IT)",
    countries: ["FR", "IT"],
    lengthKm: 415,
    repeaterCount: 0,
    branchingUnitCount: 0,
    hasHazardousRepeaters: false,
    bitumenCoalTarRisk: "None (Modern PE Jacket)",
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca — OEC R4/R5 Plant)",
    elliFMobilizationDate: "2027-02-18",
    elliFOperationalDays: 11,
    daysUntilElliFWindow: 60,
    dailyStandbyRateEUR: 36500,
    currentStage: "Ready for Elli F",
    stageIndex: 5,
    overallStatus: "Approved",
    totalBondEUR: 790000,
    avgZEEApprovalDays: 74,
    mapWaypoints: [
      { lat: 43.26, lon: 5.37, label: "Marseille Prado BMH (FR)" },
      { lat: 43.6, lon: 7.4, label: "Pelagos Sanctuary Slope" },
      { lat: 44.39, lon: 8.98, label: "Genoa Sturla BMH (IT)" },
    ],
    materialCircularity: {
      totalEstimatedMassTonnes: 1640,
      gradeACopperTonnes: 148,
      galvanizedArmorSteelTonnes: 1120,
      ldpeHdpePolymerTonnes: 372,
      leadSheathOrHazardousTonnes: 0,
      repeaterAssembliesMassTonnes: 0,
      repeaterChemistryNote:
        "Zero repeaters (100% Green-List Basel Entry B1115 / LoW 17 04 11 under EU WSR Art. 18 Annex VII).",
      estimatedCadizScrapValueEUR: 1940000,
      baselGuaranteeRequiredEUR: 0,
    },
    kpSegments: [
      {
        segmentId: "SEG-LX-01",
        kpRange: "KP 0.0 – 24.0",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "FR",
        depthRangeMeters: "0 – 160 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Articulated Pipe / Rock Berm",
        seabedSubstrate: "Marseille Prado sand & Posidonia margin (HDD bore exits beyond seagrass at 28m depth)",
        repeatersInSegment: 0,
        environmentalConstraint: "Parc National des Calanques buffer — HDD pull-back approved by OFB & DDTM 13.",
      },
      {
        segmentId: "SEG-LX-02",
        kpRange: "KP 24.0 – 393.0",
        zoneType: "12–200 NM EEZ",
        jurisdiction: "FR",
        depthRangeMeters: "160 – 2,350 m",
        cableArmorType: "LWP (Lightweight Protected)",
        burialMethod: "Surface Laid",
        seabedSubstrate: "Ligurian Canyon / Pelagos Sanctuary",
        repeatersInSegment: 0,
        environmentalConstraint: "Pelagos Fin Whale Protocol — Dual MMO + daylight start approved.",
      },
      {
        segmentId: "SEG-LX-03",
        kpRange: "KP 393.0 – 415.0",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "IT",
        depthRangeMeters: "420 – 0 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Jet Buried (0.6m)",
        seabedSubstrate: "Genoa shelf Terrigenous mud",
        repeatersInSegment: 0,
        environmentalConstraint: "Capitaneria Genova Ordinanza n°214/2026 issued.",
      },
    ],
    activeCrossings: [
      {
        crossingId: "X-LX-01",
        kpLocation: 18.4,
        intersectedAssetName: "PEACE Med / SEA-ME-WE 5 Marseille Fan-Out",
        assetType: "Active Fiber Optic Trunk",
        assetOwner: "Orange Marine / Marseille Hub",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 500,
        noticeStatus: "Signed Non-Objection",
      },
    ],
    shoreEndLeases: [
      {
        landingPoint: "Marseille — Plage du Prado (FR)",
        coordinates: "43°15'34\"N, 05°22'19\"E",
        country: "FR",
        landlordAuthority: "DDTM Bouches-du-Rhône (13) / Ville de Marseille",
        concessionRef: "DPM-13-2003/092",
        beachManholeId: "BMH-FR-MRS-07",
        ductLengthMeters: 420,
        seabed0to12NmKm: 24.0,
        annualRentEUR: 48000,
        bondHeldEUR: 460000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "PV de Récolement DDTM 13 post-HDD bore extraction & grouting.",
        terminationNoticeMonths: 3,
        leaseStatus: "Termination Notice Filed",
      },
      {
        landingPoint: "Genoa — Sturla (Liguria, IT)",
        coordinates: "44°23'28\"N, 08°59'02\"E",
        country: "IT",
        landlordAuthority: "AdSP Mar Ligure Occidentale / Capitaneria Genova",
        concessionRef: "ADSP-GE-2003/041",
        beachManholeId: "BMH-IT-GOA-02",
        ductLengthMeters: 175,
        seabed0to12NmKm: 22.0,
        annualRentEUR: 36000,
        bondHeldEUR: 330000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Verbale di Riconsegna AdSP Genova.",
        terminationNoticeMonths: 4,
        leaseStatus: "Clearance Pending Inspection",
      },
    ],
    permits: [
      {
        id: "PRM-FR-401",
        dossierRef: "DDTM13-2026-IOTA-041",
        name: "DDTM 13 Loi sur l'Eau + Parc National des Calanques / OFB EIN",
        jurisdiction: "FR",
        authority: "DDTM 13 / PREMAR Méditerranée (Toulon)",
        caseOfficerDept: "Service Mer Eau Environnement",
        status: "Approved",
        submittedDate: "2026-08-14",
        targetApprovalDate: "2026-11-04",
        estimatedLeadDays: 82,
        statutoryFeeEUR: 0,
      },
      {
        id: "PRM-IT-402",
        dossierRef: "CP-GOA-ORD-214/2026",
        name: "MASE Pelagos Acoustic Clearance & Capitaneria Genova Ordinance",
        jurisdiction: "IT",
        authority: "MASE / Capitaneria di Porto Genova",
        caseOfficerDept: "Reparto Operativo / VIncA Liguria",
        status: "Approved",
        submittedDate: "2026-08-22",
        targetApprovalDate: "2026-11-12",
        estimatedLeadDays: 82,
        statutoryFeeEUR: 2100,
      },
      {
        id: "PRM-BSL-403",
        dossierRef: "ART18-B1115-2026-LX04",
        name: "Basel Annex VII (Art. 18 Green-List B1115 Unrepeatered → Cádiz)",
        jurisdiction: "BASEL",
        authority: "Junta de Andalucía (SIRA) / APBC Cádiz",
        caseOfficerDept: "Delegación Territorial Sostenibilidad Cádiz",
        status: "Approved",
        submittedDate: "2026-11-18",
        targetApprovalDate: "2026-11-30",
        estimatedLeadDays: 12,
        statutoryFeeEUR: 450,
      },
    ],
  },
  {
    id: "CMP-2026-05",
    spaContractRef: "OEC-SPA-2026-011 (Turn-Key Liability Transfer)",
    acquisitionDate: "2026-06-18",
    cableSystemName: "IBERIA-BALEARIC 2 (Valencia–Mallorca–Barcelona)",
    manufacturerVintage: "ASN / Alcatel (2002 — Domestic Festoon)",
    codeName: "OP-BALEARES",
    formerOwner: "Mediterráneo Datos S.A.",
    routeSummary: "Valencia (ES) → Palma de Mallorca (ES) → Barcelona (ES)",
    countries: ["ES"],
    lengthKm: 630,
    repeaterCount: 6,
    branchingUnitCount: 0,
    hasHazardousRepeaters: false,
    bitumenCoalTarRisk: "None (Modern PE Jacket)",
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca — OEC R4/R5 Plant)",
    elliFMobilizationDate: "2027-03-05",
    elliFOperationalDays: 15,
    daysUntilElliFWindow: 75,
    dailyStandbyRateEUR: 36500,
    currentStage: "Ready for Elli F",
    stageIndex: 5,
    overallStatus: "Approved",
    totalBondEUR: 680000,
    avgZEEApprovalDays: 56,
    mapWaypoints: [
      { lat: 39.48, lon: -0.32, label: "Valencia Malvarrosa BMH (ES)" },
      { lat: 39.55, lon: 2.68, label: "Palma Ciudad Jardín BMH (ES)" },
      { lat: 41.39, lon: 2.2, label: "Barcelona Approach (ES)" },
    ],
    materialCircularity: {
      totalEstimatedMassTonnes: 2290,
      gradeACopperTonnes: 274,
      galvanizedArmorSteelTonnes: 1495,
      ldpeHdpePolymerTonnes: 516,
      leadSheathOrHazardousTonnes: 0.4,
      repeaterAssembliesMassTonnes: 4.6,
      repeaterChemistryNote:
        "Domestic Spanish transfer (100% Spanish origin → Cádiz Andalusia): no transboundary Basel PIC required; tracked electronically under Spanish Ley 7/2022 eSIR / SIRA (NT + DI).",
      estimatedCadizScrapValueEUR: 2980000,
      baselGuaranteeRequiredEUR: 0,
    },
    kpSegments: [
      {
        segmentId: "SEG-IB2-01",
        kpRange: "KP 0.0 – 265.0",
        zoneType: "12–200 NM EEZ",
        jurisdiction: "ES",
        depthRangeMeters: "0 – 1,380 – 0 m",
        cableArmorType: "SA (Single Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "Valencia Trough carbonate mud",
        repeatersInSegment: 3,
        environmentalConstraint: "Posidonia exclusion KP 259–265 (Palma Bay HDD bore exit at 34m).",
      },
      {
        segmentId: "SEG-IB2-02",
        kpRange: "KP 265.0 – 630.0",
        zoneType: "12–200 NM EEZ",
        jurisdiction: "ES",
        depthRangeMeters: "0 – 1,620 – 0 m",
        cableArmorType: "SA (Single Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "Balearic-Catalan Cetacean Migration Corridor",
        repeatersInSegment: 3,
        environmentalConstraint: "MITECO Cetacean Corridor SPAMI — Vessel transit <10 knots + MMO.",
      },
    ],
    activeCrossings: [
      {
        crossingId: "X-IB2-01",
        kpLocation: 144.0,
        intersectedAssetName: "ROMULO (Península–Baleares HVDC 250 kV Link)",
        assetType: "Active HVDC Interconnector",
        assetOwner: "Red Eléctrica de España (REE)",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 1000,
        noticeStatus: "Signed Non-Objection",
      },
    ],
    shoreEndLeases: [
      {
        landingPoint: "Palma de Mallorca — Ciudad Jardín (ES)",
        coordinates: "39°33'07\"N, 02°41'29\"E",
        country: "ES",
        landlordAuthority: "Demarcación de Costas en Illes Balears (MITECO)",
        concessionRef: "DPMT-PM-2002/063",
        beachManholeId: "BMH-ES-PMI-03",
        ductLengthMeters: 310,
        seabed0to12NmKm: 22.5,
        annualRentEUR: 39000,
        bondHeldEUR: 380000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Acta de Reconocimiento Final Costas Baleares + MITECO Posidonia post-pull video.",
        terminationNoticeMonths: 3,
        leaseStatus: "Termination Notice Filed",
      },
      {
        landingPoint: "Valencia — Malvarrosa N. (ES)",
        coordinates: "39°29'11\"N, 00°19'18\"W",
        country: "ES",
        landlordAuthority: "Demarcación de Costas en Valencia (MITECO)",
        concessionRef: "DPMT-V-2002/028",
        beachManholeId: "BMH-ES-VLC-02",
        ductLengthMeters: 205,
        seabed0to12NmKm: 20.4,
        annualRentEUR: 28000,
        bondHeldEUR: 300000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Acta de Reconocimiento Final Costas Valencia.",
        terminationNoticeMonths: 3,
        leaseStatus: "Clearance Pending Inspection",
      },
    ],
    permits: [
      {
        id: "PRM-ES-501",
        dossierRef: "MITECO-EM-LEVBAL-2026/074",
        name: "MITECO Levantino-Balear Marine Strategy Compatibility Report",
        jurisdiction: "ES",
        authority: "MITECO (DG de la Costa y el Mar)",
        caseOfficerDept: "SG Biodiversidad Terrestre y Marina",
        status: "Approved",
        submittedDate: "2026-09-02",
        targetApprovalDate: "2026-10-29",
        estimatedLeadDays: 57,
        statutoryFeeEUR: 2200,
      },
      {
        id: "PRM-ES-502",
        dossierRef: "ESIR-NT-2026-0098412",
        name: "Domestic eSIR / SIRA Hazardous & Cable Transfer (LER 16 02 13* / 17 04 11)",
        jurisdiction: "ES",
        authority: "Junta de Andalucía / Generalitat Valenciana / Govern Balear",
        caseOfficerDept: "Plataforma eSIR / SIRA Andalucía",
        status: "Approved",
        submittedDate: "2026-11-10",
        targetApprovalDate: "2026-11-24",
        estimatedLeadDays: 14,
        statutoryFeeEUR: 320,
      },
    ],
  },
  {
    id: "CMP-2026-06",
    spaContractRef: "OEC-SPA-2026-027 (Turn-Key Liability Transfer)",
    acquisitionDate: "2026-11-02",
    cableSystemName: "ANGLO-IBERIAN COAX (Bude–Bilbao Legacy Analog)",
    manufacturerVintage: "Standard Telephones & Cables (1984 — 14 MHz Coaxial Copper)",
    codeName: "OP-VINTAGE-COAX",
    formerOwner: "Mercury Maritime Comms PLC",
    routeSummary: "Bude, Cornwall (UK) → Bay of Biscay → Sopelana/Bilbao (ES)",
    countries: ["UK", "ES"],
    lengthKm: 890,
    repeaterCount: 44,
    branchingUnitCount: 0,
    hasHazardousRepeaters: true,
    bitumenCoalTarRisk: "Elevated (>50 mg/kg PAH — A1190 Screening)",
    natura2000Overlap: false,
    offloadingPort: "Cádiz (APBC Zona Franca — OEC R4/R5 Plant)",
    elliFMobilizationDate: "2027-04-12",
    elliFOperationalDays: 28,
    daysUntilElliFWindow: 113,
    dailyStandbyRateEUR: 36500,
    currentStage: "Desktop Study",
    stageIndex: 1,
    overallStatus: "In Review",
    totalBondEUR: 1620000,
    avgZEEApprovalDays: 86,
    mapWaypoints: [
      { lat: 50.83, lon: -4.55, label: "Bude Crooklets BMH (UK)" },
      { lat: 47.2, lon: -4.1, label: "Biscay Abyssal Plain" },
      { lat: 43.38, lon: -2.99, label: "Sopelana / Bilbao BMH (ES)" },
    ],
    materialCircularity: {
      totalEstimatedMassTonnes: 5410,
      gradeACopperTonnes: 1490,
      galvanizedArmorSteelTonnes: 2680,
      ldpeHdpePolymerTonnes: 1125,
      leadSheathOrHazardousTonnes: 74.5,
      repeaterAssembliesMassTonnes: 40.5,
      repeaterChemistryNote:
        "HIGH COPPER VALUE (€13.8M+ cathode-grade inner/outer coaxial copper) BUT legacy 1984 coal-tar bitumen jute outer serving on shallow DA segments (KP 0–65 & KP 835–890) requires Basel A1190 (LoW 17 04 10*) stripping line at Cádiz.",
      estimatedCadizScrapValueEUR: 14850000,
      baselGuaranteeRequiredEUR: 215000,
    },
    kpSegments: [
      {
        segmentId: "SEG-AIC-01",
        kpRange: "KP 0.0 – 65.0",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "UK",
        depthRangeMeters: "0 – 110 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "North Cornwall sand & shale ledges",
        repeatersInSegment: 4,
        environmentalConstraint: "1984 coal-tar bitumen outer serving (>50 mg/kg BaP) — full A1190 PIC required.",
      },
      {
        segmentId: "SEG-AIC-02",
        kpRange: "KP 65.0 – 835.0",
        zoneType: "High Seas / Shelf",
        jurisdiction: "ICPC_UNCLOS",
        depthRangeMeters: "110 – 4,500 m",
        cableArmorType: "LW (Deepwater)",
        burialMethod: "Surface Laid",
        seabedSubstrate: "Bay of Biscay abyssal plain",
        repeatersInSegment: 37,
        environmentalConstraint: "Unarmored deepwater coaxial core (zero bitumen outer jute; high-purity copper).",
      },
      {
        segmentId: "SEG-AIC-03",
        kpRange: "KP 835.0 – 890.0",
        zoneType: "0–12 NM Territorial Sea",
        jurisdiction: "ES",
        depthRangeMeters: "400 – 0 m",
        cableArmorType: "DA (Double Armor)",
        burialMethod: "Plough Buried (0.8–1.2m)",
        seabedSubstrate: "Basque continental shelf mudstone",
        repeatersInSegment: 3,
        environmentalConstraint: "11 modern transatlantic/European fiber crossings off Bude & Bilbao hubs.",
      },
    ],
    activeCrossings: [
      {
        crossingId: "X-AIC-01",
        kpLocation: 24.2,
        intersectedAssetName: "Amitié / Apollo / TAT-14 Bude Hub Cluster (7 Crossings)",
        assetType: "Active Fiber Optic Trunk",
        assetOwner: "Meta / Microsoft / Vodafone / Orange",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 550,
        noticeStatus: "Engineering Review Pending",
      },
      {
        crossingId: "X-AIC-02",
        kpLocation: 862.5,
        intersectedAssetName: "MAREA & Grace Hopper Bilbao Approach",
        assetType: "Active Fiber Optic Trunk",
        assetOwner: "Telxius / Meta / Microsoft / Google",
        positionRelativeToOEC: "Over-crossing (Blocks Direct Lift)",
        cutBackBufferMeters: 600,
        noticeStatus: "Engineering Review Pending",
      },
    ],
    shoreEndLeases: [
      {
        landingPoint: "Bude — Crooklets Beach (Cornwall, UK)",
        coordinates: "50°50'06\"N, 04°33'14\"W",
        country: "UK",
        landlordAuthority: "The Crown Estate (TCE)",
        concessionRef: "TCE-MAR-SW-1984/009",
        beachManholeId: "BMH-UK-BUD-01",
        ductLengthMeters: 380,
        seabed0to12NmKm: 31.0,
        annualRentEUR: 59000,
        bondHeldEUR: 1050000,
        bondInstrument: "Escrow Cash Deposit",
        releaseCondition: "TCE Deed of Surrender + Cornwall Council coastal defense seawall inspection.",
        terminationNoticeMonths: 6,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Sopelana / Bilbao (País Vasco, ES)",
        coordinates: "43°23'19\"N, 02°59'41\"W",
        country: "ES",
        landlordAuthority: "Demarcación de Costas del País Vasco (MITECO)",
        concessionRef: "DPMT-BI-1984/004",
        beachManholeId: "BMH-ES-BIO-04",
        ductLengthMeters: 260,
        seabed0to12NmKm: 24.5,
        annualRentEUR: 31000,
        bondHeldEUR: 570000,
        bondInstrument: "Bank Guarantee (Aval)",
        releaseCondition: "Acta de Reconocimiento Final Demarcación de Costas Bizkaia.",
        terminationNoticeMonths: 3,
        leaseStatus: "Active Liability",
      },
    ],
    permits: [
      {
        id: "PRM-UK-601",
        dossierRef: "MLA/2026/00548",
        name: "MMO Band 2 Marine Licence & Crown Estate Pre-Surrender Survey",
        jurisdiction: "UK",
        authority: "MMO / The Crown Estate",
        caseOfficerDept: "MMO Newcastle & TCE Marine Asset Team",
        status: "In Review",
        submittedDate: "2026-11-22",
        targetApprovalDate: "2027-03-08",
        estimatedLeadDays: 106,
        statutoryFeeEUR: 9400,
      },
      {
        id: "PRM-BSL-602",
        dossierRef: "GB00020115 / ES-MIT-2026-502",
        name: "Basel A1180 + A1190 PIC (44 Coaxial Repeaters + 65 km Bitumen DA Cable)",
        jurisdiction: "BASEL",
        authority: "UK Environment Agency (IWS) / MITECO Spain",
        caseOfficerDept: "IWS Export & MITECO Economía Circular",
        status: "In Review",
        submittedDate: "2026-12-01",
        targetApprovalDate: "2027-02-25",
        estimatedLeadDays: 86,
        statutoryFeeEUR: 4200,
        blockingReason: "GC-MS PAH coal-tar bitumen assay (78 mg/kg Benzo[a]pyrene confirmed on KP 0–65) & 11 active crossing notices underway.",
        unblockActionPlan:
          "Include KP 0–65 (310 t DA bitumen cable) inside Amber Notification GB00020115 under Entry A1190 / LoW 17 04 10* alongside 44 repeaters (A1180).",
      },
    ],
  },
];
