import { PAIN_POINTS_SOLUTIONS } from './painPointsData';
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
  segment: 'Borrower' | 'Broker' | 'Banker & Credit' | 'Settlement & Servicing';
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

export interface FiveYearMarketShareRow {
  year: string;
  periodLabel: string;
  totalBookTrillions: number;
  cbaPct: number;
  westpacPct: number;
  nabPct: number;
  anzPct: number;
  big4CombinedPct: number;
  macquariePct: number;
  otherAdisPct: number;
  brokerChannelPct: number;
  keyTheme: string;
}

export interface FiveYearShareTakeaway {
  id: string;
  metricLabel: string;
  trendValue: string;
  deltaLabel: string;
  tone: 'red' | 'slate' | 'emerald';
  summary: string;
  ericHomeTakeaway: string;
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

// Derived directly from the canonical 24-item PAIN_POINTS_SOLUTIONS catalogue (2 highlights per stakeholder group)
const HIGHLIGHT_PAIN_POINT_IDS = [
  'PP-01',
  'PP-02',
  'PP-07',
  'PP-14',
  'PP-09',
  'PP-19',
  'PP-20',
  'PP-21',
] as const;

export const CUSTOMER_PAIN_POINTS: CustomerPainPoint[] = HIGHLIGHT_PAIN_POINT_IDS.map((id) => {
  const item = PAIN_POINTS_SOLUTIONS.find((p) => p.id === id);
  if (!item) {
    throw new Error(`Missing canonical pain point highlight: ${id}`);
  }
  return {
    id: item.id,
    segment: item.segment,
    severity: item.severity,
    title: item.title,
    evidence: item.marketEvidence,
    painDescription: item.painDescription,
    ericHomeSolution: `${item.solutionTitle}: ${item.solutionSummary}`,
    mappedCapabilities: item.mappedCapabilities,
    mappedBpmnNodes: item.mappedBpmnNodes,
  };
});

export const BIG_FOUR_PERFORMANCE: BigFourBankPerformance[] = [
  {
    id: 'CBA',
    bank: 'Commonwealth Bank (CBA)',
    shortName: 'CBA',
    tier: 'Big 4',
    marketSharePct: 25.0,
    marketShareLabel: '~25.0%',
    portfolioLabel: '~$610B–$625B+',
    brokerShareLabel: '33% → 36% broker (FY26)',
    proprietaryFocus: '64–67% direct + Unloan',
    arrears90Plus: 'Low (mild uptick)',
    fy26Highlight: 'Record $10.98B cash profit · #1 book.',
    growthMomentum: 'Defended ~25% share over 5 years.',
  },
  {
    id: 'WBC',
    bank: 'Westpac',
    shortName: 'Westpac',
    tier: 'Big 4',
    marketSharePct: 20.8,
    marketShareLabel: '~20.8%',
    portfolioLabel: '~$495B–$510B',
    brokerShareLabel: 'High broker · growing direct',
    proprietaryFocus: 'Expanding direct bankers for ROE',
    arrears90Plus: '0.67% (+10 bps)',
    fy26Highlight: 'Protected margins amid tight pricing.',
    growthMomentum: 'Gradual −1.6 pp share drift since 2021.',
  },
  {
    id: 'NAB',
    bank: 'NAB',
    shortName: 'NAB',
    tier: 'Big 4',
    marketSharePct: 14.1,
    marketShareLabel: '~14.1%',
    portfolioLabel: '~$340B–$347B',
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
    marketSharePct: 13.1,
    marketShareLabel: '~13.1%',
    portfolioLabel: '~$320B–$324B',
    brokerShareLabel: 'Broker-heavy · rebuilding direct',
    proprietaryFocus: 'Suncorp Bank tracked separately in MADIS',
    arrears90Plus: 'Low (mild uptick)',
    fy26Highlight: 'Disciplined capital & RWA focus.',
    growthMomentum: 'Measured growth back toward system.',
  },
  {
    id: 'MQG',
    bank: 'Macquarie Bank',
    shortName: 'Macquarie',
    tier: 'Challenger Benchmark',
    marketSharePct: 7.4,
    marketShareLabel: '~7.4%',
    portfolioLabel: '~$174B–$198B',
    brokerShareLabel: 'Broker-led digital engine',
    proprietaryFocus: 'Fast SLAs & sharp variable pricing',
    arrears90Plus: 'Low (prime book)',
    fy26Highlight: 'Nearly doubled share in 5 years (~24% of net new growth).',
    growthMomentum: 'Primary driver pulling Big 4 below 74%.',
  },
];

export const OTHER_ADIS_SHARE_PCT = 19.6;

export const FIVE_YEAR_MARKET_SHARE: FiveYearMarketShareRow[] = [
  {
    year: '2021',
    periodLabel: 'Dec 2021 (Baseline)',
    totalBookTrillions: 1.95,
    cbaPct: 25.4,
    westpacPct: 22.4,
    nabPct: 14.6,
    anzPct: 14.0,
    big4CombinedPct: 76.4,
    macquariePct: 3.8,
    otherAdisPct: 19.8,
    brokerChannelPct: 66.5,
    keyTheme: 'Record-low 0.10% cash rate & Best Interests Duty launch accelerate broker uptake.',
  },
  {
    year: '2022',
    periodLabel: 'Dec 2022',
    totalBookTrillions: 2.1,
    cbaPct: 25.2,
    westpacPct: 21.8,
    nabPct: 14.5,
    anzPct: 13.8,
    big4CombinedPct: 75.3,
    macquariePct: 4.8,
    otherAdisPct: 19.9,
    brokerChannelPct: 69.3,
    keyTheme: 'Rapid RBA hikes spark cashback refi boom; broker share first crosses 70% (71.7% Q3).',
  },
  {
    year: '2023',
    periodLabel: 'Dec 2023',
    totalBookTrillions: 2.22,
    cbaPct: 25.1,
    westpacPct: 21.4,
    nabPct: 14.6,
    anzPct: 13.8,
    big4CombinedPct: 74.9,
    macquariePct: 5.3,
    otherAdisPct: 19.8,
    brokerChannelPct: 71.8,
    keyTheme: 'Fixed-rate cliff refinancing peaks; Macquarie surpasses 5% on digital broker SLAs.',
  },
  {
    year: '2024',
    periodLabel: 'Dec 2024',
    totalBookTrillions: 2.34,
    cbaPct: 25.0,
    westpacPct: 21.2,
    nabPct: 14.5,
    anzPct: 13.9,
    big4CombinedPct: 74.6,
    macquariePct: 6.1,
    otherAdisPct: 19.3,
    brokerChannelPct: 76.0,
    keyTheme: 'Big 4 wind back cashbacks to defend NIM; broker channel climbs past 75%.',
  },
  {
    year: '2025',
    periodLabel: 'Dec 2025',
    totalBookTrillions: 2.48,
    cbaPct: 25.1,
    westpacPct: 21.0,
    nabPct: 14.2,
    anzPct: 13.5,
    big4CombinedPct: 73.8,
    macquariePct: 6.9,
    otherAdisPct: 19.3,
    brokerChannelPct: 76.7,
    keyTheme: 'ADI book hits $2.48T; Macquarie captures ~24% of net new ADI mortgage growth.',
  },
  {
    year: '2026',
    periodLabel: 'Sep 2026 (Latest)',
    totalBookTrillions: 2.56,
    cbaPct: 25.0,
    westpacPct: 20.8,
    nabPct: 14.1,
    anzPct: 13.1,
    big4CombinedPct: 73.0,
    macquariePct: 7.4,
    otherAdisPct: 19.6,
    brokerChannelPct: 81.7,
    keyTheme: 'Big 4 combined share eases to ~73.0%; Macquarie reaches 7.4%+ & brokers hit 81.7% record.',
  },
];

export const FIVE_YEAR_SHARE_TAKEAWAYS: FiveYearShareTakeaway[] = [
  {
    id: '5Y-01',
    metricLabel: 'Big 4 Combined Share',
    trendValue: '76.4% → 73.0%',
    deltaLabel: '−3.4 pp over 5 yrs',
    tone: 'slate',
    summary:
      'Total ADI books grew +31% ($1.95T → $2.56T), so Big 4 balances still expanded in AUD terms — but slower than system as agile challengers won net flow.',
    ericHomeTakeaway: 'Compete on approval speed and transparent pricing rather than branch scale.',
  },
  {
    id: '5Y-02',
    metricLabel: 'Macquarie Bank Expansion',
    trendValue: '3.8% → 7.4%+',
    deltaLabel: '+3.6 pp (~2× share)',
    tone: 'red',
    summary:
      'Macquarie nearly doubled its mortgage share in 5 years (approaching 7.6% / $198B in late 2026), capturing roughly a quarter of net new ADI growth via digital broker SLAs.',
    ericHomeTakeaway: 'Match Macquarie’s 24–48h broker SLA bar with LIXI 2.2 intake & live status webhooks.',
  },
  {
    id: '5Y-03',
    metricLabel: 'MFAA Broker Channel Share',
    trendValue: '66.5% → 81.7%',
    deltaLabel: '+15.2 pp since Dec 2021',
    tone: 'emerald',
    summary:
      'Post-Best Interests Duty (Jan 2021), Australian borrowers moved decisively to mortgage brokers — crossing 70% in 2022 and hitting an all-time 81.7% record in Q3 2026.',
    ericHomeTakeaway: 'Run Broker-first LIXI 2.2 and high-ROE Direct digital journeys on one shared core.',
  },
];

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

  lines.push('', '## 5-Year AU Home Loan Market Share Trend (2021–2026 · APRA MADIS & MFAA)', '');
  lines.push(
    '> Annual resident housing loan market share across Australian ADIs (APRA MADIS back-series; ANZ reported excluding Suncorp Bank) paired with MFAA new-loan broker channel share.'
  );
  lines.push('');
  lines.push(
    '| Year | ADI Book ($T) | CBA | Westpac | NAB | ANZ* | Big 4 Combined | Macquarie | Other ADIs | Broker Share (MFAA) | Key Market Shift |'
  );
  lines.push('| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |');
  for (const row of FIVE_YEAR_MARKET_SHARE) {
    lines.push(
      `| **${row.year}** | $${row.totalBookTrillions.toFixed(2)}T | ${row.cbaPct.toFixed(1)}% | ${row.westpacPct.toFixed(1)}% | ${row.nabPct.toFixed(1)}% | ${row.anzPct.toFixed(1)}% | **${row.big4CombinedPct.toFixed(1)}%** | **${row.macquariePct.toFixed(1)}%** | ${row.otherAdisPct.toFixed(1)}% | **${row.brokerChannelPct.toFixed(1)}%** | ${row.keyTheme} |`
    );
  }
  lines.push(
    '| **5-Yr Change (2021–2026)** | **+$0.61T (+31%)** | **−0.4 pp** | **−1.6 pp** | **−0.5 pp** | **−0.9 pp** | **−3.4 pp** | **+3.6 pp** | **−0.2 pp** | **+15.2 pp** | Structural shift to brokers & digital challengers |'
  );
  lines.push('');
  lines.push('*Note: ANZ excludes Suncorp Bank, which APRA MADIS reports as a separate legal ADI entity. Late-2026 Macquarie share reached ~7.4%–7.6% (~$198B).*');
  lines.push('');
  for (const tk of FIVE_YEAR_SHARE_TAKEAWAYS) {
    lines.push(`- **${tk.metricLabel} (${tk.trendValue} · ${tk.deltaLabel}):** ${tk.summary} *Eric Home takeaway:* ${tk.ericHomeTakeaway}`);
  }

  lines.push('', '## Big 4 Banks & Macquarie (FY2026 / APRA MADIS)', '');
  lines.push('| Lender | Share | Book | Channel Mix | 90+ DPD | Highlight |');
  lines.push('| :--- | :---: | :---: | :--- | :--- | :--- |');
  for (const b of BIG_FOUR_PERFORMANCE) {
    lines.push(`| **${b.bank}** | ${b.marketShareLabel} | ${b.portfolioLabel} | ${b.brokerShareLabel} · ${b.proprietaryFocus} | ${b.arrears90Plus} | ${b.fy26Highlight} ${b.growthMomentum} |`);
  }
  lines.push(`| Other ADIs / Mutuals | ~${OTHER_ADIS_SHARE_PCT.toFixed(1)}% | — | Regional & mutual lenders | — | Balance of ADI market |`);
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
  lines.push('- ABS 5601.0 (Sep 2026) · APRA Quarterly ADI Property Exposures & Monthly ADI Statistics (MADIS 5-year back-series, 2021–Sep 2026) · Big 4 FY26 Results (CBA, Westpac, NAB, ANZ) & Macquarie · MFAA / CoreLogic–Cotality broker channel share (2021–Q3 2026) · RBA & FY2027 forecasts.');

  lines.push(formatRevisionMarkdown('market'));
  return lines.join('\n');
}
