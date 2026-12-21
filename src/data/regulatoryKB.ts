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
  keyRequirements: string[];
  keywords: string[];
  lastUpdated: string;
}

export interface PermitRecord {
  id: string;
  name: string;
  jurisdiction: Exclude<JurisdictionCode, "ICPC_UNCLOS">;
  authority: string;
  status: PermitStatus;
  submittedDate: string;
  targetApprovalDate: string;
  estimatedLeadDays: number;
  blockingReason?: string;
}

export interface ShoreEndLease {
  landingPoint: string;
  country: Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">;
  landlordAuthority: string;
  beachManholeId: string;
  annualRentEUR: number;
  bondHeldEUR: number;
  terminationNoticeMonths: number;
  leaseStatus: "Active Liability" | "Termination Notice Filed" | "Clearance Pending Inspection";
}

export interface DecommissioningCampaign {
  id: string;
  cableSystemName: string;
  codeName: string;
  formerOwner: string;
  routeSummary: string;
  countries: Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">[];
  lengthKm: number;
  repeaterCount: number;
  hasHazardousRepeaters: boolean;
  natura2000Overlap: boolean;
  offloadingPort: string;
  elliFMobilizationDate: string;
  daysUntilElliFWindow: number;
  dailyStandbyRateEUR: number;
  currentStage: PipelineStage;
  stageIndex: number; // 1..5
  overallStatus: PermitStatus;
  totalBondEUR: number;
  avgZEEApprovalDays: number;
  criticalAlert?: string;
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
    label: "Italy EEZ (MASE)",
    short: "IT",
    badgeClass: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
    avgApprovalDays: 84,
  },
  FR: {
    label: "France EEZ (DIRM / Prémar)",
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
    label: "Greece EEZ (YPEN / HCG)",
    short: "GR",
    badgeClass: "border-cyan-500/35 bg-cyan-500/12 text-cyan-300",
    avgApprovalDays: 72,
  },
  ICPC_UNCLOS: {
    label: "ICPC / UNCLOS",
    short: "UNCLOS/ICPC",
    badgeClass: "border-teal-500/35 bg-teal-500/12 text-teal-300",
    avgApprovalDays: 30,
  },
};

export const REGULATORY_KB: RegulatoryClause[] = [
  // 1. BASEL CONVENTION & EU WASTE SHIPMENT REGULATION
  {
    id: "BASEL-PIC-01",
    domain: "Transboundary Waste & Recycling (Cádiz)",
    jurisdiction: "BASEL",
    jurisdictionLabel: "Basel Convention & EU WSR (Reg. 1013/2006 & 2024/1157)",
    authority: "MITECO (Spain Import CA) & State of Dispatch Competent Authority",
    legalReference: "Basel Convention Art. 6 (Prior Informed Consent) & EU WSR Art. 4–9 (Notification VE/VI)",
    title: "Prior Informed Consent (PIC) for Submarine Repeaters & Amplifiers Shipped to Cádiz",
    summary:
      "Submarine repeaters, branching units (BUs), and equalizers recovered outside Spanish territorial waters and landed or transshipped to OEC's Cádiz recycling plant trigger Prior Informed Consent (Annex IA Notification + Annex IB Movement Document) whenever hazardous constituents are present.",
    verbatimExcerpt:
      "Under Article 6 of the Basel Convention and Article 4 of Regulation (EC) No 1013/2006, prior written notification and consent (PIC) are mandatory for shipments of Amber-listed submarine repeaters classified under Basel Entry A1180 (EU LoW 16 02 13* / 16 02 15*). Notification dossiers must include a financial guarantee calculated per ton of hazardous assembly, a binding recovery contract with the authorized Cádiz R4/R5 facility (Junta de Andalucía), and explicit transit consent from every coastal State whose territorial sea is transited prior to offloading.",
    leadTimeDays: "60–90 days (30-day statutory tacit/written window post-acknowledgement by MITECO)",
    keyRequirements: [
      "Annex IA Notification Document + Annex IB Movement Document signed by State of Dispatch and MITECO (Subdirección General de Economía Circular)",
      "Basel Financial Guarantee (Aval Bancario) covering repatriation & alternative recovery costs, released only upon Annex IB Block 19 Certificate of Final Recovery (R4/R5)",
      "Segregation onboard C/S Elli F: repeaters/BUs stored in UN-certified sealed steel cradles separate from Green-listed trunk cable",
      "OEM BOM declaration screening for Beryllium Oxide (BeO) ceramic heat sinks, PCB dielectric oils (Y10), lead solder (Y31), or SF6/mercury relays",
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
      "y31",
      "y45",
      "shipment",
    ],
    lastUpdated: "2026-10-15",
  },
  {
    id: "BASEL-CLASS-02",
    domain: "Transboundary Waste & Recycling (Cádiz)",
    jurisdiction: "BASEL",
    jurisdictionLabel: "Basel Convention Annex VIII / Annex IX",
    authority: "EU Competent Authorities & Junta de Andalucía (GICA)",
    legalReference: "Basel Annex IX Entry B1115 vs. Annex VIII Entry A1180 & OECD Decision C(2001)107/FINAL",
    title: "Classification Split: Green-List Unrepeatered Trunk Cable (B1115) vs. Repeatered Assemblies (A1180)",
    summary:
      "Clean armored polyethylene/copper/steel telecommunication cable qualifies for Green-List Annex VII procedure (B1115) ONLY if repeaters are severed offshore or certified free of Annex I hazardous substances; legacy bitumen/coal-tar impregnated jute armor requires PAH testing.",
    verbatimExcerpt:
      "Basel Annex IX Entry B1115 covers 'Waste metal cables coated or insulated with plastics, not included in list A1190, excluding those destined for Annex IVA operations or any other disposal operations involving uncontrolled thermal processes.' Within intra-EU shipments to Cádiz, clean LDPE/HDPE, steel-wire-armored, copper-conductor submarine cable stripped of repeaters moves under Article 18 (Annex VII Information Document) with an R4 metal/polymer recovery contract. Conversely, coal-tar/bitumen outer serving exceeding 50 mg/kg Benzo[a]pyrene or >0.1% PAH triggers A1190 / Amber Notification.",
    leadTimeDays: "10–15 days (Annex VII Green List) vs. 65+ days (A1190/A1180 Amber List)",
    keyRequirements: [
      "Pre-recovery core/serving chemical assay (PAH / coal-tar bitumen screening on pre-1995 cables; lead sheath screening on coaxial systems)",
      "Offshore cutting & logging protocol onboard C/S Elli F recording GPS splice-cut coordinates separating B1115 cable drums from A1180 repeater housings",
      "Signed Article 18 Annex VII document accompanying each vessel call or feeder container shipment into Cádiz Free Zone (Zona Franca)",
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
      "coaxial",
      "lead sheath",
      "classification",
      "cable vs repeaters",
      "waste code",
      "y-codes",
    ],
    lastUpdated: "2026-11-02",
  },
  {
    id: "BASEL-HIGHSEAS-03",
    domain: "Transboundary Waste & Recycling (Cádiz)",
    jurisdiction: "BASEL",
    jurisdictionLabel: "Basel Convention Art. 1(1) / Flag-State & Port-State Interface",
    authority: "MITECO (Spain) & Flag State Maritime Administration of C/S Elli F",
    legalReference: "Basel Art. 2(3), Art. 4(2)(d) & EU WSR Art. 2(35)(g) — Waste Generated Aboard / Recovered Beyond National Jurisdiction",
    title: "High Seas / International Waters Recovery Landed Directly at Port of Cádiz",
    summary:
      "Distinguishes cables recovered on the High Seas / Continental Shelf beyond 12 NM landed directly by the recovery vessel C/S Elli F in Cádiz from cables recovered in another State's Territorial Sea (0–12 NM) or transshipped via an intermediate port.",
    verbatimExcerpt:
      "Where out-of-service submarine cable segments are lifted by the recovery vessel directly from areas beyond the 12 NM territorial sea and transported without intermediate port offloading directly to the Port of Cádiz by the same recovery vessel, Spain (MITECO) exercises jurisdiction as State of First Landing. However, any segment recovered within a foreign State's 12 NM Territorial Sea (e.g., Italian Sicily shore-end or French territorial waters) constitutes waste originating under that coastal State's jurisdiction, mandating bilateral State-of-Dispatch PIC notification prior to departure toward Cádiz.",
    leadTimeDays: "25 days (Direct High-Seas Landing Declaration) / 75 days (Foreign 12 NM Territorial Sea PIC)",
    keyRequirements: [
      "AIS tracklog & Daily Recovery Log signed by C/S Elli F Master certifying exact KP segments lifted inside vs. outside 12 NM territorial baseline",
      "Separate hold manifest distinguishing Foreign Territorial Sea segments from High-Seas / EEZ segments",
      "Advance MARPOL / Single Maritime Window (DUEPort) waste & cargo declaration 72h prior to Cádiz pilot boarding",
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
      "port of cadiz",
    ],
    lastUpdated: "2026-09-28",
  },

  // 2. SPAIN EEZ & CADIZ PORT / ANDALUSIA
  {
    id: "ES-MITECO-01",
    domain: "Spain EEZ & Cádiz Offloading",
    jurisdiction: "ES",
    jurisdictionLabel: "Spain EEZ & Territorial Sea",
    authority: "MITECO (Dirección General de la Costa y el Mar) & MITMA (Capitanía Marítima)",
    legalReference: "Ley 41/2010 de Protección del Medio Marino & Ley 22/1988 de Costas (Art. 64–79)",
    title: "MITECO Marine Compatibility Report & DPMT Concession Extinguishment (Spain)",
    summary:
      "Any submarine cable recovery within Spain's Territorial Sea or EEZ requires a Favorable Marine Strategy Compatibility Report (Informe de Compatibilidad con las Estrategias Marinas) from MITECO and extinguishment of the Dominio Público Marítimo-Terrestre (DPMT) concession.",
    verbatimExcerpt:
      "Pursuant to Ley 41/2010 and Real Decreto 79/2019, physical extraction of out-of-service submarine cables from the Spanish seabed requires prior issuance of an Informe de Compatibilidad con las Estrategias Marinas by MITECO. For shore-end removals crossing the Dominio Público Marítimo-Terrestre (DPMT), the concessionaire (OEC by subrogation) must execute the decommissioning plan approved under Article 79 of Ley 22/1988 de Costas, including Posidonia oceanica acoustic mapping (0–40m bathymetry) before release of the DPMT administrative bond (fianza definitiva).",
    leadTimeDays: "55–75 days",
    keyRequirements: [
      "Informe de Compatibilidad con las Estrategias Marinas (RD 79/2019) covering noise, turbidity, and benthic habitat disturbance",
      "Posidonia oceanica & Cymodocea nodosa ROV survey (0–45 m depth); zero grapnel dragging allowed inside seagrass meadows",
      "Capitanía Marítima Maritime Safety Authorization + Notice to Mariners (Avisos a los Navegantes - IHM Cádiz) 15 days pre-ops",
      "DPMT Concession Extinguishment Inspection (Acta de Reconocimiento Final) to release transferred Spanish coastal bond",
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
    ],
    lastUpdated: "2026-10-20",
  },
  {
    id: "ES-CADIZ-02",
    domain: "Spain EEZ & Cádiz Offloading",
    jurisdiction: "ES",
    jurisdictionLabel: "Port of Cádiz & Junta de Andalucía",
    authority: "Autoridad Portuaria de la Bahía de Cádiz (APBC) & Junta de Andalucía (Consejería de Sostenibilidad)",
    legalReference: "Ley 7/2022 de Residuos y Suelos Contaminados & Decreto 73/2012 (Andalucía) — Plataforma SIRA",
    title: "Port of Cádiz Offloading & Andalusian Industrial Waste Traceability (SIRA / DI)",
    summary:
      "Governs offloading of recovered submarine cables and repeaters from C/S Elli F at APBC Cádiz quays and mandatory electronic waste tracking (Documento de Identificación - DI) into OEC's Cádiz processing plant.",
    verbatimExcerpt:
      "All submarine cable and repeater consignments discharged at the Port of Cádiz (APBC - Muelle de la Zona Franca / Cabezuela) for R4/R5 recycling in Andalusia must be registered in the regional SIRA platform (Sistema de Información de Residuos de Andalucía) under Ley 7/2022. Prior Notification (Notificación Previa de Traslado - NT) must be filed 10 calendar days before offloading for hazardous fractions (LER 16 02 13* / 17 04 10*), accompanied by an electronic Documento de Identificación (DI) linking quay weighbridge tickets to the authorized GICA treatment license.",
    leadTimeDays: "10–14 days (Port & SIRA Pre-Notification)",
    keyRequirements: [
      "10-day advance Notificación Previa (NT) in Andalusian SIRA / national eSIR registry for LER 16 02 13* and 17 04 10*",
      "APBC Port Operations & Quay Load Plan (spools, continuous pan-loading or modular repeater containers) + Customs T1/T2L status verification",
      "Certified weighbridge reconciliation within 48 hours of C/S Elli F discharge to close Annex VII / Annex IB mass balance",
    ],
    keywords: [
      "cadiz",
      "andalusia",
      "andalucia",
      "apbc",
      "sira",
      "esir",
      "ley 7/2022",
      "offloading",
      "port of cadiz",
      "gica",
      "ler 17 04 11",
      "ler 16 02 13",
      "discharge",
    ],
    lastUpdated: "2026-11-10",
  },

  // 3. ITALY EEZ (MASE / CAPITANERIA / NATURA 2000)
  {
    id: "IT-MASE-01",
    domain: "Italy EEZ & Mediterranean Natura 2000",
    jurisdiction: "IT",
    jurisdictionLabel: "Italy Territorial Sea & Ecological Protection Zone / EEZ",
    authority: "MASE (Ministero dell'Ambiente e della Sicurezza Energetica) & Capitaneria di Porto",
    legalReference: "D.Lgs. 152/2006 (Codice dell'Ambiente), Codice della Navigazione Art. 36 & DPR 357/1997 (VIncA)",
    title: "MASE Environmental Clearance, VIncA (Natura 2000) & Capitaneria Ordinanza (Italy / Sicily)",
    summary:
      "Recovery in Italian waters (including Sicily landings at Mazara del Vallo, Catania, Palermo) requires VIncA screening for Mediterranean Natura 2000 sites, ISPRA sediment assessment if de-burial jetting is used, and a Capitaneria di Porto maritime safety ordinance.",
    verbatimExcerpt:
      "Decommissioning and seabed extraction of submarine cables within Italian maritime zones require a Valutazione di Incidenza Ambientale (VIncA - Level I Screening or Level II Appropriate Assessment under DPR 357/1997) submitted to MASE / Regional Competent Authority whenever the route intersects or lies within 2 km of a Natura 2000 ZSC/ZPS site (including Posidonia oceanica priority habitat 1120* or coralligenous reefs). Where hydraulic de-burial exceeds 0.5 m depth, sediment chemical characterization per D.M. 173/2016 (ISPRA protocol) is mandatory before the Capitaneria di Porto issues the Ordinanza di Sicurezza della Navigazione and Demanio Marittimo concession release.",
    leadTimeDays: "75–105 days (45 days standard + 45–60 days VIncA Natura 2000)",
    keyRequirements: [
      "VIncA (Valutazione di Incidenza Ambientale) Screening dossier covering Habitat 1120* (Posidonia oceanica) and marine mammals ( Pelagos Sanctuary / Strait of Sicily)",
      "ISPRA D.M. 173/2016 seabed sediment turbidity & contaminant dispersion note if ROV water-jet de-burial is required",
      "Soprintendenza Archeologia Subacquea clearance for grapnel/PLGR operations on historic Sicilian shelf routes",
      "Capitaneria di Porto Ordinanza (30 days prior) + Agenzia delle Dogane export/dispatch clearance for waste repeaters leaving Italian 12 NM waters",
    ],
    keywords: [
      "italy",
      "sicily",
      "mase",
      "capitaneria",
      "capitaneria di porto",
      "vinca",
      "natura 2000",
      "ispra",
      "mazara",
      "catania",
      "palermo",
      "posidonia",
      "demanio marittimo",
      "italian eez",
    ],
    lastUpdated: "2026-10-08",
  },

  // 4. FRANCE EEZ (PREFECTURE MARITIME / DIRM / LOI SUR L'EAU)
  {
    id: "FR-PREMAR-01",
    domain: "France EEZ & Shore-End (DPM / Loi sur l'Eau)",
    jurisdiction: "FR",
    jurisdictionLabel: "France Territorial Sea (DPM) & EEZ",
    authority: "Préfecture Maritime (Méditerranée / Atlantique), DDTM / DIRM & OFB",
    legalReference: "Code de l'Environnement Art. L.214-1 à L.214-6 (Loi sur l'Eau - Rubrique 4.1.2.0 / 4.1.3.0), CGPPP Art. L.2124-1 & Ordonnance n°2016-1687",
    title: "Dossier Loi sur l'Eau, DPM Concession Termination & Préfecture Maritime Activity Declaration (France)",
    summary:
      "Removing a shore-end cable and restoring/plugging a Beach Manhole (Chambre d'Atterrissement) on the French Domaine Public Maritime (DPM) requires a Loi sur l'Eau filing, Natura 2000 Evaluation des Incidences (EIN), and Préfecture Maritime authorization.",
    verbatimExcerpt:
      "En application des articles L.214-1 et R.214-1 du Code de l'Environnement (Loi sur l'Eau) et du Code Général de la Propriété des Personnes Publiques (CGPPP), le retrait d'un câble sous-marin et la remise en état de la chambre d'atterrissement (Beach Manhole) sur le Domaine Public Maritime (DPM) sont subordonnés à un Dossier de Déclaration (ou Autorisation Environnementale) auprès de la DDTM/DIRM, complété d'une Évaluation des Incidences Natura 2000 (EIN - Art. R.414-19). Dans la ZEE au-delà des 12 milles, l'Ordonnance n°2016-1687 impose une autorisation unique du Préfet Maritime compétent (Toulon ou Brest) au moins 90 jours avant l'intervention du navire récupérateur.",
    leadTimeDays: "60–90 days (2-month statutory instruction under Loi sur l'Eau Déclaration; 4+ months if Autorisation)",
    keyRequirements: [
      "Dossier Loi sur l'Eau (DDTM) + Évaluation des Incidences Natura 2000 (EIN) validated by Office Français de la Biodiversité (OFB) for Parc Marin / ZNIEFF zones",
      "Arrêté Préfectoral ending the Concession d'Utilisation du DPM (Art. R.2124-1 CGPPP) after Beach Manhole (BMH) duct grouting & topographic beach restoration",
      "Préfecture Maritime (PREMAR) Maritime Operations Authorization + AVURNAV broadcast request 21 days prior to C/S Elli F arrival",
      "Biocenosis protection protocol: strictly zero anchoring or grapnel runs inside Posidonia oceanica (Arrêté Préfectoral PREMAR Méditerranée 123/2019)",
    ],
    keywords: [
      "france",
      "french",
      "prefecture maritime",
      "premar",
      "dirm",
      "ddtm",
      "loi sur l'eau",
      "dpm",
      "domaine public maritime",
      "beach manhole",
      "shore-end",
      "marseille",
      "brest",
      "ofb",
      "natura 2000",
    ],
    lastUpdated: "2026-10-29",
  },

  // 5. UNITED KINGDOM EEZ (MMO MARINE LICENCE & CROWN ESTATE)
  {
    id: "UK-MMO-TCE-01",
    domain: "UK EEZ & Crown Estate Seabed Lease",
    jurisdiction: "UK",
    jurisdictionLabel: "United Kingdom Territorial Waters (0–12 NM) & UK EEZ",
    authority: "Marine Management Organisation (MMO) & The Crown Estate (TCE)",
    legalReference: "Marine and Coastal Access Act 2009 (MCAA Part 4, s.66) & Crown Estate Act 1961",
    title: "MMO Marine Licence for Cable Removal & Crown Estate Seabed Lease Surrender (UK)",
    summary:
      "Whereas laying a telecom cable in the UK EEZ beyond 12 NM enjoys certain exemptions, active seabed de-burial/removal within 0–12 NM (and deposit/jetting disturbances) requires an MMO Marine Licence and formal Deed of Surrender with The Crown Estate to stop annual rent and release decommissioning bonds.",
    verbatimExcerpt:
      "Under Part 4, Section 66 of the Marine and Coastal Access Act 2009 (MCAA), using a vehicle or vessel to remove substances or objects from the seabed within the UK Marine Licensing Area (0–12 NM, and prescribed jetting/deposit activities offshore) requires a Band 2 MMO Marine Licence (supported by a Marine Conservation Zone [MCZ] & Habitats Regulations Assessment [HRA] where intersecting SAC/SPA sites). Concurrently, termination of ongoing seabed rent and release of security bonds held by The Crown Estate require a Deed of Surrender: the tenant must submit an MMO-compliant Post-Recovery As-Left Survey (bathymetry/magnetometer proving zero exposed cable ends >0.6 m burial depth at cut points), BMH duct sealing certificate, and settle final apportioned rent.",
    leadTimeDays: "90–110 days (MMO Band 2 statutory target: 13 weeks)",
    keyRequirements: [
      "Step 1 — Pre-Application Decommissioning Plan submitted to The Crown Estate (TCE Marine Consents Manager) serving contractual 6-month / negotiated surrender notice",
      "Step 2 — MMO Band 2 Marine Licence Application (MCAA 2009) + HRA / MCZ Assessment (Natural England / JNCC consultation, 28-day statutory window)",
      "Step 3 — Local Planning Authority / Environment Agency Flood Defence Consent if excavating Beach Manhole within coastal defense sea walls (Cornwall / Kent)",
      "Step 4 — Post-Recovery As-Left Survey (side-scan sonar + magnetometer of cut-and-buried stub ends) & UXO clearance log delivered to TCE & Kingfisher (KIS-ORCA) chart update",
      "Step 5 — Execution of TCE Deed of Surrender & formal release of Escrow / Parent Company Financial Bond",
    ],
    keywords: [
      "uk",
      "united kingdom",
      "mmo",
      "marine licence",
      "crown estate",
      "tce",
      "surrender",
      "deed of surrender",
      "terminate",
      "shore-end lease",
      "mcaa 2009",
      "cornwall",
      "porthcurno",
      "bude",
      "kingfisher",
      "kis-orca",
      "bond",
    ],
    lastUpdated: "2026-11-14",
  },

  // 6. GREECE EEZ (YPEN / HELLENIC COAST GUARD)
  {
    id: "GR-YPEN-01",
    domain: "Greece EEZ & Aegean/Ionian Archipelagic Waters",
    jurisdiction: "GR",
    jurisdictionLabel: "Greece Territorial Sea & EEZ",
    authority: "YPEN (Ministry of Environment & Energy), Ephorate of Underwater Antiquities (EUA) & Hellenic Coast Guard",
    legalReference: "Greek Law 4014/2011 (Environmental Licensing), Law 4858/2021 (Antiquities Protection) & HCG Port Regulations",
    title: "YPEN Environmental Terms Exemption/Approval, Underwater Antiquities Clearance & HCG Permit (Greece)",
    summary:
      "Submarine cable recovery in Greek waters (Crete, Attica, Ionian islands) hinges on mandatory clearance from the Ephorate of Underwater Antiquities (Ministry of Culture), YPEN environmental screening (Natura 2000 / Posidonia), and Hellenic Coast Guard / Hydrographic Service (HNHS) operational approval.",
    verbatimExcerpt:
      "Under Greek Law 4014/2011 and Law 4858/2021 (Art. 15), no seabed intervention or submarine cable recovery may proceed within Greek territorial waters or continental shelf without prior written clearance from the Ephorate of Underwater Antiquities (Eforate Enalion Archaiotiton - EUA), which frequently mandates an onboard certified marine archaeologist or ROV live video review. Environmental Special Ecological Assessment (EOM) applies under YPEN jurisdiction for Natura 2000 marine zones, followed by a Hellenic Coast Guard (Limenarcheio) Navigation Work Permit and Hellenic Navy Hydrographic Service (HNHS) NAVTEX issuance at least 15 days prior to C/S Elli F mobilization.",
    leadTimeDays: "65–85 days (EUA archaeological review is the primary critical-path gate)",
    keyRequirements: [
      "Ephorate of Underwater Antiquities (EUA) route coordinate clearance + commitment to embark an EUA observer onboard C/S Elli F if operating <100 m depth",
      "YPEN Environmental Screening / Special Ecological Assessment (EOM) for Crete / Ionian Natura 2000 sites",
      "Hellenic Navy Hydrographic Service (HNHS) & Ministry of National Defence foreign-flag vessel work clearance + NAVTEX notice",
      "Greek Ministry of Environment Transboundary Waste Dispatch Consent (Basel PIC) for repeaters recovered inside Greek 6/12 NM territorial waters bound for Cádiz",
    ],
    keywords: [
      "greece",
      "greek",
      "ypen",
      "hellenic coast guard",
      "crete",
      "chania",
      "heraklion",
      "antiquities",
      "archaeology",
      "eua",
      "hnhs",
      "navtex",
      "ionian",
      "aegean",
    ],
    lastUpdated: "2026-10-19",
  },

  // 7. ICPC RECOMMENDATIONS & UNCLOS ARTICLE 79
  {
    id: "ICPC-UNCLOS-01",
    domain: "International Law & ICPC Best Practices",
    jurisdiction: "ICPC_UNCLOS",
    jurisdictionLabel: "UNCLOS (1982) & ICPC Recommendations",
    authority: "International Cable Protection Committee (ICPC) & Coastal/Flag States under UNCLOS",
    legalReference: "UNCLOS Articles 58, 79 & 112–115; ICPC Recommendation No. 1 (Issue 13B — Management of Out-of-Service Submarine Cables)",
    title: "UNCLOS Article 79 EEZ Rights & ICPC Recommendation No. 1 (Out-of-Service Cable Recovery & Crossing Clearance)",
    summary:
      "Establishes the freedom to maintain and recover submarine cables in the EEZ/Continental Shelf without arbitrary coastal State obstruction, while setting strict crossing-clearance rules (500 m exclusion / crossing agreements with active cables and pipelines).",
    verbatimExcerpt:
      "Under UNCLOS Articles 58(1) and 79(1)–(3), all States and their authorized operators enjoy the freedom to lay, maintain, and recover out-of-service submarine cables in the Exclusive Economic Zone and on the Continental Shelf; coastal States may adopt reasonable measures solely for the prevention, reduction, and control of pollution, and may not impose arbitrary transit taxes or duplicative construction permits beyond 12 NM. Per ICPC Recommendation No. 1 (Out-of-Service Cables) and Recommendation No. 2/3 (Cable Crossings), prior to cutting or recovering an out-of-service cable that crosses underneath or within 500 m of an active telecom or HVDC power cable, the recovery operator must serve formal 30-to-60-day Crossing Decommissioning Notices to active asset owners, typically leaving a safely buried safety bridge (500 m each side of active asset crossing) with sealed, buried cut ends.",
    leadTimeDays: "30–60 days (Active Cable & Pipeline Crossing Non-Objection Notices)",
    keyRequirements: [
      "UNCLOS Art. 79(3) & Art. 58 legal basis invocation when challenging non-environmental coastal State permitting creep beyond 12 NM territorial waters",
      "ICPC Rec. No. 1 Risk Benefit Matrix justifying recovery vs. leave-in-situ (seabed clearance for future fiber/offshore wind corridors, circular metal recovery, zero pollution)",
      "Active Cable & Pipeline Crossing Notices (30–60 days advance notice to crossing owners; minimum 500 m cut-back buffer from over-crossing live HVDC/fiber systems)",
      "Post-recovery chart updates filed with UKHO, SHOM, IHM (Cádiz), IIM (Genoa), and HNHS to remove recovered routes from admiralty charts",
    ],
    keywords: [
      "icpc",
      "unclos",
      "article 79",
      "art 79",
      "recommendation no 1",
      "out-of-service",
      "crossing",
      "active cable",
      "500m",
      "eez freedom",
      "continental shelf",
      "chart update",
      "ukho",
      "shom",
    ],
    lastUpdated: "2026-11-05",
  },
];

export const ACTIVE_CAMPAIGNS: DecommissioningCampaign[] = [
  {
    id: "CMP-2026-01",
    cableSystemName: "MED-LINK III (Sicily–Cádiz Trunk)",
    codeName: "OP-TYRRHENIAN",
    formerOwner: "EuroTel Subsea S.p.A.",
    routeSummary: "Mazara del Vallo (IT) → Strait of Sicily → Alboran Sea → Cádiz (ES)",
    countries: ["IT", "ES"],
    lengthKm: 1840,
    repeaterCount: 28,
    hasHazardousRepeaters: true,
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca)",
    elliFMobilizationDate: "2027-01-08",
    daysUntilElliFWindow: 19,
    dailyStandbyRateEUR: 36500,
    currentStage: "Basel Notification",
    stageIndex: 4,
    overallStatus: "Blocked",
    totalBondEUR: 1450000,
    avgZEEApprovalDays: 78,
    criticalAlert:
      "CRITICAL VESSEL DELAY RISK (19d to Elli F window): Italian State-of-Dispatch Basel PIC consent for 28 A1180 repeaters delayed pending BeO heat-sink declaration & VIncA addendum at Mazara shore-end.",
    shoreEndLeases: [
      {
        landingPoint: "Mazara del Vallo (Sicily)",
        country: "IT",
        landlordAuthority: "Demanio Marittimo Sicilia / Capitaneria Mazara",
        beachManholeId: "BMH-IT-MZR-02",
        annualRentEUR: 42000,
        bondHeldEUR: 850000,
        terminationNoticeMonths: 6,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Conil / Cádiz Approach",
        country: "ES",
        landlordAuthority: "MITECO Demarcación de Costas Andalucía-Atlántico",
        beachManholeId: "BMH-ES-CNL-01",
        annualRentEUR: 29500,
        bondHeldEUR: 600000,
        terminationNoticeMonths: 3,
        leaseStatus: "Termination Notice Filed",
      },
    ],
    permits: [
      {
        id: "PRM-IT-101",
        name: "MASE VIncA Level I/II (Posidonia Habitat 1120*)",
        jurisdiction: "IT",
        authority: "MASE / Regione Siciliana",
        status: "Missing EIA",
        submittedDate: "2026-10-04",
        targetApprovalDate: "2027-01-04",
        estimatedLeadDays: 92,
        blockingReason: "Supplemental Posidonia ROV bathymetry requested (0–38 m KP 0.4–3.2).",
      },
      {
        id: "PRM-BSL-102",
        name: "Basel Annex IA PIC Notification (IT → ES Cádiz, 28 Repeaters A1180)",
        jurisdiction: "BASEL",
        authority: "MASE Dispatch CA / MITECO Import CA",
        status: "Blocked",
        submittedDate: "2026-10-18",
        targetApprovalDate: "2027-01-06",
        estimatedLeadDays: 80,
        blockingReason: "Awaiting OEM Beryllium Oxide (BeO) mass sheet & bank guarantee counter-signature.",
      },
      {
        id: "PRM-ES-103",
        name: "MITECO Marine Strategy Compatibility & APBC Cádiz Offload",
        jurisdiction: "ES",
        authority: "MITECO / APBC Cádiz",
        status: "Approved",
        submittedDate: "2026-09-12",
        targetApprovalDate: "2026-11-15",
        estimatedLeadDays: 64,
      },
    ],
  },
  {
    id: "CMP-2026-02",
    cableSystemName: "CELTIC-WAVE 1 (Cornwall–Brest–Santander)",
    codeName: "OP-ATLANTIC-ARC",
    formerOwner: "Britannia Global Crossing Ltd.",
    routeSummary: "Porthcurno (UK) → Brest Approach (FR) → Santander (ES)",
    countries: ["UK", "FR", "ES"],
    lengthKm: 1120,
    repeaterCount: 16,
    hasHazardousRepeaters: true,
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca)",
    elliFMobilizationDate: "2027-01-16",
    daysUntilElliFWindow: 27,
    dailyStandbyRateEUR: 36500,
    currentStage: "Marine Licence",
    stageIndex: 3,
    overallStatus: "In Review",
    totalBondEUR: 2180000,
    avgZEEApprovalDays: 88,
    criticalAlert:
      "HIGH VESSEL DELAY RISK (27d to Elli F window): MMO Band 2 Marine Licence & Natural England HRA consultation open until Jan 11; £1.1M Crown Estate escrow bond locked until Deed of Surrender.",
    shoreEndLeases: [
      {
        landingPoint: "Porthcurno (Cornwall)",
        country: "UK",
        landlordAuthority: "The Crown Estate (TCE) & Cornwall Council",
        beachManholeId: "BMH-UK-PTC-04",
        annualRentEUR: 68000,
        bondHeldEUR: 1280000,
        terminationNoticeMonths: 6,
        leaseStatus: "Termination Notice Filed",
      },
      {
        landingPoint: "Plouzané / Brest",
        country: "FR",
        landlordAuthority: "DDTM Finistère (DPM)",
        beachManholeId: "BMH-FR-BRS-02",
        annualRentEUR: 34000,
        bondHeldEUR: 520000,
        terminationNoticeMonths: 4,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Santander (El Sardinero N.)",
        country: "ES",
        landlordAuthority: "Demarcación de Costas Cantabria",
        beachManholeId: "BMH-ES-SDR-01",
        annualRentEUR: 24000,
        bondHeldEUR: 380000,
        terminationNoticeMonths: 3,
        leaseStatus: "Clearance Pending Inspection",
      },
    ],
    permits: [
      {
        id: "PRM-UK-201",
        name: "MMO Band 2 Marine Licence & MCZ/HRA Assessment",
        jurisdiction: "UK",
        authority: "Marine Management Organisation (MMO)",
        status: "In Review",
        submittedDate: "2026-09-29",
        targetApprovalDate: "2027-01-12",
        estimatedLeadDays: 105,
        blockingReason: "Natural England 28-day statutory HRA review on Land's End SAC.",
      },
      {
        id: "PRM-FR-202",
        name: "Dossier Loi sur l'Eau & PREMAR Atlantique Authorization",
        jurisdiction: "FR",
        authority: "DDTM 29 / Préfecture Maritime Atlantique",
        status: "Approved",
        submittedDate: "2026-09-10",
        targetApprovalDate: "2026-11-28",
        estimatedLeadDays: 79,
      },
      {
        id: "PRM-BSL-203",
        name: "UK Environment Agency → MITECO Basel PIC (16 Repeaters A1180)",
        jurisdiction: "BASEL",
        authority: "UK EA / MITECO Spain",
        status: "In Review",
        submittedDate: "2026-10-25",
        targetApprovalDate: "2027-01-10",
        estimatedLeadDays: 77,
      },
    ],
  },
  {
    id: "CMP-2026-03",
    cableSystemName: "AEGEAN-CROWN (Crete–Otranto Festoon)",
    codeName: "OP-IONIAN-BRIDGE",
    formerOwner: "HellasMed Fiber SA",
    routeSummary: "Chania, Crete (GR) → Ionian Basin → Otranto (IT)",
    countries: ["GR", "IT"],
    lengthKm: 960,
    repeaterCount: 12,
    hasHazardousRepeaters: true,
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca)",
    elliFMobilizationDate: "2027-01-14",
    daysUntilElliFWindow: 25,
    dailyStandbyRateEUR: 36500,
    currentStage: "EIA",
    stageIndex: 2,
    overallStatus: "Missing EIA",
    totalBondEUR: 940000,
    avgZEEApprovalDays: 79,
    criticalAlert:
      "VESSEL DELAY RISK (25d to Elli F window): Greek Ephorate of Underwater Antiquities (EUA) & YPEN Special Ecological Assessment (EOM) incomplete for Chania 0–60 m corridor.",
    shoreEndLeases: [
      {
        landingPoint: "Chania (Crete)",
        country: "GR",
        landlordAuthority: "Hellenic Public Properties Co. (ETAD) / HCG Chania",
        beachManholeId: "BMH-GR-CHQ-01",
        annualRentEUR: 31000,
        bondHeldEUR: 490000,
        terminationNoticeMonths: 4,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Otranto (Puglia)",
        country: "IT",
        landlordAuthority: "Capitaneria di Porto Gallipoli / Regione Puglia",
        beachManholeId: "BMH-IT-OTR-03",
        annualRentEUR: 27000,
        bondHeldEUR: 450000,
        terminationNoticeMonths: 6,
        leaseStatus: "Active Liability",
      },
    ],
    permits: [
      {
        id: "PRM-GR-301",
        name: "YPEN Special Ecological Assessment (EOM) & EUA Archaeology Clearance",
        jurisdiction: "GR",
        authority: "YPEN & Ephorate of Underwater Antiquities",
        status: "Missing EIA",
        submittedDate: "2026-10-28",
        targetApprovalDate: "2027-01-18",
        estimatedLeadDays: 82,
        blockingReason: "EUA requested side-scan sonar anomaly mosaic (KP 1.1–8.4) + EOM Natura 2000 filing.",
      },
      {
        id: "PRM-IT-302",
        name: "Capitaneria di Porto Otranto & MASE Screening",
        jurisdiction: "IT",
        authority: "MASE / Capitaneria Gallipoli",
        status: "In Review",
        submittedDate: "2026-10-15",
        targetApprovalDate: "2027-01-05",
        estimatedLeadDays: 82,
      },
    ],
  },
  {
    id: "CMP-2026-04",
    cableSystemName: "LIGURIA-EXPRESS (Marseille–Genoa Unrepeatered)",
    codeName: "OP-PELAGOS",
    formerOwner: "Azur Telecom SAS",
    routeSummary: "Marseille Prado (FR) → Pelagos Sanctuary → Genoa (IT)",
    countries: ["FR", "IT"],
    lengthKm: 415,
    repeaterCount: 0,
    hasHazardousRepeaters: false,
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca)",
    elliFMobilizationDate: "2027-02-18",
    daysUntilElliFWindow: 60,
    dailyStandbyRateEUR: 36500,
    currentStage: "Ready for Elli F",
    stageIndex: 5,
    overallStatus: "Approved",
    totalBondEUR: 790000,
    avgZEEApprovalDays: 74,
    shoreEndLeases: [
      {
        landingPoint: "Marseille (Plage du Prado)",
        country: "FR",
        landlordAuthority: "DDTM Bouches-du-Rhône / Ville de Marseille",
        beachManholeId: "BMH-FR-MRS-07",
        annualRentEUR: 48000,
        bondHeldEUR: 460000,
        terminationNoticeMonths: 3,
        leaseStatus: "Termination Notice Filed",
      },
      {
        landingPoint: "Genoa (Sturla)",
        country: "IT",
        landlordAuthority: "Autorità di Sistema Portuale Mar Ligure Occidentale",
        beachManholeId: "BMH-IT-GOA-02",
        annualRentEUR: 36000,
        bondHeldEUR: 330000,
        terminationNoticeMonths: 4,
        leaseStatus: "Clearance Pending Inspection",
      },
    ],
    permits: [
      {
        id: "PRM-FR-401",
        name: "DDTM 13 Loi sur l'Eau + Parc National des Calanques / OFB EIN",
        jurisdiction: "FR",
        authority: "DDTM 13 / PREMAR Méditerranée",
        status: "Approved",
        submittedDate: "2026-08-14",
        targetApprovalDate: "2026-11-04",
        estimatedLeadDays: 82,
      },
      {
        id: "PRM-IT-402",
        name: "MASE Pelagos Acoustic Protocol & Capitaneria Genova Ordinance",
        jurisdiction: "IT",
        authority: "MASE / Capitaneria di Porto Genova",
        status: "Approved",
        submittedDate: "2026-08-22",
        targetApprovalDate: "2026-11-12",
        estimatedLeadDays: 82,
      },
      {
        id: "PRM-BSL-403",
        name: "Basel Annex VII (Art. 18 Green-List B1115 Unrepeatered Cable → Cádiz)",
        jurisdiction: "BASEL",
        authority: "MITECO / Junta de Andalucía (SIRA)",
        status: "Approved",
        submittedDate: "2026-11-18",
        targetApprovalDate: "2026-11-30",
        estimatedLeadDays: 12,
      },
    ],
  },
  {
    id: "CMP-2026-05",
    cableSystemName: "IBERIA-BALEARIC 2 (Valencia–Mallorca–Barcelona)",
    codeName: "OP-BALEARES",
    formerOwner: "Mediterráneo Datos S.A.",
    routeSummary: "Valencia (ES) → Palma de Mallorca (ES) → Barcelona (ES)",
    countries: ["ES"],
    lengthKm: 630,
    repeaterCount: 6,
    hasHazardousRepeaters: false,
    natura2000Overlap: true,
    offloadingPort: "Cádiz (APBC Zona Franca)",
    elliFMobilizationDate: "2027-03-05",
    daysUntilElliFWindow: 75,
    dailyStandbyRateEUR: 36500,
    currentStage: "Ready for Elli F",
    stageIndex: 5,
    overallStatus: "Approved",
    totalBondEUR: 680000,
    avgZEEApprovalDays: 56,
    shoreEndLeases: [
      {
        landingPoint: "Palma de Mallorca (Ciudad Jardín)",
        country: "ES",
        landlordAuthority: "Demarcación de Costas Illes Balears",
        beachManholeId: "BMH-ES-PMI-03",
        annualRentEUR: 39000,
        bondHeldEUR: 380000,
        terminationNoticeMonths: 3,
        leaseStatus: "Termination Notice Filed",
      },
      {
        landingPoint: "Valencia (Malvarrosa N.)",
        country: "ES",
        landlordAuthority: "Demarcación de Costas Valencia",
        beachManholeId: "BMH-ES-VLC-02",
        annualRentEUR: 28000,
        bondHeldEUR: 300000,
        terminationNoticeMonths: 3,
        leaseStatus: "Clearance Pending Inspection",
      },
    ],
    permits: [
      {
        id: "PRM-ES-501",
        name: "MITECO Levantino-Balear Marine Strategy Compatibility Report",
        jurisdiction: "ES",
        authority: "MITECO (DG Costa y el Mar)",
        status: "Approved",
        submittedDate: "2026-09-02",
        targetApprovalDate: "2026-10-29",
        estimatedLeadDays: 57,
      },
      {
        id: "PRM-ES-502",
        name: "Domestic SIRA / eSIR Transfer Notification (Valencia/Balears → Cádiz Plant)",
        jurisdiction: "ES",
        authority: "Junta de Andalucía / Generalitat Valenciana",
        status: "Approved",
        submittedDate: "2026-11-10",
        targetApprovalDate: "2026-11-24",
        estimatedLeadDays: 14,
      },
    ],
  },
  {
    id: "CMP-2026-06",
    cableSystemName: "ANGLO-IBERIAN COAX (Bude–Bilbao Legacy Analog)",
    codeName: "OP-VINTAGE-COAX",
    formerOwner: "Mercury Maritime Comms PLC",
    routeSummary: "Bude, Cornwall (UK) → Bay of Biscay → Sopelana/Bilbao (ES)",
    countries: ["UK", "ES"],
    lengthKm: 890,
    repeaterCount: 44,
    hasHazardousRepeaters: true,
    natura2000Overlap: false,
    offloadingPort: "Cádiz (APBC Zona Franca)",
    elliFMobilizationDate: "2027-04-12",
    daysUntilElliFWindow: 113,
    dailyStandbyRateEUR: 36500,
    currentStage: "Desktop Study",
    stageIndex: 1,
    overallStatus: "In Review",
    totalBondEUR: 1620000,
    avgZEEApprovalDays: 86,
    shoreEndLeases: [
      {
        landingPoint: "Bude (Crooklets Beach, UK)",
        country: "UK",
        landlordAuthority: "The Crown Estate (TCE)",
        beachManholeId: "BMH-UK-BUD-01",
        annualRentEUR: 59000,
        bondHeldEUR: 1050000,
        terminationNoticeMonths: 6,
        leaseStatus: "Active Liability",
      },
      {
        landingPoint: "Sopelana (Bilbao, ES)",
        country: "ES",
        landlordAuthority: "Demarcación de Costas País Vasco",
        beachManholeId: "BMH-ES-BIO-04",
        annualRentEUR: 31000,
        bondHeldEUR: 570000,
        terminationNoticeMonths: 3,
        leaseStatus: "Active Liability",
      },
    ],
    permits: [
      {
        id: "PRM-UK-601",
        name: "MMO Marine Licence & Crown Estate Pre-Surrender Survey",
        jurisdiction: "UK",
        authority: "MMO / The Crown Estate",
        status: "In Review",
        submittedDate: "2026-11-22",
        targetApprovalDate: "2027-03-08",
        estimatedLeadDays: 106,
      },
      {
        id: "PRM-BSL-602",
        name: "Basel A1180/A1190 Notification (44 Coaxial Repeaters + Bitumen Outer Serving Assay)",
        jurisdiction: "BASEL",
        authority: "UK EA / MITECO Spain",
        status: "In Review",
        submittedDate: "2026-12-01",
        targetApprovalDate: "2027-02-25",
        estimatedLeadDays: 86,
        blockingReason: "PAH bitumen serving laboratory test & 11 active HVDC/fiber crossing notices underway.",
      },
    ],
  },
];
