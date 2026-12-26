# Eric Home — Australian Home Loan Program Suite

Interactive banker and broker home loan origination prototype plus synchronized program documentation for the Australian mortgage market.

**Live site:** [https://erictruong1511.github.io/Home-Loan-v2/](https://erictruong1511.github.io/Home-Loan-v2/)

## Deliverables

All program documents are available both as interactive views inside the app (under **Program Documents** in the sidebar, with live filtering and Markdown export) and as version-controlled Markdown files in this repository:

| Deliverable | In-App View | Repository Doc |
| :--- | :--- | :--- |
| Interactive 6-Stage Prototype (Explore → Apply → Assess & Verify → Setup & Get → Manage preview → Close) | **Home loan prototype** | — |
| AU Home Loan Market Research (ABS, APRA, MFAA, Big 4 FY26, FY2027 outlook & pain points) | **Market Research** | [`docs/market-research.md`](./docs/market-research.md) |
| Home Loan Pain Points & Solutions (12 pain points, 6 solution bundles, KPIs & BIAN/BPMN traceability) | **Pain Points & Solutions** | [`docs/pain-points-and-solutions.md`](./docs/pain-points-and-solutions.md) |
| L1–L3 Capability List (6 stages: Explore → Close · Experience L2 + coded Business/Platform L3) | **Capability List** | [`docs/capability-list.md`](./docs/capability-list.md) |
| Target Architecture (BIAN 9.0 aligned · 19 Service Domains, REST URIs & conformance review) | **Architecture** | [`docs/architecture.md`](./docs/architecture.md) |
| BPMN 2.0 Process Model (6 swimlanes · importable XML) | **BPMN Process** | [`docs/bpmn-process.md`](./docs/bpmn-process.md) · [`eric-home-loan-process.bpmn`](./docs/eric-home-loan-process.bpmn) |
| Compliance & Legal Register (22 AU regulatory obligations) | **Compliance & Legal** | [`docs/compliance-and-legal.md`](./docs/compliance-and-legal.md) |
| Phased Delivery Roadmap & Risk Register (12-month plan) | **Delivery Roadmap** | [`docs/delivery-roadmap.md`](./docs/delivery-roadmap.md) |
| Top Home Loan System Benchmark (Macquarie, CBA/Unloan, ANZ Plus, Up, Loanapp, nCino, Blend) | **Platform Benchmark** | [`docs/platform-benchmark.md`](./docs/platform-benchmark.md) |

## Prototype Highlights

- **6-Stage Capability-Aligned Flow**: Explore (customer details, goals, affordability, 1-click CDR pre-fill & instant AVM) → Apply (product & splits with 1–10 offsets per variable split, multi-security collateral, AI OCR, live Policy Readiness %, consent & auto-decision) → Assess & Verify (verification queue w/ `AV.*` tags, outbound offer pack `A.9`, live Credit Copilot memo `CO.12`) → Setup & Get (multi-split & multi-offset provisioning, PEXA checklist, alerts & drawdown) → Manage (*experience preview; core out of scope*) → Close (*out of initial scope*).
- **Live Tracker & Audit Trail**: Direct/Broker channel switch, dynamic *Est. Time-to-Yes*, readiness score, and collapsible event log (`CO.11`) recording key actions across the deal.
- **Australian Calculation Workbench**: Borrowing Power & 8-state Stamp Duty, Rates & Splits with NCCP comparison rates, Offset Simulator, Pre-Approval flow, Pipeline & Saved Scenarios, and a Policy Controls sandbox (APRA buffer, HEM, credit card shading, DTI cap).
- **Static-Hosting Safe**: All calculations, simulated AI OCR extraction, and Credit Copilot memo synthesis run client-side so the app deploys cleanly on GitHub Pages with no browser-side API keys. Production server-side AI architecture is detailed in [`docs/architecture.md`](./docs/architecture.md).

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
