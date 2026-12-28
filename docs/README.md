# Eric Home — Program Documentation Index

> Single executive proposal index for all **16 Eric Home** Australian Home Loan documents (plus the importable BPMN 2.0 XML file). Every Markdown file is generated directly from the live interactive prototype data so figures, compliance rules, capability codes, and revision histories stay 100% in sync.

## Workspace Modes in the Prototype
- **Customer Demo:** Home loan prototype (6-stage), Calculators (Borrowing Power · Rates & Splits · Offset), Pre-Approval, Documents & Letters
- **Banker Desk:** Pipeline & Saved, Portfolio & DTI Cap, Policy Controls, Documents & Letters
- **Program Docs:** All 16 executive proposal, design, governance, and delivery documents below

---

## Strategy & Commercial (5)
| Document | Purpose | Source |
| :--- | :--- | :--- |
| [`business-case.md`](./business-case.md) | $11.80M 12-month CAPEX/OPEX ask, vendor run costs, unit economics, 3-scenario ROI/NPV & RBA sensitivity | `src/data/businessCaseData.ts` |
| [`product-and-credit-spec.md`](./product-and-credit-spec.md) | 5 Eric Home loan products, APRA/HEM/DTI credit matrix, fees, broker commissions & draft DDO TMDs | `src/data/productSpecData.ts` |
| [`market-research.md`](./market-research.md) | Australian home loan market landscape, Big 4/Macquarie performance, APRA DTI/LVR rules & FY27 outlook | `src/data/marketResearchData.ts` |
| [`pain-points-and-solutions.md`](./pain-points-and-solutions.md) | 24 researched AU pain points (6 Broker · 6 Banker & Credit · 6 Settlement · 6 Borrower) & 8 solution bundles | `src/data/painPointsData.ts` |
| [`platform-benchmark.md`](./platform-benchmark.md) | Feature and policy comparison against Big-4 & global home loan origination platforms | `src/data/benchmarkData.ts` |

## Design & Engineering (5)
| Document | Purpose | Source |
| :--- | :--- | :--- |
| [`capability-list.md`](./capability-list.md) | 70 unique L3 lending capabilities (72 mapped tiles across 6 L1 stages: `E.x`, `A.x`, `AV.x`, `S.x`, `CO.x`, `C.x`) | `src/data/capabilityData.ts` |
| [`architecture.md`](./architecture.md) | BIAN 9.0 aligned AU-sovereign target architecture (Customer, Banker & Broker channels) & sequence flows | `src/data/architectureData.ts` |
| [`data-and-integration-spec.md`](./data-and-integration-spec.md) | Canonical entities, LIXI 2.2 ↔ BIAN 9.0 mapping, AU partner API contracts, ARS 223 & 4-wave migration | `src/data/dataIntegrationData.ts` |
| [`non-functional-requirements.md`](./non-functional-requirements.md) | 34 NFRs (Performance, Security, DR, Accessibility, AI Governance), SLO tiers & QA verification plan | `src/data/nfrData.ts` |
| [`bpmn-process.md`](./bpmn-process.md) & [`eric-home-loan-process.bpmn`](./eric-home-loan-process.bpmn) | BPMN 2.0 6-lane workflow covering all 30 AU regulatory obligations & servicing edge cases | `src/data/bpmnData.ts` |

## Governance & Delivery (6)
| Document | Purpose | Source |
| :--- | :--- | :--- |
| [`operating-model-and-governance.md`](./operating-model-and-governance.md) | SteerCo charter, FAR Accountable Executives (`REG-23`), Credit DLA Tiers 1–4, RACI & BAU FTE ramp | `src/data/operatingModelData.ts` |
| [`compliance-and-legal.md`](./compliance-and-legal.md) | 30 AU regulatory obligations across 8 frameworks, historical lessons, prototype audit & residual risks | `src/data/complianceData.ts` |
| [`privacy-and-ai-risk.md`](./privacy-and-ai-risk.md) | OAIC Privacy Impact Assessment (APP 1.7–1.9, CDR 90d purge, 0 TFN), CPS 234 threats & AI Model Risk cards | `src/data/privacyAiRiskData.ts` |
| [`home-loan-documents.md`](./home-loan-documents.md) | 24 borrower documents, 10 outbound bank letters (`OB-01..10`) & 10 signable A4 contracts (`SIGN-01..10`) | `src/data/documentsData.ts` |
| [`delivery-roadmap.md`](./delivery-roadmap.md) | 12-month phased roadmap (MVP → Pilot → Scale), NFR exit gates, milestones & risk register | `src/data/roadmapData.ts` |
| [`go-live-and-change-plan.md`](./go-live-and-change-plan.md) | 500-deal parity testing, 30-broker/200-loan pilot gates, training, 90-day parallel cutover & hypercare SLAs | `src/data/goLivePlanData.ts` |
