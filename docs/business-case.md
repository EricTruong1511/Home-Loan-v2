# Eric Home — Business Case & Financial Model

> Executive investment proposal for the **Eric Home** Australian Home Loan Platform. Horizon: **Dec 2026 · 3-Year Investment Horizon (FY27–FY29)**. Cross-references: [`docs/delivery-roadmap.md`](./delivery-roadmap.md) · [`docs/market-research.md`](./market-research.md) · [`docs/non-functional-requirements.md`](./non-functional-requirements.md).

## Executive Investment Ask

- **Total 12-Month Funding Request:** **$11.80M AUD** ($9.35M CAPEX · $2.45M OPEX, incl. 15% contingency).
- **Base-Case 3-Year Value:** **$19.2M NPV** (10% WACC) · **44% IRR** · **19-month payback** · **$28.4M** cumulative net benefit.
- **Annual Steady-State Platform & Vendor Run Cost:** **$1.98M p.a.** at base-case volume (~$2.20B/yr settled).
- **Strategic Mandate:** Cut origination cost by **47%** ($3,250 → $1,720/loan), reach **24–48h conditional approvals**, and grow high-ROE direct lending from 18.3% toward **32%** by Year 3.

## 12-Month Build Budget (CAPEX / OPEX)

| ID | Phase | Category | Scope | CAPEX ($M) | OPEX ($M) | Total ($M) |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| INV-01 | Phase 1: MVP (M1–4) | Engineering & Product | **4 Squads (16 FTE): Origination UX, Credit/Pricing, Core API, Risk/Arch** — Builds Customer Self-Serve Portal, 6-stage Banker Portal, APRA/HEM/duty engine, and A4 Sign Pack. | $2.35M | $0.25M | **$2.60M** |
| INV-02 | Phase 1: MVP (M1–4) | Architecture, Security & Legal | **CPS 234 pen-test, General Counsel TMD/UCT/ADM sign-off & AU KMS setup** — Closes PRR-02, PRR-03 & PRR-05 pre-launch legal and security gates. | $0.45M | $0.30M | **$0.75M** |
| INV-03 | Phase 2: Pilot (M5–8) | Engineering & Product | **4 Squads (17 FTE): Broker/LIXI 2.2, AI OCR & Copilot, CDR/Data, Valuations/PEXA** — Delivers zero re-key LIXI intake, 90-day CDR feeds, Equifax CCR, AVM cascade, and PEXA sync. | $2.65M | $0.30M | **$2.95M** |
| INV-04 | Phase 2: Pilot (M5–8) | Cloud & Vendor Setup | **Vendor onboarding (ACCC ADR/CDR, Equifax, CoreLogic, PEXA, ARNECC, e-Sign)** — Sandbox certification, mTLS certificates, and 200-loan pilot usage. | $0.90M | $0.45M | **$1.35M** |
| INV-05 | Phase 3: Scale (M9–12) | Engineering & Product | **Scale & Care Squads (10 FTE): FASTRefi, Guarantors, Small Biz <$5M, Hardship, SRE** — 8-state rollout, CoP/SPF Act 2025 scam controls, and 90-day parallel run. | $1.85M | $0.45M | **$2.30M** |
| INV-06 | Phase 3: Scale (M9–12) | Change, Pilot & Contingency | **DR failover drill (Sydney↔Melbourne), 5× surge load test, training & 15% contingency** — Covers 30-broker pilot enablement, banker/credit training, and program reserve. | $1.15M | $0.70M | **$1.85M** |
| **TOTAL** | **M1–M12** | **All Categories** | **Full MVP → Pilot → National Scale Program** | **$9.35M** | **$2.45M** | **$11.80M** |

## Annual Third-Party & Cloud Run Costs (Base Case)

| ID | Vendor / Service | Capability / NFR | Pricing Model | Unit Cost | Base Annual ($k) |
| :--- | :--- | :--- | :--- | :--- | :---: |
| VND-01 | **AU Cloud Hosting (Sydney + Melbourne DR)** | NFR-REL-01 / NFR-SEC-02 | Active-Active Multi-AZ + WORM Vault | Fixed + volume tier | $620k |
| VND-02 | **Equifax Australia (CCR Bureau)** | AV.4 Liability Verification | Per credit pull (tiered) | $11 / applicant | $210k |
| VND-03 | **CoreLogic AVM & ValEx Panel Hub** | AV.14 Collateral Evaluation | AVM per call + panel pass-through | $14 AVM · $240 full val | $480k |
| VND-04 | **CDR Open Banking & DVS Biometric ID** | A.17 / AV.13 / AV.1 | Per CDR consent + DVS check | $8.50 / application | $145k |
| VND-05 | **PEXA, FASTRefi Title Insurance & AP+ CoP** | S.9 / S.11 / REG-29–30 | Per settlement + CoP API | $62 / settled loan | $340k |
| VND-06 | **ETA 1999 e-Sign, SMS/Email & AU AI OCR/LLM** | A.9 / S.1 / CO.7 / CO.12 | Per envelope + AU token usage | $9.50 / application | $185k |

## Target Unit Economics

| Metric | Legacy Baseline | Eric Home Target | Commercial Impact | Linked Drivers |
| :--- | :---: | :---: | :--- | :--- |
| **Cost to Originate (per settled loan)** | $3,250 | **$1,720 (-47%)** | Saves ~$1,530 per settled loan via CDR, OCR & Credit Copilot | PP-02, PP-07, PP-09 |
| **Conditional Approval Turnaround** | 7–12 business days | **24–48 hours** | +18% application-to-settlement pull-through rate | DRV-05, SOL-05 |
| **Refinance & Discharge Cycle** | 4–6 weeks | **≤ 10–14 business days** | Captures high-intent refinancers via FASTRefi & PEXA | PP-04, REG-26 |
| **Direct / Proprietary Channel Mix** | 18.3% (market avg) | **30%–35% by Year 3** | +20–30% higher ROE on direct loans (no upfront/trail brokerage) | Market Research · Channel Strategy |
| **Avoidable Existing-Book Churn** | 18% p.a. runoff | **14.5% p.a. (-19% churn)** | Retains ~$210M+ book balance via self-serve refix & proactive pricing | PP-03, Stage 5 Hub |

## 3-Year Scenario Comparison (FY27–FY29)

| Scenario | Y1 / Y2 / Y3 Settlements | Avg Loan | Direct Mix | Cost / Loan | NIM | Payback | 3-Yr NPV | IRR |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Conservative (Slow Rate Cuts)** | $0.75B / $1.45B / $2.10B | $720k | 24% | $1,950 | 132 bps | 27 mo | **$8.6M** | 24% |
| **Base Case (FY27–FY29 Plan)** | $1.05B / $2.20B / $3.30B | $736k | 32% | $1,720 | 142 bps | 19 mo | **$19.2M** | 44% |
| **Accelerated (Refi Wave + 38% Direct)** | $1.35B / $2.90B / $4.40B | $755k | 38% | $1,540 | 148 bps | 15 mo | **$31.5M** | 63% |

## Downside Sensitivity & Mitigations

| ID | Risk Driver | Stress Case | NPV Impact | Payback Shift | Mitigation |
| :--- | :--- | :--- | :---: | :---: | :--- |
| SEN-01 | **RBA Cash Rate (+50 bps higher for longer)** | -18% purchase volumes; tighter APRA 3% buffer | -$4.8M | +4 months | Pivot acquisition toward 1.0% streamline refinance & retention refix campaigns. |
| SEN-02 | **Broker Channel Share (stays at 82% vs. 68% target)** | Higher 0.65% upfront + 0.15% trail commission expense | -$3.4M | +3 months | Expand Customer Self-Serve calculators, 30-day draft resume, and direct digital pricing. |
| SEN-03 | **NIM Compression (-15 bps from Big 4 price war)** | Net interest margin drops from 142 bps to 127 bps | -$5.1M | +4 months | Enforce LVR-tiered pricing, reduce cost-to-originate via OCR/CDR, and capture offset deposits. |
| SEN-04 | **Phase 2 Launch Delay (+3 months on CDR / LIXI)** | Higher contractor burn (+$1.4M) & delayed broker volume | -$2.6M | +3 months | Ship Phase 1 Banker + Customer MVP independently while ACCC ADR & LIXI run in parallel. |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.0** | 28 Dec 2026 · 06:50 | Eric | Initial executive investment case: 12-month CAPEX/OPEX budget ($11.8M build), third-party AU vendor unit costs, 3-scenario ROI/payback model (Conservative / Base / Growth), unit economics, and RBA rate sensitivity. | Current |