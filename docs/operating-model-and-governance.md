# Eric Home — Target Operating Model & Governance

> Governance charter, FAR accountable executives (`REG-23`), Credit Delegated Lending Authority (DLA) tiers, RACI matrix, and BAU team sizing. Snapshot: **Dec 2026 · FAR (REG-23) & BAU Target Operating Model**. Cross-references: [`docs/business-case.md`](./business-case.md) · [`docs/compliance-and-legal.md`](./compliance-and-legal.md) · [`docs/delivery-roadmap.md`](./delivery-roadmap.md).

## Governance Forums

| ID | Forum | Chair | Cadence | Decision Authority | Key Outputs |
| :--- | :--- | :--- | :---: | :--- | :--- |
| GOV-01 | **Home Loan Steering Committee (SteerCo)** | Executive Sponsor (Retail Banking EGM) | Fortnightly | Approves funding drawdowns ($11.80M budget), phase exit gates, scope changes >$250k, and Go/No-Go launches. | Gate sign-offs (MVP / Pilot / Scale), risk escalations, CFO/CRO alignment. |
| GOV-02 | **Credit Risk & Policy Committee** | Chief Risk Officer (CRO) | Monthly (or ad-hoc RBA change) | Approves APRA buffer/floor, DTI ≥6x 20% portfolio cap, HEM tables, LVR postcode limits, and DLA >$3.0M exceptions. | Signed Credit Policy updates, ARS 223 concentration review, exception audit. |
| GOV-03 | **Architecture, Security & AI Design Authority** | Chief Information Officer (CIO) / CISO | Weekly during build | Governs BIAN 9.0 conformance, AU residency (Sydney/Melbourne), CPS 234 pen-tests, NFR gates, and AI OCR/Copilot model cards. | Approved API/LIXI specs, CPS 230 DR sign-off, AI Model Risk clearance. |
| GOV-04 | **Product, Legal & DDO Governance Forum** | General Counsel & Product Owner (Eric) | Fortnightly | Approves TMDs (TMD-01..04), A4 customer letters & contracts (OB-01..10, SIGN-01..10), UCT review, and RG 271 complaint triggers. | Published TMDs, legal sign-off pack (RSK-09), quarterly DDO review. |

## FAR Accountable Executives (REG-23)

| ID | Executive Role | FAR Accountability Area | Key Controls Owned | Linked Regs |
| :--- | :--- | :--- | :--- | :--- |
| FAR-01 | **EGM Retail & Home Lending (Sponsor)** | End-to-end Home Loan Product P&L, DDO/TMD distribution & customer outcomes | Product governance, broker accreditation, pricing transparency, and retention. | REG-07, REG-08, REG-09, REG-23 |
| FAR-02 | **Chief Risk Officer (CRO)** | Credit underwriting standards, APRA macroprudential limits & Model Risk | 3% APRA buffer, 20% DTI ≥6x cap, HEM/serviceability rules, AI Copilot governance. | REG-01, REG-02, REG-03, REG-22, REG-23 |
| FAR-03 | **Chief Information Officer (CIO) & CISO** | Operational resilience, AU data residency, cybersecurity & CDR controls | 99.95% availability, RTO ≤15m / RPO ≤5m DR, zero-TFN redaction, 72h CPS 234 breach SLA. | REG-04, REG-05, REG-18, REG-23 |
| FAR-04 | **Head of Financial Crime & AML/CTF Officer** | AML/CTF Tranche 2, DVS biometric ID, UBO ≥25%, SMR quarantine & SPF scams | Zero tipping-off SMR vault, Source of Funds checks, Confirmation of Payee & scam holds. | REG-15, REG-16, REG-29, REG-30 |
| FAR-05 | **General Counsel & Head of Customer Care** | NCCP contracts, Privacy/ADM transparency, Hardship, DFV & IDR/AFCA | Signed legal pack, 21-day hardship SLA, DFV Safe Mode, 30-day RG 271 IDR resolution. | REG-10, REG-11, REG-12, REG-17, REG-25, REG-27, REG-28 |

## Credit Delegated Lending Authority (DLA) Tiers

| Tier | Role | Max Exposure | Max LVR | DTI & Policy Scope | Target SLA |
| :--- | :--- | :---: | :---: | :--- | :---: |
| **Tier 1 · Lending Specialist** | Retail Banker / Junior Credit Assessor | ≤ $1,000,000 | ≤ 80% (or ≤95% FHB Scheme) | Clean PAYG policy deals only; DTI < 6.0x; AVM High confidence; zero policy waivers. | < 24 hrs conditional approval |
| **Tier 2 · Senior Credit Assessor** | Delegated Credit Officer | ≤ $2,000,000 | ≤ 95% (incl. LMI) | Self-employed (2yr NOA), streamline 1.0% refi buffer, minor process waivers (CO.3), DTI up to 6.99x within 20% cap. | 1–2 business days |
| **Tier 3 · Credit Manager** | Regional / Specialist Credit Lead | ≤ $3,500,000 | ≤ 95% | Construction progress loans, Family Guarantors (post-ILA), Small Biz <$5M trusts, policy waivers (CO.9), DTI 7.0x–8.0x. | 2–3 business days |
| **Tier 4 · Chief Credit Officer / Committee** | CCO & Credit Risk Committee | > $3,500,000 (up to $5.0M) | Per policy (exception review) | High-value multi-security portfolios, DTI > 8.0x hard-ceiling escalations, and systemic policy amendments. | 3–5 business days |

## Key Program & BAU Decisions (RACI)

| ID | Decision / Gate | PO (Eric) | Credit Risk | Tech & Arch | Legal & Comp | Ops & Sett | Exec Sponsor |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| RAC-01 | Product roadmap, UX & backlog priority | **R** | **C** | **C** | **C** | **C** | **A** |
| RAC-02 | Credit policy parameters (Buffer, DTI, HEM) | **C** | **R** | **I** | **C** | **I** | **A** |
| RAC-03 | BIAN 9.0 architecture & AU cloud hosting | **C** | **C** | **A** | **I** | **I** | **I** |
| RAC-04 | TMD drafts, A4 contracts & UCT legal sign-off | **R** | **C** | **I** | **A** | **C** | **I** |
| RAC-05 | AI OCR & Credit Copilot model risk clearance | **C** | **A** | **R** | **C** | **I** | **I** |
| RAC-06 | 500-deal calculation parity verification | **A** | **R** | **R** | **I** | **C** | **I** |
| RAC-07 | 30-broker pilot onboarding & BID audits | **R** | **C** | **I** | **C** | **R** | **A** |
| RAC-08 | PEXA settlement, FASTRefi & 10-day discharge | **I** | **I** | **C** | **C** | **A** | **I** |
| RAC-09 | FinCrime SMR quarantine & SPF scam holds | **I** | **C** | **C** | **A** | **R** | **I** |
| RAC-10 | Hardship (NCC s.72), DFV Safe Mode & IDR/AFCA | **I** | **C** | **I** | **A** | **R** | **I** |
| RAC-11 | CPS 230 DR failover drill & 5× surge test | **I** | **C** | **A** | **I** | **R** | **I** |
| RAC-12 | Phase Go/No-Go & Legacy system sunset | **R** | **C** | **C** | **C** | **C** | **A** |

## BAU Operations Team Sizing (FTE Ramp)

| Function | Phase 1 (MVP) | Phase 2 (Pilot) | Phase 3 (Scale) | Core Responsibilities | Primary SLA |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Credit Assessment & Underwriting** | 6 | 12 | 18 | Review AI Copilot memos, verify self-employed/trust financials, execute DLA sign-offs. | < 24h Purchase · < 48h Refi |
| **Settlements, PEXA & Discharges** | 4 | 8 | 14 | Verify COI & Guarantor ILA, manage PEXA workspaces, FASTRefi payouts, and ≤10-day discharges. | > 98% on-time · ≤ 10 bus. day discharge |
| **Broker Support & Direct Concierge** | 4 | 8 | 12 | Support 30 pilot → national accredited brokers, handle ad-hoc docs (CO.4), assist direct borrowers. | 1 bus. day supporting doc review |
| **Customer Care, Hardship & IDR** | 2 | 4 | 7 | Manage NCC s.72 hardship notices, DFV Safe Mode cases, RG 271 complaints & AFCA responses. | ≤ 21d Hardship · ≤ 30d IDR |
| **Financial Crime & Scam Operations** | 2 | 3 | 5 | Investigate quarantined SMRs (zero tipping-off), Tranche 2 UBO escalations, and SPF CoP scam holds. | < 4h high-value scam review · 24h AUSTRAC |
| **Platform SRE, Data & Cloud Ops** | 3 | 4 | 6 | 24×7 AU cloud availability, vendor fallback queues (REG-04), DR drills, and ARS 223 reporting. | 99.95% uptime · RTO ≤ 15m / RPO ≤ 5m |
| **TOTAL BAU FTE** | **21** | **39** | **62** | **Full-scale operations across Origination, Care & SRE** | **99.95% · <24–48h SLA** |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.0** | 28 Dec 2026 · 06:50 | Eric | Initial Target Operating Model: Steering Committee charter, FAR Accountable Officers (REG-23), Credit Delegated Lending Authority (DLA) Tiers 1–4, 12-decision RACI matrix, and BAU team sizing across Credit, Settlements, Broker Support, Hardship, FinCrime, and SRE. | Current |