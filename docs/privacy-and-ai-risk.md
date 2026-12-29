# Eric Home — Privacy Impact & AI Risk Assessment

> OAIC Privacy Impact Assessment (PIA), APRA CPS 234 data classification & threat model, and AI Model Risk Governance Cards. Snapshot: **Dec 2026 · OAIC PIA · APRA CPS 234 · AU AI Safety Standard**. Cross-references: [`docs/compliance-and-legal.md`](./compliance-and-legal.md) · [`docs/non-functional-requirements.md`](./non-functional-requirements.md) · [`docs/data-and-integration-spec.md`](./data-and-integration-spec.md).

## OAIC Privacy Impact Assessment (PIA)

| ID | Principle / Obligation | Data Flow | Inherent | Eric Home Control | Residual | Ref |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| PIA-01 | **APP 1.7–1.9 · Automated Decisions (ADM)** | Serviceability engine, AVM cascade, AI OCR extraction & Credit Copilot memo drafting | High | Mandatory upfront ADM notice in OB-01 & SIGN-02; zero AI-only auto-declines; borrower can request human credit review at any time. | **Low** | REG-22, REG-27 · NFR-AI-01 |
| PIA-02 | **CDR Rules · Open Banking Consent & Purge** | 90-day bank transaction & liability feed via FAPI 1.0 mTLS ADR gateway | Critical | Granular consent receipt (CNS-*), instant customer Revoke button, and automated 90-day hard deletion job for raw CDR JSON feeds. | **Low** | REG-18 · NFR-SEC-06 |
| PIA-03 | **Privacy (TFN) Rule 2015 · Tax File Numbers** | ATO Notices of Assessment (DOC-04), payslips (DOC-03), and tax returns uploaded to portal | Critical | Pre-OCR automated regex & vision masking strips TFNs prior to storage, indexing, logs, or AI inference; target = 0 unmasked TFNs. | **Low** | REG-05, REG-17 · NFR-SEC-04 |
| PIA-04 | **APP 8 · Cross-Border Disclosure & Residency** | Application PII, credit reports, uploaded documents, AI inference & backups | High | 100% Australian cloud hosting (ap-southeast-2 Sydney primary + ap-southeast-4 Melbourne DR); zero overseas model training or telemetry egress. | **Low** | REG-05, REG-17 · NFR-SEC-02 |
| PIA-05 | **Banking Code 2025 · DFV Safe Mode Privacy** | Joint applications, SMS alerts (CO.7), Wet-Sign Express Post packs (OB-12), co-borrower notifications, and shared redraw requests | Critical | DFV Safe Mode suppresses shared address/contact disclosures, routes physical Wet-Sign packs strictly to a safe PO Box or private Branch pickup (never shared home address), routes private alerts to safe channel, and freezes joint redraw where flagged. | **Low** | REG-12 · OB-09, OB-12 |
| PIA-06 | **AML/CTF s.123 · SMR Quarantine (No Tipping-Off)** | Suspicious Matter Reports, PEP/sanctions hits, and tampered PDF fraud alerts | Critical | Logical & cryptographic vault partition restricted strictly to FinCrime Officers; customer/broker portals and decline letters (OB-07) never see SMR flags. | **Low** | REG-16 · NFR-SEC-05 |
| PIA-07 | **OAIC NDB & APRA CPS 234 · Breach Response** | Security telemetry, SIEM alerts, and unauthorised access detection | High | 24×7 SOC monitoring, automated anomaly alerts, and tested 72-hour APRA CPS 234 / OAIC NDB incident response playbook. | **Low** | REG-05, REG-17 · NFR-OBS-03 |
| PIA-08 | **APP 13 · Correction of Personal Info (Change of Name)** | Marriage, Divorce, BDM Deed Poll & DFV legal name updates across loan, offset, CCR & optional PEXA Title | High | $0-fee self-serve flow requiring official State/Territory BDM cert (DOC-25) + DVS/ARNECC VOI (SIGN-11); encrypted previous_legal_names_enc history; zero co-borrower notice in DFV Safe Mode (OB-11). | **Low** | REG-12, REG-15, REG-17, REG-19 · OB-11 |

## Data Classification & Residency Controls (CPS 234)

| Classification Tier | Examples | Encryption & Hosting | Access Control | Retention & Purge |
| :--- | :--- | :--- | :--- | :--- |
| **Restricted (Tier 1)** | DVS ID images, CDR raw bank feeds, Equifax CCR reports, FinCrime SMRs, DFV Safe Mode notes | TLS 1.3 in transit · AES-256-GCM AU KMS (customer-managed keys) · FinCrime separate partition | Least-privilege RBAC + ABAC + MFA/OIDC + per-read audit log (CO.11) | CDR raw: 90-day purge · DVS biometric: 0d post-score · NCCP evidence: 7-year WORM |
| **Confidential (Tier 2)** | Loan applications (HL-*), contracts (SIGN-01..11), valuations, credit memos, settlement payouts | TLS 1.3 · AES-256-GCM AU KMS · Sydney primary + Melbourne DR | Authenticated borrower (own deals), assigned broker (ACL scoped), banker/credit DLA tier | 7-year immutable WORM retention post loan closure (CO.11) |
| **Internal (Tier 3)** | Credit policy config tables, HEM benchmarks, ARS 223 aggregates, SRE telemetry metrics | Encrypted AU storage with strict PII scrubbing in logs/traces | Staff OIDC SSO (Credit Risk, Product, Engineering, Ops) | 3-year operational logs · 7-year policy version history |
| **Public (Tier 4)** | Advertised interest & comparison rates, TMDs (TMD-01..04), calculators, Financial Services Guide | AU Edge CDN with signed integrity headers | Public read-only; Product & Legal approval required to publish changes | Historical rate & TMD archive retained 7 years for ASIC audit |

## Key Threat Scenarios & Mitigations

| ID | Threat Scenario | Attack Vector | Preventive & Detective Control | Response SLA |
| :--- | :--- | :--- | :--- | :--- |
| THR-01 | **Settlement Payout Redirection / BEC Scam** | Compromised conveyancer email altering vendor or discharge BSB/Account before settlement. | AP+ Confirmation of Payee (CoP) mandatory pre-RTGS + SPF scam-hold escalation + dual-control callback. | Immediate payout pause · < 4h FinCrime review |
| THR-02 | **Forged Payslips / Altered Bank Statements** | Edited PDF income documents submitted via direct upload or broker portal. | PDF metadata/font tamper detection (AV.1), CDR 90-day cross-check, and mandatory banker verification (task-ocr-review). | Auto-isolate to FinCrime queue in < 8s |
| THR-03 | **Unauthorised Broker / Staff Data Scraping** | Compromised broker credentials or over-privileged staff account enumerating loan IDs. | mTLS + OIDC MFA, ABAC deal-ownership enforcement, WAF rate limits, and SIEM bulk-read anomaly lock. | Auto token revoke < 60s · 72h CPS 234 assessment |
| THR-04 | **Prompt Injection or PII Leakage in AI Pipeline** | Malicious text hidden inside uploaded PDF attempting to override Credit Copilot rules or exfiltrate data. | Strict schema-bound extraction, pre-OCR TFN masking, private Sydney VPC inference (zero outbound internet), human sign-off. | Zero autonomous actions · flagged in AI audit log |

## AI Model Risk Governance Cards

### AI-01 · Eric Home Document AI OCR & Classifier

- **Purpose:** Classifies uploaded documents (DOC-01..25 incl. official BDM name certificates), extracts income/liability/contract fields, and screens PDFs for tampering.
- **Hosting & Residency:** Private AU VPC endpoint in Sydney (ap-southeast-2); zero third-party model training.
- **Input Redaction:** Automated TFN masking & non-essential metadata stripping prior to inference.
- **Decision Authority:** Advisory extraction only — NEVER approves, declines, or overrides credit policy rules.
- **Accuracy & Latency SLA:** ≥ 92% field extraction accuracy · ≤ 8s p95 per document.
- **Human-in-the-Loop Gate:** Every field < 90% confidence highlighted for mandatory banker keying/review (task-ocr-review); 100% overrides logged.
- **Monitoring & Re-validation:** Weekly precision/recall dashboard by document type; quarterly Model Risk Committee re-validation.

### AI-02 · Eric Home Credit Copilot Memo Drafter

- **Purpose:** Synthesizes verified CDR, Equifax CCR, AVM, and serviceability math into a structured draft Credit Assessment Memo.
- **Hosting & Residency:** Private AU VPC endpoint in Sydney (ap-southeast-2); zero prompt retention by vendor.
- **Input Redaction:** Consumes structured canonical JSON only (no raw TFNs, no FinCrime SMR partition data).
- **Decision Authority:** Draft memo synthesis only — Delegated Credit Officer (DLA Tier 1–4) owns final Approve / Refer / Decline decision.
- **Accuracy & Latency SLA:** ≤ 4s p95 memo draft · 100% numeric citation traced back to deterministic APRA Rules Engine.
- **Human-in-the-Loop Gate:** Credit Officer must review, edit, and sign off every memo (task-credit-signoff); APP 1.7–1.9 ADM disclosure issued (OB-01).
- **Monitoring & Re-validation:** Monthly hallucination/citation audit (target: 0% uncited figures) + bias/fairness check across borrower segments.


## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.2** | 29 Dec 2026 · 07:30 | Eric | Updated PIA-05 (DFV Safe Mode Privacy) to enforce safe PO Box / Branch pickup controls on physical Wet-Sign Express Post packs (OB-12) so packs are never posted to a shared residential address. | Current |
| **v1.1** | 29 Dec 2026 · 07:15 | Eric | Added PIA-08 (APP 13 Correction of Personal Information — Legal Change of Name): official BDM DOC-25 verification, encrypted alias retention, DFV Safe Mode co-borrower alert suppression, and synced DOC-01..25 / SIGN-01..11 references. | Updated |
| **v1.0** | 28 Dec 2026 · 06:50 | Eric | Initial OAIC Privacy Impact Assessment (APP 1–13, APP 1.7–1.9 ADM, 90-day CDR purge, zero-TFN redaction, DFV Safe Mode), CPS 234 data classification & threat controls, and AI Model Risk Governance Cards for AI OCR and Credit Copilot. | Baseline |