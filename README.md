# OEC-IQ | PermitCopilot (v3.0 Foundry Ops)

**AI Regulatory Copilot, Shore-End Lease Liability Ledger, Subsea RPL Engineering & Transboundary Basel Compliance Platform** built for **Oceanic Environmental Cables GmbH (OEC)**.

## Operational Capabilities

1. **Permits, RPL & Demurrage Stress-Test Matrix**
   - **C/S Elli F Dispatch & Demurrage Desk:** Real-time vessel delay risk monitor (<30 days) with interactive administrative slippage slider (€36,500/day charter burn) and one-click permit clearance simulation.
   - **5-KPI Executive Strip:** Active EEZ & Basel permits, assumed coastal bonds (€7.66M across 13 Beach Manholes), <30d vessel blockers, EEZ statutory lead-time benchmarks (`ES`, `IT`, `FR`, `UK`, `GR`), and **Cádiz R4 Circular Material Yield (€35.7M / 3,459 t Grade-A Copper)**.
   - **4-Tab Engineering & Legal Campaign Drawer:**
     - *Permits & Shore-End Bonds:* Official dossier numbers, case-officer departments, bottlenecks, and **Unblock Engineering Playbooks** (e.g., Phase-1 High-Seas >12 NM split operations).
     - *Route Position List (RPL) & Bathymetry:* Georeferenced KP segments (`0–12 NM Territorial Sea` vs. `12–200 NM EEZ` vs. `High Seas`), cable armor (`DA`, `SA`, `LWP`, `LW`), burial depth, and seabed constraints.
     - *ICPC Active Subsea Crossings:* Over-crossing vs. under-crossing HVDC interconnectors, fiber trunks, and gas pipelines with ±500 m to ±1,000 m cut-back buffers.
     - *Cádiz R4 Mass-Balance & Basel BOM:* Tonnage breakdown (Cu, galvanized steel, LDPE/HDPE, Pb/PAH, BeO repeater laser modules) and EU WSR financial guarantee sizing.

2. **NE Atlantic & Mediterranean Subsea GIS Plotter + Master Bond Ledger**
   - Interactive georeferenced SVG corridor map plotting all 6 out-of-service cable routes, 13 Beach Manholes, and OEC's **Cádiz R4 Recycling Hub**.
   - Consolidated **13-BMH Financial Surety & Foreshore Lease Ledger** detailing guarantee instruments (*Bank Aval*, *Escrow Cash*, *Parent Surety*), annual coastal rents (€496.5k/yr), and statutory release triggers (*TCE Deed of Surrender*, *PV de Récolement DDTM*, *Verbale di Riconsegna*, *Acta de Reconocimiento Final Costas*).

3. **PermitCopilot AI (Hybrid BM25 + Cloud LLM RAG)**
   - **13 Deep Statutory Clauses** covering Basel `A1180` (BeO/Pb repeaters), `A1190` (pre-1995 coal-tar bitumen PAH >50 mg/kg BaP), `B1115` (clean trunk cable), `DIWASS` Reg. 2024/1157, High-Seas vs. 12 NM origin rules, Spain `MITECO/SIRA/Customs DUA`, Italy `MASE VIncA / ISPRA D.M. 173/2016 / Capitaneria`, France `Loi sur l'Eau IOTA 4.1.2.0 / PREMAR / UXO`, UK `MMO Band 2 / Crown Estate 5-Step Surrender`, Greece `EUA Underwater Antiquities / YPEN EOM / Aigialos`, and `UNCLOS Art. 58, 79, 114 & ICPC Rec. No. 1–3`.
   - Split-screen **Cited Regulatory Sources** + **Full Statutory Corpus Browser** with term highlighting, match confidence, waste codes, and enforcement/bond forfeiture triggers.

4. **Permit & Desktop Study (DTS) Pack Builder**
   - Computes **0–12 NM Sovereign vs. >12 NM UNCLOS EEZ** tonnage split, **Cádiz R4 Circular Recovery Yield (€)**, **EU WSR Art. 6 Basel Financial Guarantee (`Aval Bancario` €)**, **C/S Elli F Operational Spread Days**, **Regulatory Critical-Path Gantt**, **Competent Authorities**, and **Mandatory Checklist** exportable to **`.md`** and **Print-ready PDF**.

## Tech Stack
- **Next.js 15 (App Router)** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (Radix UI) + **Lucide Icons**

## Quick Start

```bash
npm install
npm run dev
```
