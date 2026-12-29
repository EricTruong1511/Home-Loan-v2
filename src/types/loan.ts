export type AuState = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';

export type LoanPurpose = 'owner_occupier' | 'investor' | 'refinance';

export type RepaymentType = 'principal_interest' | 'interest_only';

export type RepaymentFrequency = 'monthly' | 'fortnightly' | 'weekly';

export type ApplicantCount = 1 | 2;

export type PropertyType = 'house' | 'townhouse' | 'apartment' | 'land_build';

export type WorkspaceMode = 'customer' | 'banker' | 'program';

export type NavSection =
  | 'journey'
  | 'calculators'
  | 'borrowing'
  | 'products'
  | 'simulator'
  | 'application'
  | 'scenarios'
  | 'policy'
  | 'capabilities'
  | 'architecture'
  | 'compliance'
  | 'roadmap'
  | 'bpmn'
  | 'market'
  | 'painpoints'
  | 'benchmark'
  | 'documents'
  | 'nfr'
  | 'designsystem'
  | 'proposal'
  | 'businesscase'
  | 'productspec'
  | 'tom'
  | 'dataspec'
  | 'dbmodel'
  | 'privacyai'
  | 'golive'
  | 'portfolio';

export interface BorrowerProfile {
  purpose: LoanPurpose;
  applicants: ApplicantCount;
  applicant1Income: number;
  applicant2Income: number;
  otherIncome: number; // bonus, rental, dividends (shaded at 80%)
  monthlyLivingExpenses: number;
  creditCardLimits: number;
  otherMonthlyCommitments: number; // car loans, personal loans
  dependents: number;
  hasHecsDebt: boolean;
  isFirstHomeBuyer: boolean;
  useFirstHomeGuarantee: boolean; // 5% Deposit Scheme LMI waiver
  isSingleParentScheme?: boolean; // 2% Family Home Guarantee single-parent LMI waiver
  isNewBuildOrBridging?: boolean; // Exempt from APRA DTI >= 6x 20% portfolio cap
  employmentType?: 'PAYG Full-Time' | 'PAYG Part-Time' | 'Self-Employed (ABN)' | 'Trust / Company';
}

export interface PropertyScenario {
  state: AuState;
  suburb: string;
  postcode: string;
  propertyType: PropertyType;
  propertyValue: number;
  depositAvailable: number;
  loanTermYears: number;
  repaymentType: RepaymentType;
  selectedProductId: string;
  splitFixedRatio: number; // 0 to 100 for split loan
  offsetBalance: number;
  extraMonthlyRepayment: number;
  frequency: RepaymentFrequency;
}

export interface PolicyConfig {
  rbaCashRateDelta: number; // -0.50 to +1.00 percentage points
  apraBufferRate: number; // typically 3.00%
  floorRate: number; // Minimum APRA assessment floor rate (e.g. 5.75%)
  refiBufferRate: number; // APRA streamlined like-for-like refinance buffer (e.g. 1.00%)
  creditCardCommitmentPct: number; // typically 3.8% of total limit per month
  otherIncomeShadingPct: number; // typically 80%
  maxLvrStandard: number; // 95%
  dtiPortfolioCapPct: number; // APRA DTI >= 6x portfolio speed limit (20%)
  dtiHardDecline: number; // Hard DTI ceiling (e.g. 8x standard / 9x investor)
  dischargeFeeAud: number; // Standard mortgage discharge fee ($350)
  rateLockFeePct: number; // Fixed rate lock fee % (0.15%, rounded to nearest $10)
  fhbGuaranteeEnabled: boolean;
  hemMultiplier: number; // 1.0 = standard HEM
}

export interface LoanProductDefinition {
  id: string;
  name: string;
  category: 'variable' | 'fixed' | 'split';
  tagline: string;
  baseRateOO: number; // Owner-Occupier P&I <= 80% LVR
  investorLoading: number;
  ioLoading: number;
  lvr60Discount: number;
  lvr70Discount: number;
  lvrAbove80Loading: number;
  annualFee: number;
  upfrontFee: number;
  hasOffset: boolean;
  hasRedraw: boolean;
  fixedYears?: number;
  extraRepaymentCap?: string;
}

export interface CalculatedProduct extends LoanProductDefinition {
  interestRate: number;
  comparisonRate: number;
  monthlyRepayment: number;
  totalInterestOverTerm: number;
  fiveYearTotalCost: number;
}

export interface SavedScenario {
  id: string;
  label: string;
  createdAt: string;
  imageUrl: string;
  profile: BorrowerProfile;
  property: PropertyScenario;
  snapshot: {
    borrowingPower: number;
    loanAmount: number;
    lvr: number;
    monthlyRepayment: number;
    productName: string;
    interestRate: number;
    stampDuty: number;
  };
}

export type ApplicationStatus =
  | 'Draft'
  | 'Conditional Approval'
  | 'Valuation Ordered'
  | 'Formal Assessment'
  | 'Unconditional';

export interface ApplicationRecord {
  id: string;
  referenceNumber: string;
  createdAt: string;
  status: ApplicationStatus;
  applicantName: string;
  coApplicantName?: string;
  email: string;
  phone: string;
  employmentType: 'PAYG Full-Time' | 'PAYG Part-Time' | 'Self-Employed (ABN)';
  employerName: string;
  cdrConnected: boolean;
  cdrBankName?: string;
  idVerified: boolean;
  avmEstimate: number;
  avmConfidence: 'High' | 'Medium';
  propertyAddress: string;
  state: AuState;
  propertyValue: number;
  loanAmount: number;
  lvr: number;
  productName: string;
  interestRate: number;
  monthlyRepayment: number;
  serviceabilityPass: boolean;
  borrowingPower: number;
}
