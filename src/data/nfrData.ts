import { formatRevisionMarkdown } from './revisionHistory';

export type NfrCategory =
  | 'Performance & Scale'
  | 'Security & Privacy'
  | 'Availability & Resilience'
  | 'Observability & Audit'
  | 'Accessibility & UX'
  | 'Maintainability & Testing'
  | 'AI & Data Governance';

export type NfrPriority = 'Must' | 'Should' | 'Could';
export type NfrReadiness = 'Demonstrated' | 'Planned (MVP)' | 'Production Gate';

export interface NfrItem {
  id: string;
  category: NfrCategory;
  title: string;
  requirement: string;
  targetMetric: string;
  rationale: string;
  priority: NfrPriority;
  status: NfrReadiness;
  standardRef: string;
  verification: string;
}

export interface SloTierRow {
  metric: string;
  category: string;
  prototype: string;
  pilotMvp: string;
  production: string;
}

export interface NfrVerificationItem {
  id: string;
  domain: string;
  method: string;
  suggestedTooling: string;
  cadence: string;
  passCriteria: string;
  owner: string;
}

export const NFR_CATEGORIES: NfrCategory[] = [
  'Performance & Scale',
  'Security & Privacy',
  'Availability & Resilience',
  'Observability & Audit',
  'Accessibility & UX',
  'Maintainability & Testing',
  'AI & Data Governance',
];

export const NFR_ITEMS: NfrItem[] = [
  // Performance & Scalability
  {
    id: 'NFR-PERF-01',
    category: 'Performance & Scale',
    title: 'Core API Response Latency',
    requirement: 'Standard read/write APIs (borrowing power, scenario save, pipeline queries, document status) must respond rapidly under normal peak traffic.',
    targetMetric: 'p95 ≤ 250ms · p99 ≤ 600ms',
    rationale: 'Keeps interactive banker and customer journeys snappy without form-save lag.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'Internal UX SLA',
    verification: 'k6 load test (500 RPS sustained)',
  },
  {
    id: 'NFR-PERF-02',
    category: 'Performance & Scale',
    title: 'Client-Side Calculator Recalculation',
    requirement: 'Borrowing power, stamp duty, LVR, LMI, and repayment split calculations must update immediately as borrowers adjust sliders or inputs.',
    targetMetric: '≤ 50ms per recalculation',
    rationale: 'Avoids round-trip delay during customer exploration and banker consultations.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'Core Web Vitals (INP)',
    verification: 'Automated perf benchmark in CI',
  },
  {
    id: 'NFR-PERF-03',
    category: 'Performance & Scale',
    title: 'Peak Rate-Change Traffic Surge',
    requirement: 'Platform must auto-scale horizontally to handle sudden demand spikes following RBA cash rate announcements or major campaigns.',
    targetMetric: '5× normal traffic · ≥ 2,000 concurrent users',
    rationale: 'Rate cuts/hikes regularly trigger multi-fold surges in Australian home loan inquiries.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'Capacity Plan',
    verification: 'Quarterly peak & spike load test',
  },
  {
    id: 'NFR-PERF-04',
    category: 'Performance & Scale',
    title: 'CDR / Open Banking & Bureau Timeouts',
    requirement: 'External calls (CDR data holders, Equifax/Illion/Experian, DVS, AVM) must execute asynchronously with strict timeouts and bounded retries.',
    targetMetric: '≤ 8s timeout · 2 retries w/ jitter',
    rationale: 'Prevents slow third-party APIs from blocking application threads or customer checkout.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'APRA CPS 230',
    verification: 'Fault-injection & wiremock latency test',
  },
  {
    id: 'NFR-PERF-05',
    category: 'Performance & Scale',
    title: 'OCR Extraction & Contract PDF Rendering',
    requirement: 'Uploaded payslips/NOAs must parse asynchronously, and A4 loan contract / letter PDFs must generate quickly on demand.',
    targetMetric: 'OCR ≤ 8s p95 · PDF ≤ 2.5s p95',
    rationale: 'Fast document turnaround is critical for competitive broker and customer time-to-yes.',
    priority: 'Should',
    status: 'Planned (MVP)',
    standardRef: 'Broker SLA Benchmark',
    verification: 'Queue throughput & PDF render timing test',
  },
  {
    id: 'NFR-PERF-06',
    category: 'Performance & Scale',
    title: 'Portfolio DTI & Risk Batch Recalculation',
    requirement: 'Nightly APRA DTI ≥ 6× portfolio cap, arrears, and reporting snapshots must finish inside the overnight batch window without locking live writes.',
    targetMetric: '≤ 30 min for 100k active loans',
    rationale: 'Ensures credit risk dashboards are accurate before 08:00 AEST banker hours.',
    priority: 'Should',
    status: 'Production Gate',
    standardRef: 'APRA ARS 223',
    verification: 'Staging volume run on synthetic dataset',
  },

  // Security & Privacy
  {
    id: 'NFR-SEC-01',
    category: 'Security & Privacy',
    title: 'Encryption in Transit & At Rest',
    requirement: 'All network traffic must enforce TLS 1.3 (HSTS enabled), and all databases, backups, and object storage must use AES-256 encryption with managed KMS key rotation.',
    targetMetric: 'TLS 1.3 · AES-256-GCM · 90-day rotation',
    rationale: 'Baseline protection for financial records, ID scans, and loan contracts.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'APRA CPS 234',
    verification: 'TLS scan, cloud posture audit (CSPM)',
  },
  {
    id: 'NFR-SEC-02',
    category: 'Security & Privacy',
    title: 'Strong MFA & Least-Privilege RBAC',
    requirement: 'Internal bankers, credit assessors, FinCrime analysts, and admins must authenticate via SSO + phishing-resistant MFA (passkey/FIDO2). Role separation enforces Maker/Checker and FinCrime-only SMR visibility.',
    targetMetric: '100% staff MFA · 0 shared logins',
    rationale: 'Prevents account takeover, unauthorised credit overrides, and tipping-off risks.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'CPS 234 · AML/CTF · FAR',
    verification: 'Quarterly access recertification & RBAC tests',
  },
  {
    id: 'NFR-SEC-03',
    category: 'Security & Privacy',
    title: 'Australian Data Residency',
    requirement: 'All primary data, backups, disaster-recovery replicas, OCR files, and logs must remain physically hosted within Australia.',
    targetMetric: '100% AU regions (Sydney / Melbourne)',
    rationale: 'Meets Privacy Act cross-border rules, CDR expectations, and customer trust.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'Privacy Act · CDR Rules',
    verification: 'Terraform/IaC policy guardrail (OPA)',
  },
  {
    id: 'NFR-SEC-04',
    category: 'Security & Privacy',
    title: 'PII & TFN Redaction in Logs & OCR',
    requirement: 'Tax File Numbers (TFNs), full account numbers, card PANs, and biometric tokens must be masked at ingestion and never written in plain text to logs or analytics.',
    targetMetric: '0 unmasked TFNs/PANs in logs',
    rationale: 'Reduces blast radius of log exposure and satisfies Privacy (TFN) Rule 2015.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'TFN Rule 2015 · CPS 234',
    verification: 'Automated log regex scan & DLP alert',
  },
  {
    id: 'NFR-SEC-05',
    category: 'Security & Privacy',
    title: 'CDR Raw Feed Auto-Purge & Consent Revocation',
    requirement: 'Raw Consumer Data Right transaction feeds must auto-purge after the statutory retention/consent window and immediately revoke active tokens on customer request.',
    targetMetric: '90-day auto-purge · < 60s token revoke',
    rationale: 'Prevents unlawful retention of redundant Open Banking customer data.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'CDR Rules (OAIC/ACCC)',
    verification: 'Automated TTL job verification & test',
  },
  {
    id: 'NFR-SEC-06',
    category: 'Security & Privacy',
    title: 'Application Security & Independent Penetration Testing',
    requirement: 'Web and API surfaces must comply with OWASP ASVS Level 2 & API Top 10, pass SAST/DAST gates in CI, and undergo annual external pen testing.',
    targetMetric: '0 Critical/High open vulns at release',
    rationale: 'Detects injection, broken object-level auth (BOLA), and session flaws before launch.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'APRA CPS 234 · OWASP ASVS L2',
    verification: 'Annual CREST pen test + PR SAST/SCA',
  },
  {
    id: 'NFR-SEC-07',
    category: 'Security & Privacy',
    title: 'Document Upload Malware Scanning & Rate Limiting',
    requirement: 'All customer/broker uploads must undergo MIME validation, size limits, and antivirus scanning before storage; public endpoints enforce WAF and rate limiting.',
    targetMetric: '≤ 20 MB/file · 100% AV scan pre-read',
    rationale: 'Blocks malicious PDFs, credential stuffing, and calculator scraping abuse.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'OWASP File Upload Cheat Sheet',
    verification: 'EICAR malware test & WAF rule test',
  },

  // Availability & Resilience
  {
    id: 'NFR-REL-01',
    category: 'Availability & Resilience',
    title: 'Target System Availability (SLO)',
    requirement: 'Core customer portal, calculator, and origination APIs must operate across multiple availability zones with minimal unplanned downtime.',
    targetMetric: '99.95% origination · 99.9% back-office',
    rationale: '≤ 22 minutes unplanned downtime per month for mission-critical lending journeys.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'APRA CPS 230',
    verification: 'Synthetic uptime probes + monthly SLO review',
  },
  {
    id: 'NFR-REL-02',
    category: 'Availability & Resilience',
    title: 'Disaster Recovery (RTO & RPO)',
    requirement: 'Active-passive multi-region failover between Sydney and Melbourne must recover critical origination and loan-document services within strict targets.',
    targetMetric: 'RTO ≤ 15 min · RPO ≤ 5 min',
    rationale: 'Protects settlement deadlines and prevents loss of signed customer consents.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'APRA CPS 230 (BCP)',
    verification: 'Bi-annual DR failover game day',
  },
  {
    id: 'NFR-REL-03',
    category: 'Availability & Resilience',
    title: 'Third-Party Vendor Graceful Degradation',
    requirement: 'If CDR, AVM, DVS, or credit bureau APIs fail, the journey must fall back smoothly to manual upload / human review queues without crashing.',
    targetMetric: '0 full-journey outages from single vendor',
    rationale: 'Required for operational resilience of critical lending service providers.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'APRA CPS 230',
    verification: 'Chaos drill toggling vendor outage flags',
  },
  {
    id: 'NFR-REL-04',
    category: 'Availability & Resilience',
    title: 'Idempotent Payment & Settlement Calls',
    requirement: 'Redraw previews, progress payments, document generation, and PEXA instruction APIs must enforce idempotency keys to avoid duplicate actions.',
    targetMetric: '0 duplicate instructions on retry',
    rationale: 'Eliminates double-drawdowns or duplicate credit bureau inquiries on network retries.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'Financial Integrity Standard',
    verification: 'Automated duplicate-request integration test',
  },
  {
    id: 'NFR-REL-05',
    category: 'Availability & Resilience',
    title: '30-Day Draft Save & Session Resilience',
    requirement: 'Partially completed borrower applications must persist reliably so customers can resume across devices/sessions for 30 days without losing data.',
    targetMetric: '30-day draft durability · auto-save ≤ 3s',
    rationale: 'Matches NAB-grade customer experience for complex joint applications.',
    priority: 'Should',
    status: 'Demonstrated',
    standardRef: 'Customer UX Standard',
    verification: 'Browser reload & expiry E2E test',
  },

  // Observability & Audit
  {
    id: 'NFR-OBS-01',
    category: 'Observability & Audit',
    title: 'Distributed Tracing & Correlation IDs',
    requirement: 'Every customer click, API request, vendor call, and credit decision event must carry a single correlation ID traceable end-to-end.',
    targetMetric: '100% API requests traced (OTel)',
    rationale: 'Dramatically reduces mean-time-to-resolve (MTTR) for stuck applications or disputes.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'SRE Golden Signals',
    verification: 'Trace propagation check in staging',
  },
  {
    id: 'NFR-OBS-02',
    category: 'Observability & Audit',
    title: 'Immutable 7-Year Compliance Audit Trail',
    requirement: 'Credit assessments, consent receipts, policy overrides, e-signatures, and outbound bank letters must write to append-only WORM storage for 7 years.',
    targetMetric: '7-year immutable retention · hash-chained',
    rationale: 'Mandatory evidence for NCCP Act, ASIC reviews, and AFCA complaints.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'NCCP Act · ASIC RG 209',
    verification: 'Annual audit log tampering/retrieval drill',
  },
  {
    id: 'NFR-OBS-03',
    category: 'Observability & Audit',
    title: 'Security Alerting & 72h Breach Readiness',
    requirement: 'SIEM alerting must flag anomalous credit lookups, mass exports, and auth spikes in near real time to meet APRA CPS 234 & OAIC NDB reporting windows.',
    targetMetric: 'Detect ≤ 5 min · Page ≤ 15 min · APRA ≤ 72h',
    rationale: 'Enables rapid containment and timely statutory notification of cyber incidents.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'CPS 234 · OAIC NDB',
    verification: 'Tabletop incident response simulation',
  },
  {
    id: 'NFR-OBS-04',
    category: 'Observability & Audit',
    title: 'SLO Error-Budget Dashboards',
    requirement: 'Engineering and operations must monitor availability, latency, error rate, and queue SLA saturation continuously via live dashboards.',
    targetMetric: 'MTTR ≤ 30 min for Sev-1 incidents',
    rationale: 'Turns non-functional targets into measurable release guardrails.',
    priority: 'Should',
    status: 'Planned (MVP)',
    standardRef: 'SRE Practice',
    verification: 'Alert routing test during game day',
  },

  // Accessibility & UX
  {
    id: 'NFR-UX-01',
    category: 'Accessibility & UX',
    title: 'WCAG 2.1 Level AA Accessibility',
    requirement: 'All customer forms, calculators, disclosures, and document signing screens must support keyboard navigation, screen readers, focus indicators, and ≥ 4.5:1 contrast.',
    targetMetric: 'WCAG 2.1 AA · 0 critical axe violations',
    rationale: 'Required for inclusive Australian banking under the Disability Discrimination Act 1992.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'DDA 1992 · WCAG 2.1 AA',
    verification: 'axe-core CI + manual screen-reader audit',
  },
  {
    id: 'NFR-UX-02',
    category: 'Accessibility & UX',
    title: 'Frontend Load & Responsiveness (Web Vitals)',
    requirement: 'Code-split routes and optimised media must keep customer pages fast on 4G mobile networks and standard desktop laptops.',
    targetMetric: 'LCP ≤ 2.5s · INP ≤ 200ms · CLS ≤ 0.1',
    rationale: 'Reduces abandonment during mobile pre-approval and property inspections.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'Core Web Vitals',
    verification: 'Lighthouse CI mobile throttling check',
  },
  {
    id: 'NFR-UX-03',
    category: 'Accessibility & UX',
    title: 'Cross-Browser & Mobile Support',
    requirement: 'Full functionality must be verified across the latest 2 major versions of Chrome, Safari (iOS/macOS), Edge, and Firefox across 360px–1920px viewports.',
    targetMetric: '0 blocking defects on target matrix',
    rationale: 'Covers over 98% of Australian consumer and banker devices.',
    priority: 'Should',
    status: 'Demonstrated',
    standardRef: 'Browser Support Matrix',
    verification: 'Playwright cross-browser smoke suite',
  },
  {
    id: 'NFR-UX-04',
    category: 'Accessibility & UX',
    title: 'Print-Ready A4 Legal Documents',
    requirement: 'Outbound bank letters and signable contracts must print cleanly to A4 PDF without clipped tables, sidebar chrome, or broken signature blocks.',
    targetMetric: '100% clean A4 print pagination',
    rationale: 'Guarantees customers, solicitors, and guarantors can retain clear legal copies.',
    priority: 'Should',
    status: 'Demonstrated',
    standardRef: 'NCCP Disclosure Rules',
    verification: 'Visual PDF print regression check',
  },

  // Maintainability & Testing
  {
    id: 'NFR-ENG-01',
    category: 'Maintainability & Testing',
    title: 'Zero-Downtime CI/CD & Feature Flags',
    requirement: 'Releases must support blue/green or canary rollouts, instant rollback, and runtime feature flags for policy rules and new lending products.',
    targetMetric: 'Rollback ≤ 5 min · 0 planned outage',
    rationale: 'Lets teams ship APRA/policy changes safely during business hours.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'DORA Metrics',
    verification: 'Automated rollback drill in staging',
  },
  {
    id: 'NFR-ENG-02',
    category: 'Maintainability & Testing',
    title: 'Automated Test Coverage on Financial Math',
    requirement: 'Deterministic calculation logic (serviceability, APRA buffer, stamp duty across all 8 states, LMI, comparison rate) must be covered by exhaustive unit tests.',
    targetMetric: '≥ 95% coverage on credit/math engine',
    rationale: 'Prevents costly rounding, buffer, or state concession regressions.',
    priority: 'Must',
    status: 'Planned (MVP)',
    standardRef: 'Internal Quality Gate',
    verification: 'Vitest/Jest coverage gate in CI',
  },
  {
    id: 'NFR-ENG-03',
    category: 'Maintainability & Testing',
    title: 'API Versioning & Modular Boundaries',
    requirement: 'Public and partner APIs (broker portals, PEXA adapters, core banking) must follow explicit versioning and OpenAPI contracts with deprecation windows.',
    targetMetric: '≥ 6 months backward compatibility',
    rationale: 'Protects broker integrations and third-party aggregators during upgrades.',
    priority: 'Should',
    status: 'Planned (MVP)',
    standardRef: 'OpenAPI 3.1 Contract',
    verification: 'Automated breaking-change diff check',
  },
  {
    id: 'NFR-ENG-04',
    category: 'Maintainability & Testing',
    title: 'Software Supply-Chain & Patch SLAs',
    requirement: 'CI must generate an SBOM on every release and enforce remediation SLAs on known CVEs in runtime dependencies and base container images.',
    targetMetric: 'Critical ≤ 48h · High ≤ 7d · Med ≤ 30d',
    rationale: 'Limits exposure to vulnerable third-party libraries and npm packages.',
    priority: 'Must',
    status: 'Production Gate',
    standardRef: 'APRA CPS 234',
    verification: 'Automated SCA (Snyk/Dependabot) gates',
  },

  // AI & Data Governance
  {
    id: 'NFR-AI-01',
    category: 'AI & Data Governance',
    title: 'Deterministic Credit Math Separation',
    requirement: 'AI/LLM components may summarise documents or draft banker notes, never execute binding credit decisions or overwrite interest-rate/serviceability math.',
    targetMetric: '0% unverified AI binding decisions',
    rationale: 'Eliminates hallucination risk in regulated lending assessments.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'ASIC AI Governance · RG 209',
    verification: 'Architecture boundary review & unit tests',
  },
  {
    id: 'NFR-AI-02',
    category: 'AI & Data Governance',
    title: 'Human-in-the-Loop & ADM Transparency',
    requirement: 'Any automated decisioning or OCR field pre-fill must display confidence scores, allow manual override, and provide customers access to human review.',
    targetMetric: '100% ADM flows disclose human review',
    rationale: 'Aligns with Australian Privacy Act automated decision-making reforms (APP 1.7–1.9).',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'Privacy Act (APP 1.7–1.9)',
    verification: 'Compliance sign-off + UX walkthrough',
  },
  {
    id: 'NFR-AI-03',
    category: 'AI & Data Governance',
    title: 'Non-Production Synthetic Test Data Only',
    requirement: 'Development, QA, preview, and staging environments must never contain real customer PII, TFNs, or production bank statements.',
    targetMetric: '0 real PII records outside Prod',
    rationale: 'Prevents accidental leakage in lower-trust test environments.',
    priority: 'Must',
    status: 'Demonstrated',
    standardRef: 'Privacy Act · CPS 234',
    verification: 'Automated data seeding & audit check',
  },
  {
    id: 'NFR-AI-04',
    category: 'AI & Data Governance',
    title: 'Model Drift & Fairness Monitoring',
    requirement: 'Production OCR, AVM confidence, and credit-copilot prompts must be tracked for accuracy drift, latency, and unfair bias across applicant cohorts.',
    targetMetric: 'Monthly drift & fairness review',
    rationale: 'Catches silent accuracy degradation as document formats or markets evolve.',
    priority: 'Could',
    status: 'Production Gate',
    standardRef: 'Voluntary AI Safety Standard',
    verification: 'Evaluation benchmark + Model Risk sign-off',
  },
];

export const SLO_TIERS: SloTierRow[] = [
  {
    metric: 'Target Availability',
    category: 'Reliability',
    prototype: 'Best-effort (Preview)',
    pilotMvp: '99.5% (business hours)',
    production: '99.95% (24×7 multi-AZ)',
  },
  {
    metric: 'API Latency (p95 / p99)',
    category: 'Performance',
    prototype: 'Client-side instant (<50ms)',
    pilotMvp: '≤ 400ms / ≤ 900ms',
    production: '≤ 250ms / ≤ 600ms',
  },
  {
    metric: 'Recovery Time / Point (RTO / RPO)',
    category: 'Disaster Recovery',
    prototype: 'LocalStorage backup',
    pilotMvp: 'RTO ≤ 2h / RPO ≤ 15m',
    production: 'RTO ≤ 15m / RPO ≤ 5m',
  },
  {
    metric: 'Peak Concurrent Users',
    category: 'Scalability',
    prototype: 'Single demo session',
    pilotMvp: '250 concurrent',
    production: '2,000+ (5× surge ready)',
  },
  {
    metric: 'Data Residency & Encryption',
    category: 'Security',
    prototype: 'Browser-local demo data',
    pilotMvp: 'AU region · TLS 1.3 / AES-256',
    production: 'AU multi-region · HSM/KMS',
  },
  {
    metric: 'Security Testing & Audit',
    category: 'Compliance',
    prototype: 'Static TypeScript & build checks',
    pilotMvp: 'PR SAST + pre-pilot pen test',
    production: 'Annual CREST pen test + CPS 234',
  },
  {
    metric: 'Audit Log Retention',
    category: 'Governance',
    prototype: 'In-session log preview',
    pilotMvp: '1 year append-only store',
    production: '7-year immutable WORM archive',
  },
  {
    metric: 'Accessibility Standard',
    category: 'Accessibility',
    prototype: 'Responsive keyboard-first UI',
    pilotMvp: 'axe-core automated AA checks',
    production: 'WCAG 2.1 AA certified audit',
  },
];

export const NFR_VERIFICATION_PLAN: NfrVerificationItem[] = [
  {
    id: 'VER-01',
    domain: 'Performance & Load',
    method: 'Baseline, Peak (5× surge), and Soak Load Testing',
    suggestedTooling: 'k6 / Gatling',
    cadence: 'Every major release & quarterly',
    passCriteria: 'p95 ≤ 250ms, error rate < 0.1%, clean auto-scaling',
    owner: 'Platform SRE',
  },
  {
    id: 'VER-02',
    domain: 'Security & API Hardening',
    method: 'SAST, Dependency SCA, DAST & External Penetration Test',
    suggestedTooling: 'Snyk, Semgrep, OWASP ZAP, CREST Vendor',
    cadence: 'Every PR (auto) · Annual pen test',
    passCriteria: '0 Critical/High open findings; BOLA/auth tests green',
    owner: 'AppSec / CISO',
  },
  {
    id: 'VER-03',
    domain: 'Resilience & DR (CPS 230)',
    method: 'Vendor Outage Chaos Drill & Region Failover Test',
    suggestedTooling: 'Feature flags / Chaos Mesh / Runbooks',
    cadence: 'Bi-annual game day',
    passCriteria: 'RTO ≤ 15m, RPO ≤ 5m, manual fallbacks operational',
    owner: 'SRE & Operations',
  },
  {
    id: 'VER-04',
    domain: 'Accessibility (WCAG 2.1 AA)',
    method: 'Automated Scans + Screen-Reader Manual Walkthrough',
    suggestedTooling: 'axe-core, Playwright, NVDA / VoiceOver',
    cadence: 'Every UI PR + annual manual audit',
    passCriteria: '0 critical axe violations; full keyboard flow works',
    owner: 'Frontend & Design',
  },
  {
    id: 'VER-05',
    domain: 'Frontend Speed & Print PDF',
    method: 'Lighthouse Mobile Throttling & A4 Print Regression',
    suggestedTooling: 'Lighthouse CI, Playwright PDF snapshot',
    cadence: 'Every release candidate',
    passCriteria: 'LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1, clean A4 layout',
    owner: 'Frontend Team',
  },
  {
    id: 'VER-06',
    domain: 'Financial Math & AI Safety',
    method: 'Unit/Property Tests & OCR/LLM Hallucination Eval Set',
    suggestedTooling: 'Vitest, Golden AU Lending Dataset',
    cadence: 'Every PR (math) · Monthly (AI)',
    passCriteria: '≥ 95% math coverage; 0 unverified binding AI outputs',
    owner: 'Credit Tech & Model Risk',
  },
];

export function generateNfrMarkdown(): string {
  const mustCount = NFR_ITEMS.filter((i) => i.priority === 'Must').length;
  const demoCount = NFR_ITEMS.filter((i) => i.status === 'Demonstrated').length;
  const lines: string[] = [
    '# Eric Home — Non-Functional Requirements (NFR)',
    '',
    '> Comprehensive performance, security, resilience, accessibility, observability, maintainability, and AI governance targets for an Australian Home Loan origination platform aligned with **APRA CPS 230 / CPS 234**, **CDR / Privacy Act**, **NCCP**, and **WCAG 2.1 AA**.',
    '',
    `- **Total NFRs:** ${NFR_ITEMS.length} (${mustCount} Must-have · ${demoCount} Demonstrated in Prototype)`,
    '- **Target Availability:** 99.95% origination (24×7 multi-AZ)',
    '- **Target API Latency:** p95 ≤ 250ms · p99 ≤ 600ms',
    '- **Disaster Recovery:** RTO ≤ 15 min · RPO ≤ 5 min (Sydney / Melbourne AU)',
    '',
    '## 1. Environment SLO Targets & Readiness Tiers',
    '',
    '| Metric | Category | Prototype (Current) | Pilot / MVP | Production (National) |',
    '| :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const row of SLO_TIERS) {
    lines.push(`| **${row.metric}** | ${row.category} | ${row.prototype} | ${row.pilotMvp} | ${row.production} |`);
  }

  lines.push('', '## 2. Full NFR Catalogue', '');
  for (const cat of NFR_CATEGORIES) {
    const items = NFR_ITEMS.filter((i) => i.category === cat);
    lines.push(`### ${cat} (${items.length})`, '');
    lines.push('| ID | Requirement | Target Metric | Priority | Status | Standard | Verification |');
    lines.push('| :--- | :--- | :--- | :---: | :---: | :--- | :--- |');
    for (const item of items) {
      lines.push(
        `| **${item.id}** | **${item.title}** — ${item.requirement} | ${item.targetMetric} | ${item.priority} | ${item.status} | ${item.standardRef} | ${item.verification} |`
      );
    }
    lines.push('');
  }

  lines.push('## 3. Verification & Testing Plan', '');
  lines.push('| ID | Domain | Method | Suggested Tooling | Cadence | Pass Criteria | Owner |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const v of NFR_VERIFICATION_PLAN) {
    lines.push(
      `| **${v.id}** | ${v.domain} | ${v.method} | ${v.suggestedTooling} | ${v.cadence} | ${v.passCriteria} | ${v.owner} |`
    );
  }

  lines.push(formatRevisionMarkdown('nfr'));
  return lines.join('\n');
}
