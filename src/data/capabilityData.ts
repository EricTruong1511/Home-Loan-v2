import { formatRevisionMarkdown } from './revisionHistory';

export type L1Stage =
  | 'Explore'
  | 'Apply'
  | 'Assess & Verify'
  | 'Setup & Get'
  | 'Manage'
  | 'Close';

export type CapBand = 'Business' | 'Shared';

export type CapFamily = 'E' | 'A' | 'AV' | 'S' | 'CO' | 'C';

export type CapScope = 'In Scope' | 'Out of Scope';

export interface ExperienceCapability {
  id: string;
  stage: L1Stage;
  name: string;
  shortNote: string;
}

export interface CrossStageSpan {
  id: string;
  name: string;
  stages: L1Stage[];
  shortNote: string;
}

export interface L2GroupMeta {
  id: string;
  name: string;
  band: CapBand;
  highlighted?: boolean;
  shortNote: string;
}

export interface CapabilityL3 {
  key: string; // unique React key
  code: string; // e.g., E.1, A.12, AV.10, S.7, CO.4, C.1
  name: string;
  family: CapFamily;
  l2GroupId: string;
  l2Group: string;
  stages: L1Stage[]; // L1 stages where this capability appears
  primaryStage: L1Stage | 'Shared';
  band: CapBand;
  scope: CapScope;
  shortNote: string;
}

export const L1_STAGES: Array<{
  id: L1Stage;
  label: string;
  shortGoal: string;
  scopeNote: string;
  headerBg: string;
  inScopeCore: boolean;
}> = [
  {
    id: 'Explore',
    label: 'Explore',
    shortGoal: 'Check borrowing power & options',
    scopeNote: 'In scope',
    headerBg: 'bg-[#2563EB]',
    inScopeCore: true,
  },
  {
    id: 'Apply',
    label: 'Apply',
    shortGoal: 'Submit deal, docs & consents',
    scopeNote: 'In scope',
    headerBg: 'bg-[#4F46E5]',
    inScopeCore: true,
  },
  {
    id: 'Assess & Verify',
    label: 'Assess & Verify',
    shortGoal: 'Verify facts, risk & issue offer',
    scopeNote: 'In scope',
    headerBg: 'bg-[#7C3AED]',
    inScopeCore: true,
  },
  {
    id: 'Setup & Get',
    label: 'Setup & Get',
    shortGoal: 'Open accounts, settle & fund',
    scopeNote: 'In scope',
    headerBg: 'bg-[#0D9488]',
    inScopeCore: true,
  },
  {
    id: 'Manage',
    label: 'Manage',
    shortGoal: 'Track, adjust & support loan',
    scopeNote: 'Experience only (core out of scope)',
    headerBg: 'bg-[#D97706]',
    inScopeCore: false,
  },
  {
    id: 'Close',
    label: 'Close',
    shortGoal: 'Discharge or pay out loan',
    scopeNote: 'Out of initial scope',
    headerBg: 'bg-[#64748B]',
    inScopeCore: false,
  },
];

export const CROSS_STAGE_SPANS: CrossStageSpan[] = [
  {
    id: 'span-self-service',
    name: 'Empowered through self-service',
    stages: ['Explore', 'Apply', 'Assess & Verify', 'Setup & Get'],
    shortNote: 'Guided tools for customers, brokers & bankers from start to settlement.',
  },
  {
    id: 'span-tracking',
    name: 'Transparent Tracking',
    stages: ['Assess & Verify', 'Setup & Get'],
    shortNote: 'Live milestone updates and clear next steps through approval & settlement.',
  },
  {
    id: 'span-portfolio',
    name: 'Home Loan Portfolio Space',
    stages: ['Manage', 'Close'],
    shortNote: 'Single view for repayments, milestones, changes, and closure.',
  },
];

export const EXPERIENCE_CAPABILITIES: ExperienceCapability[] = [
  // Explore (10)
  { id: 'EXP-E1', stage: 'Explore', name: 'Understand Affordability', shortNote: 'Quick borrowing power estimate.' },
  { id: 'EXP-E2', stage: 'Explore', name: 'Market Research', shortNote: 'Suburb prices & market trends.' },
  { id: 'EXP-E3', stage: 'Explore', name: 'Transparency to Brokers', shortNote: 'Clear policy & SLA guidance.' },
  { id: 'EXP-E4', stage: 'Explore', name: 'Scenario Exploration', shortNote: 'Compare deposit & split options.' },
  { id: 'EXP-E5', stage: 'Explore', name: 'Explore Home Loan Options', shortNote: 'Browse fixed, variable & offset.' },
  { id: 'EXP-E6', stage: 'Explore', name: 'Digital Support', shortNote: 'Chat & guided help online.' },
  { id: 'EXP-E7', stage: 'Explore', name: 'Needs Assessment', shortNote: 'Match loan features to goals.' },
  { id: 'EXP-E8', stage: 'Explore', name: 'Upfront Transparent Pricing', shortNote: 'Real rates & fees before apply.' },
  { id: 'EXP-E9', stage: 'Explore', name: 'Appointment Preparation', shortNote: 'Simple doc checklist pre-meeting.' },
  { id: 'EXP-E10', stage: 'Explore', name: 'Integrated Serviceability', shortNote: 'Live stress-test inside journey.' },

  // Apply (6)
  { id: 'EXP-A1', stage: 'Apply', name: 'Instant Conditional Approval', shortNote: 'Fast indicative yes on clean deals.' },
  { id: 'EXP-A2', stage: 'Apply', name: 'Managing Documents & Info', shortNote: 'Upload once with smart checklist.' },
  { id: 'EXP-A3', stage: 'Apply', name: 'Pre-Filled Data', shortNote: 'Reuse CIS & Open Banking info.' },
  { id: 'EXP-A4', stage: 'Apply', name: 'Upfront Consents', shortNote: 'Privacy, credit & CDR in one go.' },
  { id: 'EXP-A5', stage: 'Apply', name: 'Transition to Apply', shortNote: 'Carry scenarios straight into apply.' },
  { id: 'EXP-A6', stage: 'Apply', name: 'Complex Deal Support', shortNote: 'Multi-split & multi-security help.' },

  // Assess & Verify (6)
  { id: 'EXP-V1', stage: 'Assess & Verify', name: 'In-line Verification', shortNote: 'Check facts as data comes in.' },
  { id: 'EXP-V2', stage: 'Assess & Verify', name: 'Verification Service', shortNote: 'Automated ID, income & debt checks.' },
  { id: 'EXP-V3', stage: 'Assess & Verify', name: 'Auto Notifications', shortNote: 'Instant alerts on updates or gaps.' },
  { id: 'EXP-V4', stage: 'Assess & Verify', name: 'Regeneration of Documents', shortNote: 'Refresh contracts fast on changes.' },
  { id: 'EXP-V5', stage: 'Assess & Verify', name: 'Unconditional Approval', shortNote: 'Clear final green-light notice.' },
  { id: 'EXP-V6', stage: 'Assess & Verify', name: 'Generate and Send Offer', shortNote: 'Digital offer ready to e-sign.' },

  // Setup & Get (9)
  { id: 'EXP-S1', stage: 'Setup & Get', name: 'Offer Acceptance', shortNote: 'Sign loan offer online.' },
  { id: 'EXP-S2', stage: 'Setup & Get', name: 'Loan Account Creation', shortNote: 'Open split & offset accounts.' },
  { id: 'EXP-S3', stage: 'Setup & Get', name: 'Manage Settlement', shortNote: 'Coordinate parties in one place.' },
  { id: 'EXP-S4', stage: 'Setup & Get', name: 'Book Settlement', shortNote: 'Lock date & PEXA slot.' },
  { id: 'EXP-S5', stage: 'Setup & Get', name: 'Pre Settlement Checks', shortNote: 'Verify insurance, LMI & docs.' },
  { id: 'EXP-S6', stage: 'Setup & Get', name: 'Stress Free Settlement', shortNote: 'Simple countdown to keys.' },
  { id: 'EXP-S7', stage: 'Setup & Get', name: 'Collateral Update', shortNote: 'Confirm title & mortgage link.' },
  { id: 'EXP-S8', stage: 'Setup & Get', name: 'Execute Drawdown & Funding', shortNote: 'Release funds via RTGS / PEXA.' },
  { id: 'EXP-S9', stage: 'Setup & Get', name: 'Management & Reg Reporting', shortNote: 'Feed APRA & audit ledgers.' },

  // Manage (8 — cleaned & brand-neutral)
  { id: 'EXP-M1', stage: 'Manage', name: 'Smart Insights', shortNote: 'Offset, equity & rate-saving tips.' },
  { id: 'EXP-M2', stage: 'Manage', name: 'Proactive Notifications', shortNote: 'Fixed-expiry & repayment reminders.' },
  { id: 'EXP-M3', stage: 'Manage', name: 'Yearly "Wrapped" Summary', shortNote: 'Annual interest & payoff recap.' },
  { id: 'EXP-M4', stage: 'Manage', name: 'Customer Rewards', shortNote: 'Homeowner perks & partner offers.' },
  { id: 'EXP-M5', stage: 'Manage', name: 'Celebrate Milestones', shortNote: 'Mark equity & payoff wins.' },
  { id: 'EXP-M6', stage: 'Manage', name: 'Simple Changes', shortNote: 'Switch splits, offset or repayments.' },
  { id: 'EXP-M7', stage: 'Manage', name: 'Vulnerable / Hardship', shortNote: 'Easy, respectful support access.' },
  { id: 'EXP-M8', stage: 'Manage', name: 'Investing in Investors', shortNote: 'Portfolio tools for rental owners.' },
];

export const L2_GROUPS: L2GroupMeta[] = [
  // Core origination / lifecycle L2 groups
  { id: 'grp-applicant', name: 'Applicant & Product Verification', band: 'Business', shortNote: 'Intake, needs, pricing, consents & product checks.' },
  { id: 'grp-credit', name: 'Credit Assessment & Policy Waiver', band: 'Business', shortNote: 'Serviceability, auto-decision, fraud & waivers.' },
  { id: 'grp-financial', name: 'Financial Verification', band: 'Business', shortNote: 'Capture & verify income, expenses, assets & debts.' },
  { id: 'grp-3rdparty', name: '3rd Party Lodgement', band: 'Business', shortNote: 'Broker & external party submission handling.' },
  { id: 'grp-inbound', name: 'Inbound Documents', band: 'Business', shortNote: 'Classify and index uploaded customer docs.' },
  { id: 'grp-collateral', name: 'Collateral Verification (inc. LMI)', band: 'Business', shortNote: 'Property details, valuations, LMI & security links.' },
  { id: 'grp-setup', name: 'Account Setup & Drawdown (inc. Fees)', band: 'Business', shortNote: 'Open accounts, fees, LMI policy & fund release.' },
  { id: 'grp-outbound', name: 'Outbound Documents & Notifications', band: 'Business', highlighted: true, shortNote: 'Key focus: offers, executed docs, ad-hoc requests & alerts.' },
  { id: 'grp-settlement', name: 'Settlements', band: 'Business', shortNote: 'Funds table, security in order, settle & commission.' },

  // Shared / Platform L2 groups
  { id: 'grp-data', name: 'Data Management & Reporting', band: 'Shared', shortNote: 'Business & product performance reporting.' },
  { id: 'grp-sre', name: 'Smart Requirement Engine (SRE)', band: 'Shared', shortNote: 'Rules studio & dynamic doc/task checklists.' },
  { id: 'grp-common', name: 'Common Capabilities', band: 'Shared', shortNote: 'Reusable workflow, draft, AI & exception tools.' },
  { id: 'grp-enterprise', name: 'Other Enterprise Capabilities', band: 'Shared', shortNote: 'Shared onboarding, calculators & appointment tools.' },
];

export const CAPABILITIES_L3: CapabilityL3[] = [
  // 1. Applicant & Product Verification
  { key: 'E.1', code: 'E.1', name: 'Capture Applicant Details', family: 'E', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Explore', 'Apply'], primaryStage: 'Explore', band: 'Business', scope: 'In Scope', shortNote: 'Collect core personal & joint applicant info.' },
  { key: 'E.2', code: 'E.2', name: 'Perform Customer Needs Analysis', family: 'E', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Explore', 'Apply'], primaryStage: 'Explore', band: 'Business', scope: 'In Scope', shortNote: 'Record borrower goals & loan requirements.' },
  { key: 'E.4', code: 'E.4', name: 'Generate Pricing Request', family: 'E', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Explore', 'Apply'], primaryStage: 'Explore', band: 'Business', scope: 'In Scope', shortNote: 'Produce indicative rate & fee quote.' },
  { key: 'A.1', code: 'A.1', name: 'Create Home Loan Application', family: 'A', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Open a new application record.' },
  { key: 'A.4', code: 'A.4', name: 'Perform Pricing Escalation', family: 'A', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Route discretionary discount requests.' },
  { key: 'A.8', code: 'A.8', name: 'Facilitate Customer Updates', family: 'A', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Update contact, ID or deal details cleanly.' },
  { key: 'A.10', code: 'A.10', name: 'Capture Compliance Consent', family: 'A', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Log privacy, credit bureau & CDR consents.' },
  { key: 'A.11', code: 'A.11', name: 'Perform Product Eligibility', family: 'A', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Check product & TMD fit upfront.' },
  { key: 'A.12', code: 'A.12', name: 'Retrieve / Capture Product Selection', family: 'A', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Save chosen products & split ratios.' },
  { key: 'E.3-AV', code: 'E.3', name: 'Perform Customer Onboarding', family: 'E', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Onboard new-to-bank borrowers & CIS profile.' },
  { key: 'AV.7', code: 'AV.7', name: 'Perform Product Verification', family: 'AV', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Confirm loan terms match policy & TMD.' },
  { key: 'AV.8', code: 'AV.8', name: 'Perform Consent / Compliance Verification', family: 'AV', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Verify NCCP, privacy & BID records.' },
  { key: 'AV.9', code: 'AV.9', name: 'Generate Commission Quote', family: 'AV', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Calculate broker upfront & trail fees.' },
  { key: 'AV.12', code: 'AV.12', name: 'Verify Customer Updates', family: 'AV', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Check changes made after lodgement.' },
  { key: 'AV.13', code: 'AV.13', name: 'Verify Applicants', family: 'AV', l2GroupId: 'grp-applicant', l2Group: 'Applicant & Product Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Complete KYC/DVS & AML identity checks.' },

  // 2. Credit Assessment & Policy Waiver
  { key: 'E.8', code: 'E.8', name: 'Perform Serviceability Assessment', family: 'E', l2GroupId: 'grp-credit', l2Group: 'Credit Assessment & Policy Waiver', stages: ['Explore', 'Apply'], primaryStage: 'Explore', band: 'Business', scope: 'In Scope', shortNote: 'APRA +3% / +1% refi buffer, 5.75% floor, HEM & DTI ≥6x cap.' },
  { key: 'A.19', code: 'A.19', name: 'Perform Auto Decision', family: 'A', l2GroupId: 'grp-credit', l2Group: 'Credit Assessment & Policy Waiver', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Instant rules-based conditional decision (90-day expiry).' },
  { key: 'CO.3', code: 'CO.3', name: 'Perform Process Waiver', family: 'CO', l2GroupId: 'grp-credit', l2Group: 'Credit Assessment & Policy Waiver', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Approve minor workflow/doc waivers with log.' },
  { key: 'AV.1', code: 'AV.1', name: 'Perform Fraud Assessment', family: 'AV', l2GroupId: 'grp-credit', l2Group: 'Credit Assessment & Policy Waiver', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Biometric liveness, doc tamper & fraud screening.' },
  { key: 'AV.10', code: 'AV.10', name: 'Perform Credit Assessment', family: 'AV', l2GroupId: 'grp-credit', l2Group: 'Credit Assessment & Policy Waiver', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Final delegated credit decision & sign-off.' },
  { key: 'CO.9', code: 'CO.9', name: 'Perform Policy Waiver', family: 'CO', l2GroupId: 'grp-credit', l2Group: 'Credit Assessment & Policy Waiver', stages: ['Assess & Verify', 'Setup & Get'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Manage credit policy exception approvals.' },

  // 3. Financial Verification
  { key: 'A.2', code: 'A.2', name: 'Retrieve / Capture Expenses', family: 'A', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Capture declared living & housing costs.' },
  { key: 'A.3', code: 'A.3', name: 'Retrieve / Capture Assets', family: 'A', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Record property, savings & super assets.' },
  { key: 'A.14', code: 'A.14', name: 'Retrieve / Capture Employment Details', family: 'A', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Capture PAYG or self-employed history.' },
  { key: 'A.15', code: 'A.15', name: 'Retrieve / Capture Income Details', family: 'A', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Record salary, bonus & rental income.' },
  { key: 'A.16', code: 'A.16', name: 'Retrieve / Capture Liabilities', family: 'A', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Record loans, credit cards & BNPL.' },
  { key: 'A.17', code: 'A.17', name: 'Complete Financial Sourcing', family: 'A', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Gather deposit source & bank feeds.' },
  { key: 'AV.2', code: 'AV.2', name: 'Perform Employment Verification', family: 'AV', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Confirm employer, role & tenure.' },
  { key: 'AV.3', code: 'AV.3', name: 'Perform Income Verification', family: 'AV', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Check payslips, NOA & CDR credits.' },
  { key: 'AV.4', code: 'AV.4', name: 'Perform Liability Verification', family: 'AV', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Match declared debts with Equifax CCR.' },
  { key: 'AV.5', code: 'AV.5', name: 'Perform Asset Verification', family: 'AV', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Verify savings & equity evidence.' },
  { key: 'AV.6', code: 'AV.6', name: 'Perform Expense Verification', family: 'AV', l2GroupId: 'grp-financial', l2Group: 'Financial Verification', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Benchmark living costs vs. HEM & CDR.' },

  // 4. 3rd Party Lodgement
  { key: 'AV.11', code: 'AV.11', name: 'Complete 3rd Party Lodgement', family: 'AV', l2GroupId: 'grp-3rdparty', l2Group: '3rd Party Lodgement', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Finalise broker / aggregator submission.' },

  // 5. Inbound Documents
  { key: 'A.18', code: 'A.18', name: 'Complete Document Indexing', family: 'A', l2GroupId: 'grp-inbound', l2Group: 'Inbound Documents', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Tag & file uploaded docs for review.' },

  // 6. Collateral Verification (inc. LMI)
  { key: 'A.5', code: 'A.5', name: 'Generate LMI Premium', family: 'A', l2GroupId: 'grp-collateral', l2Group: 'Collateral Verification (inc. LMI)', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Quote lenders mortgage insurance (>80% LVR).' },
  { key: 'A.13', code: 'A.13', name: 'Retrieve / Capture Collateral Details', family: 'A', l2GroupId: 'grp-collateral', l2Group: 'Collateral Verification (inc. LMI)', stages: ['Apply'], primaryStage: 'Apply', band: 'Business', scope: 'In Scope', shortNote: 'Capture property address, title & type.' },
  { key: 'AV.14', code: 'AV.14', name: 'Evaluate Collateral', family: 'AV', l2GroupId: 'grp-collateral', l2Group: 'Collateral Verification (inc. LMI)', stages: ['Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Order AVM or full panel valuation.' },
  { key: 'S.6', code: 'S.6', name: 'Update Collateral Status', family: 'S', l2GroupId: 'grp-collateral', l2Group: 'Collateral Verification (inc. LMI)', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Track title & insurance readiness.' },
  { key: 'S.8', code: 'S.8', name: 'Perform Collateral Linkage', family: 'S', l2GroupId: 'grp-collateral', l2Group: 'Collateral Verification (inc. LMI)', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Link properties to loan splits.' },

  // 7. Account Setup & Drawdown (inc. Lending Fees)
  { key: 'A.7', code: 'A.7', name: 'Get Fees and Charges', family: 'A', l2GroupId: 'grp-setup', l2Group: 'Account Setup & Drawdown (inc. Fees)', stages: ['Assess & Verify', 'Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Rate Lock (0.15% rounded $10, non-refundable), break cost & $350 discharge fee.' },
  { key: 'S.2', code: 'S.2', name: 'Progressive Drawdown', family: 'S', l2GroupId: 'grp-setup', l2Group: 'Account Setup & Drawdown (inc. Fees)', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Release staged construction payments.' },
  { key: 'S.3', code: 'S.3', name: 'Complete Transaction Account Open', family: 'S', l2GroupId: 'grp-setup', l2Group: 'Account Setup & Drawdown (inc. Fees)', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Open linked 100% offset accounts.' },
  { key: 'S.5', code: 'S.5', name: 'Establish LMI Policy', family: 'S', l2GroupId: 'grp-setup', l2Group: 'Account Setup & Drawdown (inc. Fees)', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Bind LMI or 5% / 2% single-parent deposit guarantee.' },
  { key: 'S.7', code: 'S.7', name: 'Complete Home Loan Account Open / Update', family: 'S', l2GroupId: 'grp-setup', l2Group: 'Account Setup & Drawdown (inc. Fees)', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Provision splits (≤2 borrowers self-serve) on core banking.' },
  { key: 'S.11', code: 'S.11', name: 'Perform Drawdown & Disbursement', family: 'S', l2GroupId: 'grp-setup', l2Group: 'Account Setup & Drawdown (inc. Fees)', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Release loan funds on settlement day.' },

  // 8. Outbound Documents & Notifications (Red highlight in diagram)
  { key: 'A.9', code: 'A.9', name: 'Create Outbound Documents', family: 'A', l2GroupId: 'grp-outbound', l2Group: 'Outbound Documents & Notifications', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Offer letters, Rate Lock cert, payout quotes & notices.' },
  { key: 'S.1', code: 'S.1', name: 'Retrieve Executed Documents', family: 'S', l2GroupId: 'grp-outbound', l2Group: 'Outbound Documents & Notifications', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Fetch signed contracts & mortgage docs.' },
  { key: 'CO.4', code: 'CO.4', name: 'Request Ad-hoc Document', family: 'CO', l2GroupId: 'grp-outbound', l2Group: 'Outbound Documents & Notifications', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Request extra docs during settlement.' },
  { key: 'CO.7', code: 'CO.7', name: 'Send Notifications', family: 'CO', l2GroupId: 'grp-outbound', l2Group: 'Outbound Documents & Notifications', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Send milestone SMS, email & CRM alerts.' },

  // 9. Settlements
  { key: 'A.6', code: 'A.6', name: 'Complete Funds Table', family: 'A', l2GroupId: 'grp-settlement', l2Group: 'Settlements', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Assess & Verify', band: 'Business', scope: 'In Scope', shortNote: 'Balance total funds to complete.' },
  { key: 'S.4', code: 'S.4', name: 'Complete Security In Order', family: 'S', l2GroupId: 'grp-settlement', l2Group: 'Settlements', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Sign off legal security before funding.' },
  { key: 'S.9', code: 'S.9', name: 'Perform Settlement', family: 'S', l2GroupId: 'grp-settlement', l2Group: 'Settlements', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Complete PEXA / RTGS settlement.' },
  { key: 'S.10', code: 'S.10', name: 'Complete Commission Payment', family: 'S', l2GroupId: 'grp-settlement', l2Group: 'Settlements', stages: ['Setup & Get'], primaryStage: 'Setup & Get', band: 'Business', scope: 'In Scope', shortNote: 'Pay broker upfront commission post-settle.' },

  // 10. Data Management & Reporting (Shared)
  { key: 'C.4', code: 'C.4', name: 'Manage Business Reporting', family: 'C', l2GroupId: 'grp-data', l2Group: 'Data Management & Reporting', stages: ['Explore'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Track volume, SLA & pipeline KPIs.' },
  { key: 'C.5', code: 'C.5', name: 'Manage Product Reporting', family: 'C', l2GroupId: 'grp-data', l2Group: 'Data Management & Reporting', stages: ['Explore'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Monitor product mix, margins & TMD.' },

  // 11. Smart Requirement Engine (Shared)
  { key: 'C.1', code: 'C.1', name: 'SHL with SRE (UI)', family: 'C', l2GroupId: 'grp-sre', l2Group: 'Smart Requirement Engine (SRE)', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Guided home loan doc checklists in UI.' },
  { key: 'C.2', code: 'C.2', name: 'SRE (Backend)', family: 'C', l2GroupId: 'grp-sre', l2Group: 'Smart Requirement Engine (SRE)', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Dynamic rules engine for required docs.' },
  { key: 'C.3', code: 'C.3', name: 'Smart Requirement Studio (UI)', family: 'C', l2GroupId: 'grp-sre', l2Group: 'Smart Requirement Engine (SRE)', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Admin tool to update rules without code.' },

  // 12. Common Capabilities (Shared)
  { key: 'CO.1', code: 'CO.1', name: 'Upload Supporting Docs', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Secure customer & broker file upload.' },
  { key: 'CO.2', code: 'CO.2', name: 'Task Optimisation', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Assess & Verify', 'Setup & Get'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Smart queueing to balance team workloads.' },
  { key: 'CO.5', code: 'CO.5', name: 'Manage Application Meta Data', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Track deal tags, status & timestamps.' },
  { key: 'CO.6', code: 'CO.6', name: 'Edit Application', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Apply', 'Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Amend deal fields with full audit trail.' },
  { key: 'CO.8', code: 'CO.8', name: 'Save Draft', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Explore', 'Apply'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Pause & resume applications anytime.' },
  { key: 'CO.10', code: 'CO.10', name: 'Create Exception Handling Tasks', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Assess & Verify', 'Setup & Get'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Route policy or data issues to specialists.' },
  { key: 'CO.11', code: 'CO.11', name: 'Update Application History', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Apply', 'Assess & Verify', 'Setup & Get'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: '7-year audit log of every event & change.' },
  { key: 'CO.12', code: 'CO.12', name: 'AI Assisted Verification', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'AI OCR & checks with human sign-off.' },
  { key: 'CO.13', code: 'CO.13', name: 'Error Task Handling', family: 'CO', l2GroupId: 'grp-common', l2Group: 'Common Capabilities', stages: ['Apply', 'Assess & Verify', 'Setup & Get'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Retry failed integrations & alert ops.' },

  // 13. Other Enterprise Capabilities (Shared)
  { key: 'E.3-ENT', code: 'E.3', name: 'Perform Customer Onboarding', family: 'E', l2GroupId: 'grp-enterprise', l2Group: 'Other Enterprise Capabilities', stages: ['Explore', 'Assess & Verify'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Shared bank-wide onboarding service.' },
  { key: 'E.5', code: 'E.5', name: 'Create Appointment', family: 'E', l2GroupId: 'grp-enterprise', l2Group: 'Other Enterprise Capabilities', stages: ['Explore'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Book banker call or branch meeting.' },
  { key: 'E.6a', code: 'E.6', name: 'Customer Calculators', family: 'E', l2GroupId: 'grp-enterprise', l2Group: 'Other Enterprise Capabilities', stages: ['Explore'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Borrowing, duty, repayment & offset tools.' },
  { key: 'E.6b', code: 'E.6', name: 'Display Digital Landing Page', family: 'E', l2GroupId: 'grp-enterprise', l2Group: 'Other Enterprise Capabilities', stages: ['Explore'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Public product & campaign entry page.' },
  { key: 'E.9', code: 'E.9', name: 'Retrieve Home Lending Opportunity', family: 'E', l2GroupId: 'grp-enterprise', l2Group: 'Other Enterprise Capabilities', stages: ['Explore'], primaryStage: 'Shared', band: 'Shared', scope: 'In Scope', shortNote: 'Pull CRM lead or pre-approved offer.' },
];

export const CAP_FAMILY_LABEL: Record<CapFamily, string> = {
  E: 'Explore / Enterprise (E)',
  A: 'Apply (A)',
  AV: 'Assess & Verify (AV)',
  S: 'Setup & Get (S)',
  CO: 'Common (CO)',
  C: 'Core / Data & SRE (C)',
};

export function getCapChipClass(family: CapFamily, scope: CapScope): string {
  if (scope === 'Out of Scope') {
    return 'bg-slate-100 text-slate-500 border-slate-300';
  }
  switch (family) {
    case 'E':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'A':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'AV':
      return 'bg-violet-50 text-violet-800 border-violet-200';
    case 'S':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'CO':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'C':
      return 'bg-sky-50 text-sky-800 border-sky-200';
  }
}

export function generateCapabilityMarkdown(): string {
  const uniqueCodes = new Set(CAPABILITIES_L3.map((c) => c.code)).size;
  const lines: string[] = [
    '# Eric Home — 3-Level Home Loan Capability List',
    '',
    `> Structured across **6 L1 stages** (` +
      L1_STAGES.map((s) => s.label).join(' → ') +
      `), **${EXPERIENCE_CAPABILITIES.length} L2 experience capabilities**, **${L2_GROUPS.length} L2 business/platform groups**, and **${CAPABILITIES_L3.length} L3 mapped tiles** (${uniqueCodes} unique codes).`,
    '',
    '## L1 Stages (6)',
    '',
    '| Stage | Goal | Scope | Experience L2 | Business L3 Tiles |',
    '| :--- | :--- | :--- | :---: | :---: |',
  ];

  for (const st of L1_STAGES) {
    const expCount = EXPERIENCE_CAPABILITIES.filter((e) => e.stage === st.id).length;
    const bizCount = CAPABILITIES_L3.filter(
      (c) => c.band === 'Business' && c.stages.includes(st.id)
    ).length;
    lines.push(`| **${st.label}** | ${st.shortGoal} | ${st.scopeNote} | ${expCount} | ${bizCount} |`);
  }

  lines.push('', '## Cross-Stage Experience Themes', '');
  for (const sp of CROSS_STAGE_SPANS) {
    lines.push(`- **${sp.name}** (${sp.stages.join(' → ')}): ${sp.shortNote}`);
  }

  lines.push('', '## L2 Experience Capabilities by Stage', '');
  for (const st of L1_STAGES) {
    const items = EXPERIENCE_CAPABILITIES.filter((e) => e.stage === st.id);
    if (items.length === 0) {
      lines.push(`### ${st.label}`, '', '*Out of initial scope — covered under Home Loan Portfolio Space.*', '');
      continue;
    }
    lines.push(`### ${st.label} (${items.length})`, '');
    lines.push('| Capability | Summary |');
    lines.push('| :--- | :--- |');
    for (const e of items) {
      lines.push(`| **${e.name}** | ${e.shortNote} |`);
    }
    lines.push('');
  }

  lines.push('## L2 → L3 Business & Shared Capabilities', '');
  for (const grp of L2_GROUPS) {
    const items = CAPABILITIES_L3.filter((c) => c.l2GroupId === grp.id);
    lines.push(`### ${grp.name}${grp.highlighted ? ' *(Key Cross-Stage Focus)*' : ''} — ${grp.band}`, '');
    lines.push('| Code | Capability | Stages | Summary |');
    lines.push('| :---: | :--- | :--- | :--- |');
    for (const c of items) {
      lines.push(`| \`${c.code}\` | **${c.name}** | ${c.stages.join(', ')} | ${c.shortNote} |`);
    }
    lines.push('');
  }

  lines.push(formatRevisionMarkdown('capabilities'));
  return lines.join('\n');
}
