import { formatRevisionMarkdown } from './revisionHistory';

export type RegulatorGroup =
  | 'APRA'
  | 'ASIC / NCCP'
  | 'Banking Code 2025'
  | 'AUSTRAC AML/CTF'
  | 'Privacy & CDR'
  | 'Scams & Payments'
  | 'eConveyancing & State Law'
  | 'AI Governance';

export type ObligationClass =
  | 'Mandatory Law'
  | 'Prudential Standard'
  | 'Industry Code'
  | 'Governance Standard';

export type ImpactedStage = 'Capture' | 'Origination' | 'Fulfillment' | 'Ongoing Servicing';

export interface ComplianceRequirement {
  id: string;
  regulator: RegulatorGroup;
  statuteRef: string;
  obligationClass: ObligationClass;
  title: string;
  requirement: string;
  stages: ImpactedStage[];
  systemControl: string;
  evidenceRequired: string;
  owner: string;
  consequence: string;
  prototypeStatus: 'Demonstrated' | 'Partial' | 'Target Build';
}

export interface Big4ComplianceRow {
  area: string;
  frameworkRef: string;
  cba: string;
  westpac: string;
  nab: string;
  anz: string;
  ericHomeDesign: string;
}

export interface RegulatoryMilestone {
  date: string;
  title: string;
  regulator: string;
  status: 'Active' | 'Effective Dec 2026' | 'Upcoming 2027';
  impact: string;
}

export interface FrameworkGuide {
  regulator: RegulatorGroup;
  fullName: string;
  summary: string;
  whyItMatters: string;
}

export interface HistoricalBankIssue {
  id: string;
  bank: string;
  year: string;
  regulator: string;
  framework: RegulatorGroup;
  title: string;
  whatWentWrong: string;
  outcome: string;
  ericHomeSafeguard: string;
}

export type AlignmentStatus = 'Aligned' | 'Partial' | 'Gap';
export type AlignmentPriority = 'P0' | 'P1' | 'P2';
export type AlignmentEffort = 'Quick Win' | 'Sprint' | 'Production';

export interface PrototypeAlignmentItem {
  regId: string;
  alignment: AlignmentStatus;
  priority: AlignmentPriority;
  effort: AlignmentEffort;
  prototypeWhere: string;
  currentFinding: string;
  suggestedImprovement: string;
}

export const REGULATOR_GROUPS: RegulatorGroup[] = [
  'APRA',
  'ASIC / NCCP',
  'Banking Code 2025',
  'AUSTRAC AML/CTF',
  'Privacy & CDR',
  'Scams & Payments',
  'eConveyancing & State Law',
  'AI Governance',
];

export const FRAMEWORK_GUIDES: FrameworkGuide[] = [
  {
    regulator: 'APRA',
    fullName: 'Australian Prudential Regulation Authority',
    summary: 'Safety and financial stability regulator for Australian banks (ADIs).',
    whyItMatters: 'Sets lending guardrails: ≥3.0% buffer, DTI ≥6x 20% cap, cyber security, climate risk, and executive accountability.',
  },
  {
    regulator: 'ASIC / NCCP',
    fullName: 'Australian Securities & Investments Commission · National Credit Code',
    summary: 'Consumer protection and fair-conduct regulator for credit products.',
    whyItMatters: 'Enforces responsible lending, broker Best Interests Duty, TMDs, comparison rates, hardship SLAs, and fair fees.',
  },
  {
    regulator: 'Banking Code 2025',
    fullName: 'ABA Banking Code of Practice (eff. 28 Feb 2025)',
    summary: 'Enforceable industry rulebook overseen by the BCCC.',
    whyItMatters: 'Sets higher protections for vulnerable customers, family violence, guarantors, and small businesses under $5M debt.',
  },
  {
    regulator: 'AUSTRAC AML/CTF',
    fullName: 'Australian Transaction Reports & Analysis Centre',
    summary: 'Financial crime regulator preventing money laundering and terrorism financing.',
    whyItMatters: 'Requires strict KYC, beneficial-owner checks, source-of-funds proof, and confidential suspicious-matter reports.',
  },
  {
    regulator: 'Privacy & CDR',
    fullName: 'Privacy Act 1988 (OAIC) & Consumer Data Right (ACCC)',
    summary: 'Data privacy, credit reporting, and Open Banking consent rules.',
    whyItMatters: 'Governs credit checks, hardship reporting (FHI), automated-decision disclosures, and deleting consented bank feeds.',
  },
  {
    regulator: 'Scams & Payments',
    fullName: 'Scams Prevention Framework Act 2025 & AP+ Confirmation of Payee',
    summary: 'Anti-scam legislation and payment account name-matching standard.',
    whyItMatters: 'Protects deposit, redraw, and settlement transfers from fraud with pre-payment checks and AFCA dispute pathways.',
  },
  {
    regulator: 'eConveyancing & State Law',
    fullName: 'ARNECC, PEXA, ETA 1999 & 8 State/Territory Duties Acts',
    summary: 'Legal rules for digital property settlements, e-signatures, and taxes.',
    whyItMatters: 'Ensures valid digital mortgages, verified identities, accurate stamp duty, and eligible government deposit schemes.',
  },
  {
    regulator: 'AI Governance',
    fullName: 'Australian AI Safety Standard & Responsible AI Controls',
    summary: 'Guardrails for AI and automated tools inside credit workflows.',
    whyItMatters: 'Ensures human-in-the-loop review, transparent disclosures, override logs, and no black-box auto-declines.',
  },
];

export const HISTORICAL_BANK_ISSUES: HistoricalBankIssue[] = [
  {
    id: 'CASE-01',
    bank: 'CBA (CommBank)',
    year: '2018',
    regulator: 'AUSTRAC',
    framework: 'AUSTRAC AML/CTF',
    title: 'Intelligent Deposit Machine (IDM) & Monitoring Failures',
    whatWentWrong: 'Rolled out cash deposit machines without proper AML/CTF risk assessments, failed to monitor 700,000+ accounts for 3 years, and submitted late threshold and suspicious matter reports.',
    outcome: '$700M civil penalty (+$2.5M legal costs); executive pay cuts and governance overhaul.',
    ericHomeSafeguard: 'Mandatory DVS/biometric KYC, source-of-funds checks, and restricted FinCrime SMR queue built into origination.',
  },
  {
    id: 'CASE-02',
    bank: 'Westpac',
    year: '2020',
    regulator: 'AUSTRAC',
    framework: 'AUSTRAC AML/CTF',
    title: '23 Million AML/CTF Breaches & Unreported IFTIs',
    whatWentWrong: 'Failed to report 19.5M+ international transfers ($11B+), omitted source-of-funds data across correspondent banks, and missed high-risk customer due diligence alerts.',
    outcome: '$1.3B civil penalty — largest corporate penalty in Australian history; CEO departure.',
    ericHomeSafeguard: 'Automated audit trails, foreign/complex fund flags, and ongoing monitoring before settlement approval.',
  },
  {
    id: 'CASE-03',
    bank: 'NAB',
    year: '2018–2020',
    regulator: 'Hayne Royal Commission / ASIC',
    framework: 'ASIC / NCCP',
    title: 'Unlicensed Introducer Home Loan Referral Program',
    whatWentWrong: 'Paid commissions to unlicensed third parties (e.g., gym owners, agents) to refer home loan customers, resulting in weak income/document verification and misconduct risks.',
    outcome: 'Major remediation programs, credit-control overhaul, and tighter broker/introducer rules.',
    ericHomeSafeguard: 'Only accredited ACL/BID brokers logged with 3+ option comparisons and server-side document verification gates.',
  },
  {
    id: 'CASE-04',
    bank: 'Bank of Queensland (BOQ)',
    year: 'May 2023',
    regulator: 'AUSTRAC & APRA',
    framework: 'AUSTRAC AML/CTF',
    title: 'AML/CTF & Risk Governance Control Gaps',
    whatWentWrong: 'Regulator inspections found historical gaps in customer risk assessments, enhanced customer due diligence (ECDD), and broader enterprise risk management.',
    outcome: 'Dual Enforceable Undertakings with AUSTRAC and APRA plus audited Remedial Action Plan.',
    ericHomeSafeguard: 'Unified compliance register mapped to named FAR-style owners, evidence logs, and prototype control status.',
  },
  {
    id: 'CASE-05',
    bank: 'NAB & AFSH Nominees',
    year: 'Aug 2025',
    regulator: 'ASIC / Federal Court',
    framework: 'ASIC / NCCP',
    title: 'Missed Statutory 21-Day Hardship Response Window',
    whatWentWrong: 'Failed to respond to 345 financial hardship applications within the legally required 21-day timeframe between 2018 and 2023.',
    outcome: '$15.5M Federal Court civil penalty for NCC breaches.',
    ericHomeSafeguard: 'Hardship notice workflow (REG-25) with automated 21-day SLA countdowns and single co-borrower routing.',
  },
  {
    id: 'CASE-06',
    bank: 'ANZ',
    year: 'Dec 2025',
    regulator: 'ASIC / Federal Court',
    framework: 'ASIC / NCCP',
    title: 'Hardship, Misleading Rate & Deceased Estate Failures',
    whatWentWrong: 'Systemic failures across hardship notice handling, misleading Online Saver interest representations, and continuing to charge fees on deceased customer accounts.',
    outcome: '$115M+ combined penalties ($40M hardship, $40M Online Saver, $35M deceased estates).',
    ericHomeSafeguard: 'Automated rate/fee parity checks, hardship SLA alerts, and account-status guards on discharge/closure.',
  },
  {
    id: 'CASE-07',
    bank: 'Westpac & Subsidiaries',
    year: 'May 2026',
    regulator: 'ASIC / Federal Court',
    framework: 'ASIC / NCCP',
    title: 'Online Financial Hardship Notice Breakdowns',
    whatWentWrong: 'Failed across nearly 6 years (2015–2023) to respond to hundreds of online hardship notices from vulnerable borrowers (incl. St.George, BankSA & Bank of Melbourne).',
    outcome: '$26M civil penalty ([2026] FCA 651) for systemic operational negligence.',
    ericHomeSafeguard: 'Omnichannel hardship intake tracking with escalation alerts and AFCA escalation notices on decisions.',
  },
  {
    id: 'CASE-08',
    bank: '8 Major AU Lenders',
    year: 'Jul 2026',
    regulator: 'ASIC (Report 837)',
    framework: 'ASIC / NCCP',
    title: 'Unlinked Mortgage Offset Accounts',
    whatWentWrong: 'Manual linking errors and IT gaps left mortgage offset accounts unlinked, causing borrowers to overpay interest. Banks failed to proactively detect 77% of cases.',
    outcome: '$55M+ customer compensation (Sep 2023–Aug 2025) and industry-wide audit remediation.',
    ericHomeSafeguard: 'Automated offset-linkage verification check at fulfillment/split activation plus live repayment audit trail.',
  },
  {
    id: 'CASE-09',
    bank: 'Industry-Wide (Big 4 & Regionals)',
    year: '2019–2025',
    regulator: 'Hayne Royal Commission / ASIC',
    framework: 'Banking Code 2025',
    title: 'Package Fee Discounts Not Applied & Legacy Overcharging',
    whatWentWrong: 'Customers paid annual wealth/package fees without receiving promised home loan rate discounts, waivers, or advertised services across fragmented legacy systems.',
    outcome: 'Billions in cumulative industry refunds and permanent simplification of fee structures.',
    ericHomeSafeguard: 'Single pricing engine calculating package fees, offset entitlements, and comparison rates from one source of truth.',
  },
];

export const PROTOTYPE_ALIGNMENT_AUDIT: PrototypeAlignmentItem[] = [
  {
    regId: 'REG-01',
    alignment: 'Aligned',
    priority: 'P2',
    effort: 'Quick Win',
    prototypeWhere: 'auHomeLoanMath.ts · PolicyControlsView',
    currentFinding: 'Enforces APRA ≥3.0% serviceability buffer, floor rate, and separate streamline refinance buffer toggle with live impact.',
    suggestedImprovement: 'Add an explicit APRA exception-reason capture whenever buffer <3.0% or floor is reduced in policy sandbox.',
  },
  {
    regId: 'REG-02',
    alignment: 'Aligned',
    priority: 'P2',
    effort: 'Quick Win',
    prototypeWhere: 'PortfolioDashboardView · LoanJourney3StageView',
    currentFinding: 'Tracks DTI ≥6x share vs. 20% cap, supports new-build/bridging exemptions, and flags >8x hard ceiling escalation.',
    suggestedImprovement: 'Split the DTI cap chart explicitly into Owner-Occupier (≤20%) and Investor (≤20%) buckets plus ARS 223 CSV export.',
  },
  {
    regId: 'REG-03',
    alignment: 'Aligned',
    priority: 'P2',
    effort: 'Sprint',
    prototypeWhere: 'auHomeLoanMath.ts · BorrowingPowerView',
    currentFinding: 'Applies HEM floor, credit card shading, variable income shading, and desktop AVM estimate checks.',
    suggestedImprovement: 'Show the exact valuation cascade trigger (AVM → Desktop → Full Valuation when LVR >80% or high-risk postcode).',
  },
  {
    regId: 'REG-04',
    alignment: 'Gap',
    priority: 'P2',
    effort: 'Production',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'No operational resilience dashboard, vendor SLA scorecards, or manual fallback queue for PEXA/AVM/CDR outages.',
    suggestedImprovement: 'Add a simulated "Vendor Degraded / Fallback Queue" state in Fulfillment showing manual SLA continuity.',
  },
  {
    regId: 'REG-05',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Production',
    prototypeWhere: 'LoanJourney3StageView · AuthContext',
    currentFinding: 'Demonstrates TFN redaction label (CPS 234 mask) and role-based access in Firestore rules; lacks incident response.',
    suggestedImprovement: 'Add an admin Security & 72h APRA Incident notification checklist for CPS 234 readiness.',
  },
  {
    regId: 'REG-06',
    alignment: 'Aligned',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'BorrowingPowerView · PreApprovalFlowView',
    currentFinding: 'Captures income/expenses, credit commitments, and verification gates before approval decisions.',
    suggestedImprovement: 'Add a "Retiree / Superannuation & Investment Income" option to demonstrate ASIC RG 209 clarity for non-PAYG borrowers.',
  },
  {
    regId: 'REG-07',
    alignment: 'Gap',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'No Broker Best Interests Duty (BID) worksheet or mandatory 3-product comparison record before submission.',
    suggestedImprovement: 'Add a Broker BID step in Origination comparing 3+ products with recorded customer goals and signed recommendation reason.',
  },
  {
    regId: 'REG-08',
    alignment: 'Partial',
    priority: 'P0',
    effort: 'Quick Win',
    prototypeWhere: 'ScenariosPipelineView (line 356)',
    currentFinding: 'Only displays a static "TMD confirmed" text line on pipeline cards; no dynamic eligibility check in product choice.',
    suggestedImprovement: 'Enforce a live TMD eligibility badge/gate in Rates & Splits and 6-Stage Journey (blocking ineligible IO/LVR combinations) + link to TMD PDF.',
  },
  {
    regId: 'REG-09',
    alignment: 'Aligned',
    priority: 'P2',
    effort: 'Quick Win',
    prototypeWhere: 'ProductsComparisonView (line 332)',
    currentFinding: 'Displays calculated comparison rates and the mandatory NCCP comparison rate warning disclaimer.',
    suggestedImprovement: 'Also show the comparison rate warning next to headline rates inside the 6-Stage Home Loan Prototype cards.',
  },
  {
    regId: 'REG-10',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Sprint',
    prototypeWhere: 'auHomeLoanMath.ts · LoanJourney3StageView',
    currentFinding: 'Includes indicative fixed-rate break-cost preview; no versioned contract template registry or ASIC REP 837 offset-linkage check.',
    suggestedImprovement: 'Add an automated "Offset Account Linked" verification step at Fulfillment/Split setup to prevent ASIC Report 837 ($55M+) errors.',
  },
  {
    regId: 'REG-11',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'PortfolioDashboardView · cloudStore.ts',
    currentFinding: 'Declined loans generate an IDR/AFCA dispute rights notice; no complaint intake form or 21d/30d RG 271 SLA clock.',
    suggestedImprovement: 'Add a Complaints / IDR Case drawer in Portfolio with RG 271 countdown timers (21d hardship / 30d standard) and systemic-issue tag.',
  },
  {
    regId: 'REG-12',
    alignment: 'Partial',
    priority: 'P0',
    effort: 'Quick Win',
    prototypeWhere: 'LoanJourney3StageView (line 1552)',
    currentFinding: 'Has a vulnerability/accessibility checkbox routing a specialist note; lacks DFV safe-comms masking or redraw freeze.',
    suggestedImprovement: 'When flagged, add a "Safe Mode (DFV/Financial Abuse)" toggle showing masked portal alerts, private contact redirect, and joint redraw freeze.',
  },
  {
    regId: 'REG-13',
    alignment: 'Gap',
    priority: 'P1',
    effort: 'Sprint',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'Zero guarantor intake UI, independent legal advice (ILA) certificate upload, or substantial-benefit screening.',
    suggestedImprovement: 'Add an optional "Family Guarantor" toggle in Capture/Fulfillment that blocks settlement until meeting log + ILA proof pass.',
  },
  {
    regId: 'REG-14',
    alignment: 'Gap',
    priority: 'P2',
    effort: 'Sprint',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'No group exposure rollup checking whether total small-business/property-backed debt sits below the $5M BCOP 2025 threshold.',
    suggestedImprovement: 'Add a total-group-exposure input for self-employed/trust deals that flags Banking Code 2025 protections when <$5M.',
  },
  {
    regId: 'REG-15',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Sprint',
    prototypeWhere: 'LoanJourney3StageView (line 397)',
    currentFinding: 'References PEP/sanctions checks and document uploads; lacks ≥25% UBO ownership tree and Tranche 2 gatekeeper checklist.',
    suggestedImprovement: 'Add an Entity/Trust UBO (≥25%) ownership step, gift/deposit source-of-funds tag, and Tranche 2 conveyancer verification status.',
  },
  {
    regId: 'REG-16',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'PortfolioDashboardView · cloudStore.ts',
    currentFinding: 'Declined notices explicitly state zero AML/SMR tipping-off; no FinCrime-only locked SMR flag in the UI.',
    suggestedImprovement: 'Add a role-gated "FinCrime SMR Flag" visible only to admin/credit roles and hidden completely from Customer/Broker preview.',
  },
  {
    regId: 'REG-17',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'LoanJourney3StageView · PreApprovalFlowView',
    currentFinding: 'Captures consent checkbox and shows TFN redaction; no privacy notice history or OAIC NDB breach timer.',
    suggestedImprovement: 'Store timestamped privacy & credit-pull consent receipts inside the audit trail with a linkable Privacy Notice preview.',
  },
  {
    regId: 'REG-18',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'LoanJourney3StageView · PreApprovalFlowView',
    currentFinding: 'Simulates CDR bank connect and pre-fill; lacks active consent revocation button and 90-day raw-feed purge log.',
    suggestedImprovement: 'Add a "Manage / Revoke CDR Consent" button beside Connected status showing expiry date and automatic raw-data purge confirmation.',
  },
  {
    regId: 'REG-19',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Sprint',
    prototypeWhere: 'LoanJourney3StageView (CO.4 insurance)',
    currentFinding: 'Demonstrates ad-hoc Building Insurance request (CO.4/CO.7); lacks explicit ARNECC digital VOI safe-harbour status.',
    suggestedImprovement: 'Add a structured PEXA Readiness checklist item for ARNECC VOI Safe Harbour + Client Authorisation Form alongside Title & Insurance.',
  },
  {
    regId: 'REG-20',
    alignment: 'Aligned',
    priority: 'P2',
    effort: 'Quick Win',
    prototypeWhere: 'auHomeLoanMath.ts · BorrowingPowerView',
    currentFinding: 'Calculates progressive stamp duty and FHB concessions across all 8 Australian states and territories.',
    suggestedImprovement: 'Display the effective duty-brackets date/source tag so Product Owners know when state budgets update thresholds.',
  },
  {
    regId: 'REG-21',
    alignment: 'Aligned',
    priority: 'P2',
    effort: 'Quick Win',
    prototypeWhere: 'LoanJourney3StageView · auHomeLoanMath.ts',
    currentFinding: 'Demonstrates 5%/2% deposit scheme LVR waivers, 90-day pre-approval expiry, NAB vs. CBA Rate Lock rules, and $350 discharge fee disclosure.',
    suggestedImprovement: 'Add a one-line notice clarifying that state cooling-off applies to property purchase contracts, not executed loan contracts.',
  },
  {
    regId: 'REG-22',
    alignment: 'Aligned',
    priority: 'P2',
    effort: 'Quick Win',
    prototypeWhere: 'LoanJourney3StageView (OCR & Copilot)',
    currentFinding: 'Shows OCR confidence scores with manual Accept/Override and uses Credit Copilot strictly for drafts—no auto-decline.',
    suggestedImprovement: 'Log every human override reason directly into the Audit Trail with model version ID for APRA/ASIC review.',
  },
  {
    regId: 'REG-23',
    alignment: 'Gap',
    priority: 'P2',
    effort: 'Production',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'No FAR executive accountability register mapping accountable officers to credit policy, IDR, or breach remediation.',
    suggestedImprovement: 'Add an "Accountable Officer (FAR)" owner column in Policy Controls so policy rule changes tie to a named executive.',
  },
  {
    regId: 'REG-24',
    alignment: 'Gap',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'Zero flood, bushfire, coastal hazard screening, or NatHERS green-loan energy efficiency indicator on properties.',
    suggestedImprovement: 'Add a simulated "Property Climate Risk" badge (Low / Elevated Flood-Bushfire) on Valuation that prompts mandatory insurance review + NatHERS discount toggle.',
  },
  {
    regId: 'REG-25',
    alignment: 'Gap',
    priority: 'P0',
    effort: 'Quick Win',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'Zero NCC s.72 hardship notice intake, 21-day SLA countdown, or single co-borrower request flow (NAB $15.5M, ANZ $40M & Westpac $26M fines).',
    suggestedImprovement: 'Add a "Request Hardship (s.72)" workflow in Ongoing Servicing / Portfolio with verbal/written intake, 21-day SLA timer, and independent co-borrower option.',
  },
  {
    regId: 'REG-26',
    alignment: 'Partial',
    priority: 'P1',
    effort: 'Quick Win',
    prototypeWhere: 'LoanJourney3StageView (Close/Discharge)',
    currentFinding: 'Includes discharge/closure workflow and $350 fee disclosure, but does not yet track the 10-business-day turnaround SLA.',
    suggestedImprovement: 'Add a live "10-Business-Day Discharge SLA" tracker badge and elapsed-day alert inside the Close/Discharge flow.',
  },
  {
    regId: 'REG-27',
    alignment: 'Partial',
    priority: 'P0',
    effort: 'Quick Win',
    prototypeWhere: 'LoanJourney3StageView (OCR/AI only)',
    currentFinding: 'Human review exists, but there is no explicit Privacy Act APP 1.7–1.9 Automated Decision-Making disclosure banner at intake (mandatory 10 Dec 2026).',
    suggestedImprovement: 'Add a clear ADM transparency notice beside Consent in Stage 01 listing automated checks (credit rules, OCR, valuation) and right to human review.',
  },
  {
    regId: 'REG-28',
    alignment: 'Gap',
    priority: 'P1',
    effort: 'Sprint',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'No Comprehensive Credit Reporting (CCR) RHI timeline or Financial Hardship Info (FHI) marker with 12-month auto-hide.',
    suggestedImprovement: 'Add an FHI reporting status chip on hardship loans confirming "Temp/Perm flag · Excluded from credit score · Auto-hidden after 12 mo".',
  },
  {
    regId: 'REG-29',
    alignment: 'Gap',
    priority: 'P0',
    effort: 'Sprint',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'Zero Scams Prevention Framework (SPF Act 2025) hold queue, rapid disruption workflow, or scam-specific AFCA dispute routing.',
    suggestedImprovement: 'Add a "Scam Risk Hold / Review" state inside Fulfillment transfers and an AFCA scam escalation link ahead of 1 Jul 2027 code start.',
  },
  {
    regId: 'REG-30',
    alignment: 'Gap',
    priority: 'P0',
    effort: 'Quick Win',
    prototypeWhere: 'Not in prototype',
    currentFinding: 'Zero Confirmation of Payee (CoP) BSB/account name-match check before deposit, redraw, or PEXA payout execution.',
    suggestedImprovement: 'Add a simulated "Confirmation of Payee (CoP) Check" button (Match / Close Match / No Match warning) blocking payouts on mismatch.',
  },
];

export const REGULATORY_TIMELINE: RegulatoryMilestone[] = [
  {
    date: '15 Mar 2024',
    title: 'Financial Accountability Regime (FAR) live for ADIs',
    regulator: 'APRA / ASIC',
    status: 'Active',
    impact: 'Executive accountability statements and deferred remuneration apply to Big 4 home loan leaders (late-2026 streamlining removed key-function register reporting).',
  },
  {
    date: '28 Feb 2025',
    title: 'Banking Code of Practice 2025 commences',
    regulator: 'ABA / BCCC',
    status: 'Active',
    impact: 'Small business threshold lifted from $3M to $5M total debt, expanded vulnerability list (incl. DFV & language), and stricter guarantor rules.',
  },
  {
    date: '1 Feb 2026',
    title: 'APRA DTI ≥6x lending limits activated (APS 220 Att. C)',
    regulator: 'APRA',
    status: 'Active',
    impact: 'Max 20% of new owner-occupier and 20% of new investor loans at DTI ≥6x; new-build dwellings and owner-occupier bridging loans exempt.',
  },
  {
    date: '31 Mar / 1 Jul 2026',
    title: 'AML/CTF Tranche 2 enrolment & live obligations',
    regulator: 'AUSTRAC',
    status: 'Active',
    impact: 'Real estate agents, lawyers, conveyancers, accountants & TCSPs captured; stricter cascading CDD & source-of-funds checks on property transactions.',
  },
  {
    date: '1 Sep 2026',
    title: 'Scams Prevention Framework (SPF) AFCA membership',
    regulator: 'ACCC / ASIC',
    status: 'Active',
    impact: 'Designated banks required to join AFCA for scam dispute resolution ahead of full sector code enforcement.',
  },
  {
    date: '10 Dec 2026',
    title: 'Privacy Act ADM transparency (APP 1.7–1.9)',
    regulator: 'OAIC',
    status: 'Effective Dec 2026',
    impact: 'Privacy policies must disclose AI, ML, and rule-based systems using personal info to make or substantially influence significant decisions (credit, fraud holds).',
  },
  {
    date: '1 Jul 2027',
    title: 'SPF mandatory banking sector code obligations',
    regulator: 'ACCC / AP+',
    status: 'Upcoming 2027',
    impact: 'Full binding Govern/Prevent/Detect/Disrupt/Report/Respond duties, real-time monitoring, scam payment holds & rapid disruption intelligence sharing.',
  },
];

export const BIG4_COMPLIANCE_COMPARISON: Big4ComplianceRow[] = [
  {
    area: 'Family Violence & Safe Support',
    frameworkRef: 'BCOP 2025 · NCCP',
    cba: 'Next Chapter — dedicated DFV & financial abuse team, safe comms, joint-account protections.',
    westpac: 'Priority Assist — specialist safety team, isolated profiles, redraw & coerced-debt support.',
    nab: 'Extra Care — trained vulnerability team, confidential correspondence & liability reviews.',
    anz: 'Financial Difficulty & safe-support team — account separation, coerced-debt & DFV relief.',
    ericHomeDesign: 'Intake vulnerability flag routes to specialist queue, hides alerts from shared portals & supports redraw freeze.',
  },
  {
    area: 'Hardship & Credit Reporting (FHI)',
    frameworkRef: 'NCC s.72 · CR Code',
    cba: 'Formal hardship intake, 21-day assessment target, single co-borrower requests, FHI non-scoring.',
    westpac: 'Online/phone hardship requests, temporary pause/IO variations, FHI hidden after 12 months.',
    nab: 'NAB Assist hardship team, 21-day statutory SLA, structured variations & FHI reporting.',
    anz: 'ANZ Assist hardship assessment, independent co-borrower relief & FHI credit-report protection.',
    ericHomeDesign: 'Structured s.72 notice workflow, 21-day SLA timer, co-borrower split handling & FHI tracking.',
  },
  {
    area: 'Target Market Determinations (DDO)',
    frameworkRef: 'Corps Act s.994A–C · RG 274',
    cba: 'Published product-level TMDs covering standard, fixed, Wealth Package & Digi Home Loan.',
    westpac: 'Public TMDs across Flexi First, Rocket Repay, fixed & investor lending products.',
    nab: 'Public TMDs specifying OO/investor, P&I/IO & distribution triggers for brokers and direct.',
    anz: 'Public TMDs for Standard Variable, Simplicity PLUS, Fixed & ANZ Plus Home Loan.',
    ericHomeDesign: 'Automated TMD eligibility gate on product selection plus complaint-driven review trigger log.',
  },
  {
    area: 'Discharges, Exit Fees & Break Costs',
    frameworkRef: 'NCC · ASIC RG 220',
    cba: 'Early exit fees banned (post-Jul 2011); fixed-rate ERA break costs apply; $350–$400 discharge range.',
    westpac: 'No deferred establishment/exit fees; fixed break costs reflect wholesale rate moves; discharge authority flow.',
    nab: 'No early exit fees; fixed economic cost calc; published discharge fee & FASTRefi support.',
    anz: 'No early exit fees; fixed break costs disclosed upfront; discharge request checklist & tracking.',
    ericHomeDesign: 'Pre-settlement discharge & fixed break-cost estimator, $350 FASTRefi buffer & 10-business-day SLA tracker.',
  },
  {
    area: 'Scams & Confirmation of Payee',
    frameworkRef: 'SPF Act 2025 · AP+ CoP',
    cba: 'NameCheck / CoP name matching, biometric & payment holds, AFCA SPF member (Sep 2026).',
    westpac: 'SaferPay & AP+ CoP account verification, scam call checks, SPF readiness for Jul 2027.',
    nab: 'Payment prompts & AP+ CoP matching, fraud disruption holds, SPF governance framework.',
    anz: 'Confirmation of Payee verification, high-risk transfer delays & AFCA scam dispute pathway.',
    ericHomeDesign: 'CoP BSB/account name-match gate before deposit, redraw, or PEXA funds-to-complete transfers.',
  },
  {
    area: 'Automated Decisions (ADM) Privacy',
    frameworkRef: 'Privacy Act APP 1.7–1.9',
    cba: 'Updated privacy statement detailing automated credit assessment, fraud & scam screening (Dec 2026).',
    westpac: 'Privacy disclosures covering automated scoring, identity checks & behavioral scam alerts.',
    nab: 'Privacy transparency on algorithmic credit assessments, risk checks & review pathways.',
    anz: 'Disclosures on automated decision systems in lending, fraud monitoring & customer review rights.',
    ericHomeDesign: 'Explicit ADM notice at capture; AI OCR/Copilot never auto-decline—human override & model cards enforced.',
  },
  {
    area: 'Guarantors & Substantial Benefit',
    frameworkRef: 'BCOP 2025 · NCC',
    cba: 'Guarantor meeting & independent legal advice (ILA) required before security activation.',
    westpac: 'Face-to-face/verified guarantor discussion, ILA proof & coerced-borrowing screening.',
    nab: 'Mandatory guarantor disclosure pack, cooling-off/review period & ILA certificate check.',
    anz: 'Guarantor safeguards against duress/lack of direct benefit, ILA & release remedies.',
    ericHomeDesign: 'Hard settlement gate blocking guarantor drawdown until meeting log, ILA cert & benefit check pass.',
  },
  {
    area: 'Climate & Physical Collateral Risk',
    frameworkRef: 'APRA CPG 229 · CPS 220',
    cba: 'Geospatial flood/bushfire risk modeling & green home loan incentives (NatHERS/energy efficiency).',
    westpac: 'Portfolio climate scenario mapping, insurance checks & eco-upgrade lending offers.',
    nab: 'Climate transition & physical hazard assessment integrated into credit & property valuations.',
    anz: 'CPG 229 aligned collateral risk monitoring & sustainability-linked residential lending.',
    ericHomeDesign: 'Automated flood/bushfire/coastal hazard flag + mandatory Certificate of Insurance check pre-settlement.',
  },
];

export const COMPLIANCE_REQUIREMENTS: ComplianceRequirement[] = [
  // APRA
  {
    id: 'REG-01',
    regulator: 'APRA',
    statuteRef: 'APRA Buffer Guidance',
    obligationClass: 'Prudential Standard',
    title: '≥3.0% Serviceability Buffer',
    requirement: 'Test loans at product rate + at least 3.0% buffer (exceptions tracked separately under APRA prudence guidance).',
    stages: ['Capture', 'Origination'],
    systemControl: 'Engine enforces max(8.25%, rate + buffer ≥3.0%), with separate 1.0% streamline refinance buffer toggle.',
    evidenceRequired: 'Versioned calc sheet & surplus log.',
    owner: 'CRO / Credit Policy',
    consequence: 'APRA restrictions or capital add-on.',
    prototypeStatus: 'Demonstrated',
  },
  {
    id: 'REG-02',
    regulator: 'APRA',
    statuteRef: 'APS 220 (Att. C) — eff. 1 Feb 2026',
    obligationClass: 'Prudential Standard',
    title: 'DTI ≥6x Cap (20% Max) & Hard Ceiling',
    requirement: 'Active from 1 Feb 2026: cap new Owner-Occupier and Investor loans at DTI ≥6x to 20% each (newly built dwellings & OO bridging loans exempt); escalate or decline above >8x hard ceiling.',
    stages: ['Origination', 'Ongoing Servicing'],
    systemControl: 'Portfolio & DTI Cap dashboard tracks OO/Investor share, exempts new-build/bridging, and flags >8x hard cap.',
    evidenceRequired: 'Quarterly ARS 223 feed, exemption flag & exception log.',
    owner: 'Credit Risk',
    consequence: 'Breach notice & APRA remediation.',
    prototypeStatus: 'Demonstrated',
  },
  {
    id: 'REG-03',
    regulator: 'APRA',
    statuteRef: 'APS 220 & APG 223',
    obligationClass: 'Prudential Standard',
    title: 'Underwriting, HEM & Valuations',
    requirement: 'Apply income shading, HEM floors, card limits & independent property valuations appropriate to LVR and risk.',
    stages: ['Capture', 'Origination'],
    systemControl: 'HEM floor, 3.8% card shading, 80% bonus/rent shading & AVM/desktop/full val cascade.',
    evidenceRequired: 'Credit memo, valuation PDF & rule snapshot.',
    owner: 'Head of Credit',
    consequence: 'Extra supervision & higher capital load.',
    prototypeStatus: 'Demonstrated',
  },
  {
    id: 'REG-04',
    regulator: 'APRA',
    statuteRef: 'CPS 230',
    obligationClass: 'Prudential Standard',
    title: 'Operational Resilience & Vendors',
    requirement: 'Set recovery targets and oversee core, PEXA, AVM, CDR & CoP material service providers.',
    stages: ['Origination', 'Fulfillment', 'Ongoing Servicing'],
    systemControl: 'Sydney/Melbourne DR, retries & manual fallback queues.',
    evidenceRequired: 'BCP drills & vendor SLA scorecards.',
    owner: 'Head of Ops & Tech',
    consequence: 'Board breach & enforceable undertaking.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-05',
    regulator: 'APRA',
    statuteRef: 'CPS 234',
    obligationClass: 'Prudential Standard',
    title: 'Info Security & 72h Breach Notice',
    requirement: 'Protect customer data, test controls & alert APRA within 72h of material incidents.',
    stages: ['Capture', 'Origination', 'Fulfillment', 'Ongoing Servicing'],
    systemControl: 'TLS 1.3, AES-256 KMS, RBAC, log masking & AU SOC.',
    evidenceRequired: 'Annual pen-test & incident playbooks.',
    owner: 'CISO',
    consequence: 'Enforcement action & trust damage.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-23',
    regulator: 'APRA',
    statuteRef: 'FAR Act 2023 (ADIs live 15 Mar 2024)',
    obligationClass: 'Mandatory Law',
    title: 'Financial Accountability Regime (FAR)',
    requirement: 'Assign accountable persons for retail lending, credit risk, IDR & remediation with deferred remuneration (late-2026 streamlining removed key-function register reporting).',
    stages: ['Origination', 'Fulfillment', 'Ongoing Servicing'],
    systemControl: 'Named accountable owner mapped on policy rules, breaches & audit sign-offs.',
    evidenceRequired: 'Accountability statements, maps & breach escalation logs.',
    owner: 'Board / CRO',
    consequence: 'Civil penalties & executive disqualification.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-24',
    regulator: 'APRA',
    statuteRef: 'APRA CPG 229 & CPS 220',
    obligationClass: 'Prudential Standard',
    title: 'Climate & Physical Collateral Risk',
    requirement: 'Assess physical risks (flood, bushfire, coastal erosion) and transition risks (energy efficiency / NatHERS) across residential collateral portfolios.',
    stages: ['Capture', 'Origination', 'Fulfillment'],
    systemControl: 'Geospatial hazard flag triggers valuation review & mandatory building insurance check pre-settlement.',
    evidenceRequired: 'Climate risk score, Certificate of Insurance & green loan rating proof.',
    owner: 'Credit & Sustainability',
    consequence: 'Uninsured collateral loss & prudential scrutiny.',
    prototypeStatus: 'Partial',
  },

  // ASIC / NCCP
  {
    id: 'REG-06',
    regulator: 'ASIC / NCCP',
    statuteRef: 'NCCP Act s.47, 128–133 (RG 209)',
    obligationClass: 'Mandatory Law',
    title: 'Responsible Lending (incl. Retiree Income)',
    requirement: 'Verify income/expenses and confirm the loan is not unsuitable; apply ASIC RG 209 clarity for retirees (superannuation, investment & pension income assessed fairly without unnecessary friction).',
    stages: ['Capture', 'Origination'],
    systemControl: 'Verification gates before account setup; HEM variance & non-PAYG income pathways.',
    evidenceRequired: 'Verified docs & assessment saved 7 yrs.',
    owner: 'Responsible Manager',
    consequence: 'Fines, refunds & ACL suspension.',
    prototypeStatus: 'Demonstrated',
  },
  {
    id: 'REG-07',
    regulator: 'ASIC / NCCP',
    statuteRef: 'NCCP Part 3-5A (RG 273)',
    obligationClass: 'Mandatory Law',
    title: 'Broker Best Interests Duty (BID)',
    requirement: 'Brokers must put the borrower’s goals and interests ahead of commissions and conflicts.',
    stages: ['Capture', 'Origination'],
    systemControl: 'Checklist logging 3+ compared options & selection reason.',
    evidenceRequired: 'Signed BID record & credit proposal.',
    owner: 'Broker Lead',
    consequence: 'Civil penalties & banning orders.',
    prototypeStatus: 'Partial',
  },
  {
    id: 'REG-08',
    regulator: 'ASIC / NCCP',
    statuteRef: 'Corporations Act s.994A–C (RG 274)',
    obligationClass: 'Mandatory Law',
    title: 'Target Market Determinations (DDO / TMD)',
    requirement: 'Publish a public TMD for every home loan product (owner-occupier, investor, fixed, offset, digital) and distribute only to eligible target customers.',
    stages: ['Capture', 'Origination', 'Ongoing Servicing'],
    systemControl: 'TMD eligibility gate on product choice + complaint-triggered review log.',
    evidenceRequired: 'Published TMDs, distribution logs & review triggers.',
    owner: 'Product Owner',
    consequence: 'ASIC stop orders & fines.',
    prototypeStatus: 'Partial',
  },
  {
    id: 'REG-09',
    regulator: 'ASIC / NCCP',
    statuteRef: 'NCCP Regs Part 7',
    obligationClass: 'Mandatory Law',
    title: 'Comparison Rate Display',
    requirement: 'Show $150k/25yr comparison rate & warning whenever quoting home loan interest rates.',
    stages: ['Capture'],
    systemControl: 'Auto-calculated comparison rate + required warning text.',
    evidenceRequired: 'UI compliance & fee parity test.',
    owner: 'Product Owner',
    consequence: 'Infringement notices.',
    prototypeStatus: 'Demonstrated',
  },
  {
    id: 'REG-10',
    regulator: 'ASIC / NCCP',
    statuteRef: 'NCCP s.47(1)(a), UCT & RG 220',
    obligationClass: 'Mandatory Law',
    title: 'Fair Terms, Early Exit Fee Ban & Break Costs',
    requirement: 'Remove unfair contract terms; ban early exit/deferred establishment fees on residential loans post-1 Jul 2011; limit fixed-rate break costs strictly to wholesale funding loss.',
    stages: ['Fulfillment', 'Ongoing Servicing'],
    systemControl: 'Legal-approved templates + transparent fixed-rate break-cost estimator.',
    evidenceRequired: 'Legal sign-off, fee schedule & Offer Letter archive.',
    owner: 'General Counsel',
    consequence: 'Voided clauses & civil penalties.',
    prototypeStatus: 'Partial',
  },
  {
    id: 'REG-11',
    regulator: 'ASIC / NCCP',
    statuteRef: 'ASIC RG 271 & AFCA',
    obligationClass: 'Mandatory Law',
    title: 'Disputes (IDR) & AFCA Rights',
    requirement: 'Resolve complaints within strict RG 271 caps (21d hardship / 30d standard), track systemic issues & show AFCA escalation rights.',
    stages: ['Fulfillment', 'Ongoing Servicing'],
    systemControl: 'AFCA notice on contracts/declines + SLA case timers.',
    evidenceRequired: 'IDR register, systemic issue log & ASIC half-yearly report.',
    owner: 'Customer Care',
    consequence: 'Binding AFCA rulings & ASIC breach.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-25',
    regulator: 'ASIC / NCCP',
    statuteRef: 'National Credit Code s.72',
    obligationClass: 'Mandatory Law',
    title: 'Hardship Notice & Single Co-Borrower Rights',
    requirement: 'Accept verbal or written hardship notices, allow 21d to request info/decide, and enable one co-borrower to request relief independently.',
    stages: ['Ongoing Servicing'],
    systemControl: 'Hardship intake queue with 21d SLA countdown, independent co-borrower case flag & written decision letter.',
    evidenceRequired: 'Hardship notice timestamp, variation terms & AFCA notice.',
    owner: 'Hardship & Collections',
    consequence: 'Unenforceable default notices & AFCA compensation.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-26',
    regulator: 'ASIC / NCCP',
    statuteRef: 'ACCC / Industry Discharge Standard',
    obligationClass: 'Industry Code',
    title: '10-Business-Day Discharge Benchmark',
    requirement: 'Target completing valid mortgage discharge authorities within 10 business days to prevent refinance/sale settlement delays.',
    stages: ['Fulfillment', 'Ongoing Servicing'],
    systemControl: 'Discharge request tracker with 10-business-day SLA clock & transparent $350 fee disclosure.',
    evidenceRequired: 'Signed discharge authority & release timestamp log.',
    owner: 'Settlements & Retention',
    consequence: 'ACCC/ASIC scrutiny & customer delay compensation.',
    prototypeStatus: 'Demonstrated',
  },

  // Banking Code of Practice 2025
  {
    id: 'REG-12',
    regulator: 'Banking Code 2025',
    statuteRef: 'Banking Code (eff. 28 Feb 2025)',
    obligationClass: 'Industry Code',
    title: 'Vulnerability, Family Violence & Safe Comms',
    requirement: 'Support vulnerable customers (medical, language, remote, DFV/financial abuse) via trained safe teams, isolated comms channels, redraw freezes & coerced-debt reviews.',
    stages: ['Capture', 'Origination', 'Ongoing Servicing'],
    systemControl: 'Vulnerability flag routes deals to specialist support queue, masks alerts on shared portals & enables redraw freeze.',
    evidenceRequired: 'Training records, safe-comms logs & DFV escalation audit.',
    owner: 'Retail Banking',
    consequence: 'BCCC sanctions & remediation.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-13',
    regulator: 'Banking Code 2025',
    statuteRef: 'Banking Code 2025 & NCC',
    obligationClass: 'Industry Code',
    title: 'Guarantor Meetings, ILA & Substantial Benefit',
    requirement: 'Meet guarantors before signing with independent legal advice (ILA); verify co-borrowers/guarantors receive substantial benefit and are free from coercion.',
    stages: ['Origination', 'Fulfillment', 'Ongoing Servicing'],
    systemControl: 'Block settlement without guarantor meeting log, ILA cert & substantial-benefit attestation.',
    evidenceRequired: 'Meeting log, ILA cert & coercion screening notes.',
    owner: 'Credit & Settlements',
    consequence: 'Unenforceable guarantee & contract unwind.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-14',
    regulator: 'Banking Code 2025',
    statuteRef: 'Banking Code 2025',
    obligationClass: 'Industry Code',
    title: 'Small Business <$5M & Fair Conduct Duty',
    requirement: 'Apply Code protections when total group debt (incl. undrawn & new) is under $5M (up from $3M) and deliver services efficiently, honestly & fairly.',
    stages: ['Capture', 'Origination', 'Ongoing Servicing'],
    systemControl: 'Group exposure rollup flags eligible small-business & property-backed loans.',
    evidenceRequired: 'Group exposure sheet at approval.',
    owner: 'Credit Risk',
    consequence: 'Code breach & AFCA payouts.',
    prototypeStatus: 'Target Build',
  },

  // AUSTRAC AML/CTF
  {
    id: 'REG-15',
    regulator: 'AUSTRAC AML/CTF',
    statuteRef: 'AML/CTF Amendment Act 2024 & Tranche 2',
    obligationClass: 'Mandatory Law',
    title: 'KYC, Tranche 2 Ecosystem & Source of Funds',
    requirement: 'Verify IDs, ≥25% UBOs, PEP/sanctions & deposit sources; align with Tranche 2 obligations live 1 Jul 2026 (real estate agents, conveyancers, lawyers, accountants, TCSPs).',
    stages: ['Capture', 'Origination'],
    systemControl: 'DVS KYC gate, biometric liveness check, PEP/sanctions screening & trust/company ownership tree.',
    evidenceRequired: 'DVS token, screening log & gift/deposit proof.',
    owner: 'AML/CTF Officer',
    consequence: 'Major AUSTRAC civil penalties.',
    prototypeStatus: 'Partial',
  },
  {
    id: 'REG-16',
    regulator: 'AUSTRAC AML/CTF',
    statuteRef: 'AML/CTF s.41 & s.123',
    obligationClass: 'Mandatory Law',
    title: 'SMR Reporting (No Tipping-Off)',
    requirement: 'Report fraud/AML suspicions to AUSTRAC promptly; never tip off the customer or external broker.',
    stages: ['Origination', 'Fulfillment'],
    systemControl: 'Lock SMR flags inside FinCrime role — hidden from customer & broker portals.',
    evidenceRequired: 'Restricted SMR vault & training logs.',
    owner: 'FinCrime Squad',
    consequence: 'Criminal charges & heavy fines.',
    prototypeStatus: 'Target Build',
  },

  // Privacy & CDR
  {
    id: 'REG-17',
    regulator: 'Privacy & CDR',
    statuteRef: 'Privacy Act 1988 & NDB',
    obligationClass: 'Mandatory Law',
    title: 'Privacy Notice, Credit Consent & NDB',
    requirement: 'Provide privacy notices, capture consent before credit pulls, redact TFNs & report eligible data breaches to OAIC.',
    stages: ['Capture', 'Origination', 'Ongoing Servicing'],
    systemControl: 'Timestamped consent gate, PII masking & TFN redaction.',
    evidenceRequired: 'Consent log & NDB records.',
    owner: 'Privacy Officer',
    consequence: 'OAIC fines & enforceable undertakings.',
    prototypeStatus: 'Partial',
  },
  {
    id: 'REG-27',
    regulator: 'Privacy & CDR',
    statuteRef: 'Privacy Act APP 1.7–1.9 (eff. 10 Dec 2026)',
    obligationClass: 'Mandatory Law',
    title: 'Automated Decision-Making (ADM) Disclosure',
    requirement: 'Mandatory from 10 Dec 2026: disclose in privacy policies any AI, ML, or rule-based program using personal info to make or substantially influence significant decisions (credit, fraud, scam freezes).',
    stages: ['Capture', 'Origination', 'Ongoing Servicing'],
    systemControl: 'Plain-language ADM disclosure banner at intake + audit record of automated vs. human credit steps.',
    evidenceRequired: 'Updated privacy policy, ADM inventory & customer disclosure receipts.',
    owner: 'Privacy Officer / Head of AI',
    consequence: 'OAIC regulatory action & APP breach.',
    prototypeStatus: 'Partial',
  },
  {
    id: 'REG-28',
    regulator: 'Privacy & CDR',
    statuteRef: 'Privacy (CR Code) — CCR & FHI',
    obligationClass: 'Mandatory Law',
    title: 'Comprehensive Credit Reporting & FHI',
    requirement: 'Report repayment history (RHI) accurately; tag formal hardship arrangements as FHI (temporary vs. permanent), exclude FHI from credit scores & hide after 12 months.',
    stages: ['Origination', 'Ongoing Servicing'],
    systemControl: 'CRB reporting adapter flags FHI separately from missed payments and sets 12-month purge schedule.',
    evidenceRequired: 'Monthly CCR feed reconciliation & FHI accuracy audit.',
    owner: 'Credit Operations',
    consequence: 'OAIC/AFCA remediation & incorrect credit files.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-18',
    regulator: 'Privacy & CDR',
    statuteRef: 'CDR Rules',
    obligationClass: 'Mandatory Law',
    title: 'Open Banking Consent & Purge',
    requirement: 'Host CDR data in Australia, allow instant revocation & purge raw feeds once no longer required.',
    stages: ['Capture', 'Origination'],
    systemControl: 'FAPI 1.0 mTLS adapter + auto 90-day raw feed purge.',
    evidenceRequired: 'Consent receipts & deletion logs.',
    owner: 'Data & CDR Squad',
    consequence: 'ACCC fines & lost ADR status.',
    prototypeStatus: 'Partial',
  },

  // Scams & Payments
  {
    id: 'REG-29',
    regulator: 'Scams & Payments',
    statuteRef: 'SPF Act 2025 (CCA Part IVF)',
    obligationClass: 'Mandatory Law',
    title: 'Scams Prevention Framework (SPF) & AFCA',
    requirement: 'Comply with Govern/Prevent/Detect/Disrupt/Report/Respond duties; AFCA membership active from 1 Sep 2026 ahead of mandatory banking sector code obligations starting 1 Jul 2027.',
    stages: ['Capture', 'Fulfillment', 'Ongoing Servicing'],
    systemControl: 'Scam risk hold queue, rapid disruption alert workflow & AFCA dispute routing.',
    evidenceRequired: 'SPF governance report, disruption SLA log & AFCA membership proof.',
    owner: 'Fraud & Scams Lead',
    consequence: 'Heavy statutory penalties & victim redress.',
    prototypeStatus: 'Target Build',
  },
  {
    id: 'REG-30',
    regulator: 'Scams & Payments',
    statuteRef: 'AP+ Confirmation of Payee (CoP)',
    obligationClass: 'Industry Code',
    title: 'Confirmation of Payee Name-Match Check',
    requirement: 'Verify account name, BSB & number match before executing property deposits, redraws, or settlement payouts to prevent APP & BEC fraud.',
    stages: ['Fulfillment', 'Ongoing Servicing'],
    systemControl: 'CoP match/close-match/no-match gate blocks payout on mismatch pending manual callback verification.',
    evidenceRequired: 'CoP verification receipt & callback log.',
    owner: 'Payments & Settlements',
    consequence: 'Preventable settlement fraud & reimbursement loss.',
    prototypeStatus: 'Target Build',
  },

  // eConveyancing & State Law
  {
    id: 'REG-19',
    regulator: 'eConveyancing & State Law',
    statuteRef: 'ARNECC MPR & PEXA',
    obligationClass: 'Mandatory Law',
    title: 'PEXA VOI & Digital Title',
    requirement: 'Follow electronic VOI safe-harbour, client authorisation & mortgage lodgement rules under ARNECC MOR/Participation Rules.',
    stages: ['Fulfillment'],
    systemControl: 'PEXA checklist for VOI, signed mortgage, title & insurance.',
    evidenceRequired: 'Signed mortgage & PEXA statement.',
    owner: 'Settlements Lead',
    consequence: 'Delayed settlement or PEXA block.',
    prototypeStatus: 'Demonstrated',
  },
  {
    id: 'REG-20',
    regulator: 'eConveyancing & State Law',
    statuteRef: 'Duties Acts (8 States/Territories)',
    obligationClass: 'Mandatory Law',
    title: 'Stamp Duty & FHB Concessions',
    requirement: 'Collect exact duty, reg fees & FHB rebates across all 8 jurisdictions.',
    stages: ['Capture', 'Fulfillment'],
    systemControl: 'State-specific progressive brackets & settlement ledger.',
    evidenceRequired: 'SRO notice & funds-to-complete sheet.',
    owner: 'Product & Settlements',
    consequence: 'Settlement shortfall & penalties.',
    prototypeStatus: 'Demonstrated',
  },
  {
    id: 'REG-21',
    regulator: 'eConveyancing & State Law',
    statuteRef: 'Housing Australia & ETA 1999',
    obligationClass: 'Mandatory Law',
    title: '5% & 2% Deposit Schemes, Rate Lock & e-Sign',
    requirement: 'Enforce 5% Deposit Scheme & 2% Single-Parent LMI waiver caps, 90-day pre-approval expiry, clear Rate Lock policy disclosure (NAB 0.15% lower-of vs. CBA $750 flat + Contract gate), $350 discharge fee disclosure & valid ETA 1999 e-sign consent. Note: property purchase contracts carry state cooling-off, not executed loan contracts.',
    stages: ['Capture', 'Fulfillment'],
    systemControl: 'Scheme toggles (≤95% / ≤98% LVR waiver), NAB/CBA Rate Lock cert & e-sign audit trail.',
    evidenceRequired: 'Scheme reservation, Rate Lock certificate & e-sign cert.',
    owner: 'Product Owner',
    consequence: 'Uninsured >80% LVR exposure or fee disclosure breach.',
    prototypeStatus: 'Demonstrated',
  },

  // AI Governance
  {
    id: 'REG-22',
    regulator: 'AI Governance',
    statuteRef: 'AU AI Safety Standard & APP 1.7–1.9',
    obligationClass: 'Governance Standard',
    title: 'Human Review & AI Transparency',
    requirement: 'Never auto-decline solely with AI; require human checks, keep audit logs & disclose automated assistance per APP 1.7–1.9.',
    stages: ['Capture', 'Origination'],
    systemControl: 'OCR confidence + manual Accept/Override; Copilot drafts only.',
    evidenceRequired: 'Model card, accuracy log & human overrides.',
    owner: 'Head of AI',
    consequence: 'Audit breaches & NCCP/OAIC disputes.',
    prototypeStatus: 'Demonstrated',
  },
];

export function generateComplianceMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — AU Compliance & Legal Register',
    '',
    `> **${COMPLIANCE_REQUIREMENTS.length} key obligations** grouped across **${REGULATOR_GROUPS.length} Australian frameworks**, updated with 2025–2027 regulatory reforms and Big 4 AU bank public compliance practices.`,
    '> *Guide only — General Counsel and CRO sign off final compliance before launch.*',
    '',
    '## Summary',
    '',
    '| Framework | Total | Demonstrated | Partial | Target Build |',
    '| :--- | :---: | :---: | :---: | :---: |',
  ];

  for (const reg of REGULATOR_GROUPS) {
    const items = COMPLIANCE_REQUIREMENTS.filter((r) => r.regulator === reg);
    lines.push(
      `| ${reg} | ${items.length} | ${items.filter((i) => i.prototypeStatus === 'Demonstrated').length} | ${items.filter((i) => i.prototypeStatus === 'Partial').length} | ${items.filter((i) => i.prototypeStatus === 'Target Build').length} |`
    );
  }

  lines.push('', '## Framework Guide (What Each Framework Means)', '');
  lines.push('| Framework | Full Name | Short Description | Why It Matters for Home Loans |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const fg of FRAMEWORK_GUIDES) {
    lines.push(`| **${fg.regulator}** | ${fg.fullName} | ${fg.summary} | ${fg.whyItMatters} |`);
  }

  lines.push('', '## Historical AU Bank Non-Compliance & Enforcement Cases', '');
  lines.push('| Case | Bank(s) | Year / Regulator | Issue Summary | Penalty / Outcome | Eric Home Safeguard |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const c of HISTORICAL_BANK_ISSUES) {
    lines.push(`| ${c.id} | **${c.bank}** | ${c.year} · ${c.regulator} | **${c.title}** — ${c.whatWentWrong} | ${c.outcome} | ${c.ericHomeSafeguard} |`);
  }

  lines.push('', '## Key 2024–2027 Australian Regulatory Timeline', '');
  lines.push('| Effective Date | Milestone | Regulator | Status | Key Impact |');
  lines.push('| :--- | :--- | :--- | :---: | :--- |');
  for (const m of REGULATORY_TIMELINE) {
    lines.push(`| ${m.date} | **${m.title}** | ${m.regulator} | ${m.status} | ${m.impact} |`);
  }

  lines.push('', '## Big 4 AU Bank Public Compliance Matrix', '');
  lines.push('| Compliance Area | CBA (CommBank) | Westpac | NAB | ANZ | Eric Home Design |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const row of BIG4_COMPLIANCE_COMPARISON) {
    lines.push(`| **${row.area}** *(${row.frameworkRef})* | ${row.cba} | ${row.westpac} | ${row.nab} | ${row.anz} | ${row.ericHomeDesign} |`);
  }

  lines.push('', '## Prototype Alignment & Gap Tracker', '');
  const alignedCount = PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Aligned').length;
  const partialCount = PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Partial').length;
  const gapCount = PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Gap').length;
  lines.push(`> **Audit Summary:** ${alignedCount} Aligned · ${partialCount} Partial · ${gapCount} Gap (out of ${PROTOTYPE_ALIGNMENT_AUDIT.length} AU obligations).`, '');
  lines.push('| ID | Status | Priority | Effort | Where in Prototype | Current Finding | Suggested Improvement |');
  lines.push('| :--- | :---: | :---: | :---: | :--- | :--- | :--- |');
  for (const a of PROTOTYPE_ALIGNMENT_AUDIT) {
    lines.push(`| ${a.regId} | **${a.alignment}** | ${a.priority} | ${a.effort} | ${a.prototypeWhere} | ${a.currentFinding} | ${a.suggestedImprovement} |`);
  }

  lines.push('', '## Obligations by Framework', '');

  for (const reg of REGULATOR_GROUPS) {
    const items = COMPLIANCE_REQUIREMENTS.filter((r) => r.regulator === reg);
    lines.push(`### ${reg}`, '');
    lines.push('| ID | Rule / Obligation | Requirement | System Control | Owner | Status |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :---: |');
    for (const r of items) {
      lines.push(`| ${r.id} | **${r.title}** *(${r.statuteRef})* | ${r.requirement} | ${r.systemControl} | ${r.owner} | ${r.prototypeStatus} |`);
    }
    lines.push('');
  }

  lines.push(formatRevisionMarkdown('compliance'));
  return lines.join('\n');
}
