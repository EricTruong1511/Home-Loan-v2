import { formatRevisionMarkdown } from './revisionHistory';

export interface TestStreamRow {
  id: string;
  stream: string;
  scope: string;
  toolOrMethod: string;
  passCriteria: string;
  phaseGate: 'Phase 1 (MVP)' | 'Phase 2 (Pilot)' | 'Phase 3 (Scale)';
  owner: string;
}

export interface PilotGateRow {
  id: string;
  gateType: 'Entry Gate' | 'Live Telemetry' | 'Exit Gate';
  criterion: string;
  targetMetric: string;
  approver: string;
}

export interface TrainingProgramRow {
  audience: string;
  headcount: string;
  modules: string;
  deliveryFormat: string;
  completionTarget: string;
}

export interface CutoverStepRow {
  stage: string;
  window: string;
  activities: string;
  goNoGoCheck: string;
  rollbackTrigger: string;
}

export interface HypercareSlaRow {
  severity: 'Sev 1 (Critical)' | 'Sev 2 (High)' | 'Sev 3 (Medium)' | 'Sev 4 (Low)';
  examples: string;
  ackSla: string;
  resolutionTarget: string;
  escalationPath: string;
}

export const GOLIVE_AS_OF = 'Dec 2026 · Verification, 30-Broker Pilot & Cutover Plan';

export const TEST_STREAMS: TestStreamRow[] = [
  {
    id: 'TST-01',
    stream: '500-Deal Calculation Parity Suite',
    scope: 'APRA ≥3.0% buffer, 5.75% floor, 1.0% streamline refi, HEM, 3.8% CC shading, FY25-26 ATO tax, LMI, 8-state stamp duty & Rate Lock math.',
    toolOrMethod: 'Automated golden-dataset regression vs. Credit Risk actuarial workbook',
    passCriteria: '$0.00 variance across all 500 test deals (OO, Investor, FHB 5%/2%, Construction, Multi-split).',
    phaseGate: 'Phase 1 (MVP)',
    owner: 'Credit Risk & QA Lead',
  },
  {
    id: 'TST-02',
    stream: 'Security, TFN Redaction & CPS 234 Pen-Test',
    scope: 'Customer Portal, Banker Portal, API Gateway, RBAC/ABAC, FinCrime SMR isolation, and TFN masking pipeline.',
    toolOrMethod: 'CREST-accredited external pen-test + automated SAST/DAST CI gate',
    passCriteria: 'Zero Critical/High findings; 0 unmasked TFNs across 1,000 synthetic NOA/payslip uploads.',
    phaseGate: 'Phase 1 (MVP)',
    owner: 'CISO',
  },
  {
    id: 'TST-03',
    stream: 'Accessibility (WCAG 2.1 AA) & Web Vitals',
    scope: 'Customer Calculators, Pre-Approval, 30-day draft resume, A4 Sign Pack, and Stage 5 Servicing Hub.',
    toolOrMethod: 'axe-core CI + NVDA/VoiceOver manual audit + Lighthouse CI',
    passCriteria: '0 WCAG 2.1 AA blockers · LCP ≤ 2.5s · INP ≤ 200ms · keyboard-only end-to-end sign-off.',
    phaseGate: 'Phase 1 (MVP)',
    owner: 'Origination UX Lead',
  },
  {
    id: 'TST-04',
    stream: 'LIXI 2.2, CDR, AI OCR & PEXA End-to-End UAT',
    scope: 'ApplyOnline ingestion, 90-day CDR feed + revoke/purge, AI OCR (<8s), Equifax CCR, CoreLogic AVM, e-Sign & PEXA sync.',
    toolOrMethod: 'Partner sandbox end-to-end tests + 50 banker/broker UAT journeys',
    passCriteria: 'AI OCR ≥92% accuracy (≤8s p95), PDF ≤2.5s p95, CDR 90-day purge verified, 100% E2E pass.',
    phaseGate: 'Phase 2 (Pilot)',
    owner: 'Integration & AI Leads',
  },
  {
    id: 'TST-05',
    stream: '5× Surge Load Test & CPS 230 DR Failover Drill',
    scope: 'Simulated RBA rate-cut traffic spike (5× baseline) and forced Sydney (ap-southeast-2) → Melbourne (ap-southeast-4) failover.',
    toolOrMethod: 'k6 distributed load test + live chaos failover game day',
    passCriteria: 'API p95 ≤ 250ms at 5× load · RTO ≤ 15 min · RPO ≤ 5 min · zero duplicate core accounts.',
    phaseGate: 'Phase 3 (Scale)',
    owner: 'Platform SRE Lead',
  },
];

export const PILOT_GATES: PilotGateRow[] = [
  {
    id: 'PLT-01',
    gateType: 'Entry Gate',
    criterion: 'Signed Legal Pack & DDO TMDs (RSK-09)',
    targetMetric: 'General Counsel sign-off on TMD-01..04, OB-01..12, SIGN-01..11 & APP 1.7–1.9 policy',
    approver: 'General Counsel & Product Owner',
  },
  {
    id: 'PLT-02',
    gateType: 'Entry Gate',
    criterion: '30 Pilot Brokers Accredited & LIXI Verified',
    targetMetric: '30 ACL brokers trained on BID (DOC-23), LIXI 2.2 zero re-key & live status webhooks',
    approver: 'Broker Lead',
  },
  {
    id: 'PLT-03',
    gateType: 'Live Telemetry',
    criterion: 'Conditional Approval & Supporting Doc SLAs',
    targetMetric: '< 24h Purchase · < 48h Refinance · 1 bus. day supporting doc review',
    approver: 'Head of Credit Assessment',
  },
  {
    id: 'PLT-04',
    gateType: 'Live Telemetry',
    criterion: 'AI OCR Override & REP 837 Offset Accuracy',
    targetMetric: 'OCR ≥ 92% accuracy · 100% linked offset accounts verified prior to drawdown',
    approver: 'CRO & Head of AI',
  },
  {
    id: 'PLT-05',
    gateType: 'Exit Gate',
    criterion: '200 Pilot Loans Settled Cleanly',
    targetMetric: '≥ 200 settled loans · > 98% on-time PEXA settlement · zero Sev 1 compliance breaches',
    approver: 'SteerCo (Executive Sponsor)',
  },
];

export const TRAINING_PROGRAM: TrainingProgramRow[] = [
  {
    audience: 'Retail Bankers & Lending Specialists',
    headcount: '45–80 staff',
    modules: '6-stage workbench, split/offset builder, DFV Safe Mode (REG-12), Small Biz <$5M, and A4 Sign Pack walkthrough.',
    deliveryFormat: 'Interactive sandbox labs + role-play certification',
    completionTarget: '100% certified 2 weeks before Phase 1 MVP launch',
  },
  {
    audience: 'Credit Assessors (DLA Tiers 1–3)',
    headcount: '18–25 staff',
    modules: 'Credit Copilot memo review & override logging, APRA DTI ≥6x cap monitoring, streamline 1.0% refi, and ADM rules.',
    deliveryFormat: 'Case-study workshops using 20 real-world sample deals',
    completionTarget: '100% certified prior to Phase 2 Pilot',
  },
  {
    audience: '30 Pilot Brokers → National Broker Network',
    headcount: '30 pilot → 500+ scale',
    modules: 'ApplyOnline / LIXI 2.2 submission, BID checklist (DOC-23), live MIR tracking, and 48h co-borrower digital consent.',
    deliveryFormat: '45-min accredited CPD webinar + quick-reference portal guide',
    completionTarget: '100% of pilot brokers accredited before M7 intake',
  },
  {
    audience: 'Settlements, Hardship, IDR & FinCrime Ops',
    headcount: '26 FTE (Scale)',
    modules: 'PEXA/FASTRefi fallback desk (REG-04), CoP/SPF scam holds (REG-29/30), 10-day discharge, NCC s.72 hardship & SMR quarantine.',
    deliveryFormat: 'Operational tabletop drills + runbook sign-off',
    completionTarget: '100% drill pass prior to Phase 2 & Phase 3 gates',
  },
];

export const CUTOVER_STEPS: CutoverStepRow[] = [
  {
    stage: 'T-14 Days · Pre-Cutover Dress Rehearsal',
    window: 'M4 (MVP) / M8 (Pilot) / M11 (Scale)',
    activities: 'Run full smoke test in AU production VPC, verify KMS keys, check APRA ARS 223 feed, and confirm vendor fallback queues.',
    goNoGoCheck: 'All Phase Exit Gates green; 0 open Sev 1/2 defects.',
    rollbackTrigger: 'Any failed parity check, pen-test blocker, or unverified legal sign-off.',
  },
  {
    stage: 'T-0 · Controlled Go-Live & Canary Routing',
    window: 'Weekend cutover window (Sat 02:00–06:00 AEST)',
    activities: 'Enable Customer & Banker portals, activate LIXI 2.2 broker routing table, execute 3 penny-test core split/offset setups.',
    goNoGoCheck: 'Core BSB/account creation, REP 837 offset check, and SMS/email alerts verified live.',
    rollbackTrigger: 'API error rate > 0.5%, p95 > 500ms sustained 10 min, or core posting mismatch.',
  },
  {
    stage: 'T+1 to T+90 Days · Parallel Run & Legacy Drain',
    window: '90-day controlled coexistence',
    activities: 'New originations run on Eric Home; legacy in-flight deals settle out cleanly; daily credit, settlement & GL reconciliation.',
    goNoGoCheck: '90 consecutive days with ≥99.95% availability and zero unexplained GL variance.',
    rollbackTrigger: 'Revert broker routing flag to legacy portal (<15 min toggle) if critical outage occurs.',
  },
  {
    stage: 'T+90 Days · Legacy Origination Sunset',
    window: 'End of Month 12 (MS-10)',
    activities: 'Archive legacy origination read-only store into 7-year WORM vault; decommission legacy intake screens; hand over to BAU SRE.',
    goNoGoCheck: 'SteerCo + CRO + CIO formal Legacy Sunset sign-off.',
    rollbackTrigger: 'N/A — legacy intake already drained to 0 active applications.',
  },
];

export const HYPERCARE_SLAS: HypercareSlaRow[] = [
  {
    severity: 'Sev 1 (Critical)',
    examples: 'Portal outage, RTGS/PEXA settlement failure, security/TFN leak, or calculation error on live offers',
    ackSla: '≤ 15 min (24×7)',
    resolutionTarget: '≤ 2 hrs (or immediate fallback desk)',
    escalationPath: 'On-call SRE → CIO/CISO → Executive Sponsor (72h CPS 234 check)',
  },
  {
    severity: 'Sev 2 (High)',
    examples: 'Single partner degradation (CDR, Equifax, AVM, e-Sign) or AI OCR latency >15s',
    ackSla: '≤ 30 min',
    resolutionTarget: '≤ 4 hrs (manual fallback active)',
    escalationPath: 'Platform SRE → Squad Lead → Operations Manager',
  },
  {
    severity: 'Sev 3 (Medium)',
    examples: 'Non-blocking UI defect, status webhook delay, or report formatting discrepancy',
    ackSla: '≤ 4 bus. hrs',
    resolutionTarget: '≤ 2 business days',
    escalationPath: 'Service Desk → Origination Squad Backlog',
  },
  {
    severity: 'Sev 4 (Low)',
    examples: 'Minor copy tweak, enhancement request, or broker guide clarification',
    ackSla: '≤ 1 bus. day',
    resolutionTarget: 'Next fortnightly sprint release',
    escalationPath: 'Product Owner (Eric) Triage',
  },
];

export function generateGoLivePlanMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Test, Pilot & Go-Live Readiness Plan',
    '',
    `> Verification strategy, 500-deal parity testing, 30-broker pilot gates, change & training rollout, cutover playbook, and 90-day hypercare SLAs. Snapshot: **${GOLIVE_AS_OF}**. Cross-references: [\`docs/delivery-roadmap.md\`](./delivery-roadmap.md) · [\`docs/non-functional-requirements.md\`](./non-functional-requirements.md) · [\`docs/operating-model-and-governance.md\`](./operating-model-and-governance.md).`,
    '',
    '## Test & Verification Streams (5)',
    '',
    '| ID | Test Stream | Scope | Method / Tooling | Pass Criteria | Phase Gate | Owner |',
    '| :--- | :--- | :--- | :--- | :--- | :---: | :--- |',
  ];

  for (const t of TEST_STREAMS) {
    lines.push(`| ${t.id} | **${t.stream}** | ${t.scope} | ${t.toolOrMethod} | ${t.passCriteria} | ${t.phaseGate} | ${t.owner} |`);
  }

  lines.push('', '## 30-Broker / 200-Loan Pilot Gates', '');
  lines.push('| ID | Gate Type | Criterion | Target Metric | Approver |');
  lines.push('| :--- | :---: | :--- | :--- | :--- |');
  for (const p of PILOT_GATES) {
    lines.push(`| ${p.id} | **${p.gateType}** | ${p.criterion} | ${p.targetMetric} | ${p.approver} |`);
  }

  lines.push('', '## Change Management & Training Plan', '');
  lines.push('| Audience | Scale | Core Modules | Delivery Format | Completion Target |');
  lines.push('| :--- | :---: | :--- | :--- | :--- |');
  for (const tr of TRAINING_PROGRAM) {
    lines.push(`| **${tr.audience}** | ${tr.headcount} | ${tr.modules} | ${tr.deliveryFormat} | ${tr.completionTarget} |`);
  }

  lines.push('', '## Parallel-Run Cutover & Rollback Playbook', '');
  lines.push('| Stage | Window | Key Activities | Go / No-Go Check | Rollback Trigger |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const c of CUTOVER_STEPS) {
    lines.push(`| **${c.stage}** | ${c.window} | ${c.activities} | ${c.goNoGoCheck} | ${c.rollbackTrigger} |`);
  }

  lines.push('', '## 90-Day Hypercare Incident SLAs', '');
  lines.push('| Severity | Examples | Ack SLA | Resolution Target | Escalation Path |');
  lines.push('| :--- | :--- | :---: | :---: | :--- |');
  for (const h of HYPERCARE_SLAS) {
    lines.push(`| **${h.severity}** | ${h.examples} | ${h.ackSla} | ${h.resolutionTarget} | ${h.escalationPath} |`);
  }

  lines.push(formatRevisionMarkdown('golive'));
  return lines.join('\n');
}
