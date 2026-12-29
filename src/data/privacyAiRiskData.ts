import { formatRevisionMarkdown } from './revisionHistory';

export interface PiaAssessmentRow {
  id: string;
  privacyPrinciple: string;
  dataFlow: string;
  inherentRisk: 'Critical' | 'High' | 'Medium';
  ericHomeControl: string;
  residualRisk: 'Low' | 'Medium';
  linkedRef: string;
}

export interface DataClassificationRow {
  tier: 'Restricted (Tier 1)' | 'Confidential (Tier 2)' | 'Internal (Tier 3)' | 'Public (Tier 4)';
  examples: string;
  encryptionAndStorage: string;
  accessControl: string;
  retentionAndPurge: string;
}

export interface ThreatScenarioRow {
  id: string;
  threat: string;
  attackVector: string;
  controlAndDetection: string;
  responseSla: string;
}

export interface AiModelRiskCard {
  id: string;
  modelName: string;
  purpose: string;
  hostingAndResidency: string;
  inputRedaction: string;
  decisionAuthority: string;
  accuracyAndLatencySla: string;
  humanInTheLoopGate: string;
  driftAndAuditPlan: string;
}

export const PRIVACY_AI_AS_OF = 'Dec 2026 · OAIC PIA · APRA CPS 234 · AU AI Safety Standard';

export const PIA_ASSESSMENT_ROWS: PiaAssessmentRow[] = [
  {
    id: 'PIA-01',
    privacyPrinciple: 'APP 1.7–1.9 · Automated Decisions (ADM)',
    dataFlow: 'Serviceability engine, AVM cascade, AI OCR extraction & Credit Copilot memo drafting',
    inherentRisk: 'High',
    ericHomeControl: 'Mandatory upfront ADM notice in OB-01 & SIGN-02; zero AI-only auto-declines; borrower can request human credit review at any time.',
    residualRisk: 'Low',
    linkedRef: 'REG-22, REG-27 · NFR-AI-01',
  },
  {
    id: 'PIA-02',
    privacyPrinciple: 'CDR Rules · Open Banking Consent & Purge',
    dataFlow: '90-day bank transaction & liability feed via FAPI 1.0 mTLS ADR gateway',
    inherentRisk: 'Critical',
    ericHomeControl: 'Granular consent receipt (CNS-*), instant customer Revoke button, and automated 90-day hard deletion job for raw CDR JSON feeds.',
    residualRisk: 'Low',
    linkedRef: 'REG-18 · NFR-SEC-06',
  },
  {
    id: 'PIA-03',
    privacyPrinciple: 'Privacy (TFN) Rule 2015 · Tax File Numbers',
    dataFlow: 'ATO Notices of Assessment (DOC-04), payslips (DOC-03), and tax returns uploaded to portal',
    inherentRisk: 'Critical',
    ericHomeControl: 'Pre-OCR automated regex & vision masking strips TFNs prior to storage, indexing, logs, or AI inference; target = 0 unmasked TFNs.',
    residualRisk: 'Low',
    linkedRef: 'REG-05, REG-17 · NFR-SEC-04',
  },
  {
    id: 'PIA-04',
    privacyPrinciple: 'APP 8 · Cross-Border Disclosure & Residency',
    dataFlow: 'Application PII, credit reports, uploaded documents, AI inference & backups',
    inherentRisk: 'High',
    ericHomeControl: '100% Australian cloud hosting (ap-southeast-2 Sydney primary + ap-southeast-4 Melbourne DR); zero overseas model training or telemetry egress.',
    residualRisk: 'Low',
    linkedRef: 'REG-05, REG-17 · NFR-SEC-02',
  },
  {
    id: 'PIA-05',
    privacyPrinciple: 'Banking Code 2025 · DFV Safe Mode Privacy',
    dataFlow: 'Joint applications, SMS alerts (CO.7), Wet-Sign Express Post packs (OB-12), co-borrower notifications, and shared redraw requests',
    inherentRisk: 'Critical',
    ericHomeControl: 'DFV Safe Mode suppresses shared address/contact disclosures, routes physical Wet-Sign packs strictly to a safe PO Box or private Branch pickup (never shared home address), routes private alerts to safe channel, and freezes joint redraw where flagged.',
    residualRisk: 'Low',
    linkedRef: 'REG-12 · OB-09, OB-12',
  },
  {
    id: 'PIA-06',
    privacyPrinciple: 'AML/CTF s.123 · SMR Quarantine (No Tipping-Off)',
    dataFlow: 'Suspicious Matter Reports, PEP/sanctions hits, and tampered PDF fraud alerts',
    inherentRisk: 'Critical',
    ericHomeControl: 'Logical & cryptographic vault partition restricted strictly to FinCrime Officers; customer/broker portals and decline letters (OB-07) never see SMR flags.',
    residualRisk: 'Low',
    linkedRef: 'REG-16 · NFR-SEC-05',
  },
  {
    id: 'PIA-07',
    privacyPrinciple: 'OAIC NDB & APRA CPS 234 · Breach Response',
    dataFlow: 'Security telemetry, SIEM alerts, and unauthorised access detection',
    inherentRisk: 'High',
    ericHomeControl: '24×7 SOC monitoring, automated anomaly alerts, and tested 72-hour APRA CPS 234 / OAIC NDB incident response playbook.',
    residualRisk: 'Low',
    linkedRef: 'REG-05, REG-17 · NFR-OBS-03',
  },
  {
    id: 'PIA-08',
    privacyPrinciple: 'APP 13 · Correction of Personal Info (Change of Name)',
    dataFlow: 'Marriage, Divorce, BDM Deed Poll & DFV legal name updates across loan, offset, CCR & optional PEXA Title',
    inherentRisk: 'High',
    ericHomeControl: '$0-fee self-serve flow requiring official State/Territory BDM cert (DOC-25) + DVS/ARNECC VOI (SIGN-11); encrypted previous_legal_names_enc history; zero co-borrower notice in DFV Safe Mode (OB-11).',
    residualRisk: 'Low',
    linkedRef: 'REG-12, REG-15, REG-17, REG-19 · OB-11',
  },
];

export const DATA_CLASSIFICATION: DataClassificationRow[] = [
  {
    tier: 'Restricted (Tier 1)',
    examples: 'DVS ID images, CDR raw bank feeds, Equifax CCR reports, FinCrime SMRs, DFV Safe Mode notes',
    encryptionAndStorage: 'TLS 1.3 in transit · AES-256-GCM AU KMS (customer-managed keys) · FinCrime separate partition',
    accessControl: 'Least-privilege RBAC + ABAC + MFA/OIDC + per-read audit log (CO.11)',
    retentionAndPurge: 'CDR raw: 90-day purge · DVS biometric: 0d post-score · NCCP evidence: 7-year WORM',
  },
  {
    tier: 'Confidential (Tier 2)',
    examples: 'Loan applications (HL-*), contracts (SIGN-01..11), valuations, credit memos, settlement payouts',
    encryptionAndStorage: 'TLS 1.3 · AES-256-GCM AU KMS · Sydney primary + Melbourne DR',
    accessControl: 'Authenticated borrower (own deals), assigned broker (ACL scoped), banker/credit DLA tier',
    retentionAndPurge: '7-year immutable WORM retention post loan closure (CO.11)',
  },
  {
    tier: 'Internal (Tier 3)',
    examples: 'Credit policy config tables, HEM benchmarks, ARS 223 aggregates, SRE telemetry metrics',
    encryptionAndStorage: 'Encrypted AU storage with strict PII scrubbing in logs/traces',
    accessControl: 'Staff OIDC SSO (Credit Risk, Product, Engineering, Ops)',
    retentionAndPurge: '3-year operational logs · 7-year policy version history',
  },
  {
    tier: 'Public (Tier 4)',
    examples: 'Advertised interest & comparison rates, TMDs (TMD-01..04), calculators, Financial Services Guide',
    encryptionAndStorage: 'AU Edge CDN with signed integrity headers',
    accessControl: 'Public read-only; Product & Legal approval required to publish changes',
    retentionAndPurge: 'Historical rate & TMD archive retained 7 years for ASIC audit',
  },
];

export const THREAT_SCENARIOS: ThreatScenarioRow[] = [
  {
    id: 'THR-01',
    threat: 'Settlement Payout Redirection / BEC Scam',
    attackVector: 'Compromised conveyancer email altering vendor or discharge BSB/Account before settlement.',
    controlAndDetection: 'AP+ Confirmation of Payee (CoP) mandatory pre-RTGS + SPF scam-hold escalation + dual-control callback.',
    responseSla: 'Immediate payout pause · < 4h FinCrime review',
  },
  {
    id: 'THR-02',
    threat: 'Forged Payslips / Altered Bank Statements',
    attackVector: 'Edited PDF income documents submitted via direct upload or broker portal.',
    controlAndDetection: 'PDF metadata/font tamper detection (AV.1), CDR 90-day cross-check, and mandatory banker verification (task-ocr-review).',
    responseSla: 'Auto-isolate to FinCrime queue in < 8s',
  },
  {
    id: 'THR-03',
    threat: 'Unauthorised Broker / Staff Data Scraping',
    attackVector: 'Compromised broker credentials or over-privileged staff account enumerating loan IDs.',
    controlAndDetection: 'mTLS + OIDC MFA, ABAC deal-ownership enforcement, WAF rate limits, and SIEM bulk-read anomaly lock.',
    responseSla: 'Auto token revoke < 60s · 72h CPS 234 assessment',
  },
  {
    id: 'THR-04',
    threat: 'Prompt Injection or PII Leakage in AI Pipeline',
    attackVector: 'Malicious text hidden inside uploaded PDF attempting to override Credit Copilot rules or exfiltrate data.',
    controlAndDetection: 'Strict schema-bound extraction, pre-OCR TFN masking, private Sydney VPC inference (zero outbound internet), human sign-off.',
    responseSla: 'Zero autonomous actions · flagged in AI audit log',
  },
];

export const AI_MODEL_RISK_CARDS: AiModelRiskCard[] = [
  {
    id: 'AI-01',
    modelName: 'Eric Home Document AI OCR & Classifier',
    purpose: 'Classifies uploaded documents (DOC-01..25 incl. official BDM name certificates), extracts income/liability/contract fields, and screens PDFs for tampering.',
    hostingAndResidency: 'Private AU VPC endpoint in Sydney (ap-southeast-2); zero third-party model training.',
    inputRedaction: 'Automated TFN masking & non-essential metadata stripping prior to inference.',
    decisionAuthority: 'Advisory extraction only — NEVER approves, declines, or overrides credit policy rules.',
    accuracyAndLatencySla: '≥ 92% field extraction accuracy · ≤ 8s p95 per document.',
    humanInTheLoopGate: 'Every field < 90% confidence highlighted for mandatory banker keying/review (task-ocr-review); 100% overrides logged.',
    driftAndAuditPlan: 'Weekly precision/recall dashboard by document type; quarterly Model Risk Committee re-validation.',
  },
  {
    id: 'AI-02',
    modelName: 'Eric Home Credit Copilot Memo Drafter',
    purpose: 'Synthesizes verified CDR, Equifax CCR, AVM, and serviceability math into a structured draft Credit Assessment Memo.',
    hostingAndResidency: 'Private AU VPC endpoint in Sydney (ap-southeast-2); zero prompt retention by vendor.',
    inputRedaction: 'Consumes structured canonical JSON only (no raw TFNs, no FinCrime SMR partition data).',
    decisionAuthority: 'Draft memo synthesis only — Delegated Credit Officer (DLA Tier 1–4) owns final Approve / Refer / Decline decision.',
    accuracyAndLatencySla: '≤ 4s p95 memo draft · 100% numeric citation traced back to deterministic APRA Rules Engine.',
    humanInTheLoopGate: 'Credit Officer must review, edit, and sign off every memo (task-credit-signoff); APP 1.7–1.9 ADM disclosure issued (OB-01).',
    driftAndAuditPlan: 'Monthly hallucination/citation audit (target: 0% uncited figures) + bias/fairness check across borrower segments.',
  },
];

export function generatePrivacyAiRiskMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Privacy Impact & AI Risk Assessment',
    '',
    `> OAIC Privacy Impact Assessment (PIA), APRA CPS 234 data classification & threat model, and AI Model Risk Governance Cards. Snapshot: **${PRIVACY_AI_AS_OF}**. Cross-references: [\`docs/compliance-and-legal.md\`](./compliance-and-legal.md) · [\`docs/non-functional-requirements.md\`](./non-functional-requirements.md) · [\`docs/data-and-integration-spec.md\`](./data-and-integration-spec.md).`,
    '',
    '## OAIC Privacy Impact Assessment (PIA)',
    '',
    '| ID | Principle / Obligation | Data Flow | Inherent | Eric Home Control | Residual | Ref |',
    '| :--- | :--- | :--- | :---: | :--- | :---: | :--- |',
  ];

  for (const p of PIA_ASSESSMENT_ROWS) {
    lines.push(
      `| ${p.id} | **${p.privacyPrinciple}** | ${p.dataFlow} | ${p.inherentRisk} | ${p.ericHomeControl} | **${p.residualRisk}** | ${p.linkedRef} |`
    );
  }

  lines.push('', '## Data Classification & Residency Controls (CPS 234)', '');
  lines.push('| Classification Tier | Examples | Encryption & Hosting | Access Control | Retention & Purge |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const c of DATA_CLASSIFICATION) {
    lines.push(`| **${c.tier}** | ${c.examples} | ${c.encryptionAndStorage} | ${c.accessControl} | ${c.retentionAndPurge} |`);
  }

  lines.push('', '## Key Threat Scenarios & Mitigations', '');
  lines.push('| ID | Threat Scenario | Attack Vector | Preventive & Detective Control | Response SLA |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const t of THREAT_SCENARIOS) {
    lines.push(`| ${t.id} | **${t.threat}** | ${t.attackVector} | ${t.controlAndDetection} | ${t.responseSla} |`);
  }

  lines.push('', '## AI Model Risk Governance Cards', '');
  for (const m of AI_MODEL_RISK_CARDS) {
    lines.push(`### ${m.id} · ${m.modelName}`, '');
    lines.push(`- **Purpose:** ${m.purpose}`);
    lines.push(`- **Hosting & Residency:** ${m.hostingAndResidency}`);
    lines.push(`- **Input Redaction:** ${m.inputRedaction}`);
    lines.push(`- **Decision Authority:** ${m.decisionAuthority}`);
    lines.push(`- **Accuracy & Latency SLA:** ${m.accuracyAndLatencySla}`);
    lines.push(`- **Human-in-the-Loop Gate:** ${m.humanInTheLoopGate}`);
    lines.push(`- **Monitoring & Re-validation:** ${m.driftAndAuditPlan}`, '');
  }

  lines.push(formatRevisionMarkdown('privacyai'));
  return lines.join('\n');
}
