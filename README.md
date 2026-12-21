# OEC-IQ | PermitCopilot

**AI Regulatory Copilot, Shore-End Lease Liability Tracker & Transboundary Compliance Platform (Basel Convention / UNCLOS / ICPC)** built for **Oceanic Environmental Cables GmbH (OEC)**.

## Core Capabilities

1. **Permits & Liabilities Tracker**
   - Portfolio KPIs covering active EEZ & Basel permits, transferred financial bonds (€7.66M across 13 Beach Manholes), average EEZ approval lead times (`ES`, `IT`, `FR`, `UK`, `GR`), and proactive **Vessel Delay Risk (<30 days)** detection for recovery vessel **C/S Elli F** (>€35,000/day standby exposure).
   - Interactive filterable matrix with 5-gate decommissioning progress bars (*Desktop Study → EIA → Marine Licence → Basel Notification → Ready for Elli F*).

2. **PermitCopilot AI (Hybrid RAG with Verbatim Citations)**
   - **Mode 1 (Default, Zero-Config):** Local Hybrid BM25 + Maritime Legal Semantic Expander returning structured legal determinations and highlighted verbatim statutory excerpts (`BASEL`, `MITECO/SIRA`, `MASE/VIncA`, `PREMAR/Loi sur l'Eau`, `MMO/Crown Estate`, `YPEN/EUA`, `UNCLOS Art. 79 / ICPC Rec. No. 1`).
   - **Mode 2 (Optional Cloud LLM):** Drop-in Gemini (`gemini-2.5-flash`) or OpenAI (`gpt-4o-mini`) API key in `RAG Settings` for full generative synthesis grounded on the exact same cited clauses.

3. **Permit & Desktop Study Pack Generator**
   - Guided campaign parameter builder generating a critical-path **Regulatory Gantt Chart**, **Competent Authorities Matrix**, **Mandatory Compliance Checklist**, and **Desktop Study (DTS) Skeleton** exportable in **Markdown (`.md`)** and **Print-ready PDF**.

## Tech Stack
- **Next.js 15 (App Router)** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (Radix Primitives) + **Lucide Icons**

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
