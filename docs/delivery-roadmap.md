# Eric Home — 12-Month Delivery Roadmap

> Phased plan from interactive prototype to national AU home loan platform. NFR verification gates: [`docs/non-functional-requirements.md`](./non-functional-requirements.md) · Outbound letters & sign pack: [`docs/home-loan-documents.md`](./home-loan-documents.md).

## Phases

### Phase 1: MVP: Core Engine & Banker Portal (Months 1–4)

**Goal:** Replace spreadsheets with a compliant banker flow from intake to core account setup.  
**Teams:** Origination UX (5) · Credit & Pricing (4) · Core Banking (4) · Risk & Arch (3)

**Key outputs:**
- Customer Self-Serve Portal + 6-stage banker portal (Explore → Close; splits & multi-security)
- APRA ≥3% buffer, HEM, tax & 8-state duty engine
- Core multi-split & 100% offset API
- A4 Outbound Bank Letters (OB-01..12 incl. Wet-Sign) & Customer Sign Pack (SIGN-01..11)
- DVS ID check, TMD/comparison rate sign-off & 7-year audit log

**Exit gates:**
- Zero calc gap on 500 test deals
- Legal sign-off on NCCP & Banking Code 2025
- CPS 234 pen-test passed (no high/critical)
- Core API p95 ≤ 250ms & WCAG 2.1 Level AA audit passed (NFR-PERF-01, NFR-UX-01)

**Targets:** <10 min intake · 100% audit log · 99.95% uptime

### Phase 2: Pilot: Brokers, CDR, AI OCR & PEXA (Months 5–8)

**Goal:** Launch with 30 pilot brokers using live bank data, smart OCR, AVM, and PEXA.  
**Teams:** Broker / LIXI (5) · AI & Docs (4) · Data & CDR (4) · Valuations & PEXA (4)

**Key outputs:**
- ApplyOnline / LIXI 2.2 intake & BID checks
- CDR 90-day bank feed & consent control
- AI OCR with human review
- Equifax CCR + AVM-to-panel cascade
- Credit Copilot memo & PEXA workspace sync

**Exit gates:**
- 200 pilot loans settled (>98% on time)
- AI OCR accuracy ≥92% (≤8s p95) & PDF generation ≤2.5s p95
- CDR revocation & 90-day purge audit passed

**Targets:** <24h conditional approval · >50% AVM eligible · -45% memo time

### Phase 3: Scale: National Rollout & Fast Refi (Months 9–12+)

**Goal:** Go live in all 8 states with Fast Refi, guarantor flows, and hardship support.  
**Teams:** Full Origination (4 squads) · Hardship & Care (3) · SRE & Platform (3)

**Key outputs:**
- FASTRefi & digital discharge tracking
- Guarantor meeting & legal advice logs
- Small business <$5M Code rules
- Hardship early-warning & AFCA tracking
- Dynamic ROE pricing & broker trails

**Exit gates:**
- CPS 230 DR failover drill (RTO ≤ 15m / RPO ≤ 5m) & 5× surge k6 load test passed
- All 8 state duty tables verified
- Legacy system sunset approved

**Targets:** <3 day unconditional · <10 day refi · <21 day IDR

## Milestones

| ID | Window | Milestone | Owner | Dependency | Status |
| :--- | :---: | :--- | :--- | :--- | :--- |
| MS-01 | M1 | Eric Home 3-mode prototype, BPMN, NFR, Docs & compliance baseline | Product Owner (Eric) | Stakeholder review | Complete |
| MS-02 | M2 | APRA/HEM/DTI cap & Rate Lock rules parity | Credit Risk | 500 test deals | In Progress |
| MS-03 | M3 | Core split & offset sandbox | Core Banking | ISO 20022 sandbox | Upcoming |
| MS-04 | M4 | Internal banker MVP launch | Sponsor | Pen-test & legal pack | Upcoming |
| MS-05 | M5 | Live CDR & Equifax CCR feeds | Data & CDR | ACCC ADR check | Upcoming |
| MS-06 | M6 | AI OCR & Copilot pilot | AI Squad | Model risk sign-off | Upcoming |
| MS-07 | M7 | LIXI 2.2 pilot (30 brokers) | Broker Lead | BID sign-off | Upcoming |
| MS-08 | M8 | PEXA & 200-loan pilot gate | Settlements | ARNECC cert | Upcoming |
| MS-09 | M10 | 8-state rollout & guarantors | Program Director | Pilot gates passed | Upcoming |
| MS-10 | M12 | DR drill & legacy sunset | CISO / Ops | 90-day parallel run | Upcoming |

## Key Risks

| ID | Risk | L / I | Fix / Mitigation | Owner |
| :--- | :--- | :---: | :--- | :--- |
| RSK-01 | **APRA Rules Shift Mid-Build** (Regulatory) | Medium / High | Keep buffers, DTI caps & HEM in config tables, not code. | Credit Risk |
| RSK-02 | **OCR Errors Affect Credit Decisions** (AI / Model Risk) | Medium / Critical | Require human review, confidence scores & CDR cross-checks. | Head of AI |
| RSK-03 | **Settlement-Day Core/PEXA Outage** (Integration) | Low / Critical | Idempotent APIs, auto-retries & Sydney/Melbourne DR. | Head of Tech |
| RSK-04 | **AML/CTF Tranche 2 Gaps** (Regulatory) | High / High | Capture ≥25% owners, Source of Funds & isolate SMR alerts. | AML/CTF Officer |
| RSK-05 | **PII / TFN Leak in Logs or AI** (Security) | Low / Critical | Redact TFN/PII upfront; AU-only endpoints & AES-256 KMS. | CISO |
| RSK-06 | **Low Broker Adoption** (Delivery) | Medium / High | Support LIXI 2.2 straight-through intake & live status feeds. | Broker Lead |
| RSK-07 | **State Duty / Scheme Drift** (Regulatory) | High / Medium | Review duty tables & caps after every federal/state budget. | Product Owner |
| RSK-08 | **SPF Act 2025 & CoP Live Readiness (Jul 2027)** (Regulatory) | Medium / Critical | Onboard AP+ CoP API, confirm AFCA scam membership & deploy real-time disruption engine. | Fraud & Scams Lead |
| RSK-09 | **Legal Sign-Off (TMDs, UCT, ADM & 7-Yr Archive)** (Regulatory) | High / High | Complete General Counsel sign-off on TMDs/contracts/APP 1.7–1.9 policy & WORM storage before launch. | General Counsel |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.5** | 28 Dec 2026 · 07:40 | Eric | Cross-document alignment: corrected Phase 1 WCAG 2.1 Level AA exit gate to canonical NFR-UX-01. | Current |
| **v1.4** | 28 Dec 2026 · 06:38 | Eric | Added Customer Self-Serve Portal & A4 Sign Pack deliverables, NFR verification exit gates (p95 ≤ 250ms, WCAG 2.1 AA, RTO ≤ 15m / RPO ≤ 5m, 5× surge k6), and updated MS-01. | Updated |
| **v1.3** | 26 Dec 2026 · 08:31 | Eric | Added RSK-08 (SPF Act 2025 / CoP Jul 2027) and RSK-09 (General Counsel TMD/UCT/ADM & 7-yr WORM sign-off) aligned with Compliance Residual Risks. | Updated |
| **v1.2** | 23 Dec 2026 · 05:29 | Eric | Added revision history tracking to Roadmap view and Markdown export. | Updated |
| **v1.1** | 23 Dec 2026 · 05:17 | Eric | Updated MS-01 and MS-02 to reflect completed Version 3 prototype, BPMN, and compliance baseline. | Updated |
| **v1.0** | 10 Dec 2026 · 11:30 | Eric | Initial 3-phase delivery roadmap (MVP, Pilot, Scale) and risk register. | Baseline |