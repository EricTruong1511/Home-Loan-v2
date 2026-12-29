import { formatRevisionMarkdown } from './revisionHistory';

export interface RoadmapPhase {
  id: string;
  phase: string;
  title: string;
  horizon: string;
  objective: string;
  squads: string[];
  deliverables: string[];
  exitGates: string[];
  targetMetrics: string[];
}

export interface RoadmapMilestone {
  id: string;
  phase: string;
  window: string;
  title: string;
  owner: string;
  dependency: string;
  status: 'Complete' | 'In Progress' | 'Upcoming';
}

export interface ProgramRisk {
  id: string;
  domain: 'Regulatory' | 'Integration' | 'AI / Model Risk' | 'Delivery' | 'Security';
  title: string;
  likelihood: 'Low' | 'Medium' | 'High';
  impact: 'Medium' | 'High' | 'Critical';
  mitigation: string;
  owner: string;
  contingency: string;
}

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'ph-1',
    phase: 'Phase 1: MVP',
    title: 'Core Engine & Banker Portal',
    horizon: 'Months 1–4',
    objective: 'Replace spreadsheets with a compliant banker flow from intake to core account setup.',
    squads: [
      'Origination UX (5)',
      'Credit & Pricing (4)',
      'Core Banking (4)',
      'Risk & Arch (3)',
    ],
    deliverables: [
      'Customer Self-Serve Portal + 6-stage banker portal (Explore → Close; splits & multi-security)',
      'APRA ≥3% buffer, HEM, tax & 8-state duty engine',
      'Core multi-split & 100% offset API',
      'A4 Outbound Bank Letters (OB-01..12 incl. Wet-Sign) & Customer Sign Pack (SIGN-01..11)',
      'DVS ID check, TMD/comparison rate sign-off & 7-year audit log',
    ],
    exitGates: [
      'Zero calc gap on 500 test deals',
      'Legal sign-off on NCCP & Banking Code 2025',
      'CPS 234 pen-test passed (no high/critical)',
      'Core API p95 ≤ 250ms & WCAG 2.1 Level AA audit passed (NFR-PERF-01, NFR-UX-01)',
    ],
    targetMetrics: [
      '<10 min intake',
      '100% audit log',
      '99.95% uptime',
    ],
  },
  {
    id: 'ph-2',
    phase: 'Phase 2: Pilot',
    title: 'Brokers, CDR, AI OCR & PEXA',
    horizon: 'Months 5–8',
    objective: 'Launch with 30 pilot brokers using live bank data, smart OCR, AVM, and PEXA.',
    squads: [
      'Broker / LIXI (5)',
      'AI & Docs (4)',
      'Data & CDR (4)',
      'Valuations & PEXA (4)',
    ],
    deliverables: [
      'ApplyOnline / LIXI 2.2 intake & BID checks',
      'CDR 90-day bank feed & consent control',
      'AI OCR with human review',
      'Equifax CCR + AVM-to-panel cascade',
      'Credit Copilot memo & PEXA workspace sync',
    ],
    exitGates: [
      '200 pilot loans settled (>98% on time)',
      'AI OCR accuracy ≥92% (≤8s p95) & PDF generation ≤2.5s p95',
      'CDR revocation & 90-day purge audit passed',
    ],
    targetMetrics: [
      '<24h conditional approval',
      '>50% AVM eligible',
      '-45% memo time',
    ],
  },
  {
    id: 'ph-3',
    phase: 'Phase 3: Scale',
    title: 'National Rollout & Fast Refi',
    horizon: 'Months 9–12+',
    objective: 'Go live in all 8 states with Fast Refi, guarantor flows, and hardship support.',
    squads: [
      'Full Origination (4 squads)',
      'Hardship & Care (3)',
      'SRE & Platform (3)',
    ],
    deliverables: [
      'FASTRefi & digital discharge tracking',
      'Guarantor meeting & legal advice logs',
      'Small business <$5M Code rules',
      'Hardship early-warning & AFCA tracking',
      'Dynamic ROE pricing & broker trails',
    ],
    exitGates: [
      'CPS 230 DR failover drill (RTO ≤ 15m / RPO ≤ 5m) & 5× surge k6 load test passed',
      'All 8 state duty tables verified',
      'Legacy system sunset approved',
    ],
    targetMetrics: [
      '<3 day unconditional',
      '<10 day refi',
      '<21 day IDR',
    ],
  },
];

export const ROADMAP_MILESTONES: RoadmapMilestone[] = [
  { id: 'MS-01', phase: 'Phase 1: MVP', window: 'M1', title: 'Eric Home 3-mode prototype, BPMN, NFR, Docs & compliance baseline', owner: 'Product Owner (Eric)', dependency: 'Stakeholder review', status: 'Complete' },
  { id: 'MS-02', phase: 'Phase 1: MVP', window: 'M2', title: 'APRA/HEM/DTI cap & Rate Lock rules parity', owner: 'Credit Risk', dependency: '500 test deals', status: 'In Progress' },
  { id: 'MS-03', phase: 'Phase 1: MVP', window: 'M3', title: 'Core split & offset sandbox', owner: 'Core Banking', dependency: 'ISO 20022 sandbox', status: 'Upcoming' },
  { id: 'MS-04', phase: 'Phase 1: MVP', window: 'M4', title: 'Internal banker MVP launch', owner: 'Sponsor', dependency: 'Pen-test & legal pack', status: 'Upcoming' },
  { id: 'MS-05', phase: 'Phase 2: Pilot', window: 'M5', title: 'Live CDR & Equifax CCR feeds', owner: 'Data & CDR', dependency: 'ACCC ADR check', status: 'Upcoming' },
  { id: 'MS-06', phase: 'Phase 2: Pilot', window: 'M6', title: 'AI OCR & Copilot pilot', owner: 'AI Squad', dependency: 'Model risk sign-off', status: 'Upcoming' },
  { id: 'MS-07', phase: 'Phase 2: Pilot', window: 'M7', title: 'LIXI 2.2 pilot (30 brokers)', owner: 'Broker Lead', dependency: 'BID sign-off', status: 'Upcoming' },
  { id: 'MS-08', phase: 'Phase 2: Pilot', window: 'M8', title: 'PEXA & 200-loan pilot gate', owner: 'Settlements', dependency: 'ARNECC cert', status: 'Upcoming' },
  { id: 'MS-09', phase: 'Phase 3: Scale', window: 'M10', title: '8-state rollout & guarantors', owner: 'Program Director', dependency: 'Pilot gates passed', status: 'Upcoming' },
  { id: 'MS-10', phase: 'Phase 3: Scale', window: 'M12', title: 'DR drill & legacy sunset', owner: 'CISO / Ops', dependency: '90-day parallel run', status: 'Upcoming' },
];

export const PROGRAM_RISKS: ProgramRisk[] = [
  {
    id: 'RSK-01',
    domain: 'Regulatory',
    title: 'APRA Rules Shift Mid-Build',
    likelihood: 'Medium',
    impact: 'High',
    mitigation: 'Keep buffers, DTI caps & HEM in config tables, not code.',
    owner: 'Credit Risk',
    contingency: '24h policy toggle release.',
  },
  {
    id: 'RSK-02',
    domain: 'AI / Model Risk',
    title: 'OCR Errors Affect Credit Decisions',
    likelihood: 'Medium',
    impact: 'Critical',
    mitigation: 'Require human review, confidence scores & CDR cross-checks.',
    owner: 'Head of AI',
    contingency: 'Send <90% fields to manual queue.',
  },
  {
    id: 'RSK-03',
    domain: 'Integration',
    title: 'Settlement-Day Core/PEXA Outage',
    likelihood: 'Low',
    impact: 'Critical',
    mitigation: 'Idempotent APIs, auto-retries & Sydney/Melbourne DR.',
    owner: 'Head of Tech',
    contingency: 'Manual solicitor & RTGS desk.',
  },
  {
    id: 'RSK-04',
    domain: 'Regulatory',
    title: 'AML/CTF Tranche 2 Gaps',
    likelihood: 'High',
    impact: 'High',
    mitigation: 'Capture ≥25% owners, Source of Funds & isolate SMR alerts.',
    owner: 'AML/CTF Officer',
    contingency: 'Hold approval until FinCrime clears.',
  },
  {
    id: 'RSK-05',
    domain: 'Security',
    title: 'PII / TFN Leak in Logs or AI',
    likelihood: 'Low',
    impact: 'Critical',
    mitigation: 'Redact TFN/PII upfront; AU-only endpoints & AES-256 KMS.',
    owner: 'CISO',
    contingency: 'Rotate keys & 72h CPS 234 response.',
  },
  {
    id: 'RSK-06',
    domain: 'Delivery',
    title: 'Low Broker Adoption',
    likelihood: 'Medium',
    impact: 'High',
    mitigation: 'Support LIXI 2.2 straight-through intake & live status feeds.',
    owner: 'Broker Lead',
    contingency: 'Hands-on pilot onboarding team.',
  },
  {
    id: 'RSK-07',
    domain: 'Regulatory',
    title: 'State Duty / Scheme Drift',
    likelihood: 'High',
    impact: 'Medium',
    mitigation: 'Review duty tables & caps after every federal/state budget.',
    owner: 'Product Owner',
    contingency: 'Verify SRO notice before settlement.',
  },
  {
    id: 'RSK-08',
    domain: 'Regulatory',
    title: 'SPF Act 2025 & CoP Live Readiness (Jul 2027)',
    likelihood: 'Medium',
    impact: 'Critical',
    mitigation: 'Onboard AP+ CoP API, confirm AFCA scam membership & deploy real-time disruption engine.',
    owner: 'Fraud & Scams Lead',
    contingency: 'Manual callback hold on all high-value payouts.',
  },
  {
    id: 'RSK-09',
    domain: 'Regulatory',
    title: 'Legal Sign-Off (TMDs, UCT, ADM & 7-Yr Archive)',
    likelihood: 'High',
    impact: 'High',
    mitigation: 'Complete General Counsel sign-off on TMDs/contracts/APP 1.7–1.9 policy & WORM storage before launch.',
    owner: 'General Counsel',
    contingency: 'Hold customer go-live until signed legal pack.',
  },
];

export function generateRoadmapMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — 12-Month Delivery Roadmap',
    '',
    '> Phased plan from interactive prototype to national AU home loan platform. NFR verification gates: [`docs/non-functional-requirements.md`](./non-functional-requirements.md) · Outbound letters & sign pack: [`docs/home-loan-documents.md`](./home-loan-documents.md).',
    '',
    '## Phases',
    '',
  ];

  for (const p of ROADMAP_PHASES) {
    lines.push(`### ${p.phase}: ${p.title} (${p.horizon})`, '');
    lines.push(`**Goal:** ${p.objective}  `, `**Teams:** ${p.squads.join(' · ')}`, '');
    lines.push('**Key outputs:**');
    for (const d of p.deliverables) lines.push(`- ${d}`);
    lines.push('', '**Exit gates:**');
    for (const e of p.exitGates) lines.push(`- ${e}`);
    lines.push('', `**Targets:** ${p.targetMetrics.join(' · ')}`, '');
  }

  lines.push('## Milestones', '');
  lines.push('| ID | Window | Milestone | Owner | Dependency | Status |');
  lines.push('| :--- | :---: | :--- | :--- | :--- | :--- |');
  for (const m of ROADMAP_MILESTONES) {
    lines.push(`| ${m.id} | ${m.window} | ${m.title} | ${m.owner} | ${m.dependency} | ${m.status} |`);
  }

  lines.push('', '## Key Risks', '');
  lines.push('| ID | Risk | L / I | Fix / Mitigation | Owner |');
  lines.push('| :--- | :--- | :---: | :--- | :--- |');
  for (const r of PROGRAM_RISKS) {
    lines.push(`| ${r.id} | **${r.title}** (${r.domain}) | ${r.likelihood} / ${r.impact} | ${r.mitigation} | ${r.owner} |`);
  }

  lines.push(formatRevisionMarkdown('roadmap'));
  return lines.join('\n');
}
