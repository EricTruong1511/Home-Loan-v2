# Eric Home — Non-Functional Requirements (NFR)

> Comprehensive performance, security, resilience, accessibility, observability, maintainability, and AI governance targets for an Australian Home Loan origination platform aligned with **APRA CPS 230 / CPS 234**, **CDR / Privacy Act**, **NCCP**, and **WCAG 2.1 AA**.

- **Total NFRs:** 34 (26 Must-have · 13 Demonstrated in Prototype)
- **Target Availability:** 99.95% origination (24×7 multi-AZ)
- **Target API Latency:** p95 ≤ 250ms · p99 ≤ 600ms
- **Disaster Recovery:** RTO ≤ 15 min · RPO ≤ 5 min (Sydney / Melbourne AU)

## 1. Environment SLO Targets & Readiness Tiers

| Metric | Category | Prototype (Current) | Pilot / MVP | Production (National) |
| :--- | :--- | :--- | :--- | :--- |
| **Target Availability** | Reliability | Best-effort (Preview) | 99.5% (business hours) | 99.95% (24×7 multi-AZ) |
| **API Latency (p95 / p99)** | Performance | Client-side instant (<50ms) | ≤ 400ms / ≤ 900ms | ≤ 250ms / ≤ 600ms |
| **Recovery Time / Point (RTO / RPO)** | Disaster Recovery | LocalStorage backup | RTO ≤ 2h / RPO ≤ 15m | RTO ≤ 15m / RPO ≤ 5m |
| **Peak Concurrent Users** | Scalability | Single demo session | 250 concurrent | 2,000+ (5× surge ready) |
| **Data Residency & Encryption** | Security | Browser-local demo data | AU region · TLS 1.3 / AES-256 | AU multi-region · HSM/KMS |
| **Security Testing & Audit** | Compliance | Static TypeScript & build checks | PR SAST + pre-pilot pen test | Annual CREST pen test + CPS 234 |
| **Audit Log Retention** | Governance | In-session log preview | 1 year append-only store | 7-year immutable WORM archive |
| **Accessibility Standard** | Accessibility | Responsive keyboard-first UI | axe-core automated AA checks | WCAG 2.1 AA certified audit |

## 2. Full NFR Catalogue

### Performance & Scale (6)

| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **NFR-PERF-01** | **Core API Response Latency** — Standard read/write APIs (borrowing power, scenario save, pipeline queries, document status) must respond rapidly under normal peak traffic. | p95 ≤ 250ms · p99 ≤ 600ms | Must | Planned (MVP) | Internal UX SLA | k6 load test (500 RPS sustained) |
| **NFR-PERF-02** | **Client-Side Calculator Recalculation** — Borrowing power, stamp duty, LVR, LMI, and repayment split calculations must update immediately as borrowers adjust sliders or inputs. | ≤ 50ms per recalculation | Must | Demonstrated | Core Web Vitals (INP) | Automated perf benchmark in CI |
| **NFR-PERF-03** | **Peak Rate-Change Traffic Surge** — Platform must auto-scale horizontally to handle sudden demand spikes following RBA cash rate announcements or major campaigns. | 5× normal traffic · ≥ 2,000 concurrent users | Must | Production Gate | Capacity Plan | Quarterly peak & spike load test |
| **NFR-PERF-04** | **CDR / Open Banking & Bureau Timeouts** — External calls (CDR data holders, Equifax/Illion/Experian, DVS, AVM) must execute asynchronously with strict timeouts and bounded retries. | ≤ 8s timeout · 2 retries w/ jitter | Must | Planned (MVP) | APRA CPS 230 | Fault-injection & wiremock latency test |
| **NFR-PERF-05** | **OCR Extraction & Contract PDF Rendering** — Uploaded payslips/NOAs must parse asynchronously, and A4 loan contract / letter PDFs must generate quickly on demand. | OCR ≤ 8s p95 · PDF ≤ 2.5s p95 | Should | Planned (MVP) | Broker SLA Benchmark | Queue throughput & PDF render timing test |
| **NFR-PERF-06** | **Portfolio DTI & Risk Batch Recalculation** — Nightly APRA DTI ≥ 6× portfolio cap, arrears, and reporting snapshots must finish inside the overnight batch window without locking live writes. | ≤ 30 min for 100k active loans | Should | Production Gate | APRA ARS 223 | Staging volume run on synthetic dataset |

### Security & Privacy (7)

| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **NFR-SEC-01** | **Encryption in Transit & At Rest** — All network traffic must enforce TLS 1.3 (HSTS enabled), and all databases, backups, and object storage must use AES-256 encryption with managed KMS key rotation. | TLS 1.3 · AES-256-GCM · 90-day rotation | Must | Production Gate | APRA CPS 234 | TLS scan, cloud posture audit (CSPM) |
| **NFR-SEC-02** | **Strong MFA & Least-Privilege RBAC** — Internal bankers, credit assessors, FinCrime analysts, and admins must authenticate via SSO + phishing-resistant MFA (passkey/FIDO2). Role separation enforces Maker/Checker and FinCrime-only SMR visibility. | 100% staff MFA · 0 shared logins | Must | Demonstrated | CPS 234 · AML/CTF · FAR | Quarterly access recertification & RBAC tests |
| **NFR-SEC-03** | **Australian Data Residency** — All primary data, backups, disaster-recovery replicas, OCR files, and logs must remain physically hosted within Australia. | 100% AU regions (Sydney / Melbourne) | Must | Production Gate | Privacy Act · CDR Rules | Terraform/IaC policy guardrail (OPA) |
| **NFR-SEC-04** | **PII & TFN Redaction in Logs & OCR** — Tax File Numbers (TFNs), full account numbers, card PANs, and biometric tokens must be masked at ingestion and never written in plain text to logs or analytics. | 0 unmasked TFNs/PANs in logs | Must | Demonstrated | TFN Rule 2015 · CPS 234 | Automated log regex scan & DLP alert |
| **NFR-SEC-05** | **CDR Raw Feed Auto-Purge & Consent Revocation** — Raw Consumer Data Right transaction feeds must auto-purge after the statutory retention/consent window and immediately revoke active tokens on customer request. | 90-day auto-purge · < 60s token revoke | Must | Planned (MVP) | CDR Rules (OAIC/ACCC) | Automated TTL job verification & test |
| **NFR-SEC-06** | **Application Security & Independent Penetration Testing** — Web and API surfaces must comply with OWASP ASVS Level 2 & API Top 10, pass SAST/DAST gates in CI, and undergo annual external pen testing. | 0 Critical/High open vulns at release | Must | Production Gate | APRA CPS 234 · OWASP ASVS L2 | Annual CREST pen test + PR SAST/SCA |
| **NFR-SEC-07** | **Document Upload Malware Scanning & Rate Limiting** — All customer/broker uploads must undergo MIME validation, size limits, and antivirus scanning before storage; public endpoints enforce WAF and rate limiting. | ≤ 20 MB/file · 100% AV scan pre-read | Must | Production Gate | OWASP File Upload Cheat Sheet | EICAR malware test & WAF rule test |

### Availability & Resilience (5)

| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **NFR-REL-01** | **Target System Availability (SLO)** — Core customer portal, calculator, and origination APIs must operate across multiple availability zones with minimal unplanned downtime. | 99.95% origination · 99.9% back-office | Must | Production Gate | APRA CPS 230 | Synthetic uptime probes + monthly SLO review |
| **NFR-REL-02** | **Disaster Recovery (RTO & RPO)** — Active-passive multi-region failover between Sydney and Melbourne must recover critical origination and loan-document services within strict targets. | RTO ≤ 15 min · RPO ≤ 5 min | Must | Production Gate | APRA CPS 230 (BCP) | Bi-annual DR failover game day |
| **NFR-REL-03** | **Third-Party Vendor Graceful Degradation** — If CDR, AVM, DVS, or credit bureau APIs fail, the journey must fall back smoothly to manual upload / human review queues without crashing. | 0 full-journey outages from single vendor | Must | Demonstrated | APRA CPS 230 | Chaos drill toggling vendor outage flags |
| **NFR-REL-04** | **Idempotent Payment & Settlement Calls** — Redraw previews, progress payments, document generation, and PEXA instruction APIs must enforce idempotency keys to avoid duplicate actions. | 0 duplicate instructions on retry | Must | Planned (MVP) | Financial Integrity Standard | Automated duplicate-request integration test |
| **NFR-REL-05** | **30-Day Draft Save & Session Resilience** — Partially completed borrower applications must persist reliably so customers can resume across devices/sessions for 30 days without losing data. | 30-day draft durability · auto-save ≤ 3s | Should | Demonstrated | Customer UX Standard | Browser reload & expiry E2E test |

### Observability & Audit (4)

| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **NFR-OBS-01** | **Distributed Tracing & Correlation IDs** — Every customer click, API request, vendor call, and credit decision event must carry a single correlation ID traceable end-to-end. | 100% API requests traced (OTel) | Must | Planned (MVP) | SRE Golden Signals | Trace propagation check in staging |
| **NFR-OBS-02** | **Immutable 7-Year Compliance Audit Trail** — Credit assessments, consent receipts, policy overrides, e-signatures, and outbound bank letters must write to append-only WORM storage for 7 years. | 7-year immutable retention · hash-chained | Must | Demonstrated | NCCP Act · ASIC RG 209 | Annual audit log tampering/retrieval drill |
| **NFR-OBS-03** | **Security Alerting & 72h Breach Readiness** — SIEM alerting must flag anomalous credit lookups, mass exports, and auth spikes in near real time to meet APRA CPS 234 & OAIC NDB reporting windows. | Detect ≤ 5 min · Page ≤ 15 min · APRA ≤ 72h | Must | Demonstrated | CPS 234 · OAIC NDB | Tabletop incident response simulation |
| **NFR-OBS-04** | **SLO Error-Budget Dashboards** — Engineering and operations must monitor availability, latency, error rate, and queue SLA saturation continuously via live dashboards. | MTTR ≤ 30 min for Sev-1 incidents | Should | Planned (MVP) | SRE Practice | Alert routing test during game day |

### Accessibility & UX (4)

| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **NFR-UX-01** | **WCAG 2.1 Level AA Accessibility** — All customer forms, calculators, disclosures, and document signing screens must support keyboard navigation, screen readers, focus indicators, and ≥ 4.5:1 contrast. | WCAG 2.1 AA · 0 critical axe violations | Must | Planned (MVP) | DDA 1992 · WCAG 2.1 AA | axe-core CI + manual screen-reader audit |
| **NFR-UX-02** | **Frontend Load & Responsiveness (Web Vitals)** — Code-split routes and optimised media must keep customer pages fast on 4G mobile networks and standard desktop laptops. | LCP ≤ 2.5s · INP ≤ 200ms · CLS ≤ 0.1 | Must | Demonstrated | Core Web Vitals | Lighthouse CI mobile throttling check |
| **NFR-UX-03** | **Cross-Browser & Mobile Support** — Full functionality must be verified across the latest 2 major versions of Chrome, Safari (iOS/macOS), Edge, and Firefox across 360px–1920px viewports. | 0 blocking defects on target matrix | Should | Demonstrated | Browser Support Matrix | Playwright cross-browser smoke suite |
| **NFR-UX-04** | **Print-Ready A4 Legal Documents** — Outbound bank letters and signable contracts must print cleanly to A4 PDF without clipped tables, sidebar chrome, or broken signature blocks. | 100% clean A4 print pagination | Should | Demonstrated | NCCP Disclosure Rules | Visual PDF print regression check |

### Maintainability & Testing (4)

| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **NFR-ENG-01** | **Zero-Downtime CI/CD & Feature Flags** — Releases must support blue/green or canary rollouts, instant rollback, and runtime feature flags for policy rules and new lending products. | Rollback ≤ 5 min · 0 planned outage | Must | Planned (MVP) | DORA Metrics | Automated rollback drill in staging |
| **NFR-ENG-02** | **Automated Test Coverage on Financial Math** — Deterministic calculation logic (serviceability, APRA buffer, stamp duty across all 8 states, LMI, comparison rate) must be covered by exhaustive unit tests. | ≥ 95% coverage on credit/math engine | Must | Planned (MVP) | Internal Quality Gate | Vitest/Jest coverage gate in CI |
| **NFR-ENG-03** | **API Versioning & Modular Boundaries** — Public and partner APIs (broker portals, PEXA adapters, core banking) must follow explicit versioning and OpenAPI contracts with deprecation windows. | ≥ 6 months backward compatibility | Should | Planned (MVP) | OpenAPI 3.1 Contract | Automated breaking-change diff check |
| **NFR-ENG-04** | **Software Supply-Chain & Patch SLAs** — CI must generate an SBOM on every release and enforce remediation SLAs on known CVEs in runtime dependencies and base container images. | Critical ≤ 48h · High ≤ 7d · Med ≤ 30d | Must | Production Gate | APRA CPS 234 | Automated SCA (Snyk/Dependabot) gates |

### AI & Data Governance (4)

| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **NFR-AI-01** | **Deterministic Credit Math Separation** — AI/LLM components may summarise documents or draft banker notes, never execute binding credit decisions or overwrite interest-rate/serviceability math. | 0% unverified AI binding decisions | Must | Demonstrated | ASIC AI Governance · RG 209 | Architecture boundary review & unit tests |
| **NFR-AI-02** | **Human-in-the-Loop & ADM Transparency** — Any automated decisioning or OCR field pre-fill must display confidence scores, allow manual override, and provide customers access to human review. | 100% ADM flows disclose human review | Must | Demonstrated | Privacy Act (APP 1.7–1.9) | Compliance sign-off + UX walkthrough |
| **NFR-AI-03** | **Non-Production Synthetic Test Data Only** — Development, QA, preview, and staging environments must never contain real customer PII, TFNs, or production bank statements. | 0 real PII records outside Prod | Must | Demonstrated | Privacy Act · CPS 234 | Automated data seeding & audit check |
| **NFR-AI-04** | **Model Drift & Fairness Monitoring** — Production OCR, AVM confidence, and credit-copilot prompts must be tracked for accuracy drift, latency, and unfair bias across applicant cohorts. | Monthly drift & fairness review | Could | Production Gate | Voluntary AI Safety Standard | Evaluation benchmark + Model Risk sign-off |

## 3. Verification & Testing Plan

| ID | Domain | Method | Suggested Tooling | Cadence | Pass Criteria | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **VER-01** | Performance & Load | Baseline, Peak (5× surge), and Soak Load Testing | k6 / Gatling | Every major release & quarterly | p95 ≤ 250ms, error rate < 0.1%, clean auto-scaling | Platform SRE |
| **VER-02** | Security & API Hardening | SAST, Dependency SCA, DAST & External Penetration Test | Snyk, Semgrep, OWASP ZAP, CREST Vendor | Every PR (auto) · Annual pen test | 0 Critical/High open findings; BOLA/auth tests green | AppSec / CISO |
| **VER-03** | Resilience & DR (CPS 230) | Vendor Outage Chaos Drill & Region Failover Test | Feature flags / Chaos Mesh / Runbooks | Bi-annual game day | RTO ≤ 15m, RPO ≤ 5m, manual fallbacks operational | SRE & Operations |
| **VER-04** | Accessibility (WCAG 2.1 AA) | Automated Scans + Screen-Reader Manual Walkthrough | axe-core, Playwright, NVDA / VoiceOver | Every UI PR + annual manual audit | 0 critical axe violations; full keyboard flow works | Frontend & Design |
| **VER-05** | Frontend Speed & Print PDF | Lighthouse Mobile Throttling & A4 Print Regression | Lighthouse CI, Playwright PDF snapshot | Every release candidate | LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1, clean A4 layout | Frontend Team |
| **VER-06** | Financial Math & AI Safety | Unit/Property Tests & OCR/LLM Hallucination Eval Set | Vitest, Golden AU Lending Dataset | Every PR (math) · Monthly (AI) | ≥ 95% math coverage; 0 unverified binding AI outputs | Credit Tech & Model Risk |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.1** | 28 Dec 2026 · 06:16 | Eric | Aligned OCR extraction target (≤ 8s p95) with Target Architecture and cross-linked from ArchitectureView. | Current |
| **v1.0** | 28 Dec 2026 · 06:12 | Eric | Initial NFR baseline: 34 requirements across Performance, Security & Privacy (CPS 234 / AU Residency / TFN), Availability & DR (CPS 230), Observability, Accessibility (WCAG 2.1 AA), Maintainability, and AI Governance, plus SLO tiers and Verification Plan. | Baseline |