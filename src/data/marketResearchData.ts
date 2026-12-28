import { formatRevisionMarkdown } from './revisionHistory';

export interface HeadlineMetric {
  label: string;
  value: string;
  changeNote: string;
  source: string;
}

export interface QuarterlyBrokerShare {
  quarter: string;
  sharePct: number;
  settledBillions: number;
}

export interface QuarterlyLoanRisk {
  quarter: string;
  bookTrillions: number;
  lvrGe80NewPct: number;
  dtiGe6xNewPct: number;
}

export interface StateAvgLoan {
  state: string;
  avgThousands: number;
  note: string;
}

export interface MarketDriver {
  id: string;
  category: 'Macro & Rates' | 'Regulation' | 'Channel & Tech' | 'Housing Supply';
  title: string;
  impact: 'High' | 'Critical' | 'Medium';
  metricHighlight: string;
  summary: string;
  implicationForEricHome: string;
}

export interface CustomerPainPoint {
  id: string;
  segment: 'Borrower' | 'Broker' | 'Banker & Credit';
  severity: 'Critical' | 'High' | 'Medium';
  title: string;
  evidence: string;
  painDescription: string;
  ericHomeSolution: string;
  mappedCapabilities: string[];
  mappedBpmnNodes: string[];
}

export interface BigFourBankPerformance {
  id: string;
  bank: string;
  shortName: string;
  tier: 'Big 4' | 'Challenger Benchmark';
  marketSharePct: number;
  marketShareLabel: string;
  portfolioLabel: string;
  brokerShareLabel: string;
  proprietaryFocus: string;
  arrears90Plus: string;
  fy26Highlight: string;
  growthMomentum: string;
}

export interface Fy2027Trend {
  id: string;
  category: 'Rates & Macro' | 'Property Market' | 'Regulation' | 'Competition' | 'AI & Digital';
  horizon: 'H1 FY2027' | 'Mid-2027' | 'H2 FY2027' | 'Full FY2027';
  impact: 'Critical' | 'High' | 'Medium';
  title: string;
  signalMetric: string;
  summary: string;
  ericHomeImplication: string;
}

export interface Fy2027Phase {
  period: string;
  headline: string;
  summary: string;
}

export const MARKET_DATA_AS_OF = 'Q3 2026 / FY26 (ABS · APRA · MFAA · RBA)';

export const HEADLINE_METRICS: HeadlineMetric[] = [
  {
    label: 'ADI mortgage book',
    value: '$2.56T',
    changeNote: '66.7% OO · 31.2% investor',
    source: 'APRA (Sep 2026)',
  },
  {
    label: 'New commitments',
    value: '$81.2B',
    changeNote: 'Q3 2026 (−15.5% QoQ · 111.9k loans)',
    source: 'ABS 5601.0',
  },
  {
    label: 'Broker share',
    value: '81.7%',
    changeNote: 'Record high · $122.9B settled',
    source: 'MFAA (Q3 2026)',
  },
  {
    label: 'Avg new OO loan',
    value: '$736k',
    changeNote: '+5.8% YoY (NSW $847k)',
    source: 'ABS (Sep 2026)',
  },
];

export const SEGMENT_BREAKDOWN_Q3_2026 = [
  {
    segment: 'Owner-Occupier',
    valueBillions: 56.5,
    qoqChange: '-5.3%',
    shareOfTotalPct: 69.6,
    note: 'Includes $16.2B First Home Buyers',
  },
  {
    segment: 'Investor',
    valueBillions: 24.7,
    qoqChange: '-32.3%',
    shareOfTotalPct: 30.4,
    note: 'Steepest drop since 2002 (vs. $40.1B Q3 25 peak)',
  },
  {
    segment: 'First Home Buyers',
    valueBillions: 16.2,
    qoqChange: '-8.0%',
    shareOfTotalPct: 20.0,
    note: 'Backed by state concessions & 5% deposit scheme',
  },
];

export const BROKER_SHARE_SERIES: QuarterlyBrokerShare[] = [
  { quarter: 'Q1 2025', sharePct: 76.8, settledBillions: 0 },
  { quarter: 'Q2 2025', sharePct: 77.6, settledBillions: 121.6 },
  { quarter: 'Q3 2025', sharePct: 77.3, settledBillions: 130.2 },
  { quarter: 'Q4 2025', sharePct: 76.7, settledBillions: 142.2 },
  { quarter: 'Q1 2026', sharePct: 81.0, settledBillions: 124.9 },
  { quarter: 'Q2 2026', sharePct: 81.6, settledBillions: 139.1 },
  { quarter: 'Q3 2026', sharePct: 81.7, settledBillions: 122.9 },
];

export const APRA_PORTFOLIO_TREND: QuarterlyLoanRisk[] = [
  { quarter: 'Dec 2025', bookTrillions: 2.48, lvrGe80NewPct: 0, dtiGe6xNewPct: 6.8 },
  { quarter: 'Mar 2026', bookTrillions: 2.51, lvrGe80NewPct: 30.7, dtiGe6xNewPct: 6.4 },
  { quarter: 'Jun 2026', bookTrillions: 2.56, lvrGe80NewPct: 29.7, dtiGe6xNewPct: 5.6 },
  { quarter: 'Sep 2026', bookTrillions: 2.56, lvrGe80NewPct: 28.2, dtiGe6xNewPct: 4.9 },
];

export const STATE_AVG_LOAN_SIZES: StateAvgLoan[] = [
  { state: 'NSW', avgThousands: 847, note: 'Highest nationally' },
  { state: 'QLD', avgThousands: 754, note: 'Strong migration' },
  { state: 'National', avgThousands: 736, note: '+5.8% YoY' },
  { state: 'WA', avgThousands: 721, note: 'Fast catch-up' },
  { state: 'VIC', avgThousands: 669, note: 'Steady Q3' },
  { state: 'SA', avgThousands: 667, note: 'Slight dip' },
  { state: 'NT', avgThousands: 557, note: 'Small market' },
  { state: 'TAS', avgThousands: 516, note: 'Lowest state' },
];

export const MARKET_DRIVERS: MarketDriver[] = [
  {
    id: 'DRV-01',
    category: 'Macro & Rates',
    title: 'High Rates Squeeze Borrowing',
    impact: 'Critical',
    metricHighlight: '3.60% → 4.85% cash rate',
    summary: '18-year high cash rate pushed average owner-occupier rates near ~6.4%.',
    implicationForEricHome: 'Show clear stress-test math and offset savings upfront.',
  },
  {
    id: 'DRV-02',
    category: 'Regulation',
    title: 'Tight APRA Buffer & DTI Cap',
    impact: 'Critical',
    metricHighlight: '≥3% buffer · 4.9% loans ≥6x DTI',
    summary: 'The 3% buffer and 20% DTI ≥6x cap keep borrowing limits tight.',
    implicationForEricHome: 'Bake APRA buffers, HEM floors, and DTI checks right into the engine.',
  },
  {
    id: 'DRV-03',
    category: 'Macro & Rates',
    title: 'Sharp Investor Pullback',
    impact: 'High',
    metricHighlight: '$40.1B → $24.7B (−32.3% QoQ)',
    summary: 'Higher funding costs cooled investor loans sharply in Q3 2026.',
    implicationForEricHome: 'Make rental shading and P&I vs. IO splits easy to compare.',
  },
  {
    id: 'DRV-04',
    category: 'Channel & Tech',
    title: 'Brokers Own 80%+ of Flow',
    impact: 'Critical',
    metricHighlight: '81.7% record share',
    summary: 'More buyers use brokers to compare rates and policy options.',
    implicationForEricHome: 'Deliver clean LIXI 2.2 intake, BID checks, and live updates.',
  },
  {
    id: 'DRV-05',
    category: 'Channel & Tech',
    title: 'Race to 24–48h Approvals',
    impact: 'High',
    metricHighlight: 'CDR + AI OCR speed bar',
    summary: 'Digital lenders set fast expectations with live bank data and AI.',
    implicationForEricHome: 'Pair CDR feeds with human-checked OCR and Credit Copilot memos.',
  },
  {
    id: 'DRV-06',
    category: 'Housing Supply',
    title: 'Bigger Loans, Slow Refis',
    impact: 'Medium',
    metricHighlight: '$736k avg · 4–6 wk refi',
    summary: 'Loan sizes rose 5.8% YoY while bank discharges still drag out for weeks.',
    implicationForEricHome: 'Automate state duty math, PEXA tracking, and FASTRefi.',
  },
];

export const CUSTOMER_PAIN_POINTS: CustomerPainPoint[] = [
  {
    id: 'PP-01',
    segment: 'Borrower',
    severity: 'Critical',
    title: 'Stuck in "Mortgage Prison"',
    evidence: '~9.4%+ stress-test rate',
    painDescription: 'Reliable payers fail the 3% buffer test when refinancing.',
    ericHomeSolution: 'Transparent borrowing sandbox & card-limit simulator.',
    mappedCapabilities: ['E.6', 'E.8', 'A.19'],
    mappedBpmnNodes: ['task-decision-engine', 'task-cis-capture'],
  },
  {
    id: 'PP-02',
    segment: 'Borrower',
    severity: 'High',
    title: 'Endless Document Chasing',
    evidence: 'Payslips, NOAs & 90-day statements',
    painDescription: 'Manual PDF uploads trigger repeat requests and delays.',
    ericHomeSolution: '90-day CDR feed + smart OCR with quick banker review.',
    mappedCapabilities: ['A.17', 'CO.1', 'A.18', 'CO.12'],
    mappedBpmnNodes: ['task-broker-submit', 'task-ai-ocr', 'task-ocr-review'],
  },
  {
    id: 'PP-03',
    segment: 'Borrower',
    severity: 'High',
    title: 'Loyalty Tax & Hidden Pricing',
    evidence: '~6.4% existing avg rate',
    painDescription: 'Long-time borrowers pay more unless they push to switch.',
    ericHomeSolution: 'LVR-tiered rates, comparison rates & 5-year cost view.',
    mappedCapabilities: ['E.4', 'A.11', 'A.12', 'A.7'],
    mappedBpmnNodes: ['task-cis-capture'],
  },
  {
    id: 'PP-04',
    segment: 'Borrower',
    severity: 'High',
    title: 'Slow Refinance & Discharge',
    evidence: '4–6 weeks typical cycle',
    painDescription: 'Outgoing banks take 10–14 business days to release titles.',
    ericHomeSolution: 'PEXA workspace orchestration & FASTRefi tracking.',
    mappedCapabilities: ['S.6', 'S.9', 'S.11'],
    mappedBpmnNodes: ['task-pexa-ws', 'task-rtgs-disburse'],
  },
  {
    id: 'PP-05',
    segment: 'Borrower',
    severity: 'Medium',
    title: 'Surprise Valuation Shortfalls',
    evidence: '28.2% loans at LVR ≥80%',
    painDescription: 'Low valuations push buyers over 80% LVR into LMI.',
    ericHomeSolution: 'AVM-first cascade & cross-collateral toggle.',
    mappedCapabilities: ['A.13', 'AV.14', 'S.8'],
    mappedBpmnNodes: ['task-avm-order', 'gw-val-check', 'task-panel-val'],
  },
  {
    id: 'PP-07',
    segment: 'Broker',
    severity: 'Critical',
    title: 'Re-Typing the Same Deal Twice',
    evidence: '81.7% broker-originated flow',
    painDescription: 'Brokers re-enter ApplyOnline files and chase call centres.',
    ericHomeSolution: 'LIXI 2.2 intake + live webhook status tracking.',
    mappedCapabilities: ['A.1', 'AV.11', 'AV.8'],
    mappedBpmnNodes: ['ev-start', 'task-broker-submit'],
  },
  {
    id: 'PP-09',
    segment: 'Banker & Credit',
    severity: 'High',
    title: 'Slow Manual Credit Memos',
    evidence: '1–2 wk queue at peak',
    painDescription: 'Analysts stitch bureau, payslip & valuation data by hand.',
    ericHomeSolution: 'Parallel checks + Credit Copilot draft memo.',
    mappedCapabilities: ['AV.10', 'CO.12', 'AV.4', 'AV.13'],
    mappedBpmnNodes: ['gw-parallel-fork', 'task-copilot-memo', 'task-credit-signoff'],
  },
  {
    id: 'PP-10',
    segment: 'Banker & Credit',
    severity: 'Medium',
    title: 'Spreadsheet Errors on Split Loans',
    evidence: 'High-ticket NSW/QLD/WA deals',
    painDescription: 'Spreadsheets break on multi-split offsets & securities.',
    ericHomeSolution: 'Built-in split builder + auto core account setup.',
    mappedCapabilities: ['A.12', 'S.3', 'S.7', 'S.8'],
    mappedBpmnNodes: ['task-cis-capture', 'task-core-provision'],
  },
];

export const BIG_FOUR_PERFORMANCE: BigFourBankPerformance[] = [
  {
    id: 'CBA',
    bank: 'Commonwealth Bank (CBA)',
    shortName: 'CBA',
    tier: 'Big 4',
    marketSharePct: 25,
    marketShareLabel: '~25%',
    portfolioLabel: '~$610B+',
    brokerShareLabel: '33% → 36% broker (FY26)',
    proprietaryFocus: '64–67% direct + Unloan',
    arrears90Plus: 'Low (mild uptick)',
    fy26Highlight: 'Record $10.98B cash profit · #1 book.',
    growthMomentum: 'Near/above system; late-26 softened.',
  },
  {
    id: 'WBC',
    bank: 'Westpac',
    shortName: 'Westpac',
    tier: 'Big 4',
    marketSharePct: 21,
    marketShareLabel: '~21%',
    portfolioLabel: '~$500B+',
    brokerShareLabel: 'High broker · growing direct',
    proprietaryFocus: 'Expanding direct bankers for ROE',
    arrears90Plus: '0.67% (+10 bps)',
    fy26Highlight: 'Protected margins amid tight pricing.',
    growthMomentum: 'Balanced volume & margin.',
  },
  {
    id: 'NAB',
    bank: 'NAB',
    shortName: 'NAB',
    tier: 'Big 4',
    marketSharePct: 14,
    marketShareLabel: '~14%',
    portfolioLabel: '~$340B+',
    brokerShareLabel: '50% direct (vs. 41% FY25)',
    proprietaryFocus: 'Strong push back to direct bankers',
    arrears90Plus: 'Toward ~0.80% (multi-yr high)',
    fy26Highlight: 'Solid loans alongside business focus.',
    growthMomentum: 'Clear channel shift to direct.',
  },
  {
    id: 'ANZ',
    bank: 'ANZ Group',
    shortName: 'ANZ',
    tier: 'Big 4',
    marketSharePct: 13,
    marketShareLabel: '~13%',
    portfolioLabel: '~$320B+',
    brokerShareLabel: 'Broker-heavy · rebuilding direct',
    proprietaryFocus: 'Suncorp tracked separately',
    arrears90Plus: 'Low (mild uptick)',
    fy26Highlight: 'Disciplined capital & RWA focus.',
    growthMomentum: 'Measured growth back to system.',
  },
  {
    id: 'MQG',
    bank: 'Macquarie Bank',
    shortName: 'Macquarie',
    tier: 'Challenger Benchmark',
    marketSharePct: 7,
    marketShareLabel: '~7%',
    portfolioLabel: '~$160B+',
    brokerShareLabel: 'Broker-led digital engine',
    proprietaryFocus: 'Fast SLAs & sharp pricing',
    arrears90Plus: 'Low (prime book)',
    fy26Highlight: 'Fastest major growth (~20%+ YoY).',
    growthMomentum: 'Pulling Big 4 share below 75%.',
  },
];

export const OTHER_ADIS_SHARE_PCT = 20;

export const CHANNEL_STRATEGY_INSIGHT = {
  title: '81.7% Broker Market vs. Direct Bank Push',
  summary:
    'Brokers drive 81.7% of new loans, yet Big 4 banks push direct channels (NAB 41% → 50% direct; CBA 64–67%) because direct loans earn 20–30% higher ROE.',
  implication:
    'Eric Home runs both on one core: fast direct banker tools for margin + LIXI 2.2 broker intake to match Macquarie speed.',
};

export const FY2027_OUTLOOK_PHASES: Fy2027Phase[] = [
  {
    period: 'H1 FY2027',
    headline: 'Cool & Price Trough',
    summary: '4.85% rates hold early; home prices likely bottom near Q2/June 2027.',
  },
  {
    period: 'Mid-2027',
    headline: 'Rate-Cut Pivot',
    summary: 'Forecasts (incl. NAB) price first RBA cuts around May/June 2027.',
  },
  {
    period: 'H2 FY2027',
    headline: 'Gradual Recovery',
    summary: 'Affordable suburbs lead modest growth as borrowing power lifts.',
  },
];

export const FY2027_TRENDS: Fy2027Trend[] = [
  {
    id: 'TRD-01',
    category: 'Rates & Macro',
    horizon: 'Mid-2027',
    impact: 'Critical',
    title: 'RBA Shifts Toward Cuts',
    signalMetric: '4.85% → up to 100 bps cuts priced',
    summary: 'Cuts likely start mid-2027 — unless sticky services inflation delays them (Fitch risk).',
    ericHomeImplication: 'Make rate-cut sensitivity instant in Policy Controls.',
  },
  {
    id: 'TRD-02',
    category: 'Property Market',
    horizon: 'H2 FY2027',
    impact: 'High',
    title: 'Mid-2027 Price Trough',
    signalMetric: '−8–10%+ off peak → bottom Q2/Jun 27',
    summary: 'Low housing supply supports a slow H2 recovery led by affordable suburbs.',
    ericHomeImplication: 'Keep AVM-to-panel escalation fast for high-LVR deals.',
  },
  {
    id: 'TRD-03',
    category: 'Rates & Macro',
    horizon: 'H2 FY2027',
    impact: 'High',
    title: 'Modest Credit Rebound',
    signalMetric: 'Low-single-digit FY27 lift',
    summary: 'Lower rates bring sidelined owner-occupiers and FHBs back gradually.',
    ericHomeImplication: 'Streamline pre-approval refreshes & FHB duty math.',
  },
  {
    id: 'TRD-04',
    category: 'Regulation',
    horizon: 'Full FY2027',
    impact: 'High',
    title: 'APRA Guardrails Stay Put',
    signalMetric: '≥3% buffer · 20% DTI ≥6x cap',
    summary: 'Even with rate cuts, APRA is expected to keep current credit rules.',
    ericHomeImplication: 'Keep buffer, HEM, and DTI cap checks enforced.',
  },
  {
    id: 'TRD-05',
    category: 'Competition',
    horizon: 'Full FY2027',
    impact: 'Critical',
    title: 'Fierce Broker & Refi Fight',
    signalMetric: 'Big 4 ~70–73% · Macquarie ~20%+ YoY',
    summary: 'Lenders compete hard on SLA speed, sharp rates, and retention offers.',
    ericHomeImplication: 'Prioritise LIXI 2.2, webhooks, and FASTRefi.',
  },
  {
    id: 'TRD-06',
    category: 'AI & Digital',
    horizon: 'Full FY2027',
    impact: 'High',
    title: 'CDR & AI Scale Speed',
    signalMetric: '24–48h conditional approval bar',
    summary: 'Banks invest in CDR data, AI doc checks, and automated retention.',
    ericHomeImplication: 'Ship server-side AI OCR and Credit Copilot memos.',
  },
];

export function generateMarketResearchMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — AU Home Loan Market Research',
    '',
    `> Key AU mortgage volumes, Big 4 results, FY2027 trends, and pain points. Snapshot: **${MARKET_DATA_AS_OF}**.`,
    '',
    '## Key Numbers',
    '',
    '| Metric | Value | Note | Source |',
    '| :--- | :--- | :--- | :--- |',
  ];

  for (const m of HEADLINE_METRICS) {
    lines.push(`| ${m.label} | **${m.value}** | ${m.changeNote} | ${m.source} |`);
  }

  lines.push('', '## Q3 2026 New Commitments (ABS 5601.0)', '');
  lines.push('| Segment | Value ($B) | QoQ | Share | Note |');
  lines.push('| :--- | :---: | :---: | :---: | :--- |');
  for (const s of SEGMENT_BREAKDOWN_Q3_2026) {
    lines.push(`| ${s.segment} | $${s.valueBillions.toFixed(1)}B | ${s.qoqChange} | ${s.shareOfTotalPct.toFixed(1)}% | ${s.note} |`);
  }

  lines.push('', '## Broker Share (MFAA)', '');
  lines.push('| Quarter | Share | Settled ($B) |');
  lines.push('| :--- | :---: | :---: |');
  for (const b of BROKER_SHARE_SERIES) {
    lines.push(`| ${b.quarter} | **${b.sharePct.toFixed(1)}%** | ${b.settledBillions > 0 ? `$${b.settledBillions.toFixed(1)}B` : '—'} |`);
  }

  lines.push('', '## APRA Portfolio Risk', '');
  lines.push('| Quarter | Book ($T) | LVR ≥80% | DTI ≥6x |');
  lines.push('| :--- | :---: | :---: | :---: |');
  for (const r of APRA_PORTFOLIO_TREND) {
    lines.push(`| ${r.quarter} | $${r.bookTrillions.toFixed(2)}T | ${r.lvrGe80NewPct > 0 ? `${r.lvrGe80NewPct.toFixed(1)}%` : '—'} | ${r.dtiGe6xNewPct.toFixed(1)}% |`);
  }

  lines.push('', '## Avg New OO Loan by State (Sep 2026)', '');
  lines.push('| State | Avg Loan | Note |');
  lines.push('| :--- | :---: | :--- |');
  for (const st of STATE_AVG_LOAN_SIZES) {
    lines.push(`| ${st.state} | $${st.avgThousands}k | ${st.note} |`);
  }

  lines.push('', '## Big 4 Banks & Macquarie (FY2026 / APRA MADIS)', '');
  lines.push('| Lender | Share | Book | Channel Mix | 90+ DPD | Highlight |');
  lines.push('| :--- | :---: | :---: | :--- | :--- | :--- |');
  for (const b of BIG_FOUR_PERFORMANCE) {
    lines.push(`| **${b.bank}** | ${b.marketShareLabel} | ${b.portfolioLabel} | ${b.brokerShareLabel} · ${b.proprietaryFocus} | ${b.arrears90Plus} | ${b.fy26Highlight} ${b.growthMomentum} |`);
  }
  lines.push(`| Other ADIs / Mutuals | ~${OTHER_ADIS_SHARE_PCT}% | — | Regional & mutual lenders | — | Balance of ADI market |`);
  lines.push('', `> **${CHANNEL_STRATEGY_INSIGHT.title}:** ${CHANNEL_STRATEGY_INSIGHT.summary} ${CHANNEL_STRATEGY_INSIGHT.implication}`);

  lines.push('', '## FY2027 Outlook', '');
  lines.push('| Window | Theme | Summary |');
  lines.push('| :--- | :--- | :--- |');
  for (const ph of FY2027_OUTLOOK_PHASES) {
    lines.push(`| **${ph.period}** | ${ph.headline} | ${ph.summary} |`);
  }
  lines.push('');
  lines.push('| ID | Theme | Window | Signal | Impact | Eric Home Takeaway |');
  lines.push('| :--- | :--- | :---: | :--- | :---: | :--- |');
  for (const t of FY2027_TRENDS) {
    lines.push(`| ${t.id} | **${t.title}** — ${t.summary} | ${t.horizon} | ${t.signalMetric} | ${t.impact} | ${t.ericHomeImplication} |`);
  }

  lines.push('', '## Market Drivers', '');
  lines.push('| ID | Driver | Signal | Impact | Takeaway |');
  lines.push('| :--- | :--- | :--- | :---: | :--- |');
  for (const d of MARKET_DRIVERS) {
    lines.push(`| ${d.id} | **${d.title}** — ${d.summary} | ${d.metricHighlight} | ${d.impact} | ${d.implicationForEricHome} |`);
  }

  lines.push('', '## Top Pain Points (Summary)', '');
  lines.push('> Full 24-item catalogue & solution blueprints: [`docs/pain-points-and-solutions.md`](./pain-points-and-solutions.md).', '');
  lines.push('| ID | Group | Pain Point | Fix |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const p of CUSTOMER_PAIN_POINTS) {
    lines.push(`| ${p.id} | ${p.segment} | **${p.title}** — ${p.painDescription} | ${p.ericHomeSolution} |`);
  }

  lines.push('', '## Sources', '');
  lines.push('- ABS 5601.0 (Sep 2026) · APRA Property Exposures & MADIS (Dec 2025–Sep 2026) · Big 4 FY26 Results (CBA, Westpac, NAB, ANZ) & Macquarie · MFAA (Q1 2025–Q3 2026) · RBA & FY2027 forecasts.');

  lines.push(formatRevisionMarkdown('market'));
  return lines.join('\n');
}
