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
  lines.push(formatRevisionMarkdown('benchmark'));
  return lines.join('\n');
}
