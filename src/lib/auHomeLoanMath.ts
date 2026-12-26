import {
  AuState,
  BorrowerProfile,
  CalculatedProduct,
  LoanProductDefinition,
  PolicyConfig,
  PropertyScenario,
  RepaymentFrequency,
} from '../types/loan';

export const DEFAULT_POLICY: PolicyConfig = {
  rbaCashRateDelta: 0,
  apraBufferRate: 3.0,
  floorRate: 5.75,
  refiBufferRate: 1.0,
  creditCardCommitmentPct: 3.8,
  otherIncomeShadingPct: 80,
  maxLvrStandard: 95,
  dtiPortfolioCapPct: 20,
  dtiHardDecline: 8,
  dischargeFeeAud: 350,
  rateLockFeePct: 0.15,
  fhbGuaranteeEnabled: true,
  hemMultiplier: 1.0,
};

/**
 * NAB-aligned Fixed Rate Lock fee: 0.15% rounded to nearest $10 (minimum $10).
 * Non-refundable if cancelled; deducted from net drawdown at settlement.
 */
export function calculateRateLockFee(fixedAmount: number, feePct = 0.15): number {
  if (fixedAmount <= 0 || feePct <= 0) return 0;
  const raw = fixedAmount * (feePct / 100);
  return Math.max(10, Math.round(raw / 10) * 10);
}

/**
 * Indicative fixed-rate break cost preview (wholesale swap rate differential approx).
 */
export function estimateFixedBreakCost(
  remainingBalance: number,
  lockedRatePct: number,
  currentMarketFixedRatePct: number,
  remainingMonths: number
): number {
  const rateDrop = Math.max(0, lockedRatePct - currentMarketFixedRatePct);
  if (remainingBalance <= 0 || rateDrop <= 0 || remainingMonths <= 0) return 0;
  return Math.round(remainingBalance * (rateDrop / 100) * (remainingMonths / 12) * 0.85);
}

export const BASE_PRODUCTS: LoanProductDefinition[] = [
  {
    id: 'var-basic',
    name: 'Simply Variable',
    category: 'variable',
    tagline: 'Low-rate essential loan with unlimited extra repayments and free online redraw.',
    baseRateOO: 5.89,
    investorLoading: 0.25,
    ioLoading: 0.30,
    lvr60Discount: 0.15,
    lvr70Discount: 0.08,
    lvrAbove80Loading: 0.25,
    annualFee: 0,
    upfrontFee: 0,
    hasOffset: false,
    hasRedraw: true,
    extraRepaymentCap: 'Unlimited',
  },
  {
    id: 'var-offset',
    name: 'Offset Plus Variable',
    category: 'variable',
    tagline: 'Up to 99 linked 100% offset accounts on package ($395/yr Wealth bench) or 1 offset on digital self-serve.',
    baseRateOO: 6.04,
    investorLoading: 0.25,
    ioLoading: 0.30,
    lvr60Discount: 0.14,
    lvr70Discount: 0.07,
    lvrAbove80Loading: 0.25,
    annualFee: 295,
    upfrontFee: 0,
    hasOffset: true,
    hasRedraw: true,
    extraRepaymentCap: 'Unlimited',
  },
  {
    id: 'fixed-2yr',
    name: '2-Year Fixed Certainty',
    category: 'fixed',
    tagline: 'Lock in predictable repayments for 24 months, reverting to Simply Variable.',
    baseRateOO: 5.79,
    investorLoading: 0.22,
    ioLoading: 0.28,
    lvr60Discount: 0.10,
    lvr70Discount: 0.05,
    lvrAbove80Loading: 0.20,
    annualFee: 0,
    upfrontFee: 250,
    hasOffset: false,
    hasRedraw: false,
    fixedYears: 2,
    extraRepaymentCap: '$10,000 / fixed-term yr (before ERA)',
  },
  {
    id: 'fixed-3yr',
    name: '3-Year Fixed Certainty',
    category: 'fixed',
    tagline: 'Medium-term rate protection against RBA cash rate movements.',
    baseRateOO: 5.84,
    investorLoading: 0.22,
    ioLoading: 0.28,
    lvr60Discount: 0.10,
    lvr70Discount: 0.05,
    lvrAbove80Loading: 0.20,
    annualFee: 0,
    upfrontFee: 250,
    hasOffset: false,
    hasRedraw: false,
    fixedYears: 3,
    extraRepaymentCap: '$10,000 / fixed-term yr (before ERA)',
  },
  {
    id: 'split-hybrid',
    name: 'Tailored Split Loan',
    category: 'split',
    tagline: 'Combine 2-Year Fixed stability with a 100% Offset Variable portion.',
    baseRateOO: 5.92,
    investorLoading: 0.24,
    ioLoading: 0.29,
    lvr60Discount: 0.12,
    lvr70Discount: 0.06,
    lvrAbove80Loading: 0.22,
    annualFee: 295,
    upfrontFee: 0,
    hasOffset: true,
    hasRedraw: true,
    fixedYears: 2,
    extraRepaymentCap: 'Unlimited on variable split',
  },
];

/**
 * Australian FY2025-26 Resident Income Tax + 2% Medicare Levy
 */
export function calculateAuAnnualTax(grossIncome: number, hasHecs: boolean): number {
  if (grossIncome <= 0) return 0;

  let incomeTax = 0;
  if (grossIncome > 190000) {
    incomeTax = 51638 + (grossIncome - 190000) * 0.45;
  } else if (grossIncome > 135000) {
    incomeTax = 31288 + (grossIncome - 135000) * 0.37;
  } else if (grossIncome > 45000) {
    incomeTax = 4288 + (grossIncome - 45000) * 0.30;
  } else if (grossIncome > 18200) {
    incomeTax = (grossIncome - 18200) * 0.16;
  }

  // Medicare Levy (2% above low-income threshold)
  const medicareLevy = grossIncome > 26000 ? grossIncome * 0.02 : 0;

  // Approximate compulsory HELP/HECS repayment rate
  let hecsRate = 0;
  if (hasHecs) {
    if (grossIncome >= 158000) hecsRate = 0.10;
    else if (grossIncome >= 130000) hecsRate = 0.08;
    else if (grossIncome >= 105000) hecsRate = 0.065;
    else if (grossIncome >= 85000) hecsRate = 0.045;
    else if (grossIncome >= 67000) hecsRate = 0.025;
    else if (grossIncome >= 54435) hecsRate = 0.01;
  }

  return Math.round(incomeTax + medicareLevy + grossIncome * hecsRate);
}

/**
 * Household Expenditure Measure (HEM) monthly benchmark floor (AUD)
 */
export function calculateHemFloor(
  applicants: 1 | 2,
  dependents: number,
  combinedGrossIncome: number,
  hemMultiplier = 1.0
): number {
  const baseSingle = 1850;
  const baseCouple = 2780;
  const perDependent = 520;

  // Higher income brackets carry higher HEM benchmarks in AU lending
  let incomeStep = 0;
  if (combinedGrossIncome > 260000) incomeStep = 1150;
  else if (combinedGrossIncome > 190000) incomeStep = 720;
  else if (combinedGrossIncome > 130000) incomeStep = 380;
  else if (combinedGrossIncome > 90000) incomeStep = 160;

  const base = applicants === 2 ? baseCouple : baseSingle;
  return Math.round((base + dependents * perDependent + incomeStep) * hemMultiplier);
}

/**
 * Standard Principal & Interest monthly repayment
 */
export function calculateMonthlyRepayment(
  principal: number,
  annualRatePct: number,
  years: number,
  repaymentType: 'principal_interest' | 'interest_only' = 'principal_interest'
): number {
  if (principal <= 0) return 0;
  const monthlyRate = annualRatePct / 100 / 12;
  if (repaymentType === 'interest_only') {
    return principal * monthlyRate;
  }
  const totalMonths = Math.max(1, Math.round(years * 12));
  if (monthlyRate === 0) return principal / totalMonths;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

/**
 * Present value (max principal) given monthly surplus, assessment rate, and term
 */
function calculateMaxPrincipalFromMonthly(
  monthlyAvailable: number,
  assessmentRatePct: number,
  years: number
): number {
  if (monthlyAvailable <= 0) return 0;
  const r = assessmentRatePct / 100 / 12;
  const n = Math.max(1, Math.round(years * 12));
  if (r === 0) return monthlyAvailable * n;
  return monthlyAvailable * ((1 - Math.pow(1 + r, -n)) / r);
}

export interface BorrowingAssessment {
  grossAnnualIncome: number;
  shadedOtherIncome: number;
  annualTaxAndHecs: number;
  netMonthlyIncome: number;
  hemFloorMonthly: number;
  assessedLivingExpensesMonthly: number;
  usedHemFloor: boolean;
  creditCardMonthlyCommitment: number;
  otherMonthlyCommitments: number;
  netMonthlySurplus: number;
  assessmentRatePct: number;
  effectiveBufferPct: number;
  usedRefiBuffer: boolean;
  maxBorrowingPower: number;
  dtiRatio: number;
  dtiBand: 'Standard (<6x)' | 'APRA Cap Band (6x–8x)' | 'Hard Decline (>8x)';
}

export function calculateBorrowingPower(
  profile: BorrowerProfile,
  productRatePct: number,
  loanTermYears: number,
  policy: PolicyConfig
): BorrowingAssessment {
  const shadedOther = profile.otherIncome * (policy.otherIncomeShadingPct / 100);
  const inc1 = profile.applicant1Income + (profile.applicants === 1 ? shadedOther : shadedOther * 0.5);
  const inc2 = profile.applicants === 2 ? profile.applicant2Income + shadedOther * 0.5 : 0;

  const tax1 = calculateAuAnnualTax(inc1, profile.hasHecsDebt);
  const tax2 = profile.applicants === 2 ? calculateAuAnnualTax(inc2, false) : 0;

  const grossAnnualIncome = profile.applicant1Income + (profile.applicants === 2 ? profile.applicant2Income : 0) + profile.otherIncome;
  const assessedGross = inc1 + inc2;
  const annualTaxAndHecs = tax1 + tax2;
  const netMonthlyIncome = Math.max(0, (assessedGross - annualTaxAndHecs) / 12);

  const hemFloorMonthly = calculateHemFloor(
    profile.applicants,
    profile.dependents,
    grossAnnualIncome,
    policy.hemMultiplier
  );
  const usedHemFloor = hemFloorMonthly > profile.monthlyLivingExpenses;
  const assessedLivingExpensesMonthly = Math.max(profile.monthlyLivingExpenses, hemFloorMonthly);

  const creditCardMonthlyCommitment = Math.round(
    profile.creditCardLimits * (policy.creditCardCommitmentPct / 100)
  );
  const totalMonthlyOutgoings =
    assessedLivingExpensesMonthly + creditCardMonthlyCommitment + profile.otherMonthlyCommitments;

  const netMonthlySurplus = Math.max(0, netMonthlyIncome - totalMonthlyOutgoings);

  // NAB / APRA Serviceability: standard +3.0% buffer vs +1.0% streamline refinance, floored at floorRate (5.75% default)
  const usedRefiBuffer = profile.purpose === 'refinance';
  const effectiveBufferPct = usedRefiBuffer ? policy.refiBufferRate : policy.apraBufferRate;
  const assessmentRatePct = Math.max(policy.floorRate, productRatePct + effectiveBufferPct);

  const rawMax = calculateMaxPrincipalFromMonthly(
    netMonthlySurplus,
    assessmentRatePct,
    loanTermYears
  );

  // Round to nearest $5,000 for clean lending output
  const maxBorrowingPower = Math.max(0, Math.floor(rawMax / 5000) * 5000);
  const dtiRatio = grossAnnualIncome > 0 ? maxBorrowingPower / grossAnnualIncome : 0;
  const hardLimit = policy.dtiHardDecline || 8;
  const dtiBand: BorrowingAssessment['dtiBand'] =
    dtiRatio > hardLimit
      ? 'Hard Decline (>8x)'
      : dtiRatio >= 6
      ? 'APRA Cap Band (6x–8x)'
      : 'Standard (<6x)';

  return {
    grossAnnualIncome,
    shadedOtherIncome: Math.round(shadedOther),
    annualTaxAndHecs,
    netMonthlyIncome: Math.round(netMonthlyIncome),
    hemFloorMonthly,
    assessedLivingExpensesMonthly,
    usedHemFloor,
    creditCardMonthlyCommitment,
    otherMonthlyCommitments: profile.otherMonthlyCommitments,
    netMonthlySurplus: Math.round(netMonthlySurplus),
    assessmentRatePct: Number(assessmentRatePct.toFixed(2)),
    effectiveBufferPct: Number(effectiveBufferPct.toFixed(2)),
    usedRefiBuffer,
    maxBorrowingPower,
    dtiRatio: Number(dtiRatio.toFixed(2)),
    dtiBand,
  };
}

/**
 * Australian State & Territory Stamp Duty + FHB Concession Calculator
 */
export interface PurchaseCosts {
  stampDuty: number;
  standardStampDuty: number;
  fhbDutySavings: number;
  fhbSchemeNote: string;
  transferAndMortgageFees: number;
  lmiEstimate: number;
  lmiWaivedByGuarantee: boolean;
  totalUpfrontCashNeeded: number;
  loanAmountRequired: number;
  lvr: number;
}

function calcStandardStampDuty(state: AuState, price: number): number {
  if (price <= 0) return 0;

  switch (state) {
    case 'NSW': {
      if (price <= 17000) return price * 0.0125;
      if (price <= 36000) return 212 + (price - 17000) * 0.015;
      if (price <= 97000) return 497 + (price - 36000) * 0.0175;
      if (price <= 364000) return 1565 + (price - 97000) * 0.035;
      if (price <= 1212000) return 10910 + (price - 364000) * 0.045;
      if (price <= 3636000) return 49070 + (price - 1212000) * 0.055;
      return 182390 + (price - 3636000) * 0.07;
    }
    case 'VIC': {
      if (price <= 25000) return price * 0.014;
      if (price <= 130000) return 350 + (price - 25000) * 0.024;
      if (price <= 960000) return 2870 + (price - 130000) * 0.06;
      if (price <= 2000000) return price * 0.055;
      return 110000 + (price - 2000000) * 0.065;
    }
    case 'QLD': {
      if (price <= 5000) return 0;
      if (price <= 75000) return (price - 5000) * 0.015;
      if (price <= 540000) return 1050 + (price - 75000) * 0.035;
      if (price <= 1000000) return 17325 + (price - 540000) * 0.045;
      return 38025 + (price - 1000000) * 0.0575;
    }
    case 'WA': {
      if (price <= 120000) return price * 0.019;
      if (price <= 150000) return 2280 + (price - 120000) * 0.0285;
      if (price <= 360000) return 3135 + (price - 150000) * 0.038;
      if (price <= 725000) return 11115 + (price - 360000) * 0.0475;
      return 28453 + (price - 725000) * 0.0515;
    }
    case 'SA': {
      if (price <= 12000) return price * 0.01;
      if (price <= 30000) return 120 + (price - 12000) * 0.02;
      if (price <= 50000) return 480 + (price - 30000) * 0.03;
      if (price <= 100000) return 1080 + (price - 50000) * 0.035;
      if (price <= 200000) return 2830 + (price - 100000) * 0.04;
      if (price <= 250000) return 6830 + (price - 200000) * 0.0425;
      if (price <= 300000) return 8955 + (price - 250000) * 0.0475;
      if (price <= 500000) return 11330 + (price - 300000) * 0.05;
      return 21330 + (price - 500000) * 0.055;
    }
    case 'TAS': {
      if (price <= 3000) return 50;
      if (price <= 25000) return 50 + (price - 3000) * 0.0175;
      if (price <= 75000) return 435 + (price - 25000) * 0.0225;
      if (price <= 200000) return 1560 + (price - 75000) * 0.035;
      if (price <= 375000) return 5935 + (price - 200000) * 0.04;
      if (price <= 725000) return 12935 + (price - 375000) * 0.0425;
      return 27810 + (price - 725000) * 0.045;
    }
    case 'ACT': {
      if (price <= 260000) return price * 0.0049;
      if (price <= 300000) return 1274 + (price - 260000) * 0.022;
      if (price <= 500000) return 2154 + (price - 300000) * 0.034;
      if (price <= 750000) return 8954 + (price - 500000) * 0.0432;
      if (price <= 1000000) return 19754 + (price - 750000) * 0.059;
      if (price <= 1455000) return 34504 + (price - 1000000) * 0.064;
      return price * 0.0454;
    }
    case 'NT': {
      if (price <= 525000) {
        const v = price / 1000;
        return 0.06571441 * v * v + 15 * v;
      }
      if (price <= 3000000) return price * 0.0495;
      return price * 0.0575;
    }
  }
}

function calcLmiEstimate(loanAmount: number, lvr: number): number {
  if (lvr <= 80 || loanAmount <= 0) return 0;
  let rate = 0;
  if (lvr <= 82) rate = 0.0085;
  else if (lvr <= 85) rate = 0.0135;
  else if (lvr <= 88) rate = 0.0195;
  else if (lvr <= 90) rate = 0.0265;
  else if (lvr <= 92) rate = 0.034;
  else rate = 0.0415;

  // Higher loan tiers carry a slight LMI scale factor
  const sizeFactor = loanAmount > 750000 ? 1.15 : loanAmount > 500000 ? 1.05 : 1.0;
  return Math.round(loanAmount * rate * sizeFactor);
}

export function calculatePurchaseCosts(
  property: PropertyScenario,
  profile: BorrowerProfile,
  policy: PolicyConfig
): PurchaseCosts {
  const isRefinance = profile.purpose === 'refinance';
  const standardStampDuty = isRefinance
    ? 0
    : Math.round(calcStandardStampDuty(property.state, property.propertyValue));

  let stampDuty = standardStampDuty;
  let fhbSchemeNote = 'Standard state transfer duty applied.';

  if (isRefinance) {
    fhbSchemeNote = 'No stamp duty payable on refinancing.';
  } else if (profile.isFirstHomeBuyer && profile.purpose === 'owner_occupier') {
    const p = property.propertyValue;
    switch (property.state) {
      case 'NSW':
        if (p <= 800000) {
          stampDuty = 0;
          fhbSchemeNote = 'NSW First Home Buyers Assistance Scheme: 100% exempt up to $800,000.';
        } else if (p < 1000000) {
          stampDuty = Math.round(standardStampDuty * ((p - 800000) / 200000));
          fhbSchemeNote = 'NSW FHBAS sliding concession applied ($800k–$1m).';
        } else {
          fhbSchemeNote = 'Above NSW FHBAS $1,000,000 threshold; standard duty applies.';
        }
        break;
      case 'VIC':
        if (p <= 600000) {
          stampDuty = 0;
          fhbSchemeNote = 'VIC First Home Buyer exemption: $0 duty up to $600,000.';
        } else if (p < 750000) {
          stampDuty = Math.round(standardStampDuty * ((p - 600000) / 150000));
          fhbSchemeNote = 'VIC FHB sliding concession applied ($600k–$750k).';
        } else {
          fhbSchemeNote = 'Above VIC FHB $750,000 threshold; standard duty applies.';
        }
        break;
      case 'QLD':
        if (p <= 700000) {
          stampDuty = 0;
          fhbSchemeNote = 'QLD First Home Concession: $0 duty up to $700,000.';
        } else if (p < 800000) {
          stampDuty = Math.round(standardStampDuty * ((p - 700000) / 100000));
          fhbSchemeNote = 'QLD FHB partial concession applied ($700k–$800k).';
        } else {
          fhbSchemeNote = 'Above QLD FHB $800,000 threshold; standard duty applies.';
        }
        break;
      case 'WA':
        if (p <= 450000) {
          stampDuty = 0;
          fhbSchemeNote = 'WA First Home Owner Rate: $0 duty up to $450,000.';
        } else if (p < 600000) {
          stampDuty = Math.round((p - 450000) * 0.1501);
          fhbSchemeNote = 'WA FHB concessional rate applied ($450k–$600k).';
        } else {
          fhbSchemeNote = 'Above WA FHB $600,000 threshold; standard duty applies.';
        }
        break;
      case 'ACT':
        if (p <= 1000000) {
          stampDuty = 0;
          fhbSchemeNote = 'ACT Home Buyer Concession Scheme: $0 duty up to $1,000,000 (subject to income caps).';
        } else {
          fhbSchemeNote = 'Above ACT HBCS $1,000,000 cap; standard duty applies.';
        }
        break;
      case 'TAS':
        if (p <= 750000) {
          stampDuty = 0;
          fhbSchemeNote = 'TAS First Home Buyer exemption: 100% exempt up to $750,000.';
        } else {
          fhbSchemeNote = 'Above TAS FHB $750,000 threshold; standard duty applies.';
        }
        break;
      case 'SA':
        if (property.propertyType === 'land_build') {
          stampDuty = 0;
          fhbSchemeNote = 'SA New Home FHB exemption: $0 stamp duty on eligible new builds.';
        } else {
          fhbSchemeNote = 'SA FHB duty relief applies primarily to new builds; standard duty shown for established homes.';
        }
        break;
      case 'NT':
        fhbSchemeNote = 'NT HomeGrown Territory Grant may apply; standard transfer duty shown.';
        break;
    }
  }

  const fhbDutySavings = Math.max(0, standardStampDuty - stampDuty);

  // Statutory mortgage registration & title transfer fees by state
  const feeMap: Record<AuState, number> = {
    NSW: 350,
    VIC: 1850,
    QLD: 2150,
    WA: 560,
    SA: 3400,
    TAS: 420,
    ACT: 470,
    NT: 340,
  };
  const transferAndMortgageFees = isRefinance ? 380 : feeMap[property.state];

  const upfrontGovernmentCosts = stampDuty + transferAndMortgageFees;

  // Net deposit going toward purchase price after government costs
  const effectiveDepositForProperty = isRefinance
    ? property.depositAvailable
    : Math.max(0, property.depositAvailable - upfrontGovernmentCosts);

  const loanAmountRequired = Math.max(0, property.propertyValue - effectiveDepositForProperty);
  const lvr =
    property.propertyValue > 0
      ? Number(((loanAmountRequired / property.propertyValue) * 100).toFixed(1))
      : 0;

  const maxSchemeLvr = profile.isSingleParentScheme ? 98 : 95;
  const eligibleStandardScheme =
    profile.isFirstHomeBuyer && profile.useFirstHomeGuarantee && lvr <= 95;
  const eligibleSingleParent = Boolean(profile.isSingleParentScheme) && lvr <= maxSchemeLvr;

  const lmiWaivedByGuarantee =
    !isRefinance &&
    policy.fhbGuaranteeEnabled &&
    profile.purpose === 'owner_occupier' &&
    lvr > 80 &&
    (eligibleStandardScheme || eligibleSingleParent);

  const lmiEstimate = lmiWaivedByGuarantee ? 0 : calcLmiEstimate(loanAmountRequired, lvr);

  return {
    stampDuty,
    standardStampDuty,
    fhbDutySavings,
    fhbSchemeNote,
    transferAndMortgageFees,
    lmiEstimate,
    lmiWaivedByGuarantee,
    totalUpfrontCashNeeded: upfrontGovernmentCosts + lmiEstimate,
    loanAmountRequired,
    lvr,
  };
}

/**
 * Compute Australian NCCP statutory Comparison Rate ($150,000 over 25 years)
 */
function calculateComparisonRate(
  headlineRatePct: number,
  annualFee: number,
  upfrontFee: number,
  fixedYears?: number,
  revertRatePct?: number
): number {
  const principal = 150000;
  const termYears = 25;
  const totalMonths = termYears * 12;

  // Build cashflows
  const monthlyFees = annualFee / 12;
  const fixedMonths = fixedYears ? fixedYears * 12 : 0;
  const effectiveRevert = revertRatePct ?? headlineRatePct;

  let balance = principal;
  const payments: number[] = [];

  for (let m = 1; m <= totalMonths; m++) {
    const isFixedPeriod = fixedMonths > 0 && m <= fixedMonths;
    const rate = isFixedPeriod ? headlineRatePct : effectiveRevert;
    const remainingMonths = totalMonths - m + 1;
    const pmt = calculateMonthlyRepayment(balance, rate, remainingMonths / 12, 'principal_interest');
    const interest = balance * (rate / 100 / 12);
    balance = Math.max(0, balance - (pmt - interest));
    payments.push(pmt + monthlyFees + (m === 1 ? upfrontFee : 0));
  }

  // Solve monthly IRR via bisection so PV(payments) == principal
  let low = 0.0001;
  let high = 0.02;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    let pv = 0;
    for (let m = 0; m < payments.length; m++) {
      pv += payments[m] / Math.pow(1 + mid, m + 1);
    }
    if (pv > principal) low = mid;
    else high = mid;
  }

  return Number((((low + high) / 2) * 12 * 100).toFixed(2));
}

export function getCalculatedProducts(
  property: PropertyScenario,
  profile: BorrowerProfile,
  lvr: number,
  loanAmount: number,
  policy: PolicyConfig
): CalculatedProduct[] {
  const isInvestor = profile.purpose === 'investor';
  const isIO = property.repaymentType === 'interest_only';

  const calcProductRate = (p: LoanProductDefinition): number => {
    let rate = p.baseRateOO + policy.rbaCashRateDelta;
    if (isInvestor) rate += p.investorLoading;
    if (isIO) rate += p.ioLoading;
    if (lvr <= 60) rate -= p.lvr60Discount;
    else if (lvr <= 70) rate -= p.lvr70Discount;
    else if (lvr > 80) rate += p.lvrAbove80Loading;
    return Number(Math.max(2.5, rate).toFixed(2));
  };

  const basicVarRate = calcProductRate(BASE_PRODUCTS[0]);
  const offsetVarRate = calcProductRate(BASE_PRODUCTS[1]);
  const fixed2Rate = calcProductRate(BASE_PRODUCTS[2]);

  return BASE_PRODUCTS.map((p) => {
    let interestRate = calcProductRate(p);

    if (p.category === 'split') {
      const fixedWeight = property.splitFixedRatio / 100;
      const varWeight = 1 - fixedWeight;
      interestRate = Number((fixed2Rate * fixedWeight + offsetVarRate * varWeight).toFixed(2));
    }

    const comparisonRate = calculateComparisonRate(
      interestRate,
      p.annualFee,
      p.upfrontFee,
      p.fixedYears,
      p.category === 'fixed' ? basicVarRate : offsetVarRate
    );

    const monthlyRepayment = Math.round(
      calculateMonthlyRepayment(loanAmount, interestRate, property.loanTermYears, property.repaymentType)
    );

    const totalInterestOverTerm = Math.max(
      0,
      Math.round(monthlyRepayment * property.loanTermYears * 12 - loanAmount)
    );

    const fiveYearTotalCost = Math.round(
      monthlyRepayment * 60 + p.annualFee * 5 + p.upfrontFee
    );

    return {
      ...p,
      interestRate,
      comparisonRate,
      monthlyRepayment,
      totalInterestOverTerm,
      fiveYearTotalCost,
    };
  });
}

export interface YearlyAmortizationPoint {
  year: number;
  standardBalance: number;
  acceleratedBalance: number;
  standardCumulativeInterest: number;
  acceleratedCumulativeInterest: number;
  annualInterestPaid: number;
  annualPrincipalPaid: number;
}

export interface SimulationResult {
  periodicRepayment: number;
  standardMonthlyRepayment: number;
  standardTotalInterest: number;
  acceleratedTotalInterest: number;
  interestSaved: number;
  monthsSaved: number;
  standardPayoffYears: number;
  acceleratedPayoffYears: number;
  yearlySchedule: YearlyAmortizationPoint[];
}

export function runRepaymentSimulation(
  loanAmount: number,
  annualRatePct: number,
  termYears: number,
  offsetBalance: number,
  extraMonthlyRepayment: number,
  frequency: RepaymentFrequency
): SimulationResult {
  const safePrincipal = Math.max(0, loanAmount);
  const monthlyRate = annualRatePct / 100 / 12;
  const totalMonths = Math.max(12, Math.round(termYears * 12));

  const standardMonthlyRepayment = calculateMonthlyRepayment(
    safePrincipal,
    annualRatePct,
    termYears,
    'principal_interest'
  );

  // True AU fortnightly/weekly repayment boost (half monthly * 26 / 12 = 13 monthly equivalents/yr)
  const frequencyExtraMonthly =
    frequency === 'fortnightly'
      ? standardMonthlyRepayment / 12
      : frequency === 'weekly'
      ? (standardMonthlyRepayment * 52) / 48 - standardMonthlyRepayment
      : 0;

  const periodicRepayment =
    frequency === 'monthly'
      ? standardMonthlyRepayment
      : frequency === 'fortnightly'
      ? standardMonthlyRepayment / 2
      : standardMonthlyRepayment / 4;

  let stdBal = safePrincipal;
  let accBal = safePrincipal;
  let stdCumInt = 0;
  let accCumInt = 0;
  let accPayoffMonth = totalMonths;
  let accPaidOff = safePrincipal === 0;

  const yearlySchedule: YearlyAmortizationPoint[] = [
    {
      year: 0,
      standardBalance: Math.round(safePrincipal),
      acceleratedBalance: Math.round(safePrincipal),
      standardCumulativeInterest: 0,
      acceleratedCumulativeInterest: 0,
      annualInterestPaid: 0,
      annualPrincipalPaid: 0,
    },
  ];

  let yrInt = 0;
  let yrPrin = 0;

  for (let m = 1; m <= totalMonths; m++) {
    // Standard trajectory
    if (stdBal > 0) {
      const sInt = stdBal * monthlyRate;
      const sPrin = Math.min(stdBal, standardMonthlyRepayment - sInt);
      stdBal = Math.max(0, stdBal - sPrin);
      stdCumInt += sInt;
    }

    // Accelerated trajectory (100% offset + extra repayment + frequency boost)
    if (accBal > 0) {
      const interestBearingBal = Math.max(0, accBal - offsetBalance);
      const aInt = interestBearingBal * monthlyRate;
      const totalPayment = standardMonthlyRepayment + extraMonthlyRepayment + frequencyExtraMonthly;
      const aPrin = Math.min(accBal, Math.max(0, totalPayment - aInt));
      accBal = Math.max(0, accBal - aPrin);
      accCumInt += aInt;
      yrInt += aInt;
      yrPrin += aPrin;

      if (accBal <= 1 && !accPaidOff) {
        accBal = 0;
        accPayoffMonth = m;
        accPaidOff = true;
      }
    }

    if (m % 12 === 0 || m === totalMonths) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        standardBalance: Math.round(stdBal),
        acceleratedBalance: Math.round(accBal),
        standardCumulativeInterest: Math.round(stdCumInt),
        acceleratedCumulativeInterest: Math.round(accCumInt),
        annualInterestPaid: Math.round(yrInt),
        annualPrincipalPaid: Math.round(yrPrin),
      });
      yrInt = 0;
      yrPrin = 0;
    }
  }

  return {
    periodicRepayment: Math.round(periodicRepayment),
    standardMonthlyRepayment: Math.round(standardMonthlyRepayment),
    standardTotalInterest: Math.round(stdCumInt),
    acceleratedTotalInterest: Math.round(accCumInt),
    interestSaved: Math.max(0, Math.round(stdCumInt - accCumInt)),
    monthsSaved: Math.max(0, totalMonths - accPayoffMonth),
    standardPayoffYears: termYears,
    acceleratedPayoffYears: Number((accPayoffMonth / 12).toFixed(1)),
    yearlySchedule,
  };
}

export function formatAud(value: number): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatMonthsToYearsMonths(totalMonths: number): string {
  if (totalMonths <= 0) return '0 months';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years === 0) return `${months} ${months === 1 ? 'month' : 'months'}`;
  if (months === 0) return `${years} ${years === 1 ? 'year' : 'years'}`;
  return `${years} yr ${months} mo`;
}

export const AU_STATES: { code: AuState; label: string; sampleSuburb: string; postcode: string }[] = [
  { code: 'NSW', label: 'New South Wales', sampleSuburb: 'Manly Vale', postcode: '2093' },
  { code: 'VIC', label: 'Victoria', sampleSuburb: 'Fitzroy North', postcode: '3068' },
  { code: 'QLD', label: 'Queensland', sampleSuburb: 'New Farm', postcode: '4005' },
  { code: 'WA', label: 'Western Australia', sampleSuburb: 'Subiaco', postcode: '6008' },
  { code: 'SA', label: 'South Australia', sampleSuburb: 'Norwood', postcode: '5067' },
  { code: 'TAS', label: 'Tasmania', sampleSuburb: 'Battery Point', postcode: '7004' },
  { code: 'ACT', label: 'Australian Capital Territory', sampleSuburb: 'Braddon', postcode: '2612' },
  { code: 'NT', label: 'Northern Territory', sampleSuburb: 'Fannie Bay', postcode: '0820' },
];
