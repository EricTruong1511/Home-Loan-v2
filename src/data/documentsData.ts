import { formatRevisionMarkdown } from './revisionHistory';

export type DocCategory =
  | 'Identity & AML/CTF'
  | 'Income — PAYG'
  | 'Income — Self-Employed & Retiree'
  | 'Assets & Deposit'
  | 'Liabilities & Expenses'
  | 'Property & Insurance'
  | 'Refinance, Guarantor & Schemes';

export interface RequiredDocumentItem {
  id: string;
  category: DocCategory;
  title: string;
  appliesTo: string[]; // e.g. ['All', 'PAYG', 'FHB', 'Refinance', 'Construction', 'Guarantor', 'Self-Employed']
  stageRequired: 'Capture' | 'Apply' | 'Assess & Verify' | 'Setup & Get';
  acceptedFormat: string;
  validity: string;
  complianceRef: string;
  whyNeeded: string;
  mandatory: boolean;
}

export interface OutboundTemplateContext {
  borrowerName: string;
  coBorrowerName: string;
  referenceNumber: string;
  propertyAddress: string;
  state: string;
  loanAmountAud: string;
  propertyValueAud: string;
  lvrPct: string;
  productName: string;
  interestRatePct: string;
  comparisonRatePct: string;
  monthlyRepaymentAud: string;
  dischargeFeeAud: string;
  rateLockFeeAud: string;
  todayDate: string;
  dueDate21d: string;
  expiryDate90d: string;
  // Extended CBA / NCCP s.17 Financial Table & Key Facts Sheet fields
  loanAmountNum: number;
  propertyValueNum: number;
  interestRateNum: number;
  loanTermYears: number;
  repaymentFrequency: 'Monthly' | 'Fortnightly' | 'Weekly';
  repaymentType: 'Principal & Interest' | 'Interest Only';
  purpose: 'Owner Occupier' | 'Investment';
  annualPackageFeeAud: string;
  stampDutyAud: string;
  govRegFeesAud: string;
  borrowerContributionAud: string;
  lmiAud: string;
  totalRepaymentsAud: string;
  totalInterestAud: string;
  costPerDollar: string;
  repaymentPlus1PctAud: string;
  repaymentPlus2PctAud: string;
  offsetEligible: boolean;
  channel: 'Direct Digital' | 'Accredited Broker';
}

export interface OutboundBankTemplate {
  id: string;
  code: string;
  title: string;
  stage: 'Apply' | 'Assess & Verify' | 'Setup & Get' | 'Manage' | 'Close';
  channel: 'Email' | 'SMS + Email' | 'Formal Letter / PDF' | 'SMS / In-App Push';
  trigger: string;
  complianceNotes: string;
  subject: (ctx: OutboundTemplateContext) => string;
  body: (ctx: OutboundTemplateContext) => string;
}

export type SignPackGroup =
  | 'Pre-Approval & Apply'
  | 'Formal Offer & Settlement'
  | 'Post-Settlement & Close';

export interface SignableDocumentItem {
  id: string;
  documentCode: string;
  fileName: string;
  title: string;
  packGroup: SignPackGroup;
  stage: 'Apply' | 'Assess & Verify' | 'Setup & Get' | 'Manage' | 'Close';
  pageCount: number;
  mandatoryForSettlement: boolean;
  signatories: string;
  signingMethod:
    | 'ETA 1999 e-Sign'
    | 'ARNECC PEXA / Wet Ink'
    | 'Solicitor Witnessed + e-Sign'
    | 'In-App 48h Digital Consent';
  reviewWindow: string;
  complianceRef: string;
  keyClauses: string[];
  body: (ctx: OutboundTemplateContext) => string;
}

export interface StateMcpInfo {
  registry: string;
  mcpNumber: string;
  legislation: string;
  paperRule: string;
}

export const STATE_MCP_REFS: Record<string, StateMcpInfo> = {
  NSW: {
    registry: 'NSW Land Registry Services (NSW LRS)',
    mcpNumber: 'Memorandum AN000001 (NSW)',
    legislation: 'Real Property Act 1900 (NSW)',
    paperRule: 'Electronic PEXA Mortgage via Panel Solicitor Client Authorisation',
  },
  VIC: {
    registry: 'Land Use Victoria (Registrar of Titles)',
    mcpNumber: 'MCP AA00001 (VIC)',
    legislation: 'Transfer of Land Act 1958 (VIC)',
    paperRule: 'Electronic PEXA Mortgage via Panel Solicitor Client Authorisation',
  },
  QLD: {
    registry: 'Titles Queensland',
    mcpNumber: 'Standard Terms Document 720000001 (QLD)',
    legislation: 'Land Title Act 1994 (QLD)',
    paperRule: 'Electronic PEXA Mortgage via Panel Solicitor Client Authorisation',
  },
  WA: {
    registry: 'Landgate Western Australia',
    mcpNumber: 'Memorandum P000001 (WA)',
    legislation: 'Transfer of Land Act 1893 (WA)',
    paperRule: 'Electronic PEXA or Witnessed Print & Sign Mortgage (state title check)',
  },
  SA: {
    registry: 'Land Services SA',
    mcpNumber: 'MCP 14000001 (SA)',
    legislation: 'Real Property Act 1886 (SA)',
    paperRule: 'Electronic PEXA Mortgage via Panel Solicitor Client Authorisation',
  },
  TAS: {
    registry: 'Land Titles Office Tasmania',
    mcpNumber: 'Memorandum M00001 (TAS)',
    legislation: 'Land Titles Act 1980 (TAS)',
    paperRule: 'Witnessed Wet-Ink or Eligible Electronic PEXA Lodgement',
  },
  ACT: {
    registry: 'Access Canberra Land Titles Office',
    mcpNumber: 'Memorandum 3000001 (ACT)',
    legislation: 'Land Titles Act 1925 (ACT)',
    paperRule: 'Electronic PEXA or Witnessed Print & Sign Mortgage',
  },
  NT: {
    registry: 'Northern Territory Land Titles Office',
    mcpNumber: 'Memorandum NT00001 (NT)',
    legislation: 'Land Title Act 2000 (NT)',
    paperRule: 'Witnessed Print & Sign Mortgage (return within 21 days of Disclosure Date)',
  },
};

export interface UtcClauseDigest {
  clauseNo: string;
  title: string;
  summary: string;
  statuteRef: string;
}

export const UTC_KEY_CLAUSES: UtcClauseDigest[] = [
  {
    clauseNo: 'Clause 1',
    title: 'Interest Calculation & Daily Charging Basis',
    summary:
      'Interest accrues daily on the unpaid principal balance (net of any verified 100% Offset balance) using (Closing Daily Balance × Annual Percentage Rate) ÷ 365 (or 366 in a leap year) and is debited monthly on the repayment date.',
    statuteRef: 'NCC s.17(4)–(5) · UTC §4.1',
  },
  {
    clauseNo: 'Clause 2',
    title: 'Rate Changes & Mandatory Advance Notice',
    summary:
      'Variable rates may change at any time in response to funding costs or RBA cash rate movements. Eric Home notifies you in writing at least 20 calendar days before any increase in repayment amount or credit fee takes effect.',
    statuteRef: 'NCC s.64–66 · UTC §5.2',
  },
  {
    clauseNo: 'Clause 3',
    title: 'Repayments, Extra Payments & Redraw Facility',
    summary:
      'Variable splits permit unlimited extra repayments with $0 redraw fee via the Eric Home app. Redraw access requires the account to remain within limit and not in default; joint redraw follows your selected Method of Operation.',
    statuteRef: 'UTC §6.3 · BCOP 2025',
  },
  {
    clauseNo: 'Clause 4',
    title: '100% Everyday Offset Account Linkage',
    summary:
      'Every dollar held in a linked Eric Home Everyday Offset account offsets interest on the nominated variable loan split dollar-for-dollar. Offset linkage is verified prior to settlement under ASIC REP 837 and pauses during fixed periods.',
    statuteRef: 'ASIC REP 837 · UTC §7.1',
  },
  {
    clauseNo: 'Clause 5',
    title: 'Fixed Rate Terms & Early Repayment Adjustment (ERA)',
    summary:
      'During a fixed term, up to $10,000 p.a. in extra repayments may be made without adjustment. Breaking a fixed term early, switching to variable, or exceeding the annual cap may trigger a wholesale-rate Economic Cost (ERA).',
    statuteRef: 'NCC s.82 · REG-10 · UTC §8.4',
  },
  {
    clauseNo: 'Clause 6',
    title: 'Security Property, Full Insurance & Council Rates',
    summary:
      'You must keep the security property continuously insured for full replacement value with Eric Home Loans noted as Interested Party, maintain the premises in good repair, and pay council rates, water, and strata levies on time.',
    statuteRef: 'APRA CPG 229 · MCP §3.2',
  },
  {
    clauseNo: 'Clause 7',
    title: 'Default, Overdue Margin & 30-Day Enforcement Notice',
    summary:
      'If a repayment is missed, overdue interest (+2.00% p.a. on the overdue portion only) may apply. Eric Home will not commence enforcement without first issuing a statutory NCC s.88 Default Notice allowing at least 30 calendar days to remedy.',
    statuteRef: 'NCC s.88 · BCOP 2025 · UTC §11.1',
  },
  {
    clauseNo: 'Clause 8',
    title: 'Financial Hardship (NCC s.72) & DFV Safe Mode',
    summary:
      'If you experience illness, unemployment, disaster, or family violence, you may submit a hardship notice (individually without alerting a co-borrower under DFV Safe Mode). We respond in writing within 21 days and apply FHI credit protection.',
    statuteRef: 'NCC s.72 · REG-12 · REG-28',
  },
  {
    clauseNo: 'Clause 9',
    title: 'Privacy, Automated Decisions (APP 1.7) & CDR Data',
    summary:
      'Automated rules, OCR, and property AVMs assist assessment, but no application is auto-declined by AI and human review is always available. Raw Open Banking (CDR) feeds are hosted in Australia and auto-purged after 90 days.',
    statuteRef: 'Privacy Act APP 1.7–1.9 · REG-18',
  },
  {
    clauseNo: 'Clause 10',
    title: 'Internal Dispute Resolution (RG 271) & Free AFCA Access',
    summary:
      'We resolve complaints within 30 calendar days (21 days for hardship/default notices). If unresolved, you may escalate free of charge to the Australian Financial Complaints Authority (AFCA) at afca.org.au or 1800 931 678.',
    statuteRef: 'ASIC RG 271 · REG-11',
  },
];

export interface Form5QaItem {
  section: string;
  question: string;
  answer: string;
}

export const FORM_5_STATUTORY_QA: Form5QaItem[] = [
  {
    section: 'The Contract',
    question: '1. How can I get details of my proposed credit contract?',
    answer:
      'Eric Home must give you a pre-contractual statement containing the Financial Table (Items A–F in this Schedule) and this Form 5 Information Statement before you enter into the contract. Read both carefully and keep a copy for your records.',
  },
  {
    section: 'The Contract',
    question: '2. Can I terminate this contract before funds are drawn down?',
    answer:
      'Yes. Under section 21 of the National Credit Code, you may terminate this credit contract in writing at any time before any credit has been provided (prior to settlement). You remain liable only for non-refundable third-party fees already incurred (such as an elected Rate Lock fee or statutory valuation/search fees).',
  },
  {
    section: 'Insurance',
    question: '3. Do I have to take out building insurance with Eric Home?',
    answer:
      'No. While full-replacement building insurance over the security property is mandatory from settlement (noting Eric Home Loans as Interested Party), you are free to choose any APRA-authorised Australian general insurer.',
  },
  {
    section: 'Hardship & Arrears',
    question: '4. What should I do if I cannot make a repayment?',
    answer:
      'Contact Eric Home Customer Care immediately on 1300 000 911 to lodge a Financial Hardship Notice under section 72 of the National Credit Code. We must assess your request within 21 calendar days, pause enforcement while reviewing, and report approved arrangements as Financial Hardship Information (FHI) rather than missed payments.',
  },
  {
    section: 'Disputes & Rights',
    question: '5. What if I have a dispute or complaint about my loan?',
    answer:
      'First contact Eric Home Internal Dispute Resolution on 1300 000 000 (written response within 30 days). If you are not satisfied, you can lodge a free independent complaint with the Australian Financial Complaints Authority (AFCA) on 1800 931 678 or at afca.org.au.',
  },
];

export const DOC_CATEGORIES: DocCategory[] = [
  'Identity & AML/CTF',
  'Income — PAYG',
  'Income — Self-Employed & Retiree',
  'Assets & Deposit',
  'Liabilities & Expenses',
  'Property & Insurance',
  'Refinance, Guarantor & Schemes',
];

export const BORROWER_DOC_FILTERS = [
  'All',
  'PAYG',
  'Self-Employed',
  'Retiree',
  'FHB',
  'Refinance',
  'Construction',
  'Guarantor',
  'Investor',
] as const;

export const REQUIRED_DOCUMENTS: RequiredDocumentItem[] = [
  // Identity & AML/CTF
  {
    id: 'DOC-01',
    category: 'Identity & AML/CTF',
    title: 'Australian Driver Licence or Passport',
    appliesTo: ['All'],
    stageRequired: 'Capture',
    acceptedFormat: 'Colour scan / DVS digital capture',
    validity: 'Current (passport ≤2 yrs expired OK for VOI)',
    complianceRef: 'AML/CTF · ARNECC VOI',
    whyNeeded: 'Verifies primary legal identity for KYC and electronic settlement.',
    mandatory: true,
  },
  {
    id: 'DOC-02',
    category: 'Identity & AML/CTF',
    title: 'Medicare Card (Secondary ID)',
    appliesTo: ['All'],
    stageRequired: 'Capture',
    acceptedFormat: 'Colour scan / DVS check',
    validity: 'Current & unexpired',
    complianceRef: 'AML/CTF · DVS',
    whyNeeded: 'Completes 100-point ID verification alongside primary photo ID.',
    mandatory: true,
  },
  {
    id: 'DOC-03',
    category: 'Identity & AML/CTF',
    title: 'Biometric Liveness Selfie Match',
    appliesTo: ['All'],
    stageRequired: 'Capture',
    acceptedFormat: 'In-app camera check (live)',
    validity: 'Per application',
    complianceRef: 'AML/CTF · ARNECC MPR',
    whyNeeded: 'Matches applicant face to government photo ID to block impersonation fraud.',
    mandatory: true,
  },
  {
    id: 'DOC-04',
    category: 'Identity & AML/CTF',
    title: 'Trust Deed / Company Extract & ≥25% UBO Tree',
    appliesTo: ['Self-Employed'],
    stageRequired: 'Apply',
    acceptedFormat: 'Certified PDF + ASIC extract',
    validity: 'Current (extract ≤30 days)',
    complianceRef: 'AML/CTF Tranche 2 · REG-15',
    whyNeeded: 'Identifies beneficial owners (≥25% stake), trustees, and signing authority.',
    mandatory: false,
  },

  // Income — PAYG
  {
    id: 'DOC-05',
    category: 'Income — PAYG',
    title: 'Two Most Recent Consecutive Payslips',
    appliesTo: ['PAYG'],
    stageRequired: 'Apply',
    acceptedFormat: 'PDF from payroll system',
    validity: 'Latest within 30 days',
    complianceRef: 'NCCP s.130 (RG 209)',
    whyNeeded: 'Confirms base salary, employer ABN, YTD earnings, and regular overtime.',
    mandatory: true,
  },
  {
    id: 'DOC-06',
    category: 'Income — PAYG',
    title: 'ATO Income Statement / Group Certificate',
    appliesTo: ['PAYG'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'myGov ATO PDF export',
    validity: 'Latest financial year',
    complianceRef: 'NCCP s.130 · APG 223',
    whyNeeded: 'Validates annual earnings consistency and variable bonuses/allowances.',
    mandatory: true,
  },
  {
    id: 'DOC-07',
    category: 'Income — PAYG',
    title: 'Bonus / Commission History (2 Years) or Employment Contract',
    appliesTo: ['PAYG'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'Signed letter / PDF payslips',
    validity: '2 consecutive FYs or new start',
    complianceRef: 'APRA APG 223 (80% shading)',
    whyNeeded: 'Required if variable bonus/commission is used in serviceability.',
    mandatory: false,
  },

  // Income — Self-Employed & Retiree
  {
    id: 'DOC-08',
    category: 'Income — Self-Employed & Retiree',
    title: '2 Years Personal & Business Tax Returns + ATO NOAs',
    appliesTo: ['Self-Employed'],
    stageRequired: 'Apply',
    acceptedFormat: 'Full ATO-lodged PDFs',
    validity: 'Latest 2 financial years',
    complianceRef: 'NCCP s.130 · APS 220',
    whyNeeded: 'Verifies net profit, add-backs (depreciation, super), and tax compliance.',
    mandatory: false,
  },
  {
    id: 'DOC-09',
    category: 'Income — Self-Employed & Retiree',
    title: 'Accountant Declaration Letter (ABN ≥2 yrs)',
    appliesTo: ['Self-Employed'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'Signed PDF on CPA/CA letterhead',
    validity: '≤60 days old',
    complianceRef: 'NCCP s.130 · BCOP 2025',
    whyNeeded: 'Confirms trading solvency, GST registration, and group debt under $5M.',
    mandatory: false,
  },
  {
    id: 'DOC-10',
    category: 'Income — Self-Employed & Retiree',
    title: 'Superannuation, Pension & Investment Statements',
    appliesTo: ['Retiree'],
    stageRequired: 'Apply',
    acceptedFormat: 'Provider PDF statements',
    validity: 'Latest quarter / 3 months',
    complianceRef: 'ASIC RG 209 (Retiree clarity)',
    whyNeeded: 'Verifies ongoing retirement income fairly for non-PAYG borrowers.',
    mandatory: false,
  },

  // Assets & Deposit
  {
    id: 'DOC-11',
    category: 'Assets & Deposit',
    title: '3–6 Months Genuine Savings / Deposit Bank Statements',
    appliesTo: ['All', 'FHB'],
    stageRequired: 'Apply',
    acceptedFormat: 'Official PDF or CDR feed',
    validity: 'Most recent 90 days',
    complianceRef: 'APRA APG 223 · REG-15',
    whyNeeded: 'Proves deposit funds, genuine savings history, and AML source of funds.',
    mandatory: true,
  },
  {
    id: 'DOC-12',
    category: 'Assets & Deposit',
    title: 'Family Gift Statutory Declaration (if gifted deposit)',
    appliesTo: ['FHB', 'PAYG'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'Signed & witnessed PDF',
    validity: 'Per application',
    complianceRef: 'AML/CTF · NCCP s.130',
    whyNeeded: 'Confirms gifted funds are non-repayable and not an undisclosed debt.',
    mandatory: false,
  },
  {
    id: 'DOC-13',
    category: 'Assets & Deposit',
    title: 'Sale Contract of Existing Property (if selling/bridging)',
    appliesTo: ['Refinance'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'Signed PDF contract',
    validity: 'Unconditional or active',
    complianceRef: 'APRA APS 220 (DTI exempt)',
    whyNeeded: 'Confirms incoming equity proceeds and OO bridging DTI exemption.',
    mandatory: false,
  },

  // Liabilities & Expenses
  {
    id: 'DOC-14',
    category: 'Liabilities & Expenses',
    title: 'Open Banking (CDR) 90-Day Transaction Feed',
    appliesTo: ['All'],
    stageRequired: 'Capture',
    acceptedFormat: 'CDR digital consent (read-only)',
    validity: 'Auto-purged after 90 days',
    complianceRef: 'CDR Rules · REG-18',
    whyNeeded: 'Fast-tracks income, living expenses (HEM cross-check) & repayments.',
    mandatory: false,
  },
  {
    id: 'DOC-15',
    category: 'Liabilities & Expenses',
    title: 'Credit Card, Personal Loan & Auto Finance Statements',
    appliesTo: ['All'],
    stageRequired: 'Apply',
    acceptedFormat: 'Latest monthly PDF statement',
    validity: 'Within last 30 days',
    complianceRef: 'APRA APG 223 (3.8% card limit)',
    whyNeeded: 'Verifies total limits (shaded at 3.8%/mo) and clean repayment conduct.',
    mandatory: true,
  },
  {
    id: 'DOC-16',
    category: 'Liabilities & Expenses',
    title: 'HECS / HELP Debt Balance Screenshot',
    appliesTo: ['PAYG', 'FHB'],
    stageRequired: 'Apply',
    acceptedFormat: 'myGov ATO PDF / screenshot',
    validity: 'Within last 30 days',
    complianceRef: 'NCCP s.130',
    whyNeeded: 'Confirms compulsory ATO student-loan repayment tier in cashflow.',
    mandatory: false,
  },

  // Property & Insurance
  {
    id: 'DOC-17',
    category: 'Property & Insurance',
    title: 'Signed Contract of Sale (All Pages & Special Conditions)',
    appliesTo: ['All', 'FHB', 'Investor'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'Fully executed PDF',
    validity: 'Current contract',
    complianceRef: 'APRA APS 220 · State Duties',
    whyNeeded: 'Triggers full valuation, Fixed Rate Lock eligibility, and stamp duty calc.',
    mandatory: true,
  },
  {
    id: 'DOC-18',
    category: 'Property & Insurance',
    title: 'Building & Contents Insurance Certificate of Currency',
    appliesTo: ['All', 'FHB', 'Investor'],
    stageRequired: 'Setup & Get',
    acceptedFormat: 'Insurer PDF (bank noted as interested party)',
    validity: 'Effective from settlement date',
    complianceRef: 'APRA CPG 229 · REG-24',
    whyNeeded: 'Mandatory before settlement, especially in flood/bushfire risk zones.',
    mandatory: true,
  },
  {
    id: 'DOC-19',
    category: 'Property & Insurance',
    title: 'Fixed-Price HIA/MBA Building Contract & Council Plans',
    appliesTo: ['Construction'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'Signed PDF + DA approval',
    validity: 'Current fixed-price quote',
    complianceRef: 'APRA APS 220 · Construction',
    whyNeeded: 'Sets the 5-stage progress payment schedule (Slab → Completion).',
    mandatory: false,
  },
  {
    id: 'DOC-20',
    category: 'Property & Insurance',
    title: 'Independent Rental Appraisal or Current Lease Agreement',
    appliesTo: ['Investor'],
    stageRequired: 'Apply',
    acceptedFormat: 'Agent PDF letterhead / lease',
    validity: '≤90 days old',
    complianceRef: 'APRA APG 223 (80% shading)',
    whyNeeded: 'Verifies expected rental income used in investment serviceability.',
    mandatory: false,
  },

  // Refinance, Guarantor & Schemes
  {
    id: 'DOC-21',
    category: 'Refinance, Guarantor & Schemes',
    title: '6 Months Existing Home Loan Statements (12 Mo / CCR RHI for 1.00% Streamline Refi)',
    appliesTo: ['Refinance'],
    stageRequired: 'Apply',
    acceptedFormat: 'Lender PDF statements (or 12-month CCR RHI)',
    validity: 'Latest 6 consecutive months (12 months clean conduct for 1.00% streamline refi)',
    complianceRef: 'NCCP s.130 · POL-01 (1.00% streamline refi buffer)',
    whyNeeded: 'Proves clean repayment conduct (12 months for 1.00% streamline refi buffer) & confirms payout balance for FASTRefi.',
    mandatory: false,
  },
  {
    id: 'DOC-22',
    category: 'Refinance, Guarantor & Schemes',
    title: 'Guarantor Independent Legal Advice (ILA) Certificate',
    appliesTo: ['Guarantor'],
    stageRequired: 'Setup & Get',
    acceptedFormat: 'Solicitor-signed PDF + meeting log',
    validity: 'Before settlement / mortgage sign',
    complianceRef: 'Banking Code 2025 · REG-13',
    whyNeeded: 'Hard settlement gate ensuring guarantor understands risk with zero coercion.',
    mandatory: false,
  },
  {
    id: 'DOC-23',
    category: 'Refinance, Guarantor & Schemes',
    title: 'Signed Broker Best Interests Duty (BID) Credit Proposal',
    appliesTo: ['All'],
    stageRequired: 'Assess & Verify',
    acceptedFormat: 'Broker-signed PDF',
    validity: 'Per application',
    complianceRef: 'NCCP Part 3-5A (RG 273) · REG-07',
    whyNeeded: 'Documents 3+ compared loan options and why this loan fits borrower goals.',
    mandatory: false,
  },
  {
    id: 'DOC-24',
    category: 'Refinance, Guarantor & Schemes',
    title: 'Housing Australia 5% / 2% Deposit Scheme Reservation',
    appliesTo: ['FHB'],
    stageRequired: 'Setup & Get',
    acceptedFormat: 'Housing Australia Portal PDF',
    validity: '90-day reservation window',
    complianceRef: 'Housing Australia · REG-21',
    whyNeeded: 'Authorises LMI waiver up to 95% LVR (or 98% single-parent scheme).',
    mandatory: false,
  },
  {
    id: 'DOC-25',
    category: 'Identity & AML/CTF',
    title: 'Official BDM Change of Name / Marriage / Divorce Certificate',
    appliesTo: ['All'],
    stageRequired: 'Apply',
    acceptedFormat: 'Official State/Territory BDM PDF or Certified Copy (ceremonial church/celebrant certs NOT accepted)',
    validity: 'Permanent legal link (verified via DVS)',
    complianceRef: 'AML/CTF Ongoing CDD · ARNECC VOI · Privacy APP 13 · REG-15 / REG-17 / REG-19',
    whyNeeded: 'Legally links maiden, married, divorced, or Deed Poll names across photo ID, Contract of Sale, Land Title, and active home loan servicing.',
    mandatory: false,
  },
];

export const OUTBOUND_BANK_TEMPLATES: OutboundBankTemplate[] = [
  {
    id: 'tpl-apply-received',
    code: 'OB-01',
    title: 'Application Received & 30-Day Resume Link',
    stage: 'Apply',
    channel: 'Email',
    trigger: 'Immediately when borrower submits or saves application (A.1 / CO.8).',
    complianceNotes: 'Privacy Act APP 1.7–1.9 ADM Notice, CDR purge note & 30-day draft resume window.',
    subject: (ctx) => `We've received your home loan application (${ctx.referenceNumber})`,
    body: (ctx) => `Dear ${ctx.borrowerName}${ctx.coBorrowerName ? ` and ${ctx.coBorrowerName}` : ''},

Thank you for applying with Eric Home. Your application reference is ${ctx.referenceNumber}.

Application Summary
• Property: ${ctx.propertyAddress}
• Loan Amount: ${ctx.loanAmountAud} (Est. LVR ${ctx.lvrPct}%)
• Product: ${ctx.productName} at ${ctx.interestRatePct}% p.a. (Comparison Rate ${ctx.comparisonRatePct}% p.a.*)
• Date Submitted: ${ctx.todayDate}

What Happens Next
1. We verify your identity, income, living expenses, and property valuation.
2. Current assessment turnaround guide: 1–2 business days (Purchase) / 2–3 business days (Refinance).
3. If you saved a draft earlier, your application remains securely available for 30 days via mobile verification.

Important Notices
• Automated Decisions Notice (Privacy Act APP 1.7–1.9): We use automated rules, OCR document extraction, and property AVM checks to assist assessment. No application is ever automatically declined by AI — you may request a human credit review at any time.
• Open Banking (CDR): If you connected a bank feed, raw data is scheduled for automatic deletion after 90 days. You may revoke consent anytime.

Need help? Reply to this email or call Eric Home Loans on 1300 000 000.

Kind regards,
Eric Home Origination Team

*Comparison rate calculated on a $150,000 secured loan over 25 years. WARNING: This comparison rate is true only for the examples given and may not include all fees and charges.`,
  },
  {
    id: 'tpl-missing-docs',
    code: 'OB-02',
    title: 'Missing Documents Request (CO.4)',
    stage: 'Assess & Verify',
    channel: 'SMS + Email',
    trigger: 'Banker clicks "Request Missing Docs" or requests ad-hoc document.',
    complianceNotes: 'Sets 1-business-day Supporting Docs review SLA; warns against sending TFNs/PINs via email.',
    subject: (ctx) => `Action needed: Documents required for ${ctx.referenceNumber}`,
    body: (ctx) => `Dear ${ctx.borrowerName},

We're actively assessing your home loan application (${ctx.referenceNumber}) for ${ctx.propertyAddress}.

To keep your approval moving, please upload the following outstanding document(s) through your secure Eric Home portal:
• [ ] Most recent 2 consecutive payslips (PDF, within 30 days)
• [ ] Latest credit card / personal loan statement showing limit & balance
• [ ] Certificate of Currency for Building Insurance (noting Eric Home as interested party)

Security Reminder
Please upload documents only via the secure portal — never send Tax File Numbers (TFNs), passwords, or bank PINs by email. Once received, our credit team targets a 1-business-day supporting document review.

Questions? Contact your assigned Home Loan Specialist on 1300 000 000.

Kind regards,
Eric Home Credit Team`,
  },
  {
    id: 'tpl-pre-approval',
    code: 'OB-03',
    title: 'Conditional Pre-Approval Letter (90-Day Expiry)',
    stage: 'Assess & Verify',
    channel: 'Formal Letter / PDF',
    trigger: 'Conditional approval issued prior to signed Contract of Sale.',
    complianceNotes: 'Explicit 90-day expiry, non-binding conditions, and Fixed Rate Lock eligibility note.',
    subject: (ctx) => `Conditional Approval — Ref ${ctx.referenceNumber} (Valid until ${ctx.expiryDate90d})`,
    body: (ctx) => `ERIC HOME LOANS — CONDITIONAL APPROVAL LETTER
Date: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}

Congratulations — based on the information verified so far, we have conditionally approved your home loan for up to:

• Approved Loan Amount: ${ctx.loanAmountAud}
• Indicative Product: ${ctx.productName}
• Indicative Rate: ${ctx.interestRatePct}% p.a. (Comparison Rate ${ctx.comparisonRatePct}% p.a.*)
• Expiry Date (90 Days): ${ctx.expiryDate90d}

Conditions to Reach Formal (Unconditional) Approval
1. A fully executed Contract of Sale for an acceptable residential property.
2. Satisfactory independent property valuation confirming value ≥ ${ctx.propertyValueAud}.
3. Verification of deposit/funds-to-complete and no material change in income, expenses, or credit report.
4. Certificate of Currency for building insurance effective from settlement.

Please Note: This conditional approval is not a formal loan offer and does not lock a fixed interest rate. Fixed-rate Lock requires an eligible fixed split and a signed Contract of Sale.

Kind regards,
Eric Home Credit Approvals`,
  },
  {
    id: 'tpl-formal-offer',
    code: 'OB-04',
    title: 'Formal Approval & Letter of Offer Summary',
    stage: 'Setup & Get',
    channel: 'Formal Letter / PDF',
    trigger: 'Unconditional approval issued & e-sign loan pack generated (S.1).',
    complianceNotes: 'NCCP s.17 disclosure, 21-day offer acceptance window (SIGN-01..10), $0 early exit fee ban, $10k/yr fixed ERA cap, REP 837 offset check, ETA 1999 e-sign & AFCA rights.',
    subject: (ctx) => `Formal Home Loan Approval & Letter of Offer — ${ctx.referenceNumber}`,
    body: (ctx) => `ERIC HOME LOANS — FORMAL APPROVAL & LETTER OF OFFER
Date: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
Security Property: ${ctx.propertyAddress}

Congratulations! Your home loan is now unconditionally approved. Please review the key loan schedule below and execute your accompanying Customer Sign Pack (SIGN-01 Consumer Credit Contract, SIGN-03 Mortgage, SIGN-04 Direct Debit, SIGN-09 Authority to Complete & SIGN-10 Key Facts Sheet) within 21 calendar days of issue:

• Total Credit Limit: ${ctx.loanAmountAud} (LVR ${ctx.lvrPct}%)
• Product: ${ctx.productName}
• Annual Interest Rate: ${ctx.interestRatePct}% p.a. (Comparison Rate ${ctx.comparisonRatePct}% p.a.*)
• Indicative Monthly Repayment: ${ctx.monthlyRepaymentAud}
• Offer Acceptance Window: 21 calendar days from disclosure date (per SIGN-01)
• Early Exit / Deferred Establishment Fee: $0 (banned under AU law)
• Standard Mortgage Discharge Fee: ${ctx.dischargeFeeAud}

Important Customer Protections
• Offset Account Verification (ASIC REP 837): Before drawdown, we verify every linked offset BSB/account is actively offsetting 100% of interest on your eligible variable split.
• Fixed-Rate Break Costs: Fixed splits allow up to $10,000/yr in extra repayments without fee; breaking or exceeding $10,000/yr during a fixed-rate period may incur an Economic Cost / Early Repayment Adjustment based on wholesale rate changes.
• Electronic Signing (ETA 1999): Please sign electronically via your secure portal link. Note that state cooling-off rules apply to property purchase contracts — not executed home loan contracts.
• Free Dispute Resolution: If you have concerns, contact us first on 1300 000 000. You may also escalate free of charge to the Australian Financial Complaints Authority (AFCA) at afca.org.au or 1800 931 678.

Kind regards,
Eric Home Settlements Team`,
  },
  {
    id: 'tpl-rate-lock',
    code: 'OB-05',
    title: '90-Day Rate Lock Certificate',
    stage: 'Setup & Get',
    channel: 'Formal Letter / PDF',
    trigger: 'Customer opts into fixed-rate lock during Apply or Setup.',
    complianceNotes: 'Clear fee rounding, non-refundable disclosure, and lower-of locked vs. settlement-day rate protection.',
    subject: (ctx) => `Rate Lock Certificate — ${ctx.referenceNumber} (Valid 90 days)`,
    body: (ctx) => `ERIC HOME LOANS — RATE LOCK CERTIFICATE
Date Issued: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}

• Fixed Rate Locked: ${ctx.interestRatePct}% p.a.
• Rate Lock Fee: ${ctx.rateLockFeeAud} (non-refundable)
• Expiry Date: ${ctx.expiryDate90d} (90 calendar days from issue)

How Your Rate Lock Works
• Rate Protection: If our advertised fixed rate for your product drops before settlement, you automatically receive the lower of your locked rate or the settlement-day rate.
• Fee & Eligibility: Calculated at 0.15% of the fixed loan amount (rounded to the nearest $10, non-refundable) and deducted at drawdown. Requires an eligible fixed split and a signed Contract of Sale.

This certificate applies only if your loan settles on or before ${ctx.expiryDate90d}.`,
  },
  {
    id: 'tpl-coborrower-48h',
    code: 'OB-06',
    title: 'Co-Borrower 48-Hour Digital Consent SMS',
    stage: 'Manage',
    channel: 'SMS / In-App Push',
    trigger: 'Joint loan variation, split, or banker-assisted change submitted.',
    complianceNotes: '48-hour digital consent expiry rule ensuring informed consent from all joint owners.',
    subject: (ctx) => `Action Required (48h): Digital consent for ${ctx.referenceNumber}`,
    body: (ctx) => `Eric Home: Hi ${ctx.coBorrowerName || ctx.borrowerName}, a change to your joint home loan (${ctx.referenceNumber}) has been submitted. Please open the Eric Home app to review and Approve or Decline within 48 hours. If not approved by all owners within 48h, this request will expire automatically. We will never ask for your PIN or password.`,
  },
  {
    id: 'tpl-decline-idr',
    code: 'OB-07',
    title: 'Application Declined & IDR / AFCA Notice',
    stage: 'Assess & Verify',
    channel: 'Formal Letter / PDF',
    trigger: 'Application declined after human credit assessment.',
    complianceNotes: 'APP 1.7–1.9 human review statement, zero AML/SMR tipping-off (s.123), and AFCA free access.',
    subject: (ctx) => `Update on your home loan application (${ctx.referenceNumber})`,
    body: (ctx) => `Dear ${ctx.borrowerName},

Thank you for considering Eric Home for your loan application (${ctx.referenceNumber}). After careful review by a human credit assessor, we are unable to approve your application at this time.

Primary Reason: The application did not meet our current credit assessment and serviceability policy requirements. (Note: Under Australian law, some internal risk assessments cannot be disclosed in full detail.)

Your Rights & Support
• Request a Review (APP 1.7–1.9): You may contact us on 1300 000 000 to discuss your application or request a formal credit review.
• Complaints (RG 271): If you are unhappy with our decision or service, lodge a complaint and we will respond in writing within 30 calendar days.
• External Dispute Resolution: If unresolved, you can contact AFCA free of charge at afca.org.au or 1800 931 678.

Kind regards,
Eric Home Credit Decisions Team`,
  },
  {
    id: 'tpl-hardship-s72',
    code: 'OB-08',
    title: 'Hardship Notice Acknowledgement (NCC s.72 · 21d SLA)',
    stage: 'Manage',
    channel: 'Email',
    trigger: 'Customer or single co-borrower logs a hardship notice.',
    complianceNotes: 'NCC s.72 21-day SLA, FHI credit-reporting protection, DFV Safe Mode & AFCA escalation rights.',
    subject: (ctx) => `We've received your financial hardship notice (${ctx.referenceNumber})`,
    body: (ctx) => `Dear ${ctx.borrowerName},

Thank you for letting us know you are experiencing financial difficulty with home loan ${ctx.referenceNumber}.

What We Guarantee
• Response Deadline (NCC s.72): We will assess your request and send you a written decision within 21 calendar days (by ${ctx.dueDate21d}).
• Independent Co-Borrower Support: If you are experiencing family violence or financial abuse, you may request hardship assistance individually without alerting another co-borrower (DFV Safe Mode active).
• Credit Report Protection (FHI): Approved hardship arrangements are reported as Financial Hardship Information (FHI) rather than missed payments. FHI is excluded from credit scores and removed after 12 months.

While we review your notice, no enforcement action will commence. If you need immediate specialist support, call our Care Team on 1300 000 911 or the National Debt Helpline on 1800 007 007. Free dispute rights apply via AFCA (1800 931 678).

Kind regards,
Eric Home Customer Care`,
  },
  {
    id: 'tpl-spf-scam-hold',
    code: 'OB-09',
    title: 'Scam Risk Hold & CoP Alert (SPF Act 2025)',
    stage: 'Setup & Get',
    channel: 'SMS + Email',
    trigger: 'Confirmation of Payee (CoP) returns No Match on settlement/redraw transfer.',
    complianceNotes: 'SPF Act 2025 Prevent/Disrupt duty, independent callback notice & AFCA scam dispute pathway.',
    subject: (ctx) => `URGENT: Transfer paused for your protection (${ctx.referenceNumber})`,
    body: (ctx) => `Dear ${ctx.borrowerName},

We have temporarily paused a payout instruction linked to ${ctx.referenceNumber} because the payee account name did not match our Confirmation of Payee (CoP) check.

Why We Did This
Property settlements are a frequent target for email-interception scams. We are protecting your funds until we verify the BSB and account number directly with your conveyancer using an independently sourced phone number.

What You Should Do
• Do NOT transfer funds again based on an emailed change of bank details.
• Call our Fraud & Scams team immediately on 1300 000 999 to complete callback verification.
• If you believe you have been scammed, contact us right away. You also retain free AFCA scam dispute rights (afca.org.au · 1800 931 678).

Eric Home Fraud & Scams Protection`,
  },
  {
    id: 'tpl-discharge-confirm',
    code: 'OB-10',
    title: 'Mortgage Discharge Confirmation (10-Business-Day SLA)',
    stage: 'Close',
    channel: 'Formal Letter / PDF',
    trigger: 'Valid Discharge Authority submitted for sale or outgoing refinance.',
    complianceNotes: '$350 standard fee disclosure, 10-business-day benchmark, and title release details.',
    subject: (ctx) => `Discharge Authority received — ${ctx.referenceNumber} (10-day SLA)`,
    body: (ctx) => `ERIC HOME LOANS — MORTGAGE DISCHARGE CONFIRMATION
Date: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Property: ${ctx.propertyAddress}

We have received your signed Discharge Authority and begun preparing to release our mortgage over ${ctx.propertyAddress}.

• Standard Discharge Fee: ${ctx.dischargeFeeAud} (no early exit fee applies on variable loans)
• Target Completion SLA: Within 10 business days of receiving a valid, signed authority
• Fixed-Rate Break Costs: If any split is currently fixed, please confirm final Economic Cost quote prior to settlement day (quotes expire daily).

We will liaise directly with your conveyancer or incoming lender via PEXA to coordinate final payout figures and electronic title release.

Kind regards,
Eric Home Discharges & Settlements`,
  },
  {
    id: 'tpl-name-change-confirm',
    code: 'OB-11',
    title: 'Legal Name Change & Title Update Confirmation',
    stage: 'Manage',
    channel: 'Formal Letter / PDF',
    trigger: 'Official BDM Certificate (DOC-25), DVS/ARNECC VOI & SIGN-11 verified (AV.12).',
    complianceNotes: 'Privacy Act APP 13 correction confirmation, $0 bank admin fee (FEE-07), Equifax CCR sync, optional PEXA Land Title status & DFV Safe Mode confidentiality (REG-12).',
    subject: (ctx) => `Legal Name Change Confirmed — ${ctx.referenceNumber}`,
    body: (ctx) => `ERIC HOME LOANS — LEGAL NAME CHANGE CONFIRMATION
Date: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Security Property: ${ctx.propertyAddress} (${ctx.state})

We confirm that we have verified your official Australian linking evidence (DOC-25) and DVS / ARNECC identity verification under Privacy Act APP 13 and AML/CTF ongoing customer due diligence.

Summary of Updated Records
• Updated Legal Name on File: ${ctx.borrowerName}
• Bank Administration Fee: $0.00 (FEE-07)
• Core Systems Updated (1–2 bus. days): Home Loan Statements, 100% Everyday Offset Account, Direct Debit Mandate, Internet Banking & Equifax Comprehensive Credit Reporting (CCR)
• Certificate of Title / Registered Mortgage: If you elected "Bank Profile Only", your Land Title remains unchanged and can be linked cleanly using your BDM certificate at future sale, refinance, or discharge. If you elected a PEXA Change of Name on Title dealing, our Settlements Team has issued Consent of Mortgagee (5–10 business days; state Land Registry statutory fee passed through at cost).

Privacy & Safety Assurance
• Individual legal name updates do not require co-borrower approval. Where DFV Safe Mode is active (REG-12), zero notifications are sent to any co-borrower or shared address.

Kind regards,
Eric Home Customer Servicing & Settlements`,
  },
  {
    id: 'tpl-wetsign-dispatch',
    code: 'OB-12',
    title: 'Wet-Sign Offer Pack Dispatch & Witnessing Guide',
    stage: 'Setup & Get',
    channel: 'Formal Letter / PDF',
    trigger: 'Customer elects Wet-Sign / Print & Sign (A.10) or mandatory wet-ink guarantor/state instrument applies (A.9).',
    complianceNotes: 'ETA 1999 s.9/s.10 opt-out right ($0 bank fee · FEE-08), 21-calendar-day return window, independent adult witness rules, zero white-out QC (PP-19) & DFV Safe Mode postal privacy (REG-12).',
    subject: (ctx) => `Wet-Sign Offer & Mortgage Pack Dispatched — ${ctx.referenceNumber}`,
    body: (ctx) => `ERIC HOME LOANS — WET-SIGN OFFER PACK DISPATCH & WITNESSING GUIDE
Date: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Security Property: ${ctx.propertyAddress} (${ctx.state})

In accordance with your chosen Document Delivery & Signing Method (Wet-Sign / Print & Sign under ETA 1999 — $0 bank fee per FEE-08), we have dispatched your physical A4 Formal Loan Offer, Consumer Credit Contract (SIGN-01), Mortgage (SIGN-03) and Direct Debit Request (SIGN-04).

Dispatch & Return Details
• Delivery Channel: Australia Post Express Post (prepaid Express Return satchel enclosed) — or self-print from your secure portal
• Offer Acceptance Deadline: ${ctx.dueDate21d} (21 calendar days — please allow 3–5 business days for postal transit)
• Switch to Instant e-Sign: You may switch back to instant digital e-Sign at any time prior to signing via your Eric Home portal (excluding solicitor-witnessed Guarantor Deeds SIGN-05).

Mandatory Australian Wet-Ink Witnessing Checklist (Avoid Delays)
1. Sign using black or blue ballpoint pen (wet ink only — do not use pencil or digital image stamps).
2. Every borrower signature must be witnessed in person by an independent adult (18+) who is NOT a borrower, guarantor, spouse/co-owner, or beneficiary to the loan (Guarantor Deeds SIGN-05 must be witnessed by an Australian Solicitor).
3. Ensure your witness prints their full legal name, residential or business address, and signs/dates next to each signature line.
4. Return ALL pages intact — do NOT use correction fluid (white-out). Any handwritten correction must be initialled by every borrower and witness.

Privacy & Safety (DFV Safe Mode — REG-12)
• Where DFV Safe Mode is enabled, physical packs are never posted to a shared residential address and are routed strictly to your nominated safe PO Box or private Customer Care / Branch pickup.

Kind regards,
Eric Home Fulfillment & Settlements`,
  },
];

export const SIGNABLE_DOCUMENTS: SignableDocumentItem[] = [
  {
    id: 'SIGN-01',
    documentCode: 'EH-CCC-2026.2',
    fileName: 'EricHome_Consumer_Credit_Contract_Schedule_and_Form5.pdf',
    title: 'Consumer Credit Contract Schedule, UTC & Form 5 Offer Pack',
    packGroup: 'Formal Offer & Settlement',
    stage: 'Setup & Get',
    pageCount: 4,
    mandatoryForSettlement: true,
    signatories: 'All Borrowers (Joint & Several)',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Offer open 21 calendar days from Disclosure Date · NCC s.21 pre-drawdown termination',
    complianceRef: 'NCC s.17 · Form 5 · UCT · REP 837 · REG-10',
    keyClauses: [
      'NCCP s.17 Statutory Financial Table (Items A–F): Amount of Credit, Reference & Effective APR, 30-Year Total Interest & Repayments, and Itemized Credit Fees',
      'Funding & Settlement Disbursement Table (Item J), Method of Operation (Item H — All vs Either to Operate), and Broker BID Commission Disclosure (Item I)',
      'Consumer Mortgage Lending Usual Terms & Conditions Digest (Clauses 1–10: Daily Interest, 20-Day Rate Notice, 100% Offset Verification, Fixed ERA Break Cost, 30-Day Default Notice & Hardship s.72)',
      'Prescribed Schedule 1 Form 5 Information Statement ("Things You Should Know About Your Proposed Credit Contract") and Dual-Borrower ETA 1999 Electronic Execution Block',
    ],
    body: (ctx) => {
      const mcp = STATE_MCP_REFS[ctx.state] ?? STATE_MCP_REFS.NSW;
      return `ERIC HOME LOANS — CONSUMER CREDIT CONTRACT SCHEDULE, USUAL TERMS & FORM 5
Document Code: EH-CCC-2026.2   |   Disclosure Date: ${ctx.todayDate}   |   Offer Expires: ${ctx.dueDate21d} (21 days)
Contract Reference: ${ctx.referenceNumber}   |   Australian Credit Licence: 000000

PRE-CONTRACTUAL STATEMENT & OFFER OF CREDIT (NCC s.16–17)
This Consumer Credit Contract Schedule, together with the Eric Home Consumer Mortgage Lending Usual Terms & Conditions (UTC-2026.2) and Form 5 Information Statement, constitutes our formal offer of credit.

PART A — STATUTORY FINANCIAL TABLE (NCCP s.17)
Item A — Credit Facility & Term
• Credit Provider: Eric Home Loans Pty Ltd (ABN 00 000 000 000 · ACL 000000)
• Borrower(s): ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''} (Joint & Several Liability)
• Security Property: ${ctx.propertyAddress} (${ctx.state})
• Amount of Credit (Loan Limit): ${ctx.loanAmountAud}   |   Estimated LVR: ${ctx.lvrPct}%
• Loan Product & Purpose: ${ctx.productName} · ${ctx.purpose} · ${ctx.repaymentType}
• Loan Term: ${ctx.loanTermYears} years (${ctx.loanTermYears * 12} monthly instalments)

Item B — Annual Percentage Rate(s) & Daily Calculation
• Annual Percentage Rate: ${ctx.interestRatePct}% p.a. (Comparison Rate ${ctx.comparisonRatePct}% p.a.*)
• Default Interest Margin: +2.00% p.a. applied strictly to overdue unpaid amounts
• Calculation Basis: Calculated daily on unpaid balance net of linked offset (Balance × Rate ÷ 365), charged monthly

Item C — Total Interest & Total Repayments (Indicative Over ${ctx.loanTermYears} Years)
• Total Interest Charges Payable: ${ctx.totalInterestAud}
• Total Amount of Repayments (Principal + Interest): ${ctx.totalRepaymentsAud}
• Total Cost per $1.00 Borrowed: $${ctx.costPerDollar}

Item D — Repayment Schedule
• Repayment Amount & Frequency: ${ctx.monthlyRepaymentAud} (${ctx.repaymentFrequency}, ${ctx.repaymentType})
• First Repayment Due: 1 month from the Funding / Settlement Date via Direct Debit Request (SIGN-04)

Item E — Ascertainable & Contingent Credit Fees and Charges
• Loan Establishment / Valuation Fee: $0.00 (standard residential property)
• Annual Package Fee: ${ctx.annualPackageFeeAud} p.a.
• Early Exit / Deferred Establishment Fee: $0.00 (prohibited under AU law post-1 Jul 2011)
• Standard Mortgage Discharge Fee: ${ctx.dischargeFeeAud} (plus state Land Registry pass-through)
• Optional 90-Day Fixed Rate Lock Fee: ${ctx.rateLockFeeAud} (0.15% rounded $10, non-refundable if elected)
• Fixed-Rate Early Repayment Adjustment (ERA): Wholesale swap-rate differential if broken early or >$10,000/yr cap

Item F — Security Property & Mortgage Memorandum
• Security: First-Ranking Registered Mortgage over ${ctx.propertyAddress}
• State Land Registry & MCP: ${mcp.registry} · ${mcp.mcpNumber} (${mcp.legislation})
• Mandatory Insurance: Full replacement Building Insurance noting Eric Home Loans as Interested Party (APRA CPG 229)

PART B — OFFSET, METHOD OF OPERATION, COMMISSIONS & FUNDING TABLE
• Item G — Everyday Offset & Redraw (ASIC REP 837): ${ctx.offsetEligible ? '100% Everyday Offset eligible — BSB/account linkage verified prior to drawdown. Unlimited $0 online redraw on variable splits.' : 'Offset not active on this product/fixed term; redraw available on eligible variable balances.'}
• Item H — Joint Method of Operation: Borrower selects "All to Operate" or "Either to Operate" for redraw; all loan variations, splits, limit increases & discharges ALWAYS require All Borrowers (48h digital consent).
• Item I — Channel & Commissions (NCCP s.17(14) / RG 273): ${ctx.channel === 'Accredited Broker' ? 'Accredited Broker Channel — Upfront 0.65% + GST and Trail 0.15% p.a. + GST disclosed in BID Credit Proposal (DOC-23).' : 'Direct Digital Channel — $0.00 third-party broker commission payable.'}
• Item J — Settlement Sources & Uses: Property ${ctx.propertyValueAud} + Est. Stamp Duty ${ctx.stampDutyAud} + Gov/Reg Fees ${ctx.govRegFeesAud} + LMI ${ctx.lmiAud} − Borrower Contribution ${ctx.borrowerContributionAud} = Net Loan Proceeds ${ctx.loanAmountAud} via PEXA.
• Item K — Special Conditions Precedent to Funding: (1) Executed Contract of Sale; (2) Independent Valuation ≥ ${ctx.propertyValueAud}; (3) Building Insurance Certificate of Currency; (4) Executed Mortgage & ARNECC VOI Client Authorisation; (5) Verified Offset Linkage (REP 837); (6) Confirmation of Payee (CoP) clearance.

PART C — USUAL TERMS & CONDITIONS (UTC-2026.2) & STATUTORY FORM 5
• Clauses 1–10 Govern: Daily interest, 20-day NCC s.64 advance rate/fee notices, redraw & offset rules, fixed ERA break-cost formula, mandatory 30-day NCC s.88 Default Notice, NCC s.72 21-day Financial Hardship & DFV Safe Mode, Banking Code 2025, Privacy APP 1.7–1.9 ADM human-review rights, CDR 90-day raw purge, and RG 271 / free AFCA disputes (1800 931 678).
• Form 5 ("Things You Should Know About Your Proposed Credit Contract"): Pre-drawdown termination right under NCC s.21; freedom to choose any APRA-authorised building insurer; statutory hardship protection under NCC s.72; free AFCA dispute resolution.

PART D — ELECTRONIC EXECUTION (ELECTRONIC TRANSACTIONS ACT 1999)
Borrower 1 Signature: _______________________   Name: ${ctx.borrowerName}   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nBorrower 2 Signature: _______________________   Name: ${ctx.coBorrowerName}   Date: ${ctx.todayDate}` : ''}

*Comparison rate calculated on a $150,000 secured loan over 25 years. WARNING: This comparison rate is true only for the examples given and may not include all fees and charges.`;
    },
  },
  {
    id: 'SIGN-02',
    documentCode: 'EH-CGP-2026.2',
    fileName: 'EricHome_Credit_Guide_and_Privacy_Consent.pdf',
    title: 'Credit Guide, Privacy & Credit-Pull Consent',
    packGroup: 'Pre-Approval & Apply',
    stage: 'Apply',
    pageCount: 2,
    mandatoryForSettlement: true,
    signatories: 'All Applicants',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Required prior to credit bureau enquiry & DVS identity check',
    complianceRef: 'NCCP Credit Guide · Privacy Act APP 1.7–1.9 · REG-17 / REG-27',
    keyClauses: [
      'NCCP s.126 Credit Guide disclosures: ACL 000000 details, Responsible Lending (s.130) duty, right to request free written preliminary assessment within 7 years, and AFCA dispute details',
      'Consent to obtain Equifax, Illion & Experian Comprehensive Credit Reports (CCR), 24-month Repayment History Information (RHI), and Financial Hardship Information (FHI) under Part IIIA',
      'Mandatory Privacy Act APP 1.7–1.9 Automated Decision-Making (ADM) transparency notice — zero AI-only auto-declines and guaranteed right to human credit officer review',
      'Tax File Number (TFN) redaction rule, 100% Australian cloud hosting (ap-southeast-2/4), and automatic 90-day purge of raw Open Banking (CDR) bank feeds',
    ],
    body: (ctx) => `ERIC HOME LOANS — CREDIT GUIDE, PRIVACY & CREDIT-PULL CONSENT
Document Code: EH-CGP-2026.2   |   Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — STATUTORY CREDIT GUIDE (NCCP ACT s.126)
• Credit Provider: Eric Home Loans Pty Ltd (ABN 00 000 000 000 · Australian Credit Licence 000000)
• Responsible Lending Obligation: We must not enter a home loan contract that is unsuitable for you. You may request a written copy of our suitability assessment free of charge within 7 years of contract execution.
• Free Dispute Resolution: Internal Dispute Resolution (1300 000 000 · 30-day SLA) and Australian Financial Complaints Authority (AFCA · 1800 931 678 · afca.org.au).

PART B — PRIVACY, CREDIT BUREAU & AML/CTF CONSENTS
By signing below, I/we (${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}) consent to:
1. Credit Bureau Enquiry (Part IIIA): Obtaining consumer & commercial credit reports (CCR / RHI / FHI) from Equifax, Illion, or Experian and exchanging credit information as permitted by the Privacy (Credit Reporting) Code.
2. Identity, DVS & AML/CTF Checks: Matching Australian photo ID and biometric liveness against government Document Verification Service (DVS) records and screening PEP/sanctions lists.
3. Automated Decisions Notice (Privacy Act APP 1.7–1.9): Automated policy rules, AI OCR extraction, and property AVMs assist assessment. No application is automatically declined by AI — I/we may request a human credit review at any time.
4. Open Banking (CDR) & TFN Protection: Any connected CDR bank feed is hosted strictly in Australia and auto-purged after 90 days (or immediately upon revocation). Tax File Numbers (TFNs) are redacted prior to storage.

Signature — ${ctx.borrowerName}: _______________________   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nSignature — ${ctx.coBorrowerName}: _______________________   Date: ${ctx.todayDate}` : ''}`,
  },
  {
    id: 'SIGN-03',
    documentCode: 'EH-MTG-2026.2',
    fileName: 'EricHome_Registered_Mortgage_and_MCP.pdf',
    title: 'Real Property Mortgage & Memorandum of Common Provisions',
    packGroup: 'Formal Offer & Settlement',
    stage: 'Setup & Get',
    pageCount: 2,
    mandatoryForSettlement: true,
    signatories: 'All Registered Title Holders',
    signingMethod: 'ARNECC PEXA / Wet Ink',
    reviewWindow: 'Return ≥5 business days pre-settlement (21 days for Print & Sign states)',
    complianceRef: 'ARNECC MPR · State Real Property Acts · REG-19',
    keyClauses: [
      'Grants Eric Home Loans Pty Ltd a first-ranking registered real property mortgage over the security land & improvements',
      'Incorporates state-registered Memorandum of Common Provisions (MCP) and national Mortgagee Covenants 1–6',
      'Requires continuous full-replacement Building Insurance (APRA CPG 229) and timely payment of council rates, water & strata levies',
      'Includes ARNECC Verification of Identity (VOI) Safe Harbour certification and PEXA Panel Solicitor Client Authorisation',
    ],
    body: (ctx) => {
      const mcp = STATE_MCP_REFS[ctx.state] ?? STATE_MCP_REFS.NSW;
      return `ERIC HOME LOANS — REAL PROPERTY MORTGAGE & MEMORANDUM OF COMMON PROVISIONS
Document Code: EH-MTG-2026.2   |   Jurisdiction: ${ctx.state}   |   Ref: ${ctx.referenceNumber}

PART A — LAND REGISTRY & SECURITY SCHEDULE
• Land Registry: ${mcp.registry} (${mcp.legislation})
• Incorporated MCP: ${mcp.mcpNumber}
• Mortgagor(s) (Registered Proprietors): ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Mortgagee: Eric Home Loans Pty Ltd (ABN 00 000 000 000)
• Security Property: ${ctx.propertyAddress} (Lot/Plan & Folio Identifier confirmed in PEXA Workspace)
• Secured Monies: ${ctx.loanAmountAud} plus interest, fees & reasonable enforcement expenses under Contract ${ctx.referenceNumber}
• Priority & Lodgement: First-Ranking Registered Mortgage · ${mcp.paperRule}

PART B — CORE MORTGAGOR COVENANTS
1. Charge Over Land: The Mortgagor mortgages all estate and interest in the land to secure punctual payment of all Secured Monies.
2. Full-Replacement Building Insurance: Maintain continuous building insurance for full replacement value noting Eric Home Loans as Interested Party; provide Certificate of Currency before settlement and on renewal.
3. Maintenance & Outgoings: Keep buildings in good structural repair and pay all council rates, land tax, water charges, and strata/owners corporation levies by their due dates.
4. No Unapproved Encumbrances or Alterations: Do not grant a second mortgage, caveat, lease exceeding 3 years, or undertake structural demolition/renovation without Eric Home's prior written consent (not unreasonably withheld).
5. Statutory Enforcement Safeguards: In default, Eric Home will issue a minimum 30-day statutory Default Notice (NCC s.88) before exercising power of sale and must take reasonable care to obtain market value.
6. ARNECC VOI & PEXA Client Authorisation: Executed digitally via Panel Solicitor Client Authorisation following ARNECC VOI Safe Harbour identity verification (or formally witnessed Print & Sign where required by state registry).

Mortgagor Signature(s): _______________________   Witness / VOI Certifier: _______________________`;
    },
  },
  {
    id: 'SIGN-04',
    documentCode: 'EH-DDR-2026.2',
    fileName: 'EricHome_Direct_Debit_Request_DDR.pdf',
    title: 'Direct Debit Request (DDR) & Service Agreement',
    packGroup: 'Formal Offer & Settlement',
    stage: 'Setup & Get',
    pageCount: 2,
    mandatoryForSettlement: true,
    signatories: 'Account Holder(s) of Nominated BSB',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Required prior to loan drawdown / funding',
    complianceRef: 'BECS Direct Debit Rules · S.3',
    keyClauses: [
      'Authorises automated scheduled P&I or Interest-Only repayments from nominated internal Everyday Offset or external AU BSB/account',
      'Discloses weekend/public holiday debit timing (next business day) and $0 bank dishonour fee policy (external bank fees may apply)',
      'Guarantees at least 14 calendar days written notice before Eric Home varies any Direct Debit Service Agreement term',
      'Allows immediate pause, BSB change, or cancellation via Eric Home app, 1300 000 000, or your account-holding financial institution',
    ],
    body: (ctx) => `ERIC HOME LOANS — DIRECT DEBIT REQUEST (DDR) & SERVICE AGREEMENT
Document Code: EH-DDR-2026.2   |   Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — DIRECT DEBIT AUTHORITY (BECS APCA USER ID 000000)
I/We request and authorise Eric Home Loans Pty Ltd (Debit User ID 000000) to arrange through the Bulk Electronic Clearing System (BECS) a debit to my/our nominated account for scheduled repayments under Home Loan ${ctx.referenceNumber}:
• Account Holder Name(s): ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Nominated BSB / Account: 062-000 · •••• 4821 (Eric Home Everyday Offset / Nominated AU Bank Account)
• Indicative Instalment: ${ctx.monthlyRepaymentAud} (${ctx.repaymentFrequency} · ${ctx.repaymentType})
• Commencement: 1 month after Settlement / Funding Date (exact date confirmed in Welcome Letter)

PART B — DIRECT DEBIT REQUEST SERVICE AGREEMENT (DDRSA)
1. Drawing Arrangements: If a scheduled due date falls on a weekend or national public holiday, the debit will be processed on the next business day.
2. Changes by Eric Home: We will provide at least 14 calendar days' written notice before changing any term of this Service Agreement.
3. Your Rights to Vary or Cancel: You may change your nominated BSB/account, adjust repayment frequency, defer a drawing, or cancel this authority at any time via the Eric Home app, calling 1300 000 000 (≥3 business days before due date), or contacting your bank directly.
4. Cleared Funds & Dishonours: Ensure sufficient cleared funds are available on the due date. Eric Home charges $0 dishonour fee; however, your external bank may charge a fee and overdue repayments may accrue default interest after grace period.
5. Disputed Drawings & Privacy: If you believe an error occurred, call 1300 000 000 immediately — we will investigate and refund confirmed erroneous debits promptly.

Account Holder Signature: _______________________   Date: ${ctx.todayDate}`,
  },
  {
    id: 'SIGN-05',
    documentCode: 'EH-GUA-2026.2',
    fileName: 'EricHome_Guarantor_Deed_and_ILA_Pack.pdf',
    title: 'Guarantor Deed of Guarantee & Indemnity + ILA Pack',
    packGroup: 'Formal Offer & Settlement',
    stage: 'Setup & Get',
    pageCount: 2,
    mandatoryForSettlement: false,
    signatories: 'Guarantor(s) + Independent Australian Solicitor',
    signingMethod: 'Solicitor Witnessed + e-Sign',
    reviewWindow: 'Minimum 3 business days statutory review period prior to signing (BCOP 2025)',
    complianceRef: 'Banking Code 2025 Part 7 · NCC s.55–61 · REG-13',
    keyClauses: [
      'Bold Statutory Warning Box: Guarantor may be required to pay up to the Limited Guarantee Cap and risks losing their own security property if the borrower defaults',
      'Strict Limited Guarantee Dollar Cap (no unlimited all-monies personal guarantees for family equity support)',
      'Mandatory Banking Code 2025 Protections: Private meeting without borrower present, DFV/coercion screening, 3-business-day document review window & borrower credit report summary disclosure',
      'Hard Pre-Settlement Gate: Executed Independent Legal Advice (ILA) Certificate signed by an independent Australian legal practitioner',
    ],
    body: (ctx) => `ERIC HOME LOANS — DEED OF GUARANTEE & INDEMNITY + ILA CERTIFICATE (CONDITIONAL)
Document Code: EH-GUA-2026.2   |   Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

IMPORTANT WARNING — STOP AND READ BEFORE SIGNING (BANKING CODE 2025)
If ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''} do not repay this home loan (${ctx.loanAmountAud}), Eric Home may require the Guarantor to pay up to the Limited Guarantee Cap — and could sell the Guarantor's security property to recover the unpaid debt.

PART A — LIMITED GUARANTEE SCHEDULE
• Primary Borrower(s): ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Underlying Loan Facility: ${ctx.loanAmountAud} secured over ${ctx.propertyAddress}
• Guarantee Structure: Limited Family Equity Guarantee (capped strictly at nominated security shortfall + reasonable enforcement costs — NOT unlimited)
• Release Eligibility: Eligible for release once primary property LVR reduces to ≤80.0% with 12 months clean repayment conduct

PART B — MANDATORY BANKING CODE 2025 SAFEGUARDS (PRE-EXECUTION GATE)
1. Private Guarantor Meeting: Eric Home has met with the Guarantor separately from the borrower to explain risks and screen for undue influence or elder/financial abuse.
2. Financial Disclosure to Guarantor: Guarantor has received the Loan Contract Schedule (SIGN-01), borrower credit report warning, and any existing notice of demand or arrears.
3. Minimum 3-Business-Day Review Period: Guarantor has at least 3 business days to review all documents before signing (unless waived strictly after receiving independent legal advice).
4. Independent Legal Advice (ILA) Certificate: An independent Australian solicitor (not acting for the borrower or Eric Home) has advised the Guarantor and executed the attached ILA Certificate.

Guarantor Signature: _______________________   Solicitor ILA Cert & Law Society No.: _________________`,
  },
  {
    id: 'SIGN-06',
    documentCode: 'EH-RLK-2026.2',
    fileName: 'EricHome_Rate_Lock_Authority.pdf',
    title: '90-Day Fixed Rate Lock Agreement',
    packGroup: 'Pre-Approval & Apply',
    stage: 'Apply',
    pageCount: 1,
    mandatoryForSettlement: false,
    signatories: 'All Borrowers',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Must execute before fixed-rate change takes effect · Valid 90 calendar days',
    complianceRef: 'NCCP Disclosure · REG-21',
    keyClauses: [
      'Locks the advertised fixed rate for 90 calendar days from issue date upon signed Contract of Sale verification',
      'Non-refundable fee of 0.15% of the fixed loan split (rounded to nearest $10, min $10), deducted at settlement drawdown',
      'Automatic Lower-Of Rate Protection: If Eric Home fixed rates fall before settlement, borrower automatically receives the lower settlement-day rate',
      'Clear Day-90 Expiry Protocol: Automated Day-75 alert offering renewal or prevailing settlement-day fixed rate',
    ],
    body: (ctx) => `ERIC HOME LOANS — 90-DAY FIXED RATE LOCK AGREEMENT
Document Code: EH-RLK-2026.2   |   Date Issued: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — RATE LOCK SCHEDULE
• Borrower(s): ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Security Property: ${ctx.propertyAddress} (Signed Contract of Sale verified)
• Fixed Rate Locked: ${ctx.interestRatePct}% p.a. (${ctx.productName})
• Rate Lock Fee: ${ctx.rateLockFeeAud} (0.15% of fixed split rounded to nearest $10 — non-refundable, deducted at drawdown)
• Lock Validity Period: 90 calendar days (Expires ${ctx.expiryDate90d})

PART B — TERMS & LOWER-OF RATE PROTECTION
1. Rate Drop Benefit: If Eric Home's advertised fixed rate for your exact fixed term and LVR tier decreases before settlement, you automatically receive the LOWER of your locked rate (${ctx.interestRatePct}% p.a.) or the settlement-day fixed rate.
2. Non-Refundable Fee: The Rate Lock fee (${ctx.rateLockFeeAud}) is non-refundable even if your loan does not settle, you switch to a variable rate, or settlement occurs after ${ctx.expiryDate90d}.
3. Expiry & Extension: If settlement is delayed past ${ctx.expiryDate90d}, we notify you at Day 75 so you may elect either the prevailing settlement-day rate or a fresh 90-day lock.

Borrower Signature: _______________________   Date: ${ctx.todayDate}`,
  },
  {
    id: 'SIGN-07',
    documentCode: 'EH-DIS-2026.2',
    fileName: 'EricHome_Mortgage_Discharge_Authority.pdf',
    title: 'Mortgage Discharge Authority (Sale / Outgoing Refi)',
    packGroup: 'Post-Settlement & Close',
    stage: 'Close',
    pageCount: 1,
    mandatoryForSettlement: false,
    signatories: 'All Borrowers / Registered Title Owners',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Submit ≥10 business days prior to target settlement date',
    complianceRef: 'ABA / Industry 10-Day Discharge Standard · REG-26',
    keyClauses: [
      'Authorises release of Eric Home first-ranking registered mortgage and electronic PEXA title handover',
      'Transparent $350 standard discharge fee ($0 variable early exit fee) plus state Land Registry statutory pass-through',
      'Commits to 10-business-day completion SLA from receipt of valid signed authority & conveyancer details',
      'Explains daily wholesale-rate Fixed Break Cost (ERA) quote validity and automatic direct-debit cancellation upon payout',
    ],
    body: (ctx) => `ERIC HOME LOANS — MORTGAGE DISCHARGE AUTHORITY
Document Code: EH-DIS-2026.2   |   Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — PROPERTY & DISCHARGE DETAILS
• Property to Release: ${ctx.propertyAddress} (${ctx.state})
• Registered Owner(s): ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Discharge Purpose:  [ ] Sale of Property   [ ] Refinance to Incoming Lender   [ ] Full Payout / Release Title
• Incoming Lender / Conveyancer Contact & PEXA Ref: _________________________
• Target Completion SLA: Within 10 business days of receiving a valid signed authority

PART B — FEES & PAYOUT ACKNOWLEDGEMENTS
1. Discharge Administration Fee: ${ctx.dischargeFeeAud} standard discharge fee ($0 early exit fee on variable loans) plus state Land Registry statutory lodgement fee.
2. Fixed-Rate Break Costs: If any split is inside a fixed term, final Economic Cost (ERA) is calculated on settlement day based on wholesale swap rates (indicative quotes expire daily).
3. Direct Debits & Offset Closure: Scheduled loan direct debits cancel automatically upon full payout; linked Everyday Offset accounts remain open as standard transaction accounts unless closed separately.

Owner 1 Signature: _______________________   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nOwner 2 Signature: _______________________   Date: ${ctx.todayDate}` : ''}`,
  },
  {
    id: 'SIGN-08',
    documentCode: 'EH-VAR-2026.2',
    fileName: 'EricHome_Loan_Variation_Split_Refix_Form.pdf',
    title: 'Loan Variation, Split & Refix Instruction (48h Consent)',
    packGroup: 'Post-Settlement & Close',
    stage: 'Manage',
    pageCount: 1,
    mandatoryForSettlement: false,
    signatories: 'All Joint Borrowers (48h Digital Consent)',
    signingMethod: 'In-App 48h Digital Consent',
    reviewWindow: 'Auto-expires after 48 hours unless every borrower approves',
    complianceRef: 'Joint Borrower 48h Digital Consent · NCC s.71 · S.7',
    keyClauses: [
      'Covers self-serve loan splitting (≤2 borrowers), fixed-rate refixing (1–5 yr), product switching, or repayment frequency changes',
      'Mandatory Offset Pause Disclosure: 100% Everyday Offset features pause on any fixed split and automatically resume on variable reversion',
      'Displays live indicative Fixed Break Cost (ERA) preview before switching out of an active fixed period',
      'Strict 48-Hour Joint Digital Consent Rule: Every account owner must tap Approve in-app within 48h or the instruction safely expires',
    ],
    body: (ctx) => `ERIC HOME LOANS — LOAN VARIATION, SPLIT & REFIX INSTRUCTION
Document Code: EH-VAR-2026.2   |   Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — VARIATION INSTRUCTION
• Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Current Facility: ${ctx.loanAmountAud} · ${ctx.productName} @ ${ctx.interestRatePct}% p.a.
• Requested Change:  [ ] Split Loan (≤2 borrowers self-serve)   [ ] Refix (1–5 yrs)   [ ] Switch to Variable   [ ] Change Repayment Frequency

PART B — CUSTOMER ACKNOWLEDGEMENTS & 48-HOUR CONSENT RULE
1. Offset Pause Notice: Linked 100% Everyday Offset accounts pause on fixed-rate portions and resume upon rolling back to variable.
2. Break Cost Warning: Breaking an existing fixed-rate term early may incur an Early Repayment Adjustment (ERA) previewed prior to confirmation.
3. 48-Hour Joint Digital Consent: ALL joint account owners must independently review and tap Approve in the Eric Home app within 48 hours of submission, or this variation request automatically expires with no change made.

Co-Borrower 1 Consent: [ ] Approved   Co-Borrower 2 Consent: [ ] Approved`,
  },
  {
    id: 'SIGN-09',
    documentCode: 'EH-ATC-2026.2',
    fileName: 'EricHome_Authority_to_Complete_and_Settlement_Direction.pdf',
    title: 'Authority to Complete & Settlement Disbursement Direction',
    packGroup: 'Formal Offer & Settlement',
    stage: 'Setup & Get',
    pageCount: 2,
    mandatoryForSettlement: true,
    signatories: 'All Borrowers',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Return with Loan Contract Schedule (SIGN-01) within 21 calendar days',
    complianceRef: 'PEXA RTGS · SPF Act 2025 · CoP · REG-29 / REG-30',
    keyClauses: [
      'Standard Australian Offer Pack Authority: Authorises Eric Home and panel settlement solicitors to insert final funding date, title folio reference, and correct minor clerical blanks to prevent settlement delays',
      'Irrevocable Settlement Disbursement Direction specifying exact PEXA RTGS destination accounts (Vendor, State Revenue Office Stamp Duty, Land Registry, or Outgoing Lender)',
      'Shortfall Sweep Authorisation: Authorises debiting borrower nominated deposit/shortfall account on settlement day for any net funds-to-complete balance',
      'Mandatory Scam Protection Gate (SPF Act 2025): Every payee BSB/account undergoes Confirmation of Payee (CoP) verification; mismatches trigger an automatic payout hold and independent callback',
    ],
    body: (ctx) => `ERIC HOME LOANS — AUTHORITY TO COMPLETE & SETTLEMENT DISBURSEMENT DIRECTION
Document Code: EH-ATC-2026.2   |   Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — AUTHORITY TO COMPLETE ADMINISTRATIVE DETAILS
I/We (${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}) authorise Eric Home Loans Pty Ltd and its appointed panel settlement solicitors to:
1. Insert the exact Settlement / Funding Date, Certificate of Title / Folio Identifier, and PEXA Workspace reference on the Loan Contract Schedule (SIGN-01) and Registered Mortgage (SIGN-03) prior to lodgement.
2. Correct non-material typographical or clerical errors in security descriptions without altering the Amount of Credit (${ctx.loanAmountAud}), Annual Percentage Rate (${ctx.interestRatePct}% p.a.), or Loan Term (${ctx.loanTermYears} years).

PART B — SETTLEMENT DISBURSEMENT & SHORTFALL DIRECTION
• Property / Settlement Purpose: ${ctx.propertyAddress} (${ctx.purpose})
• Total Property & Statutory Uses: Property ${ctx.propertyValueAud} + Est. Stamp Duty ${ctx.stampDutyAud} + Gov/Reg Fees ${ctx.govRegFeesAud} + LMI ${ctx.lmiAud}
• Borrower Deposit / Shortfall Account Sweep: ${ctx.borrowerContributionAud} (authorised from nominated BSB 062-000 · •••• 4821 on settlement day)
• Net Eric Home Loan Proceeds Disbursed via PEXA RTGS: ${ctx.loanAmountAud}

PART C — SCAM PREVENTION & CONFIRMATION OF PAYEE (SPF ACT 2025)
All non-PEXA third-party disbursement instructions are screened via Confirmation of Payee (CoP). If any payee account name returns a No-Match or altered conveyancer bank details are detected, Eric Home will pause disbursement and complete independent callback verification before releasing funds (REG-29 / REG-30).

Borrower 1 Signature: _______________________   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nBorrower 2 Signature: _______________________   Date: ${ctx.todayDate}` : ''}`,
  },
  {
    id: 'SIGN-10',
    documentCode: 'EH-KFS-2026.2',
    fileName: 'EricHome_Key_Facts_Sheet_and_Form5_Acknowledgement.pdf',
    title: 'Home Loan Key Facts Sheet (KFS) & Form 5 Receipt',
    packGroup: 'Formal Offer & Settlement',
    stage: 'Setup & Get',
    pageCount: 2,
    mandatoryForSettlement: true,
    signatories: 'All Borrowers',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Provided pre-contractually for product comparison (NCCP s.133AC)',
    complianceRef: 'NCCP s.133AC (Key Facts Sheet) · Schedule 5 · REG-05',
    keyClauses: [
      'Prescribed Australian Home Loan Key Facts Sheet format enabling apple-to-apple comparison across all Australian lenders',
      'Displays Personalized Loan Summary: Loan Amount, Interest Rate, Comparison Rate, Estimated Total Interest, Total Cost of Loan & Cost per $1.00 Borrowed',
      'Mandatory Interest Rate Stress Table showing exact monthly repayments if interest rates rise by +1.00% p.a. or +2.00% p.a.',
      'Borrower Receipt Acknowledgement confirming receipt of Key Facts Sheet, Target Market Determination (TMD), and Form 5 Information Statement',
    ],
    body: (ctx) => `ERIC HOME LOANS — HOME LOAN KEY FACTS SHEET (NCCP s.133AC)
Document Code: EH-KFS-2026.2   |   Date Generated: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

SECTION 1 — DESCRIPTION OF THIS HOME LOAN
• Lender & Product: Eric Home Loans Pty Ltd — ${ctx.productName} (${ctx.purpose})
• Loan Amount: ${ctx.loanAmountAud}   |   Loan Term: ${ctx.loanTermYears} years   |   Repayment Type: ${ctx.repaymentType}
• Interest Rate: ${ctx.interestRatePct}% p.a.   |   Comparison Rate: ${ctx.comparisonRatePct}% p.a.*
• Offset Account: ${ctx.offsetEligible ? 'Yes — 100% Everyday Offset eligible' : 'No (variable/fixed product without offset)'}

SECTION 2 — ESTIMATED COST OF THIS HOME LOAN
• Regular Repayment (${ctx.repaymentFrequency}): ${ctx.monthlyRepaymentAud}
• Total Interest Payable (over ${ctx.loanTermYears} years): ${ctx.totalInterestAud}
• Ongoing Annual Package Fee: ${ctx.annualPackageFeeAud} p.a.   |   Upfront Establishment Fee: $0.00
• Total Amount to be Paid Back (Principal + Interest): ${ctx.totalRepaymentsAud}
• Total Cost per $1.00 Borrowed: $${ctx.costPerDollar}

SECTION 3 — HOW INTEREST RATE RISES AFFECT YOUR REPAYMENTS
• At Current Rate (${ctx.interestRatePct}% p.a.): ${ctx.monthlyRepaymentAud} / month
• If Interest Rate Rises +1.00% (${(ctx.interestRateNum + 1).toFixed(2)}% p.a.): ${ctx.repaymentPlus1PctAud} / month
• If Interest Rate Rises +2.00% (${(ctx.interestRateNum + 2).toFixed(2)}% p.a.): ${ctx.repaymentPlus2PctAud} / month

SECTION 4 — BORROWER ACKNOWLEDGEMENT OF RECEIPT
I/We acknowledge receiving this Key Facts Sheet, the applicable Target Market Determination (TMD), and the Form 5 Information Statement prior to signing the Consumer Credit Contract.

Borrower 1 Signature: _______________________   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nBorrower 2 Signature: _______________________   Date: ${ctx.todayDate}` : ''}`,
  },
  {
    id: 'SIGN-11',
    documentCode: 'EH-CON-2026.2',
    fileName: 'EricHome_Change_of_Name_Authority_and_VOI.pdf',
    title: 'Change of Name Authority & ARNECC VOI Declaration',
    packGroup: 'Post-Settlement & Close',
    stage: 'Manage',
    pageCount: 1,
    mandatoryForSettlement: false,
    signatories: 'Affected Borrower Only (Individual — respects DFV Safe Mode)',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Processed within 1–2 bus. days (Bank Only) or 5–10 bus. days (with PEXA Title)',
    complianceRef: 'Privacy Act APP 13 · AML/CTF Ongoing CDD · ARNECC VOI · REG-12 / REG-15 / REG-17 / REG-19',
    keyClauses: [
      'Authorises Eric Home to update the borrower’s legal name across home loan accounts, 100% Everyday Offset, Direct Debit, and Equifax CCR at $0 bank administration fee (FEE-07)',
      'Confirms official Australian State/Territory BDM Marriage, Divorce Order, or Change of Name Certificate (DOC-25) has been supplied (ceremonial church/celebrant certificates are not valid)',
      'Records borrower election between Bank Profile Only (no Land Title dealing required now) vs. immediate PEXA Change of Name on Title + Consent of Mortgagee (state statutory fee pass-through)',
      'Individual Execution & DFV Safe Mode Protection (REG-12): Does not require co-borrower consent; suppresses joint alerts when DFV Safe Mode is active',
    ],
    body: (ctx) => {
      const mcp = STATE_MCP_REFS[ctx.state] ?? STATE_MCP_REFS.NSW;
      return `ERIC HOME LOANS — CHANGE OF NAME AUTHORITY & ARNECC VOI DECLARATION
Document Code: EH-CON-2026.2   |   Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — BORROWER & EVIDENCE DETAILS
• Affected Borrower (Current Name): ${ctx.borrowerName}
• New Legal Name Requested: _______________________________________
• Reason for Legal Name Change:  [ ] Marriage (BDM Cert)   [ ] Divorce / Revert to Birth Name   [ ] Registered Change of Name (BDM Deed Poll)   [ ] DFV / Safety (Safe Mode)
• Official Linking Evidence Attached (DOC-25): Official State/Territory BDM Certificate / Federal Circuit & Family Court Divorce Order (Ceremonial certificates are NOT accepted)
• Security Property & Land Registry: ${ctx.propertyAddress} (${mcp.registry})

PART B — SCOPE ELECTION & STATUTORY FEES (FEE-07)
• [ ] Option 1 — Bank Profile, Home Loan, Offset & Equifax CCR Only: $0.00 fee · 1–2 business days. Land Title may remain in former name until future sale, refinance, or discharge.
• [ ] Option 2 — Bank Profile + Electronic PEXA Change of Name on Title: $0.00 bank admin fee + state Land Registry statutory lodgement fee passed through at cost · 5–10 business days (includes Eric Home Consent of Mortgagee / CoRD).

PART C — DVS / ARNECC VOI & PRIVACY DECLARATION
1. I consent to Eric Home verifying my official BDM certificate and updated photo ID against the Australian Government Document Verification Service (DVS) and ARNECC biometric VOI rules.
2. Under Privacy Act APP 13, this request applies to my individual legal record and does not alter joint & several liability under Loan Contract ${ctx.referenceNumber}. Where DFV Safe Mode is active (REG-12), no notification will be sent to any co-borrower.

Affected Borrower Signature: _______________________   Date: ${ctx.todayDate}`;
    },
  },
];

export function generateDocumentsMarkdown(ctx?: Partial<OutboundTemplateContext>): string {
  const sampleCtx: OutboundTemplateContext = {
    borrowerName: ctx?.borrowerName ?? 'Liam Mitchell',
    coBorrowerName: ctx?.coBorrowerName ?? 'Chloe Mitchell',
    referenceNumber: ctx?.referenceNumber ?? 'HL-2026-8841',
    propertyAddress: ctx?.propertyAddress ?? '18 Banksia Avenue, Manly Vale NSW 2093',
    state: ctx?.state ?? 'NSW',
    loanAmountAud: ctx?.loanAmountAud ?? '$920,000',
    propertyValueAud: ctx?.propertyValueAud ?? '$1,150,000',
    lvrPct: ctx?.lvrPct ?? '80.0',
    productName: ctx?.productName ?? 'Offset Plus Variable',
    interestRatePct: ctx?.interestRatePct ?? '6.04',
    comparisonRatePct: ctx?.comparisonRatePct ?? '6.19',
    monthlyRepaymentAud: ctx?.monthlyRepaymentAud ?? '$5,539',
    dischargeFeeAud: ctx?.dischargeFeeAud ?? '$350',
    rateLockFeeAud: ctx?.rateLockFeeAud ?? '$1,380',
    todayDate: ctx?.todayDate ?? '28 Dec 2026',
    dueDate21d: ctx?.dueDate21d ?? '18 Jan 2027',
    expiryDate90d: ctx?.expiryDate90d ?? '28 Mar 2027',
    loanAmountNum: ctx?.loanAmountNum ?? 920000,
    propertyValueNum: ctx?.propertyValueNum ?? 1150000,
    interestRateNum: ctx?.interestRateNum ?? 6.04,
    loanTermYears: ctx?.loanTermYears ?? 30,
    repaymentFrequency: ctx?.repaymentFrequency ?? 'Monthly',
    repaymentType: ctx?.repaymentType ?? 'Principal & Interest',
    purpose: ctx?.purpose ?? 'Owner Occupier',
    annualPackageFeeAud: ctx?.annualPackageFeeAud ?? '$295',
    stampDutyAud: ctx?.stampDutyAud ?? '$46,540',
    govRegFeesAud: ctx?.govRegFeesAud ?? '$3,250',
    borrowerContributionAud: ctx?.borrowerContributionAud ?? '$279,790',
    lmiAud: ctx?.lmiAud ?? '$0',
    totalRepaymentsAud: ctx?.totalRepaymentsAud ?? '$1,994,040',
    totalInterestAud: ctx?.totalInterestAud ?? '$1,074,040',
    costPerDollar: ctx?.costPerDollar ?? '2.17',
    repaymentPlus1PctAud: ctx?.repaymentPlus1PctAud ?? '$6,146',
    repaymentPlus2PctAud: ctx?.repaymentPlus2PctAud ?? '$6,776',
    offsetEligible: ctx?.offsetEligible ?? true,
    channel: ctx?.channel ?? 'Direct Digital',
  };

  const lines: string[] = [
    '# Eric Home — Required Home Loan Documents & Outbound Bank Letters',
    '',
    `> **${REQUIRED_DOCUMENTS.length} required Australian home loan documents (\`DOC-01..25\`)**, **${OUTBOUND_BANK_TEMPLATES.length} outbound bank letters (\`OB-01..12\`)**, and **${SIGNABLE_DOCUMENTS.length} Big-4 / NCCP s.17-grade signable A4 contracts (\`SIGN-01..11\`)** ready for Customer, Banker & Broker workflows (supporting both Digital e-Sign and Wet-Sign / Print & Sign).`,
    '',
    '## Part 1: Required Documents Checklist (Borrower / Broker → Bank)',
    '',
    '| ID | Category | Document | Stage | Applies To | Format | Compliance Ref | Mandatory |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |',
  ];

  for (const d of REQUIRED_DOCUMENTS) {
    lines.push(
      `| ${d.id} | ${d.category} | **${d.title}** — ${d.whyNeeded} | ${d.stageRequired} | ${d.appliesTo.join(', ')} | ${d.acceptedFormat} | ${d.complianceRef} | ${d.mandatory ? 'Yes' : 'Conditional'} |`
    );
  }

  lines.push('', '## Part 2: Draft Outbound Bank Documents (Bank → Customer)', '');
  for (const tpl of OUTBOUND_BANK_TEMPLATES) {
    lines.push(
      `### ${tpl.code} — ${tpl.title}`,
      '',
      `- **Stage:** ${tpl.stage} · **Channel:** ${tpl.channel}`,
      `- **Trigger:** ${tpl.trigger}`,
      `- **Compliance:** ${tpl.complianceNotes}`,
      `- **Subject:** ${tpl.subject(sampleCtx)}`,
      '',
      '```text',
      tpl.body(sampleCtx),
      '```',
      ''
    );
  }

  lines.push('## Part 3: Customer Review & Sign Pack (NCCP s.17 / Offer & Execution Pack)', '');
  lines.push('| ID | Code | Pack Group | File Name | Pages | Signatories | Signing Method | Review / Expiry Rule |');
  lines.push('| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |');
  for (const s of SIGNABLE_DOCUMENTS) {
    lines.push(
      `| ${s.id} | ${s.documentCode} | ${s.packGroup} | \`${s.fileName}\` | ${s.pageCount} | ${s.signatories} | ${s.signingMethod} | ${s.reviewWindow} |`
    );
  }
  lines.push('');
  for (const s of SIGNABLE_DOCUMENTS) {
    lines.push(
      `### ${s.id} — ${s.title}`,
      '',
      `- **Code:** \`${s.documentCode}\` · **File:** \`${s.fileName}\` · **Group:** ${s.packGroup} · **Pages:** ${s.pageCount}`,
      `- **Signatories:** ${s.signatories} · **Method:** ${s.signingMethod} · **Compliance:** ${s.complianceRef}`,
      '- **Key Clauses to Review:**',
      ...s.keyClauses.map((c) => `  - ${c}`),
      '',
      '```text',
      s.body(sampleCtx),
      '```',
      ''
    );
  }

  lines.push(formatRevisionMarkdown('documents'));
  return lines.join('\n');
}
