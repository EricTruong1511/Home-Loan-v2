# Eric Home — Test, Pilot & Go-Live Readiness Plan

> Verification strategy, 500-deal parity testing, 30-broker pilot gates, change & training rollout, cutover playbook, and 90-day hypercare SLAs. Snapshot: **Dec 2026 · Verification, 30-Broker Pilot & Cutover Plan**. Cross-references: [`docs/delivery-roadmap.md`](./delivery-roadmap.md) · [`docs/non-functional-requirements.md`](./non-functional-requirements.md) · [`docs/operating-model-and-governance.md`](./operating-model-and-governance.md).

## Test & Verification Streams (5)

| ID | Test Stream | Scope | Method / Tooling | Pass Criteria | Phase Gate | Owner |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| TST-01 | **500-Deal Calculation Parity Suite** | APRA ≥3.0% buffer, 5.75% floor, 1.0% streamline refi, HEM, 3.8% CC shading, FY25-26 ATO tax, LMI, 8-state stamp duty & Rate Lock math. | Automated golden-dataset regression vs. Credit Risk actuarial workbook | $0.00 variance across all 500 test deals (OO, Investor, FHB 5%/2%, Construction, Multi-split). | Phase 1 (MVP) | Credit Risk & QA Lead |
| TST-02 | **Security, TFN Redaction & CPS 234 Pen-Test** | Customer Portal, Banker Portal, API Gateway, RBAC/ABAC, FinCrime SMR isolation, and TFN masking pipeline. | CREST-accredited external pen-test + automated SAST/DAST CI gate | Zero Critical/High findings; 0 unmasked TFNs across 1,000 synthetic NOA/payslip uploads. | Phase 1 (MVP) | CISO |
| TST-03 | **Accessibility (WCAG 2.1 AA) & Web Vitals** | Customer Calculators, Pre-Approval, 30-day draft resume, A4 Sign Pack, and Stage 5 Servicing Hub. | axe-core CI + NVDA/VoiceOver manual audit + Lighthouse CI | 0 WCAG 2.1 AA blockers · LCP ≤ 2.5s · INP ≤ 200ms · keyboard-only end-to-end sign-off. | Phase 1 (MVP) | Origination UX Lead |
| TST-04 | **LIXI 2.2, CDR, AI OCR & PEXA End-to-End UAT** | ApplyOnline ingestion, 90-day CDR feed + revoke/purge, AI OCR (<8s), Equifax CCR, CoreLogic AVM, e-Sign & PEXA sync. | Partner sandbox end-to-end tests + 50 banker/broker UAT journeys | AI OCR ≥92% accuracy (≤8s p95), PDF ≤2.5s p95, CDR 90-day purge verified, 100% E2E pass. | Phase 2 (Pilot) | Integration & AI Leads |
| TST-05 | **5× Surge Load Test & CPS 230 DR Failover Drill** | Simulated RBA rate-cut traffic spike (5× baseline) and forced Sydney (ap-southeast-2) → Melbourne (ap-southeast-4) failover. | k6 distributed load test + live chaos failover game day | API p95 ≤ 250ms at 5× load · RTO ≤ 15 min · RPO ≤ 5 min · zero duplicate core accounts. | Phase 3 (Scale) | Platform SRE Lead |

## 30-Broker / 200-Loan Pilot Gates

| ID | Gate Type | Criterion | Target Metric | Approver |
| :--- | :---: | :--- | :--- | :--- |
| PLT-01 | **Entry Gate** | Signed Legal Pack & DDO TMDs (RSK-09) | General Counsel sign-off on TMD-01..04, OB-01..10, SIGN-01..10 & APP 1.7–1.9 policy | General Counsel & Product Owner |
| PLT-02 | **Entry Gate** | 30 Pilot Brokers Accredited & LIXI Verified | 30 ACL brokers trained on BID (DOC-23), LIXI 2.2 zero re-key & live status webhooks | Broker Lead |
| PLT-03 | **Live Telemetry** | Conditional Approval & Supporting Doc SLAs | < 24h Purchase · < 48h Refinance · 1 bus. day supporting doc review | Head of Credit Assessment |
| PLT-04 | **Live Telemetry** | AI OCR Override & REP 837 Offset Accuracy | OCR ≥ 92% accuracy · 100% linked offset accounts verified prior to drawdown | CRO & Head of AI |
| PLT-05 | **Exit Gate** | 200 Pilot Loans Settled Cleanly | ≥ 200 settled loans · > 98% on-time PEXA settlement · zero Sev 1 compliance breaches | SteerCo (Executive Sponsor) |

## Change Management & Training Plan

| Audience | Scale | Core Modules | Delivery Format | Completion Target |
| :--- | :---: | :--- | :--- | :--- |
| **Retail Bankers & Lending Specialists** | 45–80 staff | 6-stage workbench, split/offset builder, DFV Safe Mode (REG-12), Small Biz <$5M, and A4 Sign Pack walkthrough. | Interactive sandbox labs + role-play certification | 100% certified 2 weeks before Phase 1 MVP launch |
| **Credit Assessors (DLA Tiers 1–3)** | 18–25 staff | Credit Copilot memo review & override logging, APRA DTI ≥6x cap monitoring, streamline 1.0% refi, and ADM rules. | Case-study workshops using 20 real-world sample deals | 100% certified prior to Phase 2 Pilot |
| **30 Pilot Brokers → National Broker Network** | 30 pilot → 500+ scale | ApplyOnline / LIXI 2.2 submission, BID checklist (DOC-23), live MIR tracking, and 48h co-borrower digital consent. | 45-min accredited CPD webinar + quick-reference portal guide | 100% of pilot brokers accredited before M7 intake |
| **Settlements, Hardship, IDR & FinCrime Ops** | 26 FTE (Scale) | PEXA/FASTRefi fallback desk (REG-04), CoP/SPF scam holds (REG-29/30), 10-day discharge, NCC s.72 hardship & SMR quarantine. | Operational tabletop drills + runbook sign-off | 100% drill pass prior to Phase 2 & Phase 3 gates |

## Parallel-Run Cutover & Rollback Playbook

| Stage | Window | Key Activities | Go / No-Go Check | Rollback Trigger |
| :--- | :--- | :--- | :--- | :--- |
| **T-14 Days · Pre-Cutover Dress Rehearsal** | M4 (MVP) / M8 (Pilot) / M11 (Scale) | Run full smoke test in AU production VPC, verify KMS keys, check APRA ARS 223 feed, and confirm vendor fallback queues. | All Phase Exit Gates green; 0 open Sev 1/2 defects. | Any failed parity check, pen-test blocker, or unverified legal sign-off. |
| **T-0 · Controlled Go-Live & Canary Routing** | Weekend cutover window (Sat 02:00–06:00 AEST) | Enable Customer & Banker portals, activate LIXI 2.2 broker routing table, execute 3 penny-test core split/offset setups. | Core BSB/account creation, REP 837 offset check, and SMS/email alerts verified live. | API error rate > 0.5%, p95 > 500ms sustained 10 min, or core posting mismatch. |
| **T+1 to T+90 Days · Parallel Run & Legacy Drain** | 90-day controlled coexistence | New originations run on Eric Home; legacy in-flight deals settle out cleanly; daily credit, settlement & GL reconciliation. | 90 consecutive days with ≥99.95% availability and zero unexplained GL variance. | Revert broker routing flag to legacy portal (<15 min toggle) if critical outage occurs. |
| **T+90 Days · Legacy Origination Sunset** | End of Month 12 (MS-10) | Archive legacy origination read-only store into 7-year WORM vault; decommission legacy intake screens; hand over to BAU SRE. | SteerCo + CRO + CIO formal Legacy Sunset sign-off. | N/A — legacy intake already drained to 0 active applications. |

## 90-Day Hypercare Incident SLAs

| Severity | Examples | Ack SLA | Resolution Target | Escalation Path |
| :--- | :--- | :---: | :---: | :--- |
| **Sev 1 (Critical)** | Portal outage, RTGS/PEXA settlement failure, security/TFN leak, or calculation error on live offers | ≤ 15 min (24×7) | ≤ 2 hrs (or immediate fallback desk) | On-call SRE → CIO/CISO → Executive Sponsor (72h CPS 234 check) |
| **Sev 2 (High)** | Single partner degradation (CDR, Equifax, AVM, e-Sign) or AI OCR latency >15s | ≤ 30 min | ≤ 4 hrs (manual fallback active) | Platform SRE → Squad Lead → Operations Manager |
| **Sev 3 (Medium)** | Non-blocking UI defect, status webhook delay, or report formatting discrepancy | ≤ 4 bus. hrs | ≤ 2 business days | Service Desk → Origination Squad Backlog |
| **Sev 4 (Low)** | Minor copy tweak, enhancement request, or broker guide clarification | ≤ 1 bus. day | Next fortnightly sprint release | Product Owner (Eric) Triage |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.0** | 28 Dec 2026 · 06:50 | Eric | Initial delivery readiness plan: 500-deal calculation parity & NFR verification suite, 30-broker / 200-loan pilot gates, banker/broker/credit training plan, parallel-run cutover & rollback criteria, and 90-day hypercare SLAs. | Current |