import { formatRevisionMarkdown } from './revisionHistory';

export type BusinessScenarioId = 'conservative' | 'base' | 'growth';

export interface InvestmentLineItem {
  id: string;
  phase: 'Phase 1: MVP (M1–4)' | 'Phase 2: Pilot (M5–8)' | 'Phase 3: Scale (M9–12)';
  category: 'Engineering & Product' | 'Architecture, Security & Legal' | 'Cloud & Vendor Setup' | 'Change, Pilot & Contingency';
  item: string;
  capexAudM: number;
  opexAudM: number;
  notes: string;
}

export interface VendorRunCost {
  id: string;
  vendor: string;
  capability: string;
  pricingModel: string;
  unitCostAud: string;
  annualBaseAudK: number;
  notes: string;
}

export interface UnitEconomicsRow {
  metric: string;
  legacyBaseline: string;
  ericHomeTarget: string;
  impact: string;
  driverRef: string;
}

export interface ScenarioProjection {
  id: BusinessScenarioId;
  label: string;
  description: string;
  y1SettlementsAudB: number;
  y2SettlementsAudB: number;
  y3SettlementsAudB: number;
  avgLoanSizeAudK: number;
  directChannelSharePct: number;
  costToOriginateAud: number;
  netInterestMarginBps: number;
  threeYearNetBenefitAudM: number;
  paybackMonths: number;
  npvAudM: number;
  irrPct: number;
}

export interface SensitivityCase {
  id: string;
  driver: string;
  stressAssumption: string;
  npvImpactAudM: string;
  paybackShift: string;
  mitigation: string;
}

export const BUSINESS_CASE_AS_OF = 'Dec 2026 · 3-Year Investment Horizon (FY27–FY29)';

export const INVESTMENT_BUDGET: InvestmentLineItem[] = [
  {
    id: 'INV-01',
    phase: 'Phase 1: MVP (M1–4)',
    category: 'Engineering & Product',
    item: '4 Squads (16 FTE): Origination UX, Credit/Pricing, Core API, Risk/Arch',
    capexAudM: 2.35,
    opexAudM: 0.25,
    notes: 'Builds Customer Self-Serve Portal, 6-stage Banker Portal, APRA/HEM/duty engine, and A4 Sign Pack.',
  },
  {
    id: 'INV-02',
    phase: 'Phase 1: MVP (M1–4)',
    category: 'Architecture, Security & Legal',
    item: 'CPS 234 pen-test, General Counsel TMD/UCT/ADM sign-off & AU KMS setup',
    capexAudM: 0.45,
    opexAudM: 0.30,
    notes: 'Closes PRR-02, PRR-03 & PRR-05 pre-launch legal and security gates.',
  },
  {
    id: 'INV-03',
    phase: 'Phase 2: Pilot (M5–8)',
    category: 'Engineering & Product',
    item: '4 Squads (17 FTE): Broker/LIXI 2.2, AI OCR & Copilot, CDR/Data, Valuations/PEXA',
    capexAudM: 2.65,
    opexAudM: 0.30,
    notes: 'Delivers zero re-key LIXI intake, 90-day CDR feeds, Equifax CCR, AVM cascade, and PEXA sync.',
  },
  {
    id: 'INV-04',
    phase: 'Phase 2: Pilot (M5–8)',
    category: 'Cloud & Vendor Setup',
    item: 'Vendor onboarding (ACCC ADR/CDR, Equifax, CoreLogic, PEXA, ARNECC, e-Sign)',
    capexAudM: 0.90,
    opexAudM: 0.45,
    notes: 'Sandbox certification, mTLS certificates, and 200-loan pilot usage.',
  },
  {
    id: 'INV-05',
    phase: 'Phase 3: Scale (M9–12)',
    category: 'Engineering & Product',
    item: 'Scale & Care Squads (10 FTE): FASTRefi, Guarantors, Small Biz <$5M, Hardship, SRE',
    capexAudM: 1.85,
    opexAudM: 0.45,
    notes: '8-state rollout, CoP/SPF Act 2025 scam controls, and 90-day parallel run.',
  },
  {
    id: 'INV-06',
    phase: 'Phase 3: Scale (M9–12)',
    category: 'Change, Pilot & Contingency',
    item: 'DR failover drill (Sydney↔Melbourne), 5× surge load test, training & 15% contingency',
    capexAudM: 1.15,
    opexAudM: 0.70,
    notes: 'Covers 30-broker pilot enablement, banker/credit training, and program reserve.',
  },
];

export const VENDOR_RUN_COSTS: VendorRunCost[] = [
  {
    id: 'VND-01',
    vendor: 'AU Cloud Hosting (Sydney + Melbourne DR)',
    capability: 'NFR-REL-01 / NFR-SEC-02',
    pricingModel: 'Active-Active Multi-AZ + WORM Vault',
    unitCostAud: 'Fixed + volume tier',
    annualBaseAudK: 620,
    notes: '100% Australian residency (ap-southeast-2 & ap-southeast-4), 7-year immutable WORM archive.',
  },
  {
    id: 'VND-02',
    vendor: 'Equifax Australia (CCR Bureau)',
    capability: 'AV.4 Liability Verification',
    pricingModel: 'Per credit pull (tiered)',
    unitCostAud: '$11 / applicant',
    annualBaseAudK: 210,
    notes: '24-month Comprehensive Credit Reporting + undisclosed BNPL/card liability check.',
  },
  {
    id: 'VND-03',
    vendor: 'CoreLogic AVM & ValEx Panel Hub',
    capability: 'AV.14 Collateral Evaluation',
    pricingModel: 'AVM per call + panel pass-through',
    unitCostAud: '$14 AVM · $240 full val',
    annualBaseAudK: 480,
    notes: '65%+ instant AVM eligibility reduces costly full valuations and valuation turnaround.',
  },
  {
    id: 'VND-04',
    vendor: 'CDR Open Banking & DVS Biometric ID',
    capability: 'A.17 / AV.13 / AV.1',
    pricingModel: 'Per CDR consent + DVS check',
    unitCostAud: '$8.50 / application',
    annualBaseAudK: 145,
    notes: 'FAPI 1.0 mTLS Accredited Data Recipient feed with 90-day auto-purge + liveness ID.',
  },
  {
    id: 'VND-05',
    vendor: 'PEXA, FASTRefi Title Insurance & AP+ CoP',
    capability: 'S.9 / S.11 / REG-29–30',
    pricingModel: 'Per settlement + CoP API',
    unitCostAud: '$62 / settled loan',
    annualBaseAudK: 340,
    notes: 'Workspace API orchestration, digital mortgage discharge, and Confirmation of Payee checks.',
  },
  {
    id: 'VND-06',
    vendor: 'ETA 1999 e-Sign, SMS/Email & AU AI OCR/LLM',
    capability: 'A.9 / S.1 / CO.7 / CO.12',
    pricingModel: 'Per envelope + AU token usage',
    unitCostAud: '$9.50 / application',
    annualBaseAudK: 185,
    notes: 'Signed A4 Offer & Sign Pack (SIGN-01..10), 48h co-borrower SMS, and AU-hosted OCR/Copilot.',
  },
];

export const UNIT_ECONOMICS: UnitEconomicsRow[] = [
  {
    metric: 'Cost to Originate (per settled loan)',
    legacyBaseline: '$3,250',
    ericHomeTarget: '$1,720 (-47%)',
    impact: 'Saves ~$1,530 per settled loan via CDR, OCR & Credit Copilot',
    driverRef: 'PP-02, PP-07, PP-09',
  },
  {
    metric: 'Conditional Approval Turnaround',
    legacyBaseline: '7–12 business days',
    ericHomeTarget: '24–48 hours',
    impact: '+18% application-to-settlement pull-through rate',
    driverRef: 'DRV-05, SOL-05',
  },
  {
    metric: 'Refinance & Discharge Cycle',
    legacyBaseline: '4–6 weeks',
    ericHomeTarget: '≤ 10–14 business days',
    impact: 'Captures high-intent refinancers via FASTRefi & PEXA',
    driverRef: 'PP-04, REG-26',
  },
  {
    metric: 'Direct / Proprietary Channel Mix',
    legacyBaseline: '18.3% (market avg)',
    ericHomeTarget: '30%–35% by Year 3',
    impact: '+20–30% higher ROE on direct loans (no upfront/trail brokerage)',
    driverRef: 'Market Research · Channel Strategy',
  },
  {
    metric: 'Avoidable Existing-Book Churn',
    legacyBaseline: '18% p.a. runoff',
    ericHomeTarget: '14.5% p.a. (-19% churn)',
    impact: 'Retains ~$210M+ book balance via self-serve refix & proactive pricing',
    driverRef: 'PP-03, Stage 5 Hub',
  },
];

export const SCENARIO_PROJECTIONS: ScenarioProjection[] = [
  {
    id: 'conservative',
    label: 'Conservative (Slow Rate Cuts)',
    description: 'Cash rate stays ≥4.85% through FY27; slower broker ramp and 24% direct mix.',
    y1SettlementsAudB: 0.75,
    y2SettlementsAudB: 1.45,
    y3SettlementsAudB: 2.10,
    avgLoanSizeAudK: 720,
    directChannelSharePct: 24,
    costToOriginateAud: 1950,
    netInterestMarginBps: 132,
    threeYearNetBenefitAudM: 14.8,
    paybackMonths: 27,
    npvAudM: 8.6,
    irrPct: 24,
  },
  {
    id: 'base',
    label: 'Base Case (FY27–FY29 Plan)',
    description: 'Aligned with Market Research: $736k avg loan, 30 pilot brokers → national scale, 32% direct mix by Y3.',
    y1SettlementsAudB: 1.05,
    y2SettlementsAudB: 2.20,
    y3SettlementsAudB: 3.30,
    avgLoanSizeAudK: 736,
    directChannelSharePct: 32,
    costToOriginateAud: 1720,
    netInterestMarginBps: 142,
    threeYearNetBenefitAudM: 28.4,
    paybackMonths: 19,
    npvAudM: 19.2,
    irrPct: 44,
  },
  {
    id: 'growth',
    label: 'Accelerated (Refi Wave + 38% Direct)',
    description: 'RBA cuts mid-2027 spark refi boom; strong FASTRefi & Customer Self-Serve adoption.',
    y1SettlementsAudB: 1.35,
    y2SettlementsAudB: 2.90,
    y3SettlementsAudB: 4.40,
    avgLoanSizeAudK: 755,
    directChannelSharePct: 38,
    costToOriginateAud: 1540,
    netInterestMarginBps: 148,
    threeYearNetBenefitAudM: 43.9,
    paybackMonths: 15,
    npvAudM: 31.5,
    irrPct: 63,
  },
];

export const SENSITIVITY_CASES: SensitivityCase[] = [
  {
    id: 'SEN-01',
    driver: 'RBA Cash Rate (+50 bps higher for longer)',
    stressAssumption: '-18% purchase volumes; tighter APRA 3% buffer',
    npvImpactAudM: '-$4.8M',
    paybackShift: '+4 months',
    mitigation: 'Pivot acquisition toward 1.0% streamline refinance & retention refix campaigns.',
  },
  {
    id: 'SEN-02',
    driver: 'Broker Channel Share (stays at 82% vs. 68% target)',
    stressAssumption: 'Higher 0.65% upfront + 0.15% trail commission expense',
    npvImpactAudM: '-$3.4M',
    paybackShift: '+3 months',
    mitigation: 'Expand Customer Self-Serve calculators, 30-day draft resume, and direct digital pricing.',
  },
  {
    id: 'SEN-03',
    driver: 'NIM Compression (-15 bps from Big 4 price war)',
    stressAssumption: 'Net interest margin drops from 142 bps to 127 bps',
    npvImpactAudM: '-$5.1M',
    paybackShift: '+4 months',
    mitigation: 'Enforce LVR-tiered pricing, reduce cost-to-originate via OCR/CDR, and capture offset deposits.',
  },
  {
    id: 'SEN-04',
    driver: 'Phase 2 Launch Delay (+3 months on CDR / LIXI)',
    stressAssumption: 'Higher contractor burn (+$1.4M) & delayed broker volume',
    npvImpactAudM: '-$2.6M',
    paybackShift: '+3 months',
    mitigation: 'Ship Phase 1 Banker + Customer MVP independently while ACCC ADR & LIXI run in parallel.',
  },
];

export function getTotalBuildBudget() {
  const capex = INVESTMENT_BUDGET.reduce((sum, i) => sum + i.capexAudM, 0);
  const opex = INVESTMENT_BUDGET.reduce((sum, i) => sum + i.opexAudM, 0);
  const total = capex + opex;
  const annualVendorRunAudM = VENDOR_RUN_COSTS.reduce((sum, v) => sum + v.annualBaseAudK, 0) / 1000;
  return {
    capexAudM: Number(capex.toFixed(2)),
    opexAudM: Number(opex.toFixed(2)),
    totalAudM: Number(total.toFixed(2)),
    annualVendorRunAudM: Number(annualVendorRunAudM.toFixed(2)),
  };
}

export function generateBusinessCaseMarkdown(): string {
  const totals = getTotalBuildBudget();
  const base = SCENARIO_PROJECTIONS.find((s) => s.id === 'base')!;

  const lines: string[] = [
    '# Eric Home — Business Case & Financial Model',
    '',
    `> Executive investment proposal for the **Eric Home** Australian Home Loan Platform. Horizon: **${BUSINESS_CASE_AS_OF}**. Cross-references: [\`docs/delivery-roadmap.md\`](./delivery-roadmap.md) · [\`docs/market-research.md\`](./market-research.md) · [\`docs/non-functional-requirements.md\`](./non-functional-requirements.md).`,
    '',
    '## Executive Investment Ask',
    '',
    `- **Total 12-Month Funding Request:** **$${totals.totalAudM.toFixed(2)}M AUD** ($${totals.capexAudM.toFixed(2)}M CAPEX · $${totals.opexAudM.toFixed(2)}M OPEX, incl. 15% contingency).`,
    `- **Base-Case 3-Year Value:** **$${base.npvAudM.toFixed(1)}M NPV** (10% WACC) · **${base.irrPct}% IRR** · **${base.paybackMonths}-month payback** · **$${base.threeYearNetBenefitAudM.toFixed(1)}M** cumulative net benefit.`,
    `- **Annual Steady-State Platform & Vendor Run Cost:** **$${totals.annualVendorRunAudM.toFixed(2)}M p.a.** at base-case volume (~$${base.y2SettlementsAudB.toFixed(2)}B/yr settled).`,
    '- **Strategic Mandate:** Cut origination cost by **47%** ($3,250 → $1,720/loan), reach **24–48h conditional approvals**, and grow high-ROE direct lending from 18.3% toward **32%** by Year 3.',
    '',
    '## 12-Month Build Budget (CAPEX / OPEX)',
    '',
    '| ID | Phase | Category | Scope | CAPEX ($M) | OPEX ($M) | Total ($M) |',
    '| :--- | :--- | :--- | :--- | :---: | :---: | :---: |',
  ];

  for (const row of INVESTMENT_BUDGET) {
    lines.push(
      `| ${row.id} | ${row.phase} | ${row.category} | **${row.item}** — ${row.notes} | $${row.capexAudM.toFixed(2)}M | $${row.opexAudM.toFixed(2)}M | **$${(row.capexAudM + row.opexAudM).toFixed(2)}M** |`
    );
  }
  lines.push(
    `| **TOTAL** | **M1–M12** | **All Categories** | **Full MVP → Pilot → National Scale Program** | **$${totals.capexAudM.toFixed(2)}M** | **$${totals.opexAudM.toFixed(2)}M** | **$${totals.totalAudM.toFixed(2)}M** |`
  );

  lines.push('', '## Annual Third-Party & Cloud Run Costs (Base Case)', '');
  lines.push('| ID | Vendor / Service | Capability / NFR | Pricing Model | Unit Cost | Base Annual ($k) |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :---: |');
  for (const v of VENDOR_RUN_COSTS) {
    lines.push(`| ${v.id} | **${v.vendor}** | ${v.capability} | ${v.pricingModel} | ${v.unitCostAud} | $${v.annualBaseAudK}k |`);
  }

  lines.push('', '## Target Unit Economics', '');
  lines.push('| Metric | Legacy Baseline | Eric Home Target | Commercial Impact | Linked Drivers |');
  lines.push('| :--- | :---: | :---: | :--- | :--- |');
  for (const u of UNIT_ECONOMICS) {
    lines.push(`| **${u.metric}** | ${u.legacyBaseline} | **${u.ericHomeTarget}** | ${u.impact} | ${u.driverRef} |`);
  }

  lines.push('', '## 3-Year Scenario Comparison (FY27–FY29)', '');
  lines.push('| Scenario | Y1 / Y2 / Y3 Settlements | Avg Loan | Direct Mix | Cost / Loan | NIM | Payback | 3-Yr NPV | IRR |');
  lines.push('| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |');
  for (const s of SCENARIO_PROJECTIONS) {
    lines.push(
      `| **${s.label}** | $${s.y1SettlementsAudB.toFixed(2)}B / $${s.y2SettlementsAudB.toFixed(2)}B / $${s.y3SettlementsAudB.toFixed(2)}B | $${s.avgLoanSizeAudK}k | ${s.directChannelSharePct}% | $${s.costToOriginateAud.toLocaleString()} | ${s.netInterestMarginBps} bps | ${s.paybackMonths} mo | **$${s.npvAudM.toFixed(1)}M** | ${s.irrPct}% |`
    );
  }

  lines.push('', '## Downside Sensitivity & Mitigations', '');
  lines.push('| ID | Risk Driver | Stress Case | NPV Impact | Payback Shift | Mitigation |');
  lines.push('| :--- | :--- | :--- | :---: | :---: | :--- |');
  for (const sc of SENSITIVITY_CASES) {
    lines.push(`| ${sc.id} | **${sc.driver}** | ${sc.stressAssumption} | ${sc.npvImpactAudM} | ${sc.paybackShift} | ${sc.mitigation} |`);
  }

  lines.push(formatRevisionMarkdown('businesscase'));
  return lines.join('\n');
}
