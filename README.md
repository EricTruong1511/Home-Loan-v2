# Eric Home — Australian Home Loan Program Suite

Interactive Customer, Banker, and Broker home loan origination prototype plus synchronized executive program documentation for the Australian mortgage market.

**Live site:** [https://erictruong1511.github.io/Home-Loan-v2/](https://erictruong1511.github.io/Home-Loan-v2/)  
**Master Documentation Index:** [`docs/README.md`](./docs/README.md) (all **19 Program Documents** + importable BPMN 2.0 XML · Deloitte EVD / TOGAF 10 / BIAN 9.0 / ISO 20022 benchmarked)

## Workspace Modes

- **Customer Demo:** 6-stage interactive Home Loan Prototype (Explore → Apply → Assess & Verify → Setup & Get → Manage → Close), Unified Calculators (Borrowing Power & 8-State Stamp Duty · Rates & Splits · Offset Simulator), Pre-Approval, and Home Loan Documents & Letters
- **Banker Desk:** Pipeline & Saved Scenarios, Portfolio & APRA DTI ≥6x Cap Dashboard, Policy Controls Sandbox, and Documents & Letters
- **Program Docs (19):** Strategy & Commercial (6) · Design & Engineering (7) · Governance & Delivery (6), opening on the Deloitte-benchmarked Executive Proposal & Board Brief with live filtering and Markdown export

## Program Documentation Suite (19 Docs)

### Strategy & Commercial (6)
- [`docs/executive-proposal.md`](./docs/executive-proposal.md) — Board Brief (SCQA), Deloitte 10-dimension benchmark, Enterprise Value Map, 10 International Standards (TOGAF 10 · BIAN 9.0 · ISO 20022 · ISO 42001), Gate 0–4 funding, RFP rubric & ESG pillar
- [`docs/business-case.md`](./docs/business-case.md) — `$11.80M` 12-month CAPEX/OPEX ask, vendor run costs, unit economics, 3-scenario ROI/NPV & RBA sensitivity
- [`docs/product-and-credit-spec.md`](./docs/product-and-credit-spec.md) — 5 Eric Home loan products, APRA/HEM/DTI credit policy matrix, fees, broker commissions & draft DDO TMDs
- [`docs/market-research.md`](./docs/market-research.md) — AU home loan market landscape, 5-year market share trend (2021–2026 APRA MADIS & MFAA), Big 4/Macquarie FY26 & FY27 outlook
- [`docs/pain-points-and-solutions.md`](./docs/pain-points-and-solutions.md) — 24 researched AU pain points (6 Broker · 6 Banker & Credit · 6 Settlement & Servicing · 6 Borrower) & 8 solution bundles
- [`docs/platform-benchmark.md`](./docs/platform-benchmark.md) — Feature and policy comparison against Big-4 & global home loan origination platforms

### Design & Engineering (7)
- [`docs/capability-list.md`](./docs/capability-list.md) — 71 unique L3 lending capabilities across 6 L1 stages (`E.x`, `A.x`, `AV.x`, `S.x`, `CO.x`, `C.x`)
- [`docs/architecture.md`](./docs/architecture.md) — BIAN 9.0 aligned AU-sovereign target architecture (Sydney primary / Melbourne DR) & sequence flows
- [`docs/data-and-integration-spec.md`](./docs/data-and-integration-spec.md) — Canonical entities, LIXI 2.2 ↔ BIAN 9.0 mapping, AU partner APIs, ARS 223 & 4-wave migration
- [`docs/database-data-model.md`](./docs/database-data-model.md) — Conceptual ERD (6 BIAN domains), 14-table AU-sovereign PostgreSQL 16 schema, Firestore mapping & SQL DDL
- [`docs/non-functional-requirements.md`](./docs/non-functional-requirements.md) — 34 NFRs (Performance, Security, DR, Accessibility, AI Governance), SLO tiers & QA verification plan
- [`docs/bpmn-process.md`](./docs/bpmn-process.md) & [`docs/eric-home-loan-process.bpmn`](./docs/eric-home-loan-process.bpmn) — 6-lane BPMN 2.0 workflow covering all 30 AU regulatory obligations, e-Sign vs. Wet-Sign QC, Change of Name (BDM/PEXA) & servicing edge cases
- [`docs/design-system.md`](./docs/design-system.md) — Swiss Obsidian & Crimson design constitution — 14 color tokens, Deloitte Signal Green, 7-step chart ramp, A4 bank letterhead spec & WCAG 2.1 AA contrast matrix

### Governance & Delivery (6)
- [`docs/operating-model-and-governance.md`](./docs/operating-model-and-governance.md) — SteerCo charter, FAR Accountable Executives (`REG-23`), Credit DLA Tiers 1–4, RACI & BAU FTE ramp
- [`docs/compliance-and-legal.md`](./docs/compliance-and-legal.md) — 30 AU regulatory obligations across 8 frameworks, historical lessons, prototype audit & residual risks
- [`docs/privacy-and-ai-risk.md`](./docs/privacy-and-ai-risk.md) — OAIC Privacy Impact Assessment (APP 1.7–1.9, CDR 90-day purge, 0 TFN), CPS 234 threats & AI Model Risk cards
- [`docs/home-loan-documents.md`](./docs/home-loan-documents.md) — 25 required borrower documents (`DOC-01..25`), 12 outbound bank letters (`OB-01..12` incl. Wet-Sign) & 11 signable A4 contracts (`SIGN-01..11`)
- [`docs/delivery-roadmap.md`](./docs/delivery-roadmap.md) — 12-month phased roadmap (MVP → 30-Broker Pilot → National Scale), NFR exit gates, milestones & risks
- [`docs/go-live-and-change-plan.md`](./docs/go-live-and-change-plan.md) — 500-deal parity testing, pilot exit gates, training, 90-day parallel cutover & hypercare SLAs

## Local Development & Build

```bash
npm install --legacy-peer-deps
npm run dev
```

Build for GitHub Pages:

```bash
GITHUB_PAGES=true GITHUB_REPOSITORY=EricTruong1511/Home-Loan-v2 npm run build
```

## Governance Note

Figures, OCR outputs, and compliance mappings are indicative and support product discovery, architecture, and delivery planning. Final statutory interpretation, Target Market Determinations, credit policy parameters, and regulatory attestations require General Counsel and Chief Risk Officer approval before production launch.
