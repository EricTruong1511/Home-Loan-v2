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

export interface SignableDocumentItem {
  id: string;
  fileName: string;
  title: string;
  stage: 'Apply' | 'Assess & Verify' | 'Setup & Get' | 'Manage' | 'Close';
  signatories: string;
  signingMethod: 'ETA 1999 e-Sign' | 'ARNECC PEXA / Wet Ink' | 'Solicitor Witnessed + e-Sign' | 'In-App 48h Digital Consent';
  reviewWindow: string;
  complianceRef: string;
  keyClauses: string[];
  body: (ctx: OutboundTemplateContext) => string;
}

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
    whyNeeded: 'Triggers full valuation, CBA Rate Lock eligibility, and stamp duty calc.',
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
    title: '6 Months Existing Home Loan Statements',
    appliesTo: ['Refinance'],
    stageRequired: 'Apply',
    acceptedFormat: 'Lender PDF statements',
    validity: 'Latest 6 consecutive months',
    complianceRef: 'NCCP s.130 · 1.0% refi buffer',
    whyNeeded: 'Proves clean repayment conduct & confirms payout balance for FASTRefi.',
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
];

export const OUTBOUND_BANK_TEMPLATES: OutboundBankTemplate[] = [
  {
    id: 'tpl-apply-received',
    code: 'OB-01',
    title: 'Application Received & 30-Day Resume Link',
    stage: 'Apply',
    channel: 'Email',
    trigger: 'Immediately when borrower submits or saves application (A.1 / CO.8).',
    complianceNotes: 'Privacy Act APP 1.7–1.9 ADM Notice, CDR purge note & 30-day NAB-style draft window.',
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
    complianceNotes: 'Explicit 90-day expiry, non-binding conditions, and CBA/NAB Rate Lock eligibility note.',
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

Please Note: This conditional approval is not a formal loan offer and does not lock a fixed interest rate. Fixed-rate Lock requires an eligible fixed split and (under CBA preset rules) a signed Contract of Sale.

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
    complianceNotes: 'NCCP disclosure, $0 early exit fee ban, REP 837 offset check, ETA 1999 e-sign & AFCA rights.',
    subject: (ctx) => `Formal Home Loan Approval & Letter of Offer — ${ctx.referenceNumber}`,
    body: (ctx) => `ERIC HOME LOANS — FORMAL APPROVAL & LETTER OF OFFER
Date: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
Security Property: ${ctx.propertyAddress}

Congratulations! Your home loan is now unconditionally approved. Please review the key loan schedule below before completing electronic signing:

• Total Credit Limit: ${ctx.loanAmountAud} (LVR ${ctx.lvrPct}%)
• Product: ${ctx.productName}
• Annual Interest Rate: ${ctx.interestRatePct}% p.a. (Comparison Rate ${ctx.comparisonRatePct}% p.a.*)
• Indicative Monthly Repayment: ${ctx.monthlyRepaymentAud}
• Early Exit / Deferred Establishment Fee: $0 (banned under AU law)
• Standard Mortgage Discharge Fee: ${ctx.dischargeFeeAud}

Important Customer Protections
• Offset Account Verification (ASIC REP 837): Before drawdown, we verify every linked offset BSB/account is actively offsetting 100% of interest on your eligible variable split.
• Fixed-Rate Break Costs: If you break or make excess repayments above the annual cap during a fixed-rate period, an Economic Cost / Early Repayment Adjustment may apply based on wholesale rate changes.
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
    complianceNotes: 'Clear fee rounding, non-refundable disclosure, and NAB lower-of vs. CBA locked-rate terms.',
    subject: (ctx) => `Rate Lock Certificate — ${ctx.referenceNumber} (Valid 90 days)`,
    body: (ctx) => `ERIC HOME LOANS — RATE LOCK CERTIFICATE
Date Issued: ${ctx.todayDate}
Reference: ${ctx.referenceNumber}
Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}

• Fixed Rate Locked: ${ctx.interestRatePct}% p.a.
• Rate Lock Fee: ${ctx.rateLockFeeAud} (non-refundable)
• Expiry Date: ${ctx.expiryDate90d} (90 calendar days from issue)

How Your Rate Lock Works
• Under NAB-aligned policy: if the advertised fixed rate drops before settlement, you automatically receive the lower of your locked rate or settlement-day rate. Fee is deducted at drawdown.
• Under CBA-aligned policy: $750 flat per fixed loan account (requires signed Contract of Sale); rate remains fixed as locked unless broken.

This certificate applies only if your loan settles on or before ${ctx.expiryDate90d}.`,
  },
  {
    id: 'tpl-coborrower-48h',
    code: 'OB-06',
    title: 'Co-Borrower 48-Hour Digital Consent SMS',
    stage: 'Manage',
    channel: 'SMS / In-App Push',
    trigger: 'Joint loan variation, split, or banker-assisted change submitted.',
    complianceNotes: 'NAB-benchmark 48-hour expiry rule ensuring informed consent from all joint owners.',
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
];

export const SIGNABLE_DOCUMENTS: SignableDocumentItem[] = [
  {
    id: 'SIGN-01',
    fileName: 'EricHome_Loan_Contract_and_Offer_Schedule.pdf',
    title: 'Home Loan Contract & Letter of Offer',
    stage: 'Setup & Get',
    signatories: 'All Borrowers (Joint & Several)',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Valid 30 days to sign · No loan cooling-off',
    complianceRef: 'NCC · UCT · REP 837 · REG-10',
    keyClauses: [
      'Credit limit, annual interest rate, comparison rate & repayment schedule',
      'Zero early exit fees (banned post-1 Jul 2011) & fixed break-cost formula',
      'Offset linkage confirmation (100% offset verified prior to drawdown)',
      'Joint & several liability, default remedies & free AFCA dispute clause',
    ],
    body: (ctx) => `HOME LOAN CONTRACT & LETTER OF OFFER (DRAFT FOR CUSTOMER SIGNATURE)
File: EricHome_Loan_Contract_and_Offer_Schedule.pdf
Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

PART A — FINANCIAL TABLE & CREDIT SCHEDULE
• Lender: Eric Home Loans Pty Ltd (ACL 000000)
• Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''} (Joint & Several)
• Security Property: ${ctx.propertyAddress}
• Total Amount of Credit: ${ctx.loanAmountAud}   |   Est. LVR: ${ctx.lvrPct}%
• Loan Product: ${ctx.productName}
• Annual Interest Rate: ${ctx.interestRatePct}% p.a. (Comparison Rate ${ctx.comparisonRatePct}% p.a.*)
• Indicative Monthly Repayment: ${ctx.monthlyRepaymentAud}
• Early Exit / Deferred Establishment Fee: $0
• Standard Mortgage Discharge Fee: ${ctx.dischargeFeeAud}

PART B — KEY CUSTOMER DECLARATIONS TO REVIEW
1. Joint & Several Liability: Each borrower is individually responsible for the full debt, not just a share.
2. Offset Accounts (ASIC REP 837): Linked offset accounts apply only to eligible variable splits and are verified before drawdown.
3. Fixed-Rate Economic Cost: Excess repayments above the annual cap or breaking a fixed term early may trigger a wholesale-rate break cost.
4. State Cooling-Off Notice: Statutory cooling-off periods apply to property purchase contracts, not executed home loan contracts.
5. Free Dispute Resolution: Complaints are handled within 30 days (21 days hardship) under RG 271; unresolved matters may go free to AFCA (1800 931 678).

PART C — ELECTRONIC EXECUTION (ETA 1999)
Borrower 1 Signature: _______________________   Name: ${ctx.borrowerName}   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nBorrower 2 Signature: _______________________   Name: ${ctx.coBorrowerName}   Date: ${ctx.todayDate}` : ''}

*Comparison rate calculated on a $150,000 secured loan over 25 years. WARNING: True only for the example given.`,
  },
  {
    id: 'SIGN-02',
    fileName: 'EricHome_Credit_Guide_and_Privacy_Consent.pdf',
    title: 'Credit Guide, Privacy & Credit-Pull Consent',
    stage: 'Apply',
    signatories: 'All Applicants',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Required prior to credit bureau enquiry',
    complianceRef: 'Privacy Act · APP 1.7–1.9 · REG-17 / REG-27',
    keyClauses: [
      'Consent to obtain Equifax / Illion Comprehensive Credit Report (CCR)',
      'Automated Decision-Making (ADM) disclosure & right to human review',
      'Tax File Number (TFN) redaction & 90-day CDR raw-feed auto-purge',
      'Permission to verify employment, ID (DVS), and lender payout figures',
    ],
    body: (ctx) => `CREDIT GUIDE & PRIVACY / CREDIT-PULL CONSENT (DRAFT FOR SIGNATURE)
File: EricHome_Credit_Guide_and_Privacy_Consent.pdf
Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

By signing below, I/we acknowledge receiving the Eric Home Credit Guide and consent to:
1. Credit Bureau Enquiry: Eric Home obtaining consumer credit reports (CCR / RHI / FHI) from Equifax, Illion, or Experian to assess this application.
2. Identity & Verification Checks: Matching photo ID against government DVS records and checking PEP/sanctions lists under the AML/CTF Act.
3. Automated Decisions Notice (Privacy Act APP 1.7–1.9): Automated rules, OCR document extraction, and AVM property checks assist assessment. No application is auto-declined by AI — I/we may request human review at any time.
4. CDR & Data Retention: Any connected Open Banking raw feed is stored in Australia and auto-purged after 90 days (or earlier upon revocation). TFNs must be redacted before upload.

Signature — ${ctx.borrowerName}: _______________________   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nSignature — ${ctx.coBorrowerName}: _______________________   Date: ${ctx.todayDate}` : ''}`,
  },
  {
    id: 'SIGN-03',
    fileName: 'EricHome_Registered_Mortgage_and_MCP.pdf',
    title: 'Registered Mortgage & Common Provisions',
    stage: 'Setup & Get',
    signatories: 'All Registered Title Holders',
    signingMethod: 'ARNECC PEXA / Wet Ink',
    reviewWindow: 'Must be signed ≥5 business days pre-settlement',
    complianceRef: 'ARNECC MPR · Real Property Acts · REG-19',
    keyClauses: [
      'Grants first-ranking registered mortgage over the security title',
      'Obligation to maintain full replacement Building Insurance',
      'Restrictions on unapproved structural alterations or secondary charges',
      'Client Authorisation Form & digital VOI safe-harbour confirmation',
    ],
    body: (ctx) => `REAL PROPERTY MORTGAGE & MEMORANDUM OF COMMON PROVISIONS (DRAFT)
File: EricHome_Registered_Mortgage_and_MCP.pdf
Jurisdiction: ${ctx.state}   |   Ref: ${ctx.referenceNumber}

• Mortgagor(s): ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Mortgagee: Eric Home Loans Pty Ltd
• Land / Security Property: ${ctx.propertyAddress} (Title Reference confirmed via PEXA)
• Secured Debt: ${ctx.loanAmountAud} plus interest, fees & recoverable enforcement costs

CORE COVENANTS
1. First-Ranking Security: The Mortgagor charges the land as security for all monies owing under Loan Contract ${ctx.referenceNumber}.
2. Building Insurance: The Mortgagor must keep the property continuously insured for full replacement value, noting Eric Home Loans as interested party.
3. Property Care & Rates: Keep premises in good repair and pay council rates, water, and strata levies on time.
4. eConveyancing Execution: Executed digitally via PEXA / Panel Solicitor Client Authorisation following ARNECC VOI Safe Harbour verification.

Mortgagor Signature(s): _______________________   Witness / VOI Certifier: _______________________`,
  },
  {
    id: 'SIGN-04',
    fileName: 'EricHome_Direct_Debit_Request_DDR.pdf',
    title: 'Direct Debit Request (DDR) & Service Agreement',
    stage: 'Setup & Get',
    signatories: 'Account Holder(s) of Nominated BSB',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Required prior to loan drawdown',
    complianceRef: 'BECS DDR Rules · S.3',
    keyClauses: [
      'Authorises scheduled P&I or Interest-Only repayments from nominated BSB',
      'Dishonour fee transparency & 14-day written notice before debit changes',
      'Simple cancellation/variation right via app, phone, or paying bank',
    ],
    body: (ctx) => `DIRECT DEBIT REQUEST & SERVICE AGREEMENT (DRAFT FOR SIGNATURE)
File: EricHome_Direct_Debit_Request_DDR.pdf
Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

I/We request and authorise Eric Home Loans (Debit User ID 000000) to debit scheduled home loan repayments from my/our nominated account:
• Account Name: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Nominated BSB / Account: [___-___]  [__________]
• Indicative Monthly Amount: ${ctx.monthlyRepaymentAud} (exact amount confirmed post-settlement)
• Repayment Frequency: Weekly / Fortnightly / Monthly (as selected in app)

Service Agreement Summary
• At least 14 days' notice will be given before changing any term of this DDR.
• You may pause, cancel, or change your debit account via the Eric Home app, calling 1300 000 000, or contacting your account-holding bank.
• Ensure sufficient cleared funds are available on each due date.

Account Holder Signature: _______________________   Date: ${ctx.todayDate}`,
  },
  {
    id: 'SIGN-05',
    fileName: 'EricHome_Guarantor_Deed_and_ILA_Pack.pdf',
    title: 'Guarantor Deed & Independent Legal Advice (ILA) Pack',
    stage: 'Setup & Get',
    signatories: 'Guarantor(s) + Independent Australian Solicitor',
    signingMethod: 'Solicitor Witnessed + e-Sign',
    reviewWindow: 'Mandatory pre-settlement gate (BCOP 2025)',
    complianceRef: 'Banking Code 2025 · NCC · REG-13',
    keyClauses: [
      'Exact limited-guarantee dollar cap (not unlimited where capped)',
      'Warning: guarantor may lose own home/assets if borrower defaults',
      'Substantial-benefit & zero-coercion / DFV screening declaration',
      'Signed solicitor Independent Legal Advice (ILA) certificate attached',
    ],
    body: (ctx) => `GUARANTEE & INDEMNITY DEED + ILA CERTIFICATE (DRAFT — CONDITIONAL)
File: EricHome_Guarantor_Deed_and_ILA_Pack.pdf
Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

WARNING — STOP AND READ BEFORE SIGNING
If ${ctx.borrowerName} does not repay this loan (${ctx.loanAmountAud}), Eric Home may require the Guarantor to pay up to the guaranteed limit — and could sell the Guarantor's security property to recover the debt.

REQUIRED BEFORE THIS DEED CAN BE EXECUTED (BANKING CODE 2025)
1. Private Guarantor Meeting: Bank has explained key risks to the Guarantor separately from the borrower.
2. Independent Legal Advice (ILA): An independent Australian solicitor has advised the Guarantor and signed the attached ILA Certificate.
3. No Coercion / Substantial Benefit: Guarantor confirms entering voluntarily with clear understanding of financial risk.
4. Minimum Review Period: Allow at least 3 business days to review loan & guarantee documents prior to signing (unless waived via solicitor).

Guarantor Signature: _______________________   Solicitor ILA Cert Ref: _________________`,
  },
  {
    id: 'SIGN-06',
    fileName: 'EricHome_Rate_Lock_Authority.pdf',
    title: '90-Day Fixed Rate Lock Authority',
    stage: 'Apply',
    signatories: 'All Borrowers',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Must sign before fixed-rate movement takes effect',
    complianceRef: 'NCCP Disclosure · REG-21',
    keyClauses: [
      'Confirms non-refundable Rate Lock fee and exact 90-day expiry date',
      'NAB preset: lower-of locked vs. settlement-day fixed rate (deducted at drawdown)',
      'CBA preset: $750 flat per fixed account + signed Contract of Sale required',
    ],
    body: (ctx) => `90-DAY FIXED RATE LOCK AUTHORITY (DRAFT FOR SIGNATURE)
File: EricHome_Rate_Lock_Authority.pdf
Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

I/We request Eric Home to lock the fixed interest rate on my/our eligible fixed loan split:
• Fixed Rate Requested: ${ctx.interestRatePct}% p.a.
• Rate Lock Fee: ${ctx.rateLockFeeAud} (non-refundable)
• Lock Expiry Date: ${ctx.expiryDate90d} (90 calendar days from issue)

Acknowledgement
• I/We understand this fee is non-refundable even if the loan does not settle, I/we switch to variable, or settlement occurs after ${ctx.expiryDate90d}.
• Policy Rule Applied: Lower-of rate protection applies under NAB preset; fixed locked rate applies under CBA $750 flat preset (Contract of Sale required).

Borrower Signature: _______________________   Date: ${ctx.todayDate}`,
  },
  {
    id: 'SIGN-07',
    fileName: 'EricHome_Mortgage_Discharge_Authority.pdf',
    title: 'Mortgage Discharge Authority (Sale / Outgoing Refi)',
    stage: 'Close',
    signatories: 'All Borrowers / Registered Owners',
    signingMethod: 'ETA 1999 e-Sign',
    reviewWindow: 'Submit ≥10 business days before settlement',
    complianceRef: 'Industry Discharge Standard · REG-26',
    keyClauses: [
      'Authorises release of registered mortgage over the security property',
      'Discloses $350 standard discharge fee & daily fixed break-cost quote',
      'Confirms PEXA conveyancer/incoming lender contact details',
    ],
    body: (ctx) => `MORTGAGE DISCHARGE AUTHORITY (DRAFT FOR CUSTOMER SIGNATURE)
File: EricHome_Mortgage_Discharge_Authority.pdf
Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

• Property to Release: ${ctx.propertyAddress}
• Owners: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Reason for Discharge:  [ ] Sale of Property   [ ] Refinance to Another Lender   [ ] Paid Out
• Incoming Lender / Conveyancer Contact: _________________________
• Target Completion SLA: 10 business days from valid signed receipt
• Standard Discharge Fee: ${ctx.dischargeFeeAud} (no early exit fee on variable loans)

Acknowledgement: Fixed-rate break costs (if applicable) are calculated on settlement day based on wholesale rate changes. Direct debits cancel automatically upon full payout.

Owner 1 Signature: _______________________   Date: ${ctx.todayDate}${ctx.coBorrowerName ? `\nOwner 2 Signature: _______________________   Date: ${ctx.todayDate}` : ''}`,
  },
  {
    id: 'SIGN-08',
    fileName: 'EricHome_Loan_Variation_Split_Refix_Form.pdf',
    title: 'Loan Variation, Split & Refix Instruction',
    stage: 'Manage',
    signatories: 'All Joint Borrowers (48h Consent)',
    signingMethod: 'In-App 48h Digital Consent',
    reviewWindow: 'Expires automatically after 48 hours if unsigned',
    complianceRef: 'NAB Digital Consent Parity · M.3',
    keyClauses: [
      'Covers loan splitting (≤2 borrowers self-serve), refixing (1–5 yr), or variable switch',
      'Notes offset account pause during fixed-rate periods',
      'Auto-expires in 48h unless every co-borrower digitally approves',
    ],
    body: (ctx) => `HOME LOAN VARIATION / SPLIT / REFIX INSTRUCTION (DRAFT FOR CONSENT)
File: EricHome_Loan_Variation_Split_Refix_Form.pdf
Date: ${ctx.todayDate}   |   Ref: ${ctx.referenceNumber}

• Borrowers: ${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
• Requested Change:  [ ] Split Loan (≤2 borrowers)   [ ] Refix (1–5 yrs)   [ ] Switch to Variable
• Current Rate / Balance: ${ctx.interestRatePct}% p.a.  |  ${ctx.loanAmountAud}
• Offset Notice: 100% offset features pause during fixed-rate periods and resume upon rolling back to variable.
• Break Cost Warning: Switching out of an active fixed rate early may incur an Economic Cost / Early Repayment Adjustment.

Digital Consent Rule: ALL account owners must review and tap Approve in the Eric Home app within 48 hours of submission, or this variation expires automatically.

Co-Borrower 1 Consent: [ ] Approved   Co-Borrower 2 Consent: [ ] Approved`,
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
    interestRatePct: ctx?.interestRatePct ?? '5.97',
    comparisonRatePct: ctx?.comparisonRatePct ?? '6.05',
    monthlyRepaymentAud: ctx?.monthlyRepaymentAud ?? '$5,500',
    dischargeFeeAud: ctx?.dischargeFeeAud ?? '$350',
    rateLockFeeAud: ctx?.rateLockFeeAud ?? '$750',
    todayDate: ctx?.todayDate ?? '26 Dec 2026',
    dueDate21d: ctx?.dueDate21d ?? '16 Jan 2027',
    expiryDate90d: ctx?.expiryDate90d ?? '26 Mar 2027',
  };

  const lines: string[] = [
    '# Eric Home — Required Home Loan Documents & Outbound Bank Letters',
    '',
    `> **${REQUIRED_DOCUMENTS.length} required Australian home loan documents** and **${OUTBOUND_BANK_TEMPLATES.length} draft outbound bank communications** ready for Customer, Banker & Broker workflows.`,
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

  lines.push('## Part 3: Outbound Documents Requiring Customer Review & Signature', '');
  lines.push('| ID | File Name | Stage | Signatories | Signing Method | Review / Expiry Rule |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const s of SIGNABLE_DOCUMENTS) {
    lines.push(
      `| ${s.id} | \`${s.fileName}\` | ${s.stage} | ${s.signatories} | ${s.signingMethod} | ${s.reviewWindow} |`
    );
  }
  lines.push('');
  for (const s of SIGNABLE_DOCUMENTS) {
    lines.push(
      `### ${s.id} — ${s.title}`,
      '',
      `- **File:** \`${s.fileName}\` · **Stage:** ${s.stage} · **Signatories:** ${s.signatories}`,
      `- **Method:** ${s.signingMethod} · **Compliance:** ${s.complianceRef}`,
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
