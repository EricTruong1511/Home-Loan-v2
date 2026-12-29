import { formatRevisionMarkdown } from './revisionHistory';

export interface ProductSpecItem {
  id: string;
  name: string;
  category: 'Variable' | 'Fixed' | 'Split' | 'Construction';
  eligiblePurpose: string;
  repaymentTypes: string;
  maxLvrPct: string;
  minMaxLoanAud: string;
  offsetAndRedraw: string;
  indicativeRateOO: string;
  annualFeeAud: string;
  keyRules: string;
}

export interface CreditPolicyRule {
  id: string;
  domain: 'Serviceability' | 'DTI & Concentration' | 'LVR & Schemes' | 'Income & Expenses' | 'Collateral & Valuations';
  parameter: string;
  ericHomeRule: string;
  exceptionEscalation: string;
  regulatoryRef: string;
  capabilityRef: string;
}

export interface FeeScheduleRow {
  id: string;
  feeName: string;
  amount: string;
  whenCharged: string;
  legalNote: string;
}

export interface BrokerCommissionTerm {
  item: string;
  rateOrRule: string;
  condition: string;
  governanceRef: string;
}

export interface TmdSummaryRow {
  tmdId: string;
  productName: string;
  targetMarket: string;
  excludedSegments: string;
  distributionConditions: string;
  reviewTriggers: string;
}

export const PRODUCT_SPEC_AS_OF = 'Dec 2026 · Credit Policy v3.0 & ASIC DDO Drafts';

export const PRODUCT_CATALOGUE: ProductSpecItem[] = [
  {
    id: 'PRD-01',
    name: 'Offset Plus Variable (var-offset)',
    category: 'Variable',
    eligiblePurpose: 'Owner-Occupier, Investor, Refinance',
    repaymentTypes: 'P&I (1–30 yrs) · IO (up to 5 yrs)',
    maxLvrPct: '95% (98% Single Parent Scheme)',
    minMaxLoanAud: '$50k – $5.0M',
    offsetAndRedraw: 'Multiple 100% Offset accounts + $500 min fee-free online Redraw',
    indicativeRateOO: '6.04% p.a. (≤80% LVR)',
    annualFeeAud: '$295 package fee',
    keyRules: 'Automated ASIC REP 837 offset linkage verification before drawdown; unlimited extra repayments.',
  },
  {
    id: 'PRD-02',
    name: 'Simply Variable (var-basic)',
    category: 'Variable',
    eligiblePurpose: 'Owner-Occupier, Investor, Refinance',
    repaymentTypes: 'P&I (1–30 yrs) · IO (up to 5 yrs)',
    maxLvrPct: '95% (LMI waived under 5% Deposit Scheme)',
    minMaxLoanAud: '$50k – $3.5M',
    offsetAndRedraw: 'Fee-free online Redraw ($500 min); no offset',
    indicativeRateOO: '5.89% p.a. (≤80% LVR)',
    annualFeeAud: '$0 annual fee',
    keyRules: 'Lowest-cost variable rate; eligible for 1.0% streamline refinance buffer where clean 12-month history exists.',
  },
  {
    id: 'PRD-03',
    name: 'Fixed Certainty 2yr / 3yr (fixed-2yr / fixed-3yr)',
    category: 'Fixed',
    eligiblePurpose: 'Owner-Occupier, Investor, Refinance',
    repaymentTypes: 'P&I (1–5 yr fixed) · IO (1–5 yr fixed)',
    maxLvrPct: '90% (≤95% FHB scheme)',
    minMaxLoanAud: '$50k – $3.5M',
    offsetAndRedraw: 'Offset paused during fixed term; $10,000/yr extra repayment cap',
    indicativeRateOO: '5.79% (2yr) · 5.84% (3yr)',
    annualFeeAud: '$0 (or inside $295 package)',
    keyRules: 'Optional 90-day Rate Lock (0.15% rounded $10, lower-of rate protection, signed Contract of Sale required). ERA/break cost applies above $10k/yr cap.',
  },
  {
    id: 'PRD-04',
    name: 'Tailored Split Loan (split-hybrid)',
    category: 'Split',
    eligiblePurpose: 'Owner-Occupier, Investor, Refinance',
    repaymentTypes: 'Mix of Fixed (1–5 yr) & Variable (P&I / IO)',
    maxLvrPct: '95% (LVR-tiered pricing per split)',
    minMaxLoanAud: '$100k – $5.0M (min $20k/split)',
    offsetAndRedraw: '100% Offset & Redraw active on variable split(s)',
    indicativeRateOO: '5.92% p.a. (50/50 split)',
    annualFeeAud: '$295 package covers all splits',
    keyRules: 'Up to 5 splits per facility; self-serve splitting in Stage 5 for ≤2 borrowers with 48-hour joint co-borrower digital consent.',
  },
  {
    id: 'PRD-05',
    name: 'Construction Progress Loan (5-Stage)',
    category: 'Construction',
    eligiblePurpose: 'Owner-Occupier & Investor New Builds (HIA/MBA fixed-price)',
    repaymentTypes: 'IO during 12-month build, auto-converts to P&I',
    maxLvrPct: '90% of on-completion value (95% FHB scheme)',
    minMaxLoanAud: '$150k – $3.5M',
    offsetAndRedraw: 'Offset available post-completion; 5-stage progress drawdowns',
    indicativeRateOO: '6.04% p.a. variable during build',
    annualFeeAud: '$295 package fee',
    keyRules: 'Exempt from APRA DTI ≥6x 20% portfolio cap (new-build exemption); 5-stage drawdowns (Slab → Frame → Lock-up → Fixing → Completion) via S.2.',
  },
];

export const CREDIT_POLICY_MATRIX: CreditPolicyRule[] = [
  {
    id: 'POL-01',
    domain: 'Serviceability',
    parameter: 'APRA Serviceability Buffer & Floor Rate',
    ericHomeRule: 'Higher of (Customer Rate + 3.00% buffer) or 5.75% floor rate; 1.00% streamline refinance buffer for like-for-like dollar-for-dollar refi with 12-month clean conduct.',
    exceptionEscalation: 'No sub-policy buffer overrides; streamline refi requires Credit Officer sign-off (DLA Tier 2+).',
    regulatoryRef: 'REG-01 · APRA APG 223',
    capabilityRef: 'E.8, A.19',
  },
  {
    id: 'POL-02',
    domain: 'DTI & Concentration',
    parameter: 'APRA DTI ≥ 6x Portfolio Cap & Hard Ceiling',
    ericHomeRule: 'Rolling 20% portfolio cap on new lending with DTI ≥ 6x (tracked separately for OO & Investor). New builds & bridging exempt. Hard ceiling at DTI > 8x.',
    exceptionEscalation: 'DTI 6x–8x monitored in Portfolio Dashboard; >8x requires Chief Credit Officer / Credit Committee waiver.',
    regulatoryRef: 'REG-02 · APRA ARS 223',
    capabilityRef: 'E.8, AV.10, C.4',
  },
  {
    id: 'POL-03',
    domain: 'Income & Expenses',
    parameter: 'HEM Floor, Variable Income & Credit Card Shading',
    ericHomeRule: 'Greater of declared living expenses or Melbourne Institute HEM benchmark; 80% shading on rental, bonus, overtime & commission; 3.8% monthly commitment on total credit card limits; FY2025-26 ATO tax & HECS/HELP brackets.',
    exceptionEscalation: 'Self-employed requires 2 years NOA/tax returns (or 1 year ABN + BAS with DLA Tier 3 review).',
    regulatoryRef: 'REG-03, REG-06 · ASIC RG 209',
    capabilityRef: 'A.2, A.15, AV.3, AV.6',
  },
  {
    id: 'POL-04',
    domain: 'LVR & Schemes',
    parameter: 'Standard LVR Caps, LMI & Housing Australia Schemes',
    ericHomeRule: '≤80% LVR no LMI; 80.01%–95% LVR requires LMI (capitalised up to 95% incl. LMI) unless 5% First Home Deposit Scheme (≤95% LVR) or 2% Family Home Guarantee (≤98% LVR) applies.',
    exceptionEscalation: 'High-density inner-city postcodes capped at 80% LVR; >95% without government guarantee declined.',
    regulatoryRef: 'REG-03, REG-21 · Housing Australia',
    capabilityRef: 'A.5, S.5',
  },
  {
    id: 'POL-05',
    domain: 'Collateral & Valuations',
    parameter: 'AVM-First Cascade, CPG 229 Climate & Guarantor ILA',
    ericHomeRule: 'CoreLogic AVM accepted up to 80% LVR with High confidence; >80% LVR, low confidence, construction, or flagged postcode escalates to Desktop/Full ValEx panel valuation. CPG 229 flood/bushfire insurance & Guarantor ILA are hard settlement gates.',
    exceptionEscalation: 'Valuation variance >10% requires Credit Risk review; zero waiver on Guarantor ILA or building insurance.',
    regulatoryRef: 'REG-03, REG-13, REG-24 · APS 220 / CPG 229',
    capabilityRef: 'A.13, AV.14, S.4',
  },
];

export const FEE_SCHEDULE: FeeScheduleRow[] = [
  {
    id: 'FEE-01',
    feeName: 'Application / Establishment Fee',
    amount: '$0',
    whenCharged: 'N/A (waived across all Eric Home products)',
    legalNote: 'Disclosed in Key Facts Sheet (SIGN-10), Consumer Credit Contract (SIGN-01) & Comparison Rate.',
  },
  {
    id: 'FEE-02',
    feeName: 'Annual Package Fee (Offset Plus / Tailored Split)',
    amount: '$295 p.a.',
    whenCharged: 'At settlement and each loan anniversary',
    legalNote: 'Covers unlimited splits & linked 100% offset accounts ($0 on Simply Variable & standalone Fixed).',
  },
  {
    id: 'FEE-03',
    feeName: '90-Day Fixed Rate Lock Fee (Optional)',
    amount: '0.15% of fixed split (rounded nearest $10)',
    whenCharged: 'Deducted at drawdown (non-refundable)',
    legalNote: 'Lower-of locked vs. settlement-day fixed rate; signed Contract of Sale required (SIGN-06).',
  },
  {
    id: 'FEE-04',
    feeName: 'Early Exit / Deferred Establishment Fee',
    amount: '$0 (Prohibited)',
    whenCharged: 'Never charged on variable loans',
    legalNote: 'Banned under Australian credit law (NCCP Act).',
  },
  {
    id: 'FEE-05',
    feeName: 'Fixed-Rate Break Cost (ERA)',
    amount: 'Wholesale rate formula (if >$10,000/yr extra)',
    whenCharged: 'Only if exiting or overpaying fixed split early when wholesale rates fell',
    legalNote: 'Exact calculation explained in OB-04 / SIGN-01 and live previewed before variation/close (REG-10).',
  },
  {
    id: 'FEE-06',
    feeName: 'Standard Mortgage Discharge Fee',
    amount: '$350',
    whenCharged: 'Upon full loan closure / title release',
    legalNote: 'Plus state Land Registry / PEXA statutory pass-through fees; ≤10 business day SLA (REG-26).',
  },
  {
    id: 'FEE-07',
    feeName: 'Change of Name (Loan, Offset & Consent of Mortgagee)',
    amount: '$0 (Bank Admin Fee)',
    whenCharged: 'N/A for Bank/Loan/Offset/CCR update (1–2 bus. days)',
    legalNote: 'Optional immediate PEXA Change of Name on Land Title passes through state Land Registry statutory lodgement fee at cost (~$110–$230; 5–10 bus. days). Official BDM cert (DOC-25), SIGN-11 & OB-11; respects DFV Safe Mode (REG-12).',
  },
  {
    id: 'FEE-08',
    feeName: 'Wet-Sign / Paper Offer Pack & Express Post Delivery',
    amount: '$0 (Domestic AU)',
    whenCharged: 'N/A — included free when borrower opts out of e-Sign or mandatory wet-ink applies',
    legalNote: 'Protects borrower right under Electronic Transactions Act 1999 (Cth) to receive paper contracts with prepaid Express Return satchel (OB-12). International courier charged at cost if requested.',
  },
];

export const BROKER_COMMISSION_TERMS: BrokerCommissionTerm[] = [
  {
    item: 'Upfront Commission',
    rateOrRule: '0.65% + GST of net drawn balance',
    condition: 'Calculated net of linked offset funds at settlement (NCCP Best Interests Duty compliant).',
    governanceRef: 'REG-07 · NCCP Part 3-5A (RG 273)',
  },
  {
    item: 'Trail Commission',
    rateOrRule: '0.15% p.a. + GST (monthly in arrears)',
    condition: 'Paid from Month 13 onward on net drawn balance while loan remains in good standing (not >60 DPD).',
    governanceRef: 'S.10 Commission Payment',
  },
  {
    item: 'Clawback Schedule',
    rateOrRule: '100% (0–12 mo) · 50% (13–18 mo) · 0% (18+ mo)',
    condition: 'Applies on full voluntary discharge; waived in genuine hardship or DFV cases (REG-12, REG-25), aligned with PP-15 broker-first retention protocol.',
    governanceRef: 'Banking Code 2025 · Broker Agreement',
  },
  {
    item: 'BID & LIXI 2.2 Gate',
    rateOrRule: '3+ compared products + signed BID Credit Proposal (DOC-23)',
    condition: 'Mandatory before formal credit assessment on all broker-originated applications.',
    governanceRef: 'REG-07 · AV.11',
  },
];

export const TMD_DRAFTS: TmdSummaryRow[] = [
  {
    tmdId: 'TMD-01',
    productName: 'Offset Plus Variable & Tailored Split',
    targetMarket: 'AU residents (18+) buying, building, or refinancing residential property who want 100% offset flexibility and/or fixed-variable rate certainty.',
    excludedSegments: 'Commercial-only borrowers, LVR >95% (without scheme), borrowers unable to verify income/serviceability under NCCP.',
    distributionConditions: 'Sold via Eric Home direct portal, trained bankers, or accredited ACL brokers; live TMD badge (REG-08) enforced before quote acceptance.',
    reviewTriggers: 'Material rate/fee change, >2% quarterly complaints spike, >5% outside-TMD dealings, or ASIC stop-order notice.',
  },
  {
    tmdId: 'TMD-02',
    productName: 'Simply Variable (No-Frills)',
    targetMarket: 'Cost-conscious owner-occupiers, first-home buyers, and refinancers prioritising $0 annual fee and simple redraw over an offset account.',
    excludedSegments: 'Borrowers requiring an offset account for tax-deductible debt recycling or multi-tranche fixed splits.',
    distributionConditions: 'Direct digital & broker channels with upfront feature comparison showing offset vs. no-offset trade-off.',
    reviewTriggers: 'Unexpectedly high switch-out rate to offset products within 12 months or RG 271 complaint trends.',
  },
  {
    tmdId: 'TMD-03',
    productName: 'Fixed Rate (1–5 Years)',
    targetMarket: 'Borrowers seeking certainty of fixed repayments for 1–5 years who do not expect to sell, refinance, or repay >$10,000/yr extra during the fixed term.',
    excludedSegments: 'Borrowers planning to sell/renovate/refinance inside the fixed window or relying on 100% offset during the fixed period.',
    distributionConditions: 'Mandatory Break-Cost / ERA & offset-pause acknowledgement (OB-04, SIGN-08) prior to locking or fixing.',
    reviewTriggers: 'Spike in early break-cost complaints or wholesale rate volatility >150 bps.',
  },
  {
    tmdId: 'TMD-04',
    productName: 'Construction Progress Loan',
    targetMarket: 'Borrowers building or substantially renovating under a fixed-price HIA/MBA building contract with council DA approval (DOC-19).',
    excludedSegments: 'Owner-builders without licensed fixed-price contract, speculative multi-unit developers (>4 dwellings).',
    distributionConditions: 'Specialist banker or accredited broker assisted; mandatory 5-stage progress inspection & builder insurance check.',
    reviewTriggers: 'Builder insolvency rate rise, valuation shortfall trends, or construction completion overrun >6 months.',
  },
];

export function generateProductSpecMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Product & Credit Policy Specification',
    '',
    `> Commercial product suite, credit policy parameters, fee schedule, broker commission terms, and draft ASIC DDO Target Market Determinations (TMDs). Snapshot: **${PRODUCT_SPEC_AS_OF}**. Cross-references: [\`docs/compliance-and-legal.md\`](./compliance-and-legal.md) · [\`docs/home-loan-documents.md\`](./home-loan-documents.md).`,
    '',
    '## Home Loan Product Suite (5)',
    '',
    '| ID | Product | Purpose | Repayments | Max LVR | Offset / Redraw | Indicative OO Rate | Annual Fee |',
    '| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: |',
  ];

  for (const p of PRODUCT_CATALOGUE) {
    lines.push(
      `| ${p.id} | **${p.name}** (${p.category}) | ${p.eligiblePurpose} | ${p.repaymentTypes} | ${p.maxLvrPct} | ${p.offsetAndRedraw} | **${p.indicativeRateOO}** | ${p.annualFeeAud} |`
    );
  }

  lines.push('', '## Credit Policy Parameters', '');
  lines.push('| ID | Domain | Parameter | Eric Home Policy Rule | Escalation | Compliance / Caps |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const r of CREDIT_POLICY_MATRIX) {
    lines.push(`| ${r.id} | ${r.domain} | **${r.parameter}** | ${r.ericHomeRule} | ${r.exceptionEscalation} | ${r.regulatoryRef} · ${r.capabilityRef} |`);
  }

  lines.push('', '## Transparent Fee Schedule', '');
  lines.push('| ID | Fee | Amount | When Charged | Legal / Disclosure Note |');
  lines.push('| :--- | :--- | :---: | :--- | :--- |');
  for (const f of FEE_SCHEDULE) {
    lines.push(`| ${f.id} | **${f.feeName}** | **${f.amount}** | ${f.whenCharged} | ${f.legalNote} |`);
  }

  lines.push('', '## Broker Commission & Channel Terms', '');
  lines.push('| Component | Rate / Rule | Condition | Governance |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const b of BROKER_COMMISSION_TERMS) {
    lines.push(`| **${b.item}** | **${b.rateOrRule}** | ${b.condition} | ${b.governanceRef} |`);
  }

  lines.push('', '## Draft ASIC DDO Target Market Determinations (TMDs)', '');
  lines.push('| TMD ID | Product | Target Market | Excluded Segments | Distribution & Review Triggers |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const t of TMD_DRAFTS) {
    lines.push(`| ${t.tmdId} | **${t.productName}** | ${t.targetMarket} | ${t.excludedSegments} | **Dist:** ${t.distributionConditions} **Triggers:** ${t.reviewTriggers} |`);
  }

  lines.push(formatRevisionMarkdown('productspec'));
  return lines.join('\n');
}
