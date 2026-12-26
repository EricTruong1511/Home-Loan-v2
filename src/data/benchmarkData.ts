import { formatRevisionMarkdown } from './revisionHistory';

export interface BenchmarkPlatform {
  id: string;
  name: string;
  market: 'AU' | 'Global';
  focus: string;
  strength: string;
  adopted: string;
}

export interface PrototypeFeatureRow {
  feature: string;
  inspiredBy: string;
  code: string;
  where: string;
  status: 'Live in Prototype' | 'Production Next';
  impact: string;
}

export interface Big4PolicyComparisonRow {
  topic: string;
  nabPublic: string;
  cbaPublic: string;
  ericHomeDesign: string;
}

export interface NabComparisonRow {
  area: string;
  audience: 'Customer' | 'Banker / Broker' | 'Both';
  nabSystem: string;
  ericHomeBefore: string;
  ericHomeNow: string;
  outcome: 'Upgraded' | 'Matched' | 'Production Next';
}

export const NAB_SYSTEM_COMPARISON: NabComparisonRow[] = [
  {
    area: '30-Day Save & Resume Draft',
    audience: 'Customer',
    nabSystem: 'Online applications can be saved and resumed within 30 days via mobile verification.',
    ericHomeBefore: 'Save Draft button logged CO.8 with no visible retention window.',
    ericHomeNow: 'Save Draft displays explicit 30-day resume window in Stage 2 Apply.',
    outcome: 'Upgraded',
  },
  {
    area: 'Co-Borrower 48-Hour Digital Consent',
    audience: 'Both',
    nabSystem: 'All joint owners receive SMS and must approve/decline changes in the NAB app within 48h or request expires.',
    ericHomeBefore: 'No joint co-borrower digital consent gate or expiry countdown.',
    ericHomeNow: 'Interactive 48h Co-Borrower Consent workflow in Stage 5 Manage & Banker Pipeline SMS trigger.',
    outcome: 'Upgraded',
  },
  {
    area: 'Live Queue SLA Turnaround Board',
    audience: 'Banker / Broker',
    nabSystem: 'NAB Broker Portal publishes live day-by-day SLAs (Purchase, Refi, HGS, Supporting Docs, Splits/Variations).',
    ericHomeBefore: 'Single Time-to-Yes badge only; no queue-level SLA breakdown for bankers/brokers.',
    ericHomeNow: 'Live Queue SLA Turnaround strip added to Banker Pipeline (ScenariosPipelineView).',
    outcome: 'Upgraded',
  },
  {
    area: 'Linked Multi-Offset & Redraw Rules',
    audience: 'Customer',
    nabSystem: 'Up to 10 offset accounts on eligible variable loans; online redraw ($500 min, ≥1 repayment ahead); blocked on fixed.',
    ericHomeBefore: '1–10 offsets supported in Apply; no interactive self-serve redraw guard in Manage.',
    ericHomeNow: 'Interactive Redraw preview in Stage 5 enforcing $500 min & variable-only eligibility.',
    outcome: 'Upgraded',
  },
  {
    area: 'Self-Serve Split, Refix & Switch',
    audience: 'Customer',
    nabSystem: 'Self-serve splitting for ≤2 borrowers; digital refix (1–5 yrs) or roll to variable at fixed-term expiry.',
    ericHomeBefore: '≤2-borrower split rule in Apply; Stage 5 Manage had static cards only.',
    ericHomeNow: 'Interactive 1-Click Fixed-Rate Refix / Rollover picker (Variable / 1–5yr Fixed) in Stage 5.',
    outcome: 'Upgraded',
  },
  {
    area: 'Construction Progress Payments',
    audience: 'Both',
    nabSystem: 'Progressive drawdowns (Slab, Frame, Lock-up, Fixing, Completion) with interest charged only on drawn balance.',
    ericHomeBefore: 'No construction drawdown schedule or interest-on-drawn preview.',
    ericHomeNow: 'Interactive 5-stage Construction Progress Payment tracker added inside Stage 5 Manage.',
    outcome: 'Upgraded',
  },
  {
    area: 'Banker Missing Docs Chase & Follow-Up',
    audience: 'Banker / Broker',
    nabSystem: 'One-view banker workspace with automated SMS/email alerts cutting "where is my loan?" calls.',
    ericHomeBefore: 'Manual ad-hoc doc request in Journey; missing quick chase button in Banker Pipeline.',
    ericHomeNow: '1-click "Send 48h Consent SMS" & "Request Missing Docs" banker actions on selected pipeline files.',
    outcome: 'Upgraded',
  },
  {
    area: '90-Day Rate Lock & Lower-Of Protection',
    audience: 'Customer',
    nabSystem: '0.15% rounded $10 fee deducted at drawdown; customer receives lower of locked vs. settlement-day rate.',
    ericHomeBefore: 'Already live with NAB/CBA toggle and settlement-day rate slider.',
    ericHomeNow: 'Matched — live certificate, lower-of slider & CBA $750 flat comparison.',
    outcome: 'Matched',
  },
  {
    area: 'Pre-Approval 90d & Discharge ($350 / 10d)',
    audience: 'Both',
    nabSystem: '90-day pre-approval expiry, $350 standard discharge fee, and 10-business-day industry benchmark.',
    ericHomeBefore: 'Already live in Stage 3, Portfolio alerts, and Stage 6 Close SLA bar.',
    ericHomeNow: 'Matched — plus 1.0% streamline refinance buffer toggle.',
    outcome: 'Matched',
  },
  {
    area: 'Live Core, SMS Push & ApplyOnline LIXI',
    audience: 'Banker / Broker',
    nabSystem: 'Direct LIXI 2.2 / ApplyOnline broker lodgement, real SMS/push alerts & live core servicing ledger.',
    ericHomeBefore: 'Simulated locally inside browser prototype.',
    ericHomeNow: 'Target production integration (Phase 2 Pilot & Phase 3 Scale).',
    outcome: 'Production Next',
  },
];

export const BIG4_POLICY_COMPARISON: Big4PolicyComparisonRow[] = [
  {
    topic: '90-Day Rate Lock Fee',
    nabPublic: '0.15% rounded to nearest $10 (deducted at drawdown, non-refundable)',
    cbaPublic: '$750 flat per fixed-rate loan account (debited on processing, non-refundable)',
    ericHomeDesign: 'Configurable toggle in Apply (test both NAB % and CBA $750 flat)',
  },
  {
    topic: 'Rate Drop During Lock',
    nabPublic: 'Customer gets the lower of locked vs. settlement-day fixed rate',
    cbaPublic: 'Locked rate kept even if rates drop (unless broken; fee non-refundable)',
    ericHomeDesign: 'Live settlement-day rate slider showing both outcomes',
  },
  {
    topic: 'Rate Lock Eligibility',
    nabPublic: 'New fixed splits; excluded on fixed-rate rollovers',
    cbaPublic: 'Signed Contract of Sale required; Home Seeker pre-approval excluded',
    ericHomeDesign: 'Contract of Sale gate enforced when CBA preset is active',
  },
  {
    topic: 'Offset Accounts',
    nabPublic: 'Multiple linked 100% offset accounts on eligible packages',
    cbaPublic: 'Up to 99 Everyday Offsets on Wealth Package ($395/yr) · 1 on Digi Home Loan',
    ericHomeDesign: 'Multi-offset split selector (1–10 demo) with package vs. digital note',
  },
  {
    topic: 'Fixed Extra Repayments',
    nabPublic: '$20,000 / year before economic cost',
    cbaPublic: '$10,000 / fixed-term year before Early Repayment Adjustment (ERA)',
    ericHomeDesign: 'Fixed loan cap set to $10,000/yr conservative benchmark with break-cost preview',
  },
  {
    topic: 'Conditional Pre-Approval',
    nabPublic: '90-day expiry window',
    cbaPublic: '3 months (90-day) expiry; no Rate Lock on Home Seeker',
    ericHomeDesign: '90-day expiry badge in Stage 3 & Portfolio ≤14-day alert',
  },
  {
    topic: 'Digital Switching & Splits',
    nabPublic: 'Self-serve split supported for ≤ 2 borrowers',
    cbaPublic: 'In-app switch/fix/split/top-up · $50 switch fee on Digi Home Loan (no splits)',
    ericHomeDesign: '≤ 2-borrower self-serve split rule + Modify Loan BPMN flow',
  },
  {
    topic: 'Discharge / FASTRefi® Fee',
    nabPublic: '$350 standard mortgage discharge fee + 1.0% streamline refi buffer',
    cbaPublic: 'FASTRefi® settlement with $350 standard OFI discharge buffer',
    ericHomeDesign: '$350 discharge fee + break-cost preview in Close stage & BPMN',
  },
];

export const BENCHMARK_PLATFORMS: BenchmarkPlatform[] = [
  {
    id: 'macquarie',
    name: 'Macquarie Digital Home Loans',
    market: 'AU',
    focus: 'Direct & broker',
    strength: 'Up to 10 linked offsets per variable split, fast digital signing & clean tracker.',
    adopted: 'Multi-offset selector (1–10) & transparent tracker bar',
  },
  {
    id: 'cba-unloan',
    name: 'CBA / Unloan / Digi Home Loan',
    market: 'AU',
    focus: 'Direct & refinance',
    strength: '10-minute digital refinance, Open Banking (CDR) pre-fill & instant AVM.',
    adopted: '1-click CDR pre-fill & instant AVM check in Explore',
  },
  {
    id: 'anz-plus',
    name: 'ANZ Plus',
    market: 'AU',
    focus: 'Mobile-first',
    strength: 'End-to-end digital flow, upfront valuation & human-coach handoff.',
    adopted: 'Upfront AVM check & vulnerability / support flag',
  },
  {
    id: 'up-home',
    name: 'Up Home (Bendigo-backed)',
    market: 'AU',
    focus: 'Digital-native',
    strength: 'Multiple offset sub-accounts ("Savers") & clear repayment visibility.',
    adopted: 'Multi-offset accounts & live monthly repayment view',
  },
  {
    id: 'loanapp',
    name: 'Simpology Loanapp',
    market: 'AU',
    focus: 'Broker lodgement',
    strength: 'Policy-first validation before submit, dynamic checklists & fewer rework loops.',
    adopted: 'Live Policy Readiness % checklist in Apply',
  },
  {
    id: 'ncino',
    name: 'nCino Mortgage Suite',
    market: 'Global',
    focus: 'Enterprise banking',
    strength: 'AI doc validation, fast time-to-yes, shared tracker & full audit trail.',
    adopted: 'Time-to-Yes tracker, AI OCR review & CO.11 Audit Log',
  },
  {
    id: 'blend',
    name: 'Blend',
    market: 'Global',
    focus: 'Digital POS',
    strength: 'Guided intake with instant income, asset & identity verification.',
    adopted: 'Guided 6-stage flow & instant verification cues',
  },
];

export const ADOPTED_FEATURES: PrototypeFeatureRow[] = [
  {
    feature: '1-click Open Banking (CDR) pre-fill',
    inspiredBy: 'CBA / Unloan, Macquarie, Blend',
    code: 'A.17',
    where: 'Explore → Affordability Check',
    status: 'Live in Prototype',
    impact: 'Cuts manual income & expense entry time',
  },
  {
    feature: 'Instant Property AVM check',
    inspiredBy: 'Unloan, ANZ Plus',
    code: 'AV.14',
    where: 'Explore → Affordability Check',
    status: 'Live in Prototype',
    impact: 'Confirms collateral confidence before apply',
  },
  {
    feature: 'Channel switch & Time-to-Yes tracker',
    inspiredBy: 'Loanapp, nCino, Macquarie',
    code: 'AV.11 · CO.2',
    where: 'Top bar under 6-stage stepper',
    status: 'Live in Prototype',
    impact: 'Clear SLA & broker/direct status visibility',
  },
  {
    feature: 'Live Policy Readiness checklist (%)',
    inspiredBy: 'Loanapp, nCino',
    code: 'C.2 · A.19',
    where: 'Apply → Summary sidebar',
    status: 'Live in Prototype',
    impact: 'Catches missing items before credit review',
  },
  {
    feature: 'Multi-offset accounts (1–10 per split)',
    inspiredBy: 'Macquarie, Up Home',
    code: 'S.3 · A.12',
    where: 'Apply → Splits & Setup & Get',
    status: 'Live in Prototype',
    impact: 'Matches leading AU variable loan structuring',
  },
  {
    feature: 'Submission & Funds-to-Complete gates',
    inspiredBy: 'Loanapp, nCino',
    code: 'A.6 · A.10 · CO.9',
    where: 'Apply, Assess & Verify, Drawdown',
    status: 'Live in Prototype',
    impact: 'Blocks incomplete submissions and surfaces shortfalls',
  },
  {
    feature: 'Live Activity & Audit History log',
    inspiredBy: 'nCino & AU 7-year rules',
    code: 'CO.11',
    where: 'Bottom collapsible drawer',
    status: 'Live in Prototype',
    impact: 'Tracks consent, OCR, tasks & drawdown events',
  },
  {
    feature: 'Real CDR & AVM API proxy',
    inspiredBy: 'CBA / Unloan, ANZ Plus',
    code: 'A.17 · AV.14',
    where: 'Server-side integration layer',
    status: 'Production Next',
    impact: 'Replaces simulated client-side data feeds',
  },
  {
    feature: 'Real-time SMS / email milestone push',
    inspiredBy: 'Macquarie, nCino',
    code: 'CO.7',
    where: 'Outbound Notifications service',
    status: 'Production Next',
    impact: 'Cuts "where is my loan?" broker/borrower calls',
  },
];

export function generateBenchmarkMarkdown(): string {
  const lines: string[] = [
    '# Home Loan Platform Benchmark — Eric Home vs. Market Leaders',
    '',
    '> Concise comparison against top Australian and global home loan origination systems, showing what was adopted in the **Eric Home** 6-stage prototype.',
    '',
    '## Reference Systems Reviewed',
    '',
    '| Platform | Market | Focus | Standout Strength | Adopted in Eric Home |',
    '| :--- | :---: | :--- | :--- | :--- |',
  ];
  for (const p of BENCHMARK_PLATFORMS) {
    lines.push(`| **${p.name}** | ${p.market} | ${p.focus} | ${p.strength} | ${p.adopted} |`);
  }
  lines.push('', '## Feature Adoption & Next Steps', '');
  lines.push('| Feature | Inspired By | Code | Where | Status | Impact |');
  lines.push('| :--- | :--- | :---: | :--- | :--- | :--- |');
  for (const f of ADOPTED_FEATURES) {
    lines.push(`| **${f.feature}** | ${f.inspiredBy} | \`${f.code}\` | ${f.where} | ${f.status} | ${f.impact} |`);
  }
  lines.push('', '## Big-4 Public Policy Comparison — NAB vs. CBA vs. Eric Home', '');
  lines.push('| Policy Area | NAB (Public Docs) | CBA / CommBank (Public Docs) | Eric Home Design |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const r of BIG4_POLICY_COMPARISON) {
    lines.push(`| **${r.topic}** | ${r.nabPublic} | ${r.cbaPublic} | ${r.ericHomeDesign} |`);
  }
  lines.push('', '## NAB Home Loan System vs. Eric Home (Customer & Banker)', '');
  lines.push('| Area | Helps | NAB System (Public) | Eric Home Now | Status |');
  lines.push('| :--- | :---: | :--- | :--- | :---: |');
  for (const r of NAB_SYSTEM_COMPARISON) {
    lines.push(`| **${r.area}** | ${r.audience} | ${r.nabSystem} | ${r.ericHomeNow} | **${r.outcome}** |`);
  }
  lines.push(formatRevisionMarkdown('benchmark'));
  return lines.join('\n');
}
