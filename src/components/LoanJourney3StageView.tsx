import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bell,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileCheck2,
  FilePlus2,
  FileUp,
  History,
  Home,
  Landmark,
  ListChecks,
  Lock,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  EXPERIENCE_CAPABILITIES,
  L1_STAGES,
  L1Stage,
  CapFamily,
  getCapChipClass,
} from '../data/capabilityData';
import { useAuth } from '../contexts/AuthContext';
import {
  AU_STATES,
  BorrowingAssessment,
  calculateMonthlyRepayment,
  calculateRateLockFee,
  estimateFixedBreakCost,
  formatAud,
  PurchaseCosts,
} from '../lib/auHomeLoanMath';
import { formatPreApprovalExpiry, saveLoanApplicationToCloud } from '../lib/cloudStore';
import { copyMarkdownText } from '../lib/markdownExport';
import {
  ApplicationRecord,
  AuState,
  BorrowerProfile,
  CalculatedProduct,
  LoanPurpose,
  NavSection,
  PolicyConfig,
  PropertyScenario,
  PropertyType,
  RepaymentType,
} from '../types/loan';

interface LoanJourney3StageViewProps {
  profile: BorrowerProfile;
  property: PropertyScenario;
  policy: PolicyConfig;
  assessment: BorrowingAssessment;
  costs: PurchaseCosts;
  products: CalculatedProduct[];
  activeProduct: CalculatedProduct;
  onProfileChange: (next: Partial<BorrowerProfile>) => void;
  onPropertyChange: (next: Partial<PropertyScenario>) => void;
  onCompleteFulfillment: (record: ApplicationRecord) => void;
  onCloudLoanSaved?: () => void;
  onOpenPipeline: () => void;
  onOpenCapabilities?: () => void;
  onNavigateSection?: (section: NavSection) => void;
  onNotify?: (message: string) => void;
}

type MainStage = 1 | 2 | 3 | 4 | 5 | 6;
type ApplyTab = 'product' | 'securities' | 'financial' | 'documents';
type TaskStatus = 'Pending' | 'In Review' | 'Verified' | 'Flagged';

function inferCapFamily(code: string): CapFamily {
  if (code.startsWith('AV.')) return 'AV';
  if (code.startsWith('CO.')) return 'CO';
  if (code.startsWith('E.')) return 'E';
  if (code.startsWith('A.')) return 'A';
  if (code.startsWith('S.')) return 'S';
  return 'C';
}

function CapTag({ code }: { code: string }) {
  const family = inferCapFamily(code);
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold leading-none rounded border whitespace-nowrap shrink-0 ${getCapChipClass(
        family,
        'In Scope'
      )}`}
    >
      {code}
    </span>
  );
}

function CapTagGroup({ codes }: { codes: string[] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {codes.map((code) => (
        <CapTag key={code} code={code} />
      ))}
    </span>
  );
}

interface SecurityItem {
  id: string;
  address: string;
  suburb: string;
  state: AuState;
  postcode: string;
  propertyType: PropertyType;
  estimatedValue: number;
  titleReference: string;
  allocatedLoanSharePct: number;
}

interface FacilitySplit {
  id: string;
  name: string;
  rateType: 'Variable' | 'Fixed 2yr' | 'Fixed 3yr';
  repaymentType: RepaymentType;
  hasOffset: boolean;
  offsetCount: number; // 1–10 linked offset accounts (Macquarie-style)
  sharePct: number;
  rateOffset: number; // delta relative to activeProduct.interestRate
}

interface AuditEvent {
  id: string;
  time: string;
  actor: string;
  code: string;
  message: string;
}

interface CustomerNotification {
  id: string;
  time: string;
  channel: 'SMS' | 'Email' | 'In-App';
  stage: L1Stage;
  recipient: string;
  title: string;
  preview: string;
  status: 'Delivered';
}

interface OcrExtractedField {
  id: string;
  label: string;
  value: string;
  confidence: number;
  target?: 'applicant1Income' | 'propertyValue' | 'employerName' | 'depositAvailable';
  numericValue?: number;
}

interface UploadedDocItem {
  id: string;
  docType: 'Payslip' | 'Notice of Assessment' | 'Contract of Sale';
  fileName: string;
  uploadedAt: string;
  status: 'Extracted' | 'Applied' | 'Manual Review';
  fields: OcrExtractedField[];
}

interface VerificationTask {
  id: string;
  category: 'Customer' | 'Financial' | 'Security' | 'Credit & Compliance';
  codes: string[];
  title: string;
  detail: string;
  owner: string;
  status: TaskStatus;
  verifiedAt?: string;
}

interface SettlementActivity {
  id: string;
  codes: string[];
  title: string;
  party: string;
  dueLabel: string;
  completed: boolean;
}

const SAMPLE_OCR_PRESETS: Record<UploadedDocItem['docType'], { fileName: string; fields: OcrExtractedField[] }> = {
  Payslip: {
    fileName: 'Mitchell_Liam_Payslip_Dec2026.pdf',
    fields: [
      { id: 'f-emp', label: 'Employer Name', value: 'Canva Pty Ltd', confidence: 99, target: 'employerName' },
      { id: 'f-sal', label: 'Annualised Gross Base', value: '$168,000', confidence: 96, target: 'applicant1Income', numericValue: 168000 },
      { id: 'f-pay', label: 'Pay Cycle', value: 'Fortnightly (PAYG)', confidence: 98 },
      { id: 'f-ytd', label: 'YTD Gross Earnings', value: '$77,538', confidence: 95 },
    ],
  },
  'Notice of Assessment': {
    fileName: 'ATO_NOA_FY2025_26_Mitchell.pdf',
    fields: [
      { id: 'f-tax', label: 'Taxable Income (FY25–26)', value: '$164,200', confidence: 97 },
      { id: 'f-tfn', label: 'TFN Status', value: 'Redacted (CPS 234 Mask)', confidence: 100 },
      { id: 'f-hecs', label: 'HELP / HECS Balance', value: '$0.00', confidence: 94 },
    ],
  },
  'Contract of Sale': {
    fileName: 'COS_18_Banksia_Ave_ManlyVale.pdf',
    fields: [
      { id: 'f-price', label: 'Contract Purchase Price', value: '$1,180,000', confidence: 98, target: 'propertyValue', numericValue: 1180000 },
      { id: 'f-dep', label: 'Initial Deposit Paid', value: '$118,000', confidence: 92 },
      { id: 'f-set', label: 'Contract Settlement Term', value: '42 days (PEXA)', confidence: 96 },
      { id: 'f-addr', label: 'Title Folio Reference', value: 'NSW-FOL-4482/12', confidence: 88 },
    ],
  },
};

export function LoanJourney3StageView({
  profile,
  property,
  policy,
  assessment,
  costs,
  products,
  activeProduct,
  onProfileChange,
  onPropertyChange,
  onCompleteFulfillment,
  onCloudLoanSaved,
  onOpenPipeline,
  onOpenCapabilities,
  onNavigateSection,
  onNotify,
}: LoanJourney3StageViewProps) {
  const { user } = useAuth();
  const [stage, setStage] = useState<MainStage>(1);
  const [applyTab, setApplyTab] = useState<ApplyTab>('product');
  const [channel, setChannel] = useState<'Direct' | 'Broker'>('Broker');
  const [cdrPrefilled, setCdrPrefilled] = useState(false);
  const [avmChecked, setAvmChecked] = useState(false);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [showNotifications, setShowNotifications] = useState(true);
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [pricingEscalated, setPricingEscalated] = useState(false);
  const [offerSent, setOfferSent] = useState(false);
  const [adhocDocRequested, setAdhocDocRequested] = useState(false);
  const [rateLockActive, setRateLockActive] = useState(false);
  const [rateLockCertRef, setRateLockCertRef] = useState<string | null>(null);
  const [rateLockExpiresAt, setRateLockExpiresAt] = useState<string | null>(null);
  const [rateLockMarketMove, setRateLockMarketMove] = useState<-0.25 | 0 | 0.25 | 0.5>(0.25);
  const [rateLockPolicyMode, setRateLockPolicyMode] = useState<'NAB' | 'CBA'>('NAB');
  const [hasSignedContractOfSale, setHasSignedContractOfSale] = useState(true);
  const [customerNotifications, setCustomerNotifications] = useState<CustomerNotification[]>([
    {
      id: 'ntf-init',
      time: new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' }),
      channel: 'Email',
      stage: 'Explore',
      recipient: 'liam.mitchell@example.com.au',
      title: 'Welcome — your home loan estimate is saved',
      preview: 'Your borrowing check and deposit estimate are ready whenever you want to start your application.',
      status: 'Delivered',
    },
  ]);
  const notificationCount = customerNotifications.length;
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([
    {
      id: 'ev-init',
      time: new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' }),
      actor: 'System',
      code: 'E.1',
      message: 'CIS borrower profile loaded into Explore workspace.',
    },
  ]);

  const logEvent = (code: string, message: string, actor?: string) => {
    setAuditEvents((prev) => [
      {
        id: `ev-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        time: new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' }),
        actor: actor ?? (channel === 'Broker' ? 'Broker' : 'Banker'),
        code,
        message,
      },
      ...prev.slice(0, 24),
    ]);
  };

  const pushCustomerNotification = (
    notifChannel: CustomerNotification['channel'],
    notifStage: L1Stage,
    title: string,
    preview: string
  ) => {
    const recipient = notifChannel === 'SMS' ? phone : notifChannel === 'Email' ? email : `${primaryName} (App)`;
    setCustomerNotifications((prev) => [
      {
        id: `ntf-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        time: new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' }),
        channel: notifChannel,
        stage: notifStage,
        recipient,
        title,
        preview,
        status: 'Delivered',
      },
      ...prev.slice(0, 19),
    ]);
    logEvent('CO.7', `Sent ${notifChannel} alert to ${recipient}: "${title}".`, 'Notifications');
  };

  // Stage 1: Customer Capture State
  const [cisId, setCisId] = useState('409281');
  const [primaryName, setPrimaryName] = useState('Liam Mitchell');
  const [coApplicantName, setCoApplicantName] = useState('Chloe Mitchell');
  const [email, setEmail] = useState('liam.mitchell@example.com.au');
  const [phone, setPhone] = useState('0418 552 910');
  const [residencyStatus, setResidencyStatus] = useState<
    'Australian Citizen' | 'Permanent Resident' | 'Eligible NZ Citizen'
  >('Australian Citizen');
  const [employmentType, setEmploymentType] = useState<
    'PAYG Full-Time' | 'PAYG Part-Time' | 'Self-Employed (ABN)' | 'Trust / Company'
  >('PAYG Full-Time');
  const [employerName, setEmployerName] = useState('Canva Pty Ltd');
  const [vulnerabilityFlag, setVulnerabilityFlag] = useState(false);
  const [dfvSafeMode, setDfvSafeMode] = useState(false);
  const [offsetLinkVerified, setOffsetLinkVerified] = useState(false);
  const [copStatus, setCopStatus] = useState<'pending' | 'match' | 'close' | 'nomatch'>('pending');
  const [dischargeDaysElapsed] = useState(3);
  const [hasGuarantor, setHasGuarantor] = useState(false);
  const [guarantorIlaVerified, setGuarantorIlaVerified] = useState(false);
  const [groupDebtUnder5m, setGroupDebtUnder5m] = useState(false);
  const [climateRisk, setClimateRisk] = useState<'Low' | 'Elevated (Flood/Bushfire)'>('Low');
  const [nathersEligible, setNathersEligible] = useState(false);
  const [sourceOfFunds, setSourceOfFunds] = useState('Genuine savings (salary)');
  const [uboVerified, setUboVerified] = useState(true);
  const [bidConfirmed, setBidConfirmed] = useState(false);
  const [consentReceiptRef, setConsentReceiptRef] = useState<string | null>(null);
  const [scamHoldReviewed, setScamHoldReviewed] = useState(false);
  const [redrawAmount, setRedrawAmount] = useState(2500);
  const [redrawNotice, setRedrawNotice] = useState<string | null>(null);
  const [refixChoice, setRefixChoice] = useState<'Variable' | '1yr Fixed' | '2yr Fixed' | '3yr Fixed' | '5yr Fixed'>('Variable');
  const [coBorrowerConsent, setCoBorrowerConsent] = useState<'Idle' | 'SMS Sent (48h)' | 'Approved' | 'Expired'>('Idle');
  const [buildStagesDone, setBuildStagesDone] = useState<Record<string, boolean>>({
    slab: true,
    frame: true,
    lockup: false,
    fixing: false,
    completion: false,
  });

  // Stage 1: Multi-Security Collateral List
  const [crossCollateralised, setCrossCollateralised] = useState(true);
  const [securities, setSecurities] = useState<SecurityItem[]>([
    {
      id: 'sec-1',
      address: '18 Banksia Avenue',
      suburb: property.suburb,
      state: property.state,
      postcode: property.postcode,
      propertyType: property.propertyType,
      estimatedValue: property.propertyValue,
      titleReference: 'NSW-FOL-4482/12',
      allocatedLoanSharePct: 100,
    },
  ]);

  // Stage 1: Multi-Tranche Split Loan Facilities
  const [splits, setSplits] = useState<FacilitySplit[]>([
    {
      id: 'spl-1',
      name: 'Variable Offset Facility',
      rateType: 'Variable',
      repaymentType: property.repaymentType,
      hasOffset: true,
      offsetCount: 2,
      sharePct: 60,
      rateOffset: 0,
    },
    {
      id: 'spl-2',
      name: '2-Year Fixed Stability',
      rateType: 'Fixed 2yr',
      repaymentType: 'principal_interest',
      hasOffset: false,
      offsetCount: 0,
      sharePct: 40,
      rateOffset: -0.25,
    },
  ]);

  // Stage 1: AI OCR Documents State
  const [documents, setDocuments] = useState<UploadedDocItem[]>([
    {
      id: 'doc-initial-1',
      docType: 'Payslip',
      fileName: SAMPLE_OCR_PRESETS.Payslip.fileName,
      uploadedAt: 'Just now',
      status: 'Extracted',
      fields: SAMPLE_OCR_PRESETS.Payslip.fields,
    },
  ]);
  const [ocrProcessing, setOcrProcessing] = useState<string | null>(null);

  // Stage 3: Assess & Verify Tasks
  const [tasks, setTasks] = useState<VerificationTask[]>([
    {
      id: 'tsk-id',
      category: 'Customer',
      codes: ['AV.13', 'AV.8'],
      title: 'DVS Identity & AML/CTF Sanctions Check',
      detail: 'Verify AU licence/passport, PEP/sanctions & compliance consent.',
      owner: 'KYC Engine',
      status: 'Verified',
      verifiedAt: 'Auto-matched',
    },
    {
      id: 'tsk-income',
      category: 'Financial',
      codes: ['AV.2', 'AV.3', 'CO.12'],
      title: 'Income & Employment Check (CDR / OCR)',
      detail: 'Match payslip/NOA salary against 90-day CDR bank credits.',
      owner: 'Credit Analyst',
      status: 'Pending',
    },
    {
      id: 'tsk-hem',
      category: 'Financial',
      codes: ['AV.4', 'AV.6'],
      title: 'Living Expenses & 3.8% Card Limit Audit',
      detail: 'Benchmark expenses against HEM and verify card/BNPL limits.',
      owner: 'Credit Analyst',
      status: 'Pending',
    },
    {
      id: 'tsk-ccr',
      category: 'Credit & Compliance',
      codes: ['AV.1', 'AV.10'],
      title: 'Equifax CCR & Fraud Screen',
      detail: 'Check credit score, 24-mo conduct & tampered doc signals.',
      owner: 'Decision Engine',
      status: 'In Review',
    },
    {
      id: 'tsk-val',
      category: 'Security',
      codes: ['AV.14'],
      title: 'AVM / Panel Valuation & Title Check',
      detail: 'Confirm unencumbered title and valuation across all securities.',
      owner: 'Panel Valuer',
      status: 'Pending',
    },
    {
      id: 'tsk-nccp',
      category: 'Credit & Compliance',
      codes: ['AV.10', 'CO.9'],
      title: 'NCCP, DTI & Policy Waiver Sign-off',
      detail: `Confirm surplus at +${policy.apraBufferRate.toFixed(2)}% buffer and DTI < 6.0x cap.`,
      owner: 'Delegated Credit Officer',
      status: 'Pending',
    },
  ]);
  const [creditOfficerNote, setCreditOfficerNote] = useState(
    'Strong PAYG tenure and clean CCR conduct. Subject to final valuation and building insurance confirmation.'
  );

  // Stage 3: Fulfill the Home Loan State
  const [accountOpen, setAccountOpen] = useState(false);
  const [loanAccountSeed, setLoanAccountSeed] = useState('1049');
  const [directDebitAccount, setDirectDebitAccount] = useState('Macquarie Transaction •••• 4418');
  const [settlementDate, setSettlementDate] = useState('2026-12-22');
  const [pexaWorkspaceId, setPexaWorkspaceId] = useState('PEXA-NSW-994218');
  const [conveyancerName, setConveyancerName] = useState('Harbourside Conveyancing Sydney');

  const [settlementActivities, setSettlementActivities] = useState<SettlementActivity[]>([
    {
      id: 'act-offer',
      codes: ['S.1'],
      title: 'Letter of Offer & Mortgage Docs e-Signed',
      party: 'Borrowers',
      dueLabel: 'T-10 days',
      completed: true,
    },
    {
      id: 'act-pexa',
      codes: ['S.9'],
      title: 'PEXA Workspace · ARNECC VOI Safe Harbour & Client Auth (REG-19)',
      party: 'Conveyancer',
      dueLabel: 'T-7 days',
      completed: true,
    },
    {
      id: 'act-ins',
      codes: ['S.6', 'S.8'],
      title: 'Building Insurance & Collateral Link Ready',
      party: 'Borrowers',
      dueLabel: 'T-5 days',
      completed: false,
    },
    {
      id: 'act-ftc',
      codes: ['A.6', 'A.7'],
      title: 'Funds-to-Complete & Duty Cleared',
      party: 'Settlement Team',
      dueLabel: 'T-2 days',
      completed: false,
    },
    {
      id: 'act-signoff',
      codes: ['S.4'],
      title: 'Security In Order & Settlement Authority',
      party: 'Panel Solicitor',
      dueLabel: 'Settlement Day',
      completed: false,
    },
  ]);

  const [drawdownExecuted, setDrawdownExecuted] = useState(false);
  const [drawdownRef, setDrawdownRef] = useState<string | null>(null);

  // Derived Totals across Multi-Security list
  const totalSecurityValue = securities.reduce((sum, s) => sum + s.estimatedValue, 0);
  const primarySecurity = securities[0];
  const combinedLvr =
    totalSecurityValue > 0
      ? Number(((costs.loanAmountRequired / totalSecurityValue) * 100).toFixed(1))
      : costs.lvr;
  const serviceabilityPass = assessment.maxBorrowingPower >= costs.loanAmountRequired;
  const lvrPass = combinedLvr <= policy.maxLvrStandard;
  const highDtiWarning = assessment.dtiRatio >= 6.0;

  // Derived Facility Split Totals
  const totalSplitPct = splits.reduce((sum, s) => sum + s.sharePct, 0);
  const computedSplits = useMemo(() => {
    const denom = Math.max(1, totalSplitPct);
    return splits.map((sp, idx) => {
      const amount = Math.round((costs.loanAmountRequired * sp.sharePct) / denom);
      const rate = Number(
        Math.max(
          2.5,
          activeProduct.interestRate + sp.rateOffset - (pricingEscalated ? 0.1 : 0)
        ).toFixed(2)
      );
      const monthly = Math.round(
        calculateMonthlyRepayment(amount, rate, property.loanTermYears, sp.repaymentType)
      );
      const count = sp.hasOffset && sp.rateType === 'Variable' ? Math.max(1, Math.min(10, sp.offsetCount || 1)) : 0;
      const offsetAccountNumbers = Array.from(
        { length: count },
        (_, oIdx) => `4829-${loanAccountSeed}-${8800 + idx * 10 + oIdx}`
      );
      return {
        ...sp,
        amount,
        rate,
        monthly,
        bsb: '062-000',
        accountNumber: `4829-${loanAccountSeed}-${7710 + idx}`,
        offsetAccountNumber: offsetAccountNumbers[0] ?? null,
        offsetAccountNumbers,
      };
    });
  }, [splits, totalSplitPct, costs.loanAmountRequired, activeProduct.interestRate, property.loanTermYears, loanAccountSeed, pricingEscalated]);

  const blendedSplitRate = useMemo(() => {
    const totalAmt = computedSplits.reduce((s, x) => s + x.amount, 0);
    if (totalAmt === 0) return activeProduct.interestRate;
    const weighted = computedSplits.reduce((s, x) => s + x.amount * x.rate, 0);
    return Number((weighted / totalAmt).toFixed(2));
  }, [computedSplits, activeProduct.interestRate]);

  const combinedSplitMonthly = computedSplits.reduce((s, x) => s + x.monthly, 0);

  const verifiedTaskCount = tasks.filter((t) => t.status === 'Verified').length;
  const flaggedTaskCount = tasks.filter((t) => t.status === 'Flagged').length;
  const allTasksVerified = verifiedTaskCount === tasks.length;
  const canSubmitToAssess = consentAccepted && totalSplitPct === 100;
  const completedActivitiesCount = settlementActivities.filter((a) => a.completed).length;

  // Dynamic Credit Copilot Memo Synthesizer (deterministic client-side)
  const creditMemo = useMemo(() => {
    const strengths: string[] = [];
    const watchouts: string[] = [];
    const conditions: string[] = [
      'Satisfactory Contract of Sale review and unencumbered land title confirmation.',
      'Building insurance certificate noting lender interest prior to PEXA settlement.',
    ];

    if (serviceabilityPass) {
      strengths.push(
        `Positive serviceability headroom of ${formatAud(assessment.maxBorrowingPower - costs.loanAmountRequired)} at ${assessment.assessmentRatePct.toFixed(2)}% assessment rate.`
      );
    } else {
      watchouts.push(
        `Serviceability shortfall of ${formatAud(costs.loanAmountRequired - assessment.maxBorrowingPower)} at APRA +${policy.apraBufferRate.toFixed(2)}% buffer.`
      );
    }

    if (combinedLvr <= 80) {
      strengths.push(`Low-risk aggregate LVR (${combinedLvr.toFixed(1)}%) — no LMI exposure.`);
    } else if (costs.lmiWaivedByGuarantee) {
      strengths.push(`LVR ${combinedLvr.toFixed(1)}% covered under Housing Australia First Home Guarantee (LMI waived).`);
      conditions.push('Valid First Home Guarantee reservation certificate on file.');
    } else {
      watchouts.push(`High LVR (${combinedLvr.toFixed(1)}%) requires LMI clearance (est. ${formatAud(costs.lmiEstimate)}).`);
      conditions.push('LMI insurer unconditional certificate prior to loan document issue.');
    }

    if (highDtiWarning) {
      watchouts.push(
        `DTI ratio ${assessment.dtiRatio.toFixed(2)}x exceeds APRA 6.0x threshold — counts against 20% portfolio cap and requires delegated escalation.`
      );
    } else {
      strengths.push(`DTI ratio ${assessment.dtiRatio.toFixed(2)}x sits comfortably below APRA 6.0x high-DTI cap.`);
    }

    if (assessment.usedHemFloor) {
      watchouts.push(
        `Declared living expenses (${formatAud(profile.monthlyLivingExpenses)}/mo) are below HEM benchmark (${formatAud(assessment.hemFloorMonthly)}/mo); HEM floor automatically applied.`
      );
    }

    if (vulnerabilityFlag) {
      watchouts.push(
        'Customer vulnerability/accessibility flag active — Banking Code 2025 specialist support protocol applies.'
      );
    }

    const recommendation =
      serviceabilityPass && lvrPass && !highDtiWarning
        ? 'Approve — Conditional (STP Eligible)'
        : serviceabilityPass && lvrPass && highDtiWarning
        ? 'Escalate — High-DTI Credit Committee Sign-off'
        : 'Refer — Credit Exception Review Required';

    return {
      recommendation,
      strengths,
      watchouts,
      conditions,
      fullText: [
        `ERIC HOME — CREDIT ASSESSMENT MEMO`,
        `Borrower: ${primaryName}${profile.applicants === 2 ? ` & ${coApplicantName}` : ''} (CIS #${cisId})`,
        `Facility: ${formatAud(costs.loanAmountRequired)} across ${splits.length} split(s) · Combined LVR ${combinedLvr.toFixed(1)}% · Blended Rate ${blendedSplitRate.toFixed(2)}% p.a.`,
        `Borrowing Capacity: ${formatAud(assessment.maxBorrowingPower)} · DTI: ${assessment.dtiRatio.toFixed(2)}x · NMI Surplus: ${formatAud(assessment.netMonthlySurplus)}/mo`,
        `Recommendation: ${recommendation}`,
        ``,
        `Key Strengths:`,
        ...strengths.map((s) => `- ${s}`),
        ``,
        `Policy Exceptions & Watchouts:`,
        ...(watchouts.length > 0 ? watchouts.map((w) => `- ${w}`) : ['- None identified.']),
        ``,
        `Recommended Conditions:`,
        ...conditions.map((c) => `- ${c}`),
        ``,
        `Assessor Note: ${creditOfficerNote}`,
      ].join('\n'),
    };
  }, [
    serviceabilityPass,
    lvrPass,
    highDtiWarning,
    assessment,
    costs,
    policy.apraBufferRate,
    combinedLvr,
    profile.monthlyLivingExpenses,
    profile.applicants,
    vulnerabilityFlag,
    primaryName,
    coApplicantName,
    cisId,
    splits.length,
    blendedSplitRate,
    creditOfficerNote,
  ]);

  const syncPrimarySecurityToApp = (updatedList: SecurityItem[]) => {
    setSecurities(updatedList);
    const totalVal = updatedList.reduce((sum, s) => sum + s.estimatedValue, 0);
    const first = updatedList[0];
    if (first) {
      onPropertyChange({
        propertyValue: totalVal,
        state: first.state,
        suburb: first.suburb,
        postcode: first.postcode,
        propertyType: first.propertyType,
      });
    }
  };

  const handleAddSecurity = () => {
    const count = securities.length + 1;
    const share = Math.round(100 / count);
    const nextItem: SecurityItem = {
      id: `sec-${Date.now()}`,
      address: `${24 + securities.length * 4} Harbour Street`,
      suburb: 'Manly',
      state: primarySecurity?.state ?? 'NSW',
      postcode: primarySecurity?.postcode ?? '2095',
      propertyType: 'apartment',
      estimatedValue: 650000,
      titleReference: `${primarySecurity?.state ?? 'NSW'}-FOL-${8810 + securities.length}/04`,
      allocatedLoanSharePct: share,
    };
    const updated = [...securities, nextItem].map((s, idx, arr) => ({
      ...s,
      allocatedLoanSharePct:
        idx === arr.length - 1 ? Math.max(0, 100 - share * (arr.length - 1)) : share,
    }));
    syncPrimarySecurityToApp(updated);
  };

  const handleUpdateSecurity = (id: string, patch: Partial<SecurityItem>) => {
    const updated = securities.map((s) => (s.id === id ? { ...s, ...patch } : s));
    syncPrimarySecurityToApp(updated);
  };

  const handleRemoveSecurity = (id: string) => {
    if (securities.length <= 1) return;
    const remaining = securities.filter((s) => s.id !== id);
    syncPrimarySecurityToApp(
      remaining.map((s, idx) =>
        idx === 0 ? { ...s, allocatedLoanSharePct: 100 } : { ...s, allocatedLoanSharePct: 0 }
      )
    );
  };

  const handleAddSplit = () => {
    if (splits.length >= 4) return;
    setSplits((prev) => [
      ...prev,
      {
        id: `spl-${Date.now()}`,
        name: `3-Year Fixed Split`,
        rateType: 'Fixed 3yr',
        repaymentType: 'principal_interest',
        hasOffset: false,
        offsetCount: 0,
        sharePct: 0,
        rateOffset: -0.2,
      },
    ]);
  };

  const handleUpdateSplit = (id: string, patch: Partial<FacilitySplit>) => {
    setSplits((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleRemoveSplit = (id: string) => {
    if (splits.length <= 1) return;
    setSplits((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSimulateOcrUpload = (docType: UploadedDocItem['docType'], customFileName?: string) => {
    setOcrProcessing(docType);
    window.setTimeout(() => {
      const preset = SAMPLE_OCR_PRESETS[docType];
      const newDoc: UploadedDocItem = {
        id: `doc-${Date.now()}`,
        docType,
        fileName: customFileName ?? preset.fileName,
        uploadedAt: new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' }),
        status: 'Extracted',
        fields: preset.fields.map((f) => ({ ...f })),
      };
      setDocuments((prev) => [newDoc, ...prev]);
      setOcrProcessing(null);
      onNotify?.(`Extracted ${newDoc.fields.length} fields from ${newDoc.fileName}.`);
    }, 450);
  };

  const handleApplyOcrDocument = (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    const appliedLabels: string[] = [];
    doc.fields.forEach((field) => {
      if (field.target === 'employerName') {
        setEmployerName(field.value);
        appliedLabels.push(field.label);
      }
      if (field.target === 'applicant1Income' && field.numericValue) {
        onProfileChange({ applicant1Income: field.numericValue });
        appliedLabels.push(field.label);
      }
      if (field.target === 'depositAvailable' && field.numericValue) {
        onPropertyChange({ depositAvailable: field.numericValue });
        appliedLabels.push(field.label);
      }
      if (field.target === 'propertyValue' && field.numericValue) {
        const updatedSec = securities.map((s, idx) =>
          idx === 0 ? { ...s, estimatedValue: field.numericValue! } : s
        );
        syncPrimarySecurityToApp(updatedSec);
        appliedLabels.push(field.label);
      }
    });

    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status: 'Applied' } : d))
    );
    const detail = appliedLabels.length > 0 ? appliedLabels.join(', ') : doc.fileName;
    logEvent('CO.12', `Applied OCR fields (${detail}) from ${doc.docType}.`, 'AI OCR');
    onNotify?.(`Applied ${detail} from ${doc.docType} to application.`);
  };

  const handleUpdateOcrField = (docId: string, fieldId: string, value: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id !== docId
          ? doc
          : {
              ...doc,
              fields: doc.fields.map((f) => {
                if (f.id !== fieldId) return f;
                const parsedNum = Number(value.replace(/[^0-9.]/g, ''));
                return {
                  ...f,
                  value,
                  numericValue: !Number.isNaN(parsedNum) && f.numericValue !== undefined ? parsedNum : f.numericValue,
                };
              }),
            }
      )
    );
  };

  const handleTaskStatusChange = (id: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              verifiedAt:
                status === 'Verified'
                  ? new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' })
                  : undefined,
            }
          : t
      )
    );
    const taskTitle = tasks.find((t) => t.id === id)?.title ?? id;
    logEvent('AV.10', `"${taskTitle}" updated to ${status}.`, 'Assessor');
  };

  const handleVerifyAllTasks = () => {
    const now = new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });
    setTasks((prev) =>
      prev.map((t) => ({
        ...t,
        status: 'Verified',
        verifiedAt: t.verifiedAt ?? now,
      }))
    );
    logEvent('AV.10', `All ${tasks.length} verification tasks verified.`, 'Credit Officer');
  };

  const handleToggleActivity = (id: string) => {
    setSettlementActivities((prev) =>
      prev.map((act) => (act.id === id ? { ...act, completed: !act.completed } : act))
    );
  };

  const handleOpenLoanAccount = () => {
    setLoanAccountSeed(`${Math.floor(1000 + Math.random() * 8999)}`);
    setAccountOpen(true);
    logEvent('S.7', `Provisioned ${computedSplits.length} loan split account(s) & linked offsets.`, 'Core Banking');
    onNotify?.(`Provisioned ${computedSplits.length} loan facility account(s).`);
  };

  const handleExecuteDrawdown = () => {
    if (!accountOpen) {
      handleOpenLoanAccount();
    }
    setSettlementActivities((prev) => prev.map((a) => ({ ...a, completed: true })));
    const ref = `EH-${primarySecurity?.state ?? 'NSW'}-${Math.floor(100000 + Math.random() * 899999)}`;
    setDrawdownRef(ref);
    setDrawdownExecuted(true);

    const record: ApplicationRecord = {
      id: `app-${Date.now()}`,
      referenceNumber: ref,
      createdAt: new Date().toLocaleDateString('en-AU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Unconditional',
      applicantName: primaryName.trim() || 'Primary Applicant',
      coApplicantName: profile.applicants === 2 ? coApplicantName.trim() : undefined,
      email,
      phone,
      employmentType: employmentType === 'Trust / Company' ? 'Self-Employed (ABN)' : employmentType,
      employerName,
      cdrConnected: tasks.find((t) => t.id === 'tsk-income')?.status === 'Verified',
      cdrBankName: 'Macquarie Bank',
      idVerified: tasks.find((t) => t.id === 'tsk-id')?.status === 'Verified',
      avmEstimate: totalSecurityValue,
      avmConfidence: combinedLvr <= 80 ? 'High' : 'Medium',
      propertyAddress: primarySecurity
        ? `${primarySecurity.address}, ${primarySecurity.suburb} ${primarySecurity.state} ${primarySecurity.postcode}`
        : `${property.suburb} ${property.state}`,
      state: primarySecurity?.state ?? property.state,
      propertyValue: totalSecurityValue,
      loanAmount: costs.loanAmountRequired,
      lvr: combinedLvr,
      productName: `${splits.length}-Split Package (${activeProduct.name})`,
      interestRate: blendedSplitRate,
      monthlyRepayment: combinedSplitMonthly,
      serviceabilityPass,
      borrowingPower: assessment.maxBorrowingPower,
    };
    logEvent('S.11', `Executed drawdown ${ref} for ${formatAud(costs.loanAmountRequired)}.`, 'Settlements');
    pushCustomerNotification(
      'SMS',
      'Setup & Get',
      `Congratulations — loan ${ref} settled!`,
      `Your ${formatAud(costs.loanAmountRequired)} loan settled via PEXA. Your welcome pack and repayment schedule are ready.`
    );
    if (user) {
      void saveLoanApplicationToCloud(
        {
          id: ref,
          referenceNumber: ref,
          status: 'Settled',
          channel,
          applicantName: primaryName.trim() || 'Primary Applicant',
          employmentType,
          state: primarySecurity?.state ?? property.state,
          purpose: profile.purpose,
          isRefinance: profile.purpose === 'refinance',
          isNewBuildOrBridging: Boolean(profile.isNewBuildOrBridging),
          useDepositScheme: Boolean(profile.useFirstHomeGuarantee),
          isSingleParentScheme: Boolean(profile.isSingleParentScheme),
          propertyValue: totalSecurityValue,
          loanAmount: costs.loanAmountRequired,
          grossAnnualIncome: assessment.grossAnnualIncome,
          lvr: combinedLvr,
          dtiRatio: assessment.dtiRatio,
          assessmentRatePct: assessment.assessmentRatePct,
          productName: `${splits.length}-Split Package (${activeProduct.name})`,
          interestRate: blendedSplitRate,
          rateLockActive: rateLockActive && hasFixedSplit,
          rateLockFee,
          rateLockCertRef: rateLockCertRef ?? '',
          rateLockExpiresAt: rateLockActive ? rateLockExpiryLabel : '',
          preApprovalExpiresAt: preApprovalExpiry90d,
          borrowerCount: profile.applicants,
          notes: `Settled via PEXA. Rate Lock fee ${formatAud(rateLockFee)} deducted from net drawdown.`,
        },
        `Drawdown settled for ${formatAud(costs.loanAmountRequired)} via PEXA.`,
        {
          channel: 'SMS',
          stage: 'Setup & Get',
          title: `Congratulations — loan ${ref} settled!`,
          preview: `Your ${formatAud(costs.loanAmountRequired)} home loan settled via PEXA.`,
        }
      ).then(() => onCloudLoanSaved?.());
    }
    onCompleteFulfillment(record);
  };

  const handleCopyCreditMemo = async () => {
    const ok = await copyMarkdownText(creditMemo.fullText);
    if (ok) onNotify?.('Credit Assessment Memo copied to clipboard.');
  };

  const stageStatusMeta: Record<L1Stage, { num: MainStage; status: string; done: boolean }> = {
    Explore: {
      num: 1,
      status: serviceabilityPass ? 'Ready' : 'Check buffer',
      done: stage > 1,
    },
    Apply: {
      num: 2,
      status: consentAccepted ? `${splits.length} split(s) · ${documents.length} doc` : 'Consent needed',
      done: stage > 2,
    },
    'Assess & Verify': {
      num: 3,
      status:
        flaggedTaskCount > 0
          ? `${flaggedTaskCount} flagged`
          : `${verifiedTaskCount}/${tasks.length} verified`,
      done: allTasksVerified && stage > 3,
    },
    'Setup & Get': {
      num: 4,
      status: drawdownExecuted
        ? 'Settled'
        : accountOpen
        ? `${computedSplits.length} acct open`
        : 'Open & settle',
      done: drawdownExecuted,
    },
    Manage: {
      num: 5,
      status: 'Experience preview',
      done: false,
    },
    Close: {
      num: 6,
      status: 'Out of scope',
      done: false,
    },
  };

  const applyTabs: { id: ApplyTab; label: string; icon: typeof Landmark }[] = [
    { id: 'product', label: '01. Product & Splits', icon: Landmark },
    { id: 'securities', label: '02. Securities', icon: Building2 },
    { id: 'financial', label: '03. Financial', icon: Wallet },
    { id: 'documents', label: '04. Docs & OCR', icon: FileUp },
  ];

  const manageExperiences = EXPERIENCE_CAPABILITIES.filter((e) => e.stage === 'Manage');
  const autoDecisionPass = serviceabilityPass && lvrPass && !highDtiWarning && consentAccepted;
  const readinessChecks = [
    { id: 'svc', label: 'Serviceability surplus', pass: serviceabilityPass, code: 'E.8' },
    { id: 'lvr', label: `LVR ≤ ${policy.maxLvrStandard}%`, pass: lvrPass, code: 'A.13' },
    { id: 'dti', label: 'DTI below 6.0x cap', pass: !highDtiWarning, code: 'AV.10' },
    { id: 'spl', label: 'Split total = 100%', pass: totalSplitPct === 100, code: 'A.12' },
    { id: 'cns', label: 'Consent captured', pass: consentAccepted, code: 'A.10' },
    { id: 'doc', label: 'Supporting doc uploaded', pass: documents.length > 0, code: 'A.18' },
  ];
  const passedReadinessCount = readinessChecks.filter((c) => c.pass).length;
  const readinessPct = Math.round((passedReadinessCount / readinessChecks.length) * 100);
  const totalOffsetAccounts = computedSplits.reduce((sum, sp) => sum + sp.offsetAccountNumbers.length, 0);
  const estimatedTimeToYes =
    readinessPct === 100 && cdrPrefilled && avmChecked
      ? '~2 hrs (STP Fast-Track)'
      : readinessPct === 100
      ? '~1 business day'
      : '1–3 days (Review)';
  const fixedSplitCount = computedSplits.filter((sp) => sp.rateType !== 'Variable').length;
  const fixedSplitAmount = computedSplits
    .filter((sp) => sp.rateType !== 'Variable')
    .reduce((sum, sp) => sum + sp.amount, 0);
  const firstFixedSplitRate =
    computedSplits.find((sp) => sp.rateType !== 'Variable')?.rate ?? activeProduct.interestRate;
  const hasFixedSplit = fixedSplitAmount > 0;
  // Compare Big-4 Rate Lock rules: NAB (0.15% rounded $10, lower-of rate) vs CBA ($750 flat/acct, locked rate kept, Contract of Sale required)
  const previewRateLockFee = hasFixedSplit
    ? rateLockPolicyMode === 'CBA'
      ? fixedSplitCount * 750
      : calculateRateLockFee(fixedSplitAmount, policy.rateLockFeePct)
    : 0;
  const rateLockEligible =
    hasFixedSplit &&
    (rateLockPolicyMode === 'NAB' ||
      profile.purpose === 'refinance' ||
      hasSignedContractOfSale);
  const rateLockFee = rateLockActive && hasFixedSplit ? previewRateLockFee : 0;
  const settlementMarketFixedRate = Number(
    Math.max(2.5, firstFixedSplitRate + rateLockMarketMove).toFixed(2)
  );
  const effectiveLockedSettlementRate =
    rateLockActive && hasFixedSplit
      ? rateLockPolicyMode === 'CBA'
        ? firstFixedSplitRate
        : Math.min(firstFixedSplitRate, settlementMarketFixedRate)
      : settlementMarketFixedRate;
  const preApprovalExpiry90d = useMemo(() => formatPreApprovalExpiry(90), []);
  const rateLockExpiryPreview = preApprovalExpiry90d;
  const rateLockExpiryLabel = rateLockExpiresAt ?? rateLockExpiryPreview;

  // NAB deducts non-refundable fee at drawdown; CBA debits $750 flat per fixed account upon processing
  const stampDutyAndReg = costs.stampDuty + costs.transferAndMortgageFees;
  const vendorDisbursement = Math.max(0, costs.loanAmountRequired - costs.lmiEstimate - rateLockFee);
  const totalFundsRequired = property.propertyValue + stampDutyAndReg + costs.lmiEstimate;
  const totalFundsAvailable = property.depositAvailable + vendorDisbursement;
  const fundsShortfall = Math.max(0, totalFundsRequired - totalFundsAvailable);
  const indicativeBreakCost = hasFixedSplit
    ? estimateFixedBreakCost(
        fixedSplitAmount,
        effectiveLockedSettlementRate,
        Math.max(2.5, effectiveLockedSettlementRate - 0.5),
        18
      )
    : 0;

  const handleToggleRateLock = () => {
    if (!hasFixedSplit) {
      onNotify?.('Add or switch to a Fixed 2yr/3yr split before enabling Rate Lock.');
      return;
    }
    if (rateLockActive) {
      setRateLockActive(false);
      setRateLockCertRef(null);
      setRateLockExpiresAt(null);
      logEvent('A.7', '90-day Fixed Rate Lock cancelled (fee non-refundable if already charged). Fixed split uses settlement-day rate.');
      onNotify?.('Rate Lock removed.');
      return;
    }
    if (!rateLockEligible) {
      onNotify?.('CBA policy requires a signed Contract of Sale before Rate Lock (Home Seeker pre-approvals excluded).');
      return;
    }
    const cert = `RL-${new Date().getFullYear()}-${String(1000 + Math.floor(Math.random() * 8999))}`;
    const expLabel = formatPreApprovalExpiry(90);
    const fee =
      rateLockPolicyMode === 'CBA'
        ? fixedSplitCount * 750
        : calculateRateLockFee(fixedSplitAmount, policy.rateLockFeePct);
    setRateLockActive(true);
    setRateLockCertRef(cert);
    setRateLockExpiresAt(expLabel);
    const modeSummary =
      rateLockPolicyMode === 'CBA'
        ? `CBA $750 flat/acct × ${fixedSplitCount}, locked rate kept`
        : `NAB ${policy.rateLockFeePct.toFixed(2)}% rounded $10, lower-of rate`;
    logEvent(
      'A.7',
      `90-day Rate Lock applied on ${formatAud(fixedSplitAmount)} · fee ${formatAud(fee)} (${modeSummary}).`,
      'Pricing Engine'
    );
    logEvent('A.9', `Issued Rate Lock Certificate ${cert} valid until ${expLabel}.`, 'Outbound Docs');
    pushCustomerNotification(
      'Email',
      'Apply',
      `90-day Fixed Rate Lock confirmed (${cert})`,
      `Locked on ${formatAud(fixedSplitAmount)} until ${expLabel}. Fee ${formatAud(fee)} (${modeSummary}).`
    );
    onNotify?.(`90-day Rate Lock confirmed (${cert}) · fee ${formatAud(fee)} (${rateLockPolicyMode}).`);
  };

  const handleRenewRateLock = () => {
    if (!hasFixedSplit) return;
    const cert = `RL-${new Date().getFullYear()}-${String(1000 + Math.floor(Math.random() * 8999))}`;
    const expLabel = formatPreApprovalExpiry(90);
    const fee =
      rateLockPolicyMode === 'CBA'
        ? fixedSplitCount * 750
        : calculateRateLockFee(fixedSplitAmount, policy.rateLockFeePct);
    setRateLockActive(true);
    setRateLockCertRef(cert);
    setRateLockExpiresAt(expLabel);
    logEvent('A.7', `Rate Lock renewed for 90 days (${cert}) until ${expLabel} · fee ${formatAud(fee)}.`, 'Pricing Engine');
    pushCustomerNotification(
      'SMS',
      'Setup & Get',
      `Rate Lock renewed (${cert})`,
      `Your fixed rate lock has been extended to ${expLabel}. Rate Lock Certificate sent to ${email}.`
    );
    onNotify?.(`Rate Lock renewed until ${expLabel} (${cert}).`);
  };

  const handleCdrPrefill = () => {
    setCdrPrefilled(true);
    onProfileChange({
      applicant1Income: Math.max(profile.applicant1Income, 168000),
      monthlyLivingExpenses: Math.max(profile.monthlyLivingExpenses, 3600),
    });
    logEvent('A.17', 'Verified 90-day Open Banking (CDR) income & expenses.', 'CDR Feed');
    onNotify?.('Open Banking (CDR) data pre-filled income and living expenses.');
  };

  const handleCheckAvm = () => {
    setAvmChecked(true);
    logEvent(
      'AV.14',
      `Instant AVM completed: ${formatAud(totalSecurityValue)} (${combinedLvr <= 80 ? 'High' : 'Medium'} confidence).`,
      'AVM Engine'
    );
    onNotify?.(`Instant AVM estimate confirmed: ${formatAud(totalSecurityValue)}.`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            6-Stage Home Loan Prototype · CIS #{cisId} · {primaryName}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Home Loan Prototype
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span>
            Facility: <strong className="text-slate-900 font-mono">{formatAud(costs.loanAmountRequired)}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>
            LVR: <strong className="text-slate-900 font-mono">{combinedLvr.toFixed(1)}%</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>
            Rate: <strong className="text-[#C80000] font-mono">{blendedSplitRate.toFixed(2)}% p.a.</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>
            DTI: <strong className={highDtiWarning ? 'text-red-700 font-mono' : 'text-slate-900 font-mono'}>{assessment.dtiRatio.toFixed(1)}x</strong>
          </span>
          {onOpenCapabilities && (
            <>
              <span aria-hidden="true" className="text-slate-300 hidden sm:inline">·</span>
              <button
                type="button"
                onClick={onOpenCapabilities}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#C80000] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5" />
                Capability Map
              </button>
            </>
          )}
        </div>
      </div>

      {/* 6-Stage L1 Capability Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {L1_STAGES.map((st) => {
          const meta = stageStatusMeta[st.id];
          const isActive = stage === meta.num;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStage(meta.num)}
              className={`text-left rounded-xl border overflow-hidden transition-colors cursor-pointer bg-white ${
                isActive
                  ? 'border-[#C80000] shadow-xs'
                  : st.inScopeCore
                  ? 'border-slate-200 hover:border-slate-300'
                  : 'border-slate-200 border-dashed opacity-90 hover:opacity-100'
              }`}
            >
              <div className={`px-3 py-1.5 flex items-center justify-between text-white ${st.headerBg}`}>
                <span className="text-[11px] font-semibold">0{meta.num}</span>
                {meta.done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                ) : !st.inScopeCore ? (
                  <span className="text-[10px] font-medium text-white/85">
                    {st.id === 'Manage' ? 'Preview' : 'Later'}
                  </span>
                ) : isActive ? (
                  <span className="text-[10px] font-medium text-white/95">Active</span>
                ) : null}
              </div>
              <div className="p-3">
                <p className="text-xs font-semibold text-slate-900 truncate">{st.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{meta.status}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Channel, Readiness & Time-to-Yes Tracker (Macquarie / Loanapp / nCino benchmark) */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg">
            {(['Broker', 'Direct'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => {
                  setChannel(ch);
                  logEvent('AV.11', `Switched origination channel to ${ch}.`, ch);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  channel === ch
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 text-slate-600 tabular-nums">
            <Activity className="w-3.5 h-3.5 text-[#C80000]" />
            Readiness:{' '}
            <strong className={readinessPct === 100 ? 'text-emerald-800 font-mono' : 'text-amber-700 font-mono'}>
              {readinessPct}%
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-300 hidden sm:inline">·</span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Est. Time-to-Yes: <strong className="text-slate-900">{estimatedTimeToYes}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 tabular-nums">
          <span className={cdrPrefilled ? 'text-emerald-800 font-medium' : 'text-slate-500'}>
            CDR: {cdrPrefilled ? 'Connected' : 'Optional'}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className={avmChecked ? 'text-emerald-800 font-medium' : 'text-slate-500'}>
            AVM: {avmChecked ? 'Verified' : 'Pending'}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-slate-600">
            Offsets: <strong className="font-mono text-slate-900">{totalOffsetAccounts}</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowAuditLog((v) => !v)}
            className="inline-flex items-center gap-1 font-medium text-[#C80000] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            Audit ({auditEvents.length})
          </button>
        </div>
      </div>

      {/* STAGE 1: EXPLORE (NEEDS, AFFORDABILITY & OPTIONS) */}
      {stage === 1 && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-5">
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900">
                      Customer, Needs & Goals
                    </h2>
                    <CapTagGroup codes={['E.1', 'E.2', 'E.4']} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Capture core borrower details, goals and indicative pricing before applying.
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {([1, 2] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onProfileChange({ applicants: cnt })}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        profile.applicants === cnt
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {cnt === 1 ? 'Single' : 'Joint'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="s1-cis" className="block text-xs font-medium text-slate-700 mb-1.5">
                    CIS Customer ID
                  </label>
                  <input
                    id="s1-cis"
                    type="text"
                    value={cisId}
                    onChange={(e) => setCisId(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="s1-residency" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Residency Status
                  </label>
                  <select
                    id="s1-residency"
                    value={residencyStatus}
                    onChange={(e) =>
                      setResidencyStatus(
                        e.target.value as 'Australian Citizen' | 'Permanent Resident' | 'Eligible NZ Citizen'
                      )
                    }
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="Australian Citizen">Australian Citizen</option>
                    <option value="Permanent Resident">Permanent Resident</option>
                    <option value="Eligible NZ Citizen">Eligible NZ Citizen</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="s1-name1" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Primary Applicant
                  </label>
                  <input
                    id="s1-name1"
                    type="text"
                    value={primaryName}
                    onChange={(e) => setPrimaryName(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                {profile.applicants === 2 ? (
                  <div>
                    <label htmlFor="s1-name2" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Co-Applicant
                    </label>
                    <input
                      id="s1-name2"
                      type="text"
                      value={coApplicantName}
                      onChange={(e) => setCoApplicantName(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="s1-dep" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Dependents
                    </label>
                    <select
                      id="s1-dep"
                      value={profile.dependents}
                      onChange={(e) => onProfileChange({ dependents: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {[0, 1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n === 4 ? '4+ dependents' : `${n} dependents`}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="s1-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="s1-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="s1-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Australian Mobile
                  </label>
                  <input
                    id="s1-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="s1-emp-type" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Employment Basis
                  </label>
                  <select
                    id="s1-emp-type"
                    value={employmentType}
                    onChange={(e) =>
                      setEmploymentType(
                        e.target.value as
                          | 'PAYG Full-Time'
                          | 'PAYG Part-Time'
                          | 'Self-Employed (ABN)'
                          | 'Trust / Company'
                      )
                    }
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="PAYG Full-Time">PAYG Full-Time</option>
                    <option value="PAYG Part-Time">PAYG Part-Time</option>
                    <option value="Self-Employed (ABN)">Self-Employed (ABN &gt; 24 mo)</option>
                    <option value="Trust / Company">Trust / Company Structure</option>
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {employmentType === 'Self-Employed (ABN)'
                      ? 'Docs: 2 yrs tax returns, NOA & P&L / business financials.'
                      : employmentType === 'Trust / Company'
                      ? 'Docs: Trust deed, 2 yrs financials, ASIC extract & UBO check.'
                      : 'Docs: 2 recent payslips or Open Banking (CDR) feed.'}
                  </p>
                </div>

                <div>
                  <label htmlFor="s1-employer" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Employer / Business
                  </label>
                  <input
                    id="s1-employer"
                    type="text"
                    value={employerName}
                    onChange={(e) => setEmployerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Quick Loan Goal Row (full product & split choices live in Stage 2) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Loan Purpose
                  </label>
                  <select
                    value={profile.purpose}
                    onChange={(e) => onProfileChange({ purpose: e.target.value as LoanPurpose })}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="owner_occupier">Owner-Occupier</option>
                    <option value="investor">Residential Investor</option>
                    <option value="refinance">Refinance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Target Deposit ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={property.depositAvailable}
                    onChange={(e) => onPropertyChange({ depositAvailable: Math.max(0, Number(e.target.value)) })}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profile.isFirstHomeBuyer}
                      onChange={(e) => onProfileChange({ isFirstHomeBuyer: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>First Home Buyer (5% Deposit Scheme)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(profile.isSingleParentScheme)}
                      onChange={(e) =>
                        onProfileChange({
                          isSingleParentScheme: e.target.checked,
                          useFirstHomeGuarantee: e.target.checked ? true : profile.useFirstHomeGuarantee,
                        })
                      }
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>2% Single-Parent Deposit Scheme</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(profile.isNewBuildOrBridging)}
                      onChange={(e) => onProfileChange({ isNewBuildOrBridging: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>Newly built / bridging (DTI cap exempt)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={vulnerabilityFlag}
                      onChange={(e) => setVulnerabilityFlag(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>Vulnerability / Accessibility Support</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasGuarantor}
                      onChange={(e) => {
                        setHasGuarantor(e.target.checked);
                        if (!e.target.checked) setGuarantorIlaVerified(false);
                      }}
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>Family Guarantor (ILA &amp; Meeting Gate)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={groupDebtUnder5m}
                      onChange={(e) => setGroupDebtUnder5m(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>Small Biz / Trust &lt;$5M Group Debt (BCOP 2025)</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => setStage(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Continue to Apply
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {vulnerabilityFlag && (
                <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-amber-900">
                      Banking Code 2025 Specialist Support Active
                    </p>
                    <p className="text-amber-800 mt-0.5 leading-snug">
                      {dfvSafeMode
                        ? 'Safe Mode ON: shared portal alerts masked, safe contact channel enforced, and joint redraw freeze flagged.'
                        : 'Enable Safe Mode for family violence or financial abuse to mask shared alerts and protect redraw access.'}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 font-medium text-amber-950 whitespace-nowrap shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dfvSafeMode}
                      onChange={(e) => {
                        setDfvSafeMode(e.target.checked);
                        logEvent(
                          'REG-12',
                          e.target.checked
                            ? 'DFV Safe Mode enabled (masked shared alerts & redraw freeze flagged).'
                            : 'DFV Safe Mode disabled.'
                        );
                      }}
                      className="w-4 h-4 rounded border-amber-400 accent-[#C80000]"
                    />
                    <span>DFV Safe Mode</span>
                  </label>
                </div>
              )}

              {(hasGuarantor || groupDebtUnder5m) && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  {hasGuarantor && (
                    <label className="flex items-start gap-2 text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={guarantorIlaVerified}
                        onChange={(e) => {
                          setGuarantorIlaVerified(e.target.checked);
                          logEvent(
                            'REG-13',
                            e.target.checked
                              ? 'Guarantor meeting logged, Independent Legal Advice (ILA) cert & substantial benefit verified.'
                              : 'Guarantor ILA verification cleared — settlement gate active.'
                          );
                        }}
                        className="w-4 h-4 mt-0.5 rounded border-slate-300 accent-[#C80000] shrink-0"
                      />
                      <span>
                        <strong>Guarantor Gate (REG-13):</strong> Meeting logged, ILA certificate uploaded &amp; substantial-benefit / no-coercion check passed.
                      </span>
                    </label>
                  )}
                  {groupDebtUnder5m && (
                    <p className="text-[11px] text-emerald-800">
                      <strong>BCOP 2025 Small Business Protection Active (REG-14):</strong> Total group exposure (incl. undrawn &amp; new) is under $5M.
                    </p>
                  )}
                </div>
              )}

              {/* AML/CTF Tranche 2 — Source of Funds & ≥25% UBO (REG-15) */}
              <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1 block">
                  <span className="font-medium text-slate-700">Deposit Source of Funds (AML/CTF · REG-15)</span>
                  <select
                    value={sourceOfFunds}
                    onChange={(e) => setSourceOfFunds(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option>Genuine savings (salary)</option>
                    <option>Sale of existing property</option>
                    <option>Family gift (statutory declaration)</option>
                    <option>Trust / Company distribution</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 pt-4 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uboVerified}
                    onChange={(e) => setUboVerified(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 accent-[#C80000] shrink-0"
                  />
                  <span>≥25% UBO &amp; Tranche 2 conveyancer KYC checked</span>
                </label>
              </div>
            </section>
          </div>

          {/* Right: Affordability & Calculators Card */}
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Affordability Check</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Live stress-test before you apply</p>
              </div>
              <CapTagGroup codes={['E.8', 'E.6']} />
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Est. Borrowing Power</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900">
                  {formatAud(assessment.maxBorrowingPower)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Target Loan Needed</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {formatAud(costs.loanAmountRequired)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Headroom</dt>
                <dd
                  className={`font-mono tabular-nums font-medium ${
                    serviceabilityPass ? 'text-emerald-800' : 'text-red-700'
                  }`}
                >
                  {serviceabilityPass ? '+' : '-'}
                  {formatAud(Math.abs(assessment.maxBorrowingPower - costs.loanAmountRequired))}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">APRA Test Rate</dt>
                <dd className="font-mono tabular-nums text-slate-700">
                  {assessment.assessmentRatePct.toFixed(2)}% p.a.
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Est. Stamp Duty ({primarySecurity?.state})</dt>
                <dd className="font-mono tabular-nums text-slate-700">
                  {formatAud(costs.stampDuty)}
                </dd>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-100">
                <dt className="text-slate-600 font-medium">Indicative Monthly</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#C80000]">
                  {formatAud(combinedSplitMonthly)}
                </dd>
              </div>
            </dl>

            {/* Fast-Track Digital Pre-Fill (Unloan / Macquarie / ANZ Plus benchmark) */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-medium text-slate-500">Fast-Track Verification</p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={handleCdrPrefill}
                  className={`inline-flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    cdrPrefilled
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw className={`w-3.5 h-3.5 ${cdrPrefilled ? 'text-emerald-700' : 'text-[#2563EB]'}`} />
                    {cdrPrefilled ? 'CDR Open Banking Connected' : 'Pre-fill via Open Banking (CDR)'}
                  </span>
                  <CapTag code="A.17" />
                </button>
                {cdrPrefilled && (
                  <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                    <span>Auto-purge raw feed: 90d</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCdrPrefilled(false);
                        logEvent('REG-18', 'CDR consent revoked by borrower; raw feed purge queued.');
                        onNotify?.('CDR consent revoked and raw bank feed scheduled for purge.');
                      }}
                      className="font-medium text-[#C80000] hover:underline cursor-pointer"
                    >
                      Revoke CDR
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleCheckAvm}
                  className={`inline-flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    avmChecked
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Home className={`w-3.5 h-3.5 ${avmChecked ? 'text-emerald-700' : 'text-[#7C3AED]'}`} />
                    {avmChecked
                      ? `AVM: ${formatAud(totalSecurityValue)} (${combinedLvr <= 80 ? 'High' : 'Med'})`
                      : 'Check Instant Property AVM'}
                  </span>
                  <CapTag code="AV.14" />
                </button>
                {/* APRA CPG 229 Climate Risk & NatHERS Green Loan (REG-24) */}
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-700">Climate Risk (CPG 229)</span>
                    <button
                      type="button"
                      onClick={() =>
                        setClimateRisk((prev) =>
                          prev === 'Low' ? 'Elevated (Flood/Bushfire)' : 'Low'
                        )
                      }
                      className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                        climateRisk === 'Low'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {climateRisk}
                    </button>
                  </div>
                  {climateRisk !== 'Low' && (
                    <p className="text-[10px] text-amber-800 leading-snug">
                      Mandatory building insurance &amp; valuation hazard review triggered pre-settlement.
                    </p>
                  )}
                  <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nathersEligible}
                      onChange={(e) => setNathersEligible(e.target.checked)}
                      className="rounded border-slate-300 accent-emerald-700"
                    />
                    <span>NatHERS ≥7★ Green Home Loan eligible</span>
                  </label>
                </div>
              </div>
            </div>

            {onNavigateSection && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-slate-400" />
                  Quick Explore Calculators
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateSection('borrowing')}
                    className="px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    Borrowing Power
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('simulator')}
                    className="px-2.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    Offset Simulator
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setStage(2)}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
            >
              Start Application (Apply)
            </button>
          </aside>
        </div>
      )}

      {/* STAGE 2: APPLY (PRODUCT, SECURITIES, FINANCIAL, DOCS & CONSENTS) */}
      {stage === 2 && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-5">
            {/* 4 Apply Sub-tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
              {applyTabs.map((tab) => {
                const Icon = tab.icon;
                const active = applyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setApplyTab(tab.id)}
                    className={`flex items-center justify-center gap-1.5 px-2.5 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#C80000]' : ''}`} />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 2A: Product & Multi-Tranche Splits */}
            {applyTab === 'product' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        Product, Eligibility & Splits
                      </h2>
                      <CapTagGroup codes={['A.1', 'A.11', 'A.12', 'A.4']} />
                    </div>
                    <p className="text-xs text-slate-500">
                      Configure up to 4 fixed or variable splits with offset links and optional pricing escalation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextVal = !pricingEscalated;
                      setPricingEscalated(nextVal);
                      logEvent(
                        'A.4',
                        nextVal
                          ? 'Discretionary -0.10% p.a. pricing discount applied.'
                          : 'Pricing escalation discount removed.'
                      );
                      onNotify?.(
                        nextVal
                          ? 'Pricing discount (-0.10% p.a.) applied to all splits (A.4).'
                          : 'Pricing escalation discount removed.'
                      );
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      pricingEscalated
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {pricingEscalated ? '−0.10% Discount Applied' : 'Request Rate Discount (−0.10%)'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Loan Purpose
                    </label>
                    <select
                      value={profile.purpose}
                      onChange={(e) => onProfileChange({ purpose: e.target.value as LoanPurpose })}
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="owner_occupier">Owner-Occupier</option>
                      <option value="investor">Residential Investor</option>
                      <option value="refinance">Refinance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Base Reference Product
                    </label>
                    <select
                      value={property.selectedProductId}
                      onChange={(e) => onPropertyChange({ selectedProductId: e.target.value })}
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.interestRate.toFixed(2)}%)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Loan Term
                    </label>
                    <select
                      value={property.loanTermYears}
                      onChange={(e) => onPropertyChange({ loanTermYears: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {[15, 20, 25, 30].map((yr) => (
                        <option key={yr} value={yr}>{yr} years</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Split Facilities Builder */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Facility Splits ({splits.length} of 4)
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Allocation: <strong className={totalSplitPct === 100 ? 'text-emerald-800' : 'text-amber-700'}>{totalSplitPct}%</strong> · Blended Rate: <strong className="font-mono text-[#C80000]">{blendedSplitRate.toFixed(2)}% p.a.</strong> · Self-serve split available for ≤ 2 borrowers.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={splits.length >= 4}
                      onClick={handleAddSplit}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Split
                    </button>
                  </div>

                  <div className="space-y-3">
                    {computedSplits.map((sp, idx) => (
                      <div key={sp.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            Split #{idx + 1} · {formatAud(sp.amount)} ({sp.rate.toFixed(2)}% p.a. · {formatAud(sp.monthly)}/mo)
                          </span>
                          {splits.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSplit(sp.id)}
                              className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">Facility Name</label>
                            <input
                              type="text"
                              value={sp.name}
                              onChange={(e) => handleUpdateSplit(sp.id, { name: e.target.value })}
                              className="w-full px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">Rate Type</label>
                            <select
                              value={sp.rateType}
                              onChange={(e) => {
                                const rt = e.target.value as FacilitySplit['rateType'];
                                handleUpdateSplit(sp.id, {
                                  rateType: rt,
                                  hasOffset: rt === 'Variable',
                                  rateOffset: rt === 'Fixed 2yr' ? -0.25 : rt === 'Fixed 3yr' ? -0.2 : 0,
                                });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg"
                            >
                              <option value="Variable">Variable</option>
                              <option value="Fixed 2yr">Fixed 2yr</option>
                              <option value="Fixed 3yr">Fixed 3yr</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">Share (%)</label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={5}
                              value={sp.sharePct}
                              onChange={(e) =>
                                handleUpdateSplit(sp.id, { sharePct: Math.max(0, Math.min(100, Number(e.target.value))) })
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700">
                          <select
                            aria-label="Split repayment type"
                            value={sp.repaymentType}
                            onChange={(e) => handleUpdateSplit(sp.id, { repaymentType: e.target.value as RepaymentType })}
                            className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md"
                          >
                            <option value="principal_interest">Principal & Interest</option>
                            <option value="interest_only">Interest Only</option>
                          </select>
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sp.hasOffset}
                              disabled={sp.rateType !== 'Variable'}
                              onChange={(e) =>
                                handleUpdateSplit(sp.id, {
                                  hasOffset: e.target.checked,
                                  offsetCount: e.target.checked ? Math.max(1, sp.offsetCount || 1) : 0,
                                })
                              }
                              className="w-3.5 h-3.5 accent-[#C80000]"
                            />
                            <span className={sp.rateType !== 'Variable' ? 'text-slate-400' : ''}>
                              100% Offset Account(s)
                            </span>
                          </label>
                          {sp.hasOffset && sp.rateType === 'Variable' && (
                            <label className="inline-flex items-center gap-1.5 text-slate-600">
                              <span>Count:</span>
                              <select
                                aria-label="Number of linked offset accounts"
                                value={sp.offsetCount}
                                onChange={(e) =>
                                  handleUpdateSplit(sp.id, { offsetCount: Number(e.target.value) })
                                }
                                className="px-2 py-1 text-xs font-mono bg-white border border-slate-300 rounded-md"
                              >
                                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                                  <option key={n} value={n}>
                                    {n} {n === 1 ? 'offset' : 'offsets'}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 90-Day Fixed Rate Lock (A.7 / A.9 / CO.7) — NAB vs CBA public rules */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Lock className={`w-4 h-4 ${rateLockActive && hasFixedSplit ? 'text-[#C80000]' : 'text-slate-500'}`} />
                          <p className="text-xs font-semibold text-slate-900">
                            90-Day Fixed Rate Lock ({rateLockPolicyMode === 'CBA' ? 'CBA $750 Flat Rule' : 'NAB Lower-Rate Rule'})
                          </p>
                          <CapTagGroup codes={['A.7', 'A.9', 'CO.7']} />
                        </div>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {hasFixedSplit ? (
                            rateLockActive ? (
                              <>
                                Locked on <strong>{formatAud(fixedSplitAmount)}</strong> ({fixedSplitCount} fixed split{fixedSplitCount === 1 ? '' : 's'}) until{' '}
                                <strong>{rateLockExpiryLabel}</strong> · Ref{' '}
                                <span className="font-mono">{rateLockCertRef}</span> · Fee{' '}
                                <strong>{formatAud(rateLockFee)}</strong>{' '}
                                {rateLockPolicyMode === 'CBA'
                                  ? '($750 flat/account, non-refundable).'
                                  : `(${policy.rateLockFeePct.toFixed(2)}%, rounded $10, deducted at drawdown).`}
                              </>
                            ) : (
                              <>
                                Lock <strong>{formatAud(fixedSplitAmount)}</strong> for 90 days (until {rateLockExpiryPreview}) for{' '}
                                <strong>{formatAud(previewRateLockFee)}</strong>{' '}
                                {rateLockPolicyMode === 'CBA'
                                  ? `($750 flat × ${fixedSplitCount} fixed account${fixedSplitCount === 1 ? '' : 's'}, debited on processing).`
                                  : `(${policy.rateLockFeePct.toFixed(2)}% rounded to nearest $10, deducted at drawdown).`}
                              </>
                            )
                          ) : (
                            'No Fixed 2yr/3yr split selected — Rate Lock applies to new fixed splits only (not mid-term rollovers).'
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!hasFixedSplit || (!rateLockActive && !rateLockEligible)}
                        onClick={handleToggleRateLock}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          rateLockActive && hasFixedSplit
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        {rateLockActive && hasFixedSplit ? 'Locked · Remove' : 'Lock Fixed Rate (90d)'}
                      </button>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-[11px]">
                      <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-md p-0.5">
                        {(['NAB', 'CBA'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setRateLockPolicyMode(mode)}
                            className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                              rateLockPolicyMode === mode
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {mode === 'NAB' ? 'NAB 0.15% · Lower Rate' : 'CBA $750 Flat · Contract Gate'}
                          </button>
                        ))}
                      </div>
                      {rateLockPolicyMode === 'CBA' && profile.purpose !== 'refinance' && (
                        <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={hasSignedContractOfSale}
                            onChange={(e) => setHasSignedContractOfSale(e.target.checked)}
                            className="w-3.5 h-3.5 accent-[#C80000]"
                          />
                          <span>Signed Contract of Sale attached (required by CBA)</span>
                        </label>
                      )}
                    </div>

                    {hasFixedSplit && (
                      <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-600">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>Settlement-day fixed rate move:</span>
                          {([-0.25, 0, 0.25, 0.5] as const).map((delta) => (
                            <button
                              key={delta}
                              type="button"
                              onClick={() => setRateLockMarketMove(delta)}
                              className={`px-2 py-0.5 rounded border font-mono cursor-pointer ${
                                rateLockMarketMove === delta
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {delta > 0 ? `+${delta.toFixed(2)}%` : `${delta.toFixed(2)}%`}
                            </button>
                          ))}
                        </div>
                        <span className="font-mono tabular-nums text-slate-800">
                          Locked {firstFixedSplitRate.toFixed(2)}% vs Market {settlementMarketFixedRate.toFixed(2)}% →{' '}
                          <strong className="text-emerald-800">
                            You pay {effectiveLockedSettlementRate.toFixed(2)}%
                          </strong>
                        </span>
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500">
                      {rateLockPolicyMode === 'CBA'
                        ? 'CBA public rule: locked rate applies even if market drops (unless broken; $750 fee non-refundable). Fixed extra repayments capped at $10,000/yr before ERA.'
                        : 'NAB public rule: fee is non-refundable if cancelled or settled after 90 days; lower of locked vs. settlement rate applies. Excluded on rollovers.'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStage(1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Explore
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplyTab('securities')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                  >
                    Next: Securities
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* 2B: Multi-Security Collateral & Per-Security LVR */}
            {applyTab === 'securities' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        Multi-Security Collateral & LVR
                      </h2>
                      <CapTagGroup codes={['A.13', 'A.5']} />
                    </div>
                    <p className="text-xs text-slate-500">
                      Toggle cross-collateralisation and check per-security LVR and LMI exposure.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={crossCollateralised}
                        onChange={(e) => setCrossCollateralised(e.target.checked)}
                        className="w-4 h-4 accent-[#C80000]"
                      />
                      <span>Cross-Collateralised</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAddSecurity}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Security
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {securities.map((sec, idx) => {
                    const secAllocatedLoan = crossCollateralised
                      ? Math.round((costs.loanAmountRequired * sec.estimatedValue) / Math.max(1, totalSecurityValue))
                      : Math.round((costs.loanAmountRequired * sec.allocatedLoanSharePct) / 100);
                    const secLvr =
                      sec.estimatedValue > 0 ? ((secAllocatedLoan / sec.estimatedValue) * 100).toFixed(1) : '0.0';

                    return (
                      <div key={sec.id} className="border border-slate-200 rounded-xl p-4 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-slate-900">
                            Security #{idx + 1} · {sec.titleReference}
                          </div>
                          <div className="flex items-center gap-3 text-xs tabular-nums">
                            <span className="text-slate-600">
                              Est. LVR:{' '}
                              <strong className={Number(secLvr) > 80 ? 'text-amber-700 font-mono' : 'text-emerald-800 font-mono'}>
                                {secLvr}%
                              </strong>
                            </span>
                            {securities.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveSecurity(sec.id)}
                                className="inline-flex items-center gap-1 text-red-700 hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-medium text-slate-700 mb-1">Street Address</label>
                            <input
                              type="text"
                              value={sec.address}
                              onChange={(e) => handleUpdateSecurity(sec.id, { address: e.target.value })}
                              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Estimated Value (AUD)</label>
                            <input
                              type="number"
                              min={100000}
                              step={10000}
                              value={sec.estimatedValue}
                              onChange={(e) =>
                                handleUpdateSecurity(sec.id, { estimatedValue: Math.max(0, Number(e.target.value)) })
                              }
                              className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Suburb</label>
                            <input
                              type="text"
                              value={sec.suburb}
                              onChange={(e) => handleUpdateSecurity(sec.id, { suburb: e.target.value })}
                              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">State</label>
                              <select
                                value={sec.state}
                                onChange={(e) => handleUpdateSecurity(sec.id, { state: e.target.value as AuState })}
                                className="w-full px-2.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                              >
                                {AU_STATES.map((st) => (
                                  <option key={st.code} value={st.code}>{st.code}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">Postcode</label>
                              <input
                                type="text"
                                maxLength={4}
                                value={sec.postcode}
                                onChange={(e) => handleUpdateSecurity(sec.id, { postcode: e.target.value })}
                                className="w-full px-2.5 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Property Type</label>
                            <select
                              value={sec.propertyType}
                              onChange={(e) =>
                                handleUpdateSecurity(sec.id, { propertyType: e.target.value as PropertyType })
                              }
                              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                            >
                              <option value="house">Established House</option>
                              <option value="townhouse">Townhouse / Terrace</option>
                              <option value="apartment">Apartment / Unit</option>
                              <option value="land_build">House & Land</option>
                            </select>
                          </div>
                        </div>

                        {!crossCollateralised && securities.length > 1 && (
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-600">Allocated Loan Share (%)</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={sec.allocatedLoanSharePct}
                              onChange={(e) =>
                                handleUpdateSecurity(sec.id, {
                                  allocatedLoanSharePct: Math.max(0, Math.min(100, Number(e.target.value))),
                                })
                              }
                              className="w-20 px-2 py-1 text-right font-mono tabular-nums border border-slate-300 rounded-md"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setApplyTab('product')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Product & Splits
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplyTab('financial')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                  >
                    Next: Financial
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* 2C: Financial Capture */}
            {applyTab === 'financial' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900">
                      Financial Position
                    </h2>
                    <CapTagGroup codes={['A.2', 'A.3', 'A.14', 'A.15', 'A.16', 'A.17']} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Income, expenses, debts & deposit using HEM floor ({formatAud(assessment.hemFloorMonthly)}/mo) and {policy.creditCardCommitmentPct}% card shading.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Applicant 1 Annual Gross Salary ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={profile.applicant1Income}
                      onChange={(e) => onProfileChange({ applicant1Income: Math.max(0, Number(e.target.value)) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  {profile.applicants === 2 && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Applicant 2 Annual Gross Salary ($)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={5000}
                        value={profile.applicant2Income}
                        onChange={(e) => onProfileChange({ applicant2Income: Math.max(0, Number(e.target.value)) })}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Bonus / Rental Income p.a. (shaded {policy.otherIncomeShadingPct}%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={2000}
                      value={profile.otherIncome}
                      onChange={(e) => onProfileChange({ otherIncome: Math.max(0, Number(e.target.value)) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Deposit / Cash Contribution ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={property.depositAvailable}
                      onChange={(e) => onPropertyChange({ depositAvailable: Math.max(0, Number(e.target.value)) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Monthly Living Expenses ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={profile.monthlyLivingExpenses}
                      onChange={(e) =>
                        onProfileChange({ monthlyLivingExpenses: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Total Credit Card Limits ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={profile.creditCardLimits}
                      onChange={(e) => onProfileChange({ creditCardLimits: Math.max(0, Number(e.target.value)) })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Other Monthly Loan Repayments ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={profile.otherMonthlyCommitments}
                      onChange={(e) =>
                        onProfileChange({ otherMonthlyCommitments: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setApplyTab('securities')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Securities
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplyTab('documents')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                  >
                    Next: Docs & OCR
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* 2D: Supporting Documents & AI OCR Extraction */}
            {applyTab === 'documents' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900">
                      Documents & AI OCR Review
                    </h2>
                    <CapTagGroup codes={['CO.1', 'A.18', 'CO.12']} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Simulated extraction. Check confidence scores, edit overrides, and apply to the deal.
                  </p>
                </div>

                {/* Quick Upload Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {(['Payslip', 'Notice of Assessment', 'Contract of Sale'] as const).map((docType) => (
                    <button
                      key={docType}
                      type="button"
                      disabled={ocrProcessing !== null}
                      onClick={() => handleSimulateOcrUpload(docType)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                      <FileUp className="w-3.5 h-3.5 text-[#C80000]" />
                      {ocrProcessing === docType ? `Extracting ${docType}...` : `Run OCR: ${docType}`}
                    </button>
                  ))}

                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#C80000] bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload Local File</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleSimulateOcrUpload('Payslip', file.name);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                </div>

                {/* Extracted Document Cards */}
                <div className="space-y-4">
                  {documents.map((doc) => (
                    <div key={doc.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{doc.fileName}</p>
                          <p className="text-xs text-slate-500">
                            {doc.docType} · Processed {doc.uploadedAt} · Status:{' '}
                            <strong className={doc.status === 'Applied' ? 'text-emerald-800' : 'text-amber-800'}>
                              {doc.status}
                            </strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyOcrDocument(doc.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                            doc.status === 'Applied'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-[#C80000] text-white hover:bg-[#A10000]'
                          }`}
                        >
                          {doc.status === 'Applied' ? 'Applied to Deal' : 'Accept & Apply Fields'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {doc.fields.map((field) => (
                          <div key={field.id} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <label className="font-medium text-slate-600">{field.label}</label>
                              <span
                                className={`font-mono tabular-nums ${
                                  field.confidence >= 95 ? 'text-emerald-800' : 'text-amber-700'
                                }`}
                              >
                                {field.confidence}% conf.
                              </span>
                            </div>
                            <input
                              type="text"
                              value={field.value}
                              onChange={(e) => handleUpdateOcrField(doc.id, field.id, e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs font-mono text-slate-900 bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  {!canSubmitToAssess && (
                    <p className="text-[11px] text-amber-800 text-right">
                      Capture consent (A.10) and set splits to 100% before submitting.
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setApplyTab('financial')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Financial
                    </button>
                    <button
                      type="button"
                      disabled={!canSubmitToAssess}
                      onClick={() => {
                        logEvent('A.1', `Application submitted via ${channel} (${readinessPct}% ready).`);
                        pushCustomerNotification(
                          'Email',
                          'Apply',
                          'Application received — verification started',
                          `Thanks ${primaryName}. We have received your ${splits.length}-split application and started automated checks.`
                        );
                        setStage(3);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Submit to Assess & Verify
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Right Summary Card: Consent, Auto-Decision & Draft */}
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Apply Summary</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Consent & instant decision check</p>
              </div>
              <CapTagGroup codes={['A.10', 'A.19']} />
            </div>

            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Borrower</dt>
                <dd className="font-medium text-slate-900 text-right">
                  {primaryName}
                  {profile.applicants === 2 ? ` & ${coApplicantName}` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Splits</dt>
                <dd className="font-medium text-slate-900 text-right">
                  {splits.length} split(s) · {blendedSplitRate.toFixed(2)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Securities ({securities.length})</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {formatAud(totalSecurityValue)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Net Loan Required</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900">
                  {formatAud(costs.loanAmountRequired)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Combined LVR</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {combinedLvr.toFixed(1)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Docs Indexed</dt>
                <dd className="font-mono tabular-nums text-slate-700">{documents.length}</dd>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-100">
                <dt className="text-slate-600 font-medium">Auto-Decision (A.19)</dt>
                <dd className={`text-xs font-semibold ${autoDecisionPass ? 'text-emerald-800' : 'text-amber-700'}`}>
                  {autoDecisionPass ? 'Conditional Pass' : 'Manual Review'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 font-medium">Combined Monthly</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#C80000]">
                  {formatAud(combinedSplitMonthly)}
                </dd>
              </div>
            </dl>

            {/* Smart Requirement Engine Readiness Checklist (Loanapp / nCino benchmark) */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                  Policy Readiness <CapTag code="C.2" />
                </span>
                <span className={`font-mono font-semibold ${readinessPct === 100 ? 'text-emerald-800' : 'text-amber-700'}`}>
                  {readinessPct}% ({passedReadinessCount}/{readinessChecks.length})
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${readinessPct}%` }}
                  className={`h-full transition-all ${readinessPct === 100 ? 'bg-emerald-600' : 'bg-amber-500'}`}
                />
              </div>
              <ul className="space-y-1 text-[11px]">
                {readinessChecks.map((chk) => (
                  <li key={chk.id} className="flex items-center justify-between gap-2">
                    <span className={chk.pass ? 'text-slate-600 inline-flex items-center gap-1.5' : 'text-amber-800 font-medium inline-flex items-center gap-1.5'}>
                      {chk.pass ? (
                        <Check className="w-3 h-3 text-emerald-700 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                      )}
                      {chk.label}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">{chk.code}</span>
                  </li>
                ))}
              </ul>
            </div>

            <label className="flex items-start gap-2 pt-2 border-t border-slate-100 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={bidConfirmed}
                onChange={(e) => {
                  setBidConfirmed(e.target.checked);
                  logEvent(
                    'REG-07',
                    e.target.checked
                      ? 'Broker Best Interests Duty (BID) worksheet confirmed (3+ products compared & signed).'
                      : 'Broker BID confirmation cleared.'
                  );
                }}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 accent-[#C80000] shrink-0"
              />
              <span>
                <strong>Broker BID Check (RG 273):</strong> 3+ products compared against borrower goals; signed credit proposal ready.
              </span>
            </label>

            <label className="flex items-start gap-2 pt-2 border-t border-slate-100 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => {
                  setConsentAccepted(e.target.checked);
                  if (e.target.checked) {
                    const ref = `CNS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(1000 + Math.random() * 8999))}`;
                    setConsentReceiptRef(ref);
                    logEvent('REG-17', `Timestamped Privacy & Credit-Pull consent receipt issued (${ref}).`);
                  } else {
                    setConsentReceiptRef(null);
                    logEvent('A.10', 'Compliance consent unchecked.');
                  }
                }}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 accent-[#C80000] shrink-0"
              />
              <span>
                Upfront privacy, credit bureau &amp; CDR consent captured <span className="font-mono text-[10px] text-slate-500">(A.10)</span>.
                {consentReceiptRef && (
                  <span className="block text-[10px] font-mono text-emerald-700 mt-0.5">
                    Receipt: {consentReceiptRef}
                  </span>
                )}
              </span>
            </label>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-snug">
              <strong className="text-slate-800">Automated Decisions Notice (APP 1.7–1.9):</strong>{' '}
              Eric Home uses automated rules, OCR extraction, and AVM checks to assist assessment.{' '}
              <strong className="text-slate-800">No loan is auto-declined by AI</strong> — you can always request human credit review.
            </div>

            <div className="space-y-2">
              {!canSubmitToAssess && (
                <p className="text-[11px] text-amber-800 leading-snug">
                  Capture consent (A.10) and set splits to 100% before submitting.
                </p>
              )}
              <button
                type="button"
                disabled={!canSubmitToAssess}
                onClick={() => {
                  const ref = `HL-${new Date().getFullYear()}-${String(1000 + Math.floor(Math.random() * 8999))}`;
                  logEvent('A.1', `Application submitted via ${channel} (${readinessPct}% ready).`);
                  pushCustomerNotification(
                    'Email',
                    'Apply',
                    'Application received — verification started',
                    `Thanks ${primaryName}. We have received your ${splits.length}-split application and started automated checks.`
                  );
                  if (user) {
                    void saveLoanApplicationToCloud(
                      {
                        id: ref,
                        referenceNumber: ref,
                        status: 'Submitted',
                        channel,
                        applicantName: primaryName.trim() || 'Primary Applicant',
                        employmentType,
                        state: primarySecurity?.state ?? property.state,
                        purpose: profile.purpose,
                        isRefinance: profile.purpose === 'refinance',
                        isNewBuildOrBridging: Boolean(profile.isNewBuildOrBridging),
                        useDepositScheme: Boolean(profile.useFirstHomeGuarantee),
                        isSingleParentScheme: Boolean(profile.isSingleParentScheme),
                        propertyValue: totalSecurityValue,
                        loanAmount: costs.loanAmountRequired,
                        grossAnnualIncome: assessment.grossAnnualIncome,
                        lvr: combinedLvr,
                        dtiRatio: assessment.dtiRatio,
                        assessmentRatePct: assessment.assessmentRatePct,
                        productName: `${splits.length}-Split Package (${activeProduct.name})`,
                        interestRate: blendedSplitRate,
                        rateLockActive: rateLockActive && hasFixedSplit,
                        rateLockFee,
                        rateLockCertRef: rateLockCertRef ?? '',
                        rateLockExpiresAt: rateLockActive ? rateLockExpiryLabel : '',
                        preApprovalExpiresAt: preApprovalExpiry90d,
                        borrowerCount: profile.applicants,
                        notes: `${channel} submission (${readinessPct}% ready). ${assessment.dtiBand}.`,
                      },
                      `Application ${ref} submitted via ${channel} (${readinessPct}% ready).`,
                      {
                        channel: 'Email',
                        stage: 'Apply',
                        title: 'Application received — verification started',
                        preview: `Thanks ${primaryName}. Your ${splits.length}-split application is in verification.`,
                      }
                    ).then(() => {
                      onCloudLoanSaved?.();
                      onNotify?.(`Saved ${ref} to cloud portfolio.`);
                    });
                  }
                  setStage(3);
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Submit to Assess & Verify
              </button>
              <button
                type="button"
                onClick={() => {
                  logEvent('CO.8', `Draft saved for ${primaryName} (30-day mobile-verified resume window).`);
                  onNotify?.(`Draft saved for ${primaryName} — resume within 30 days (CO.8).`);
                }}
                className="w-full py-2 px-4 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Save Draft · 30-Day Resume (CO.8)
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* STAGE 3: ASSESS & VERIFY — TASKS, CREDIT COPILOT & OUTBOUND OFFER */}
      {stage === 3 && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Verification Queue */}
          <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900">
                    Verification Queue
                  </h2>
                  <CapTagGroup codes={['AV.1', 'AV.10', 'AV.13', 'AV.14', 'CO.9']} />
                </div>
                <p className="text-xs text-slate-500 tabular-nums">
                  {verifiedTaskCount} of {tasks.length} checks completed before issuing offer · 90-day Conditional Pre-Approval expires{' '}
                  <strong className="text-slate-700">{preApprovalExpiry90d}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleVerifyAllTasks}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Verify All Tasks
              </button>
            </div>

            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.round((verifiedTaskCount / tasks.length) * 100)}%` }}
                className="h-full bg-[#C80000] transition-all"
              />
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-4">Verification Task</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">{task.title}</p>
                          <CapTagGroup codes={task.codes} />
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{task.detail} · {task.owner}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {task.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            task.status === 'Verified'
                              ? 'text-emerald-800'
                              : task.status === 'Flagged'
                              ? 'text-red-700'
                              : 'text-amber-800'
                          }`}
                        >
                          {task.status === 'Verified' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {task.status === 'Flagged' && <AlertTriangle className="w-3.5 h-3.5" />}
                          {task.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTaskStatusChange(task.id, 'Verified')}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                              task.status === 'Verified'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-[#C80000] text-white hover:bg-[#A10000]'
                            }`}
                          >
                            {task.status === 'Verified' ? 'Verified' : 'Verify'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTaskStatusChange(task.id, 'Flagged')}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                          >
                            Flag
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-2 space-y-4">
              <div>
                <label htmlFor="credit-note" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Delegated Credit Officer Notes
                </label>
                <input
                  id="credit-note"
                  type="text"
                  value={creditOfficerNote}
                  onChange={(e) => setCreditOfficerNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              {/* Outbound Offer & Docs Strip (Key Cross-Stage Focus) */}
              <div className="border border-[#C80000]/30 bg-red-50/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold text-slate-900">
                      Outbound Offer & Docs Pack
                    </p>
                    <CapTag code="A.9" />
                    <span className="text-[11px] font-medium text-[#C80000]">Key Focus</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {offerSent
                      ? allTasksVerified
                        ? 'Unconditional offer pack generated and sent for e-signing.'
                        : 'Conditional offer pack sent — open checks remain before settlement.'
                      : allTasksVerified
                      ? 'All checks verified. Ready to send unconditional offer digitally.'
                      : 'Some checks are open or flagged — send subject to conditions.'}
                  </p>
                  {hasFixedSplit && (
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {rateLockActive
                        ? `Includes 90-day Rate Lock (${rateLockCertRef} · ${formatAud(rateLockFee)} fee deducted at drawdown · lower-rate guarantee active · expires ${rateLockExpiryLabel}).`
                        : 'Fixed split uses prevailing rate at settlement (optional 90-day Rate Lock in Apply).'}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOfferSent(true);
                    logEvent(
                      'A.9',
                      allTasksVerified
                        ? `Unconditional offer pack sent to ${email} for e-sign.`
                        : `Conditional offer pack sent to ${email} with open verification items.`,
                      'Outbound Docs'
                    );
                    pushCustomerNotification(
                      'Email',
                      'Assess & Verify',
                      allTasksVerified
                        ? 'Your unconditional home loan offer is ready to e-sign'
                        : 'Your conditional offer is ready for review',
                      `Open the secure e-Sign link sent to ${email} to review your loan contract and Key Fact Sheet.`
                    );
                    onNotify?.(`Offer pack & customer alert sent to ${email} (A.9 · CO.7).`);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    offerSent
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-white text-[#C80000] border border-[#C80000]/40 hover:bg-red-50'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  {offerSent ? 'Offer Sent' : allTasksVerified ? 'Generate & Send Offer' : 'Send Conditional Offer'}
                </button>
              </div>

              {!allTasksVerified && (
                <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-lg border border-amber-200 bg-amber-50/70 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    {flaggedTaskCount > 0
                      ? `${flaggedTaskCount} task(s) flagged and ${tasks.length - verifiedTaskCount - flaggedTaskCount} still open.`
                      : `${tasks.length - verifiedTaskCount} verification check(s) still open.`}{' '}
                    Moving forward logs a delegated policy waiver (CO.9).
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setStage(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Apply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!allTasksVerified) {
                      logEvent(
                        'CO.9',
                        `Policy waiver approved with ${flaggedTaskCount} flagged and ${tasks.length - verifiedTaskCount - flaggedTaskCount} open check(s).`,
                        'Credit Officer'
                      );
                      onNotify?.('Moved to Setup & Get with policy waiver logged (CO.9).');
                    }
                    setStage(4);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                >
                  {allTasksVerified ? 'Move to Setup & Get' : 'Approve Exception & Move to Setup & Get'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Credit Copilot Memo Panel */}
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">Credit Copilot Memo</h3>
                  <CapTag code="CO.12" />
                </div>
                <p className="text-[11px] text-slate-500">
                  Draft summary for human officer sign-off
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCreditMemo}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Memo
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-medium text-slate-500">Suggested Decision</p>
              <p className={`text-sm font-semibold ${serviceabilityPass && lvrPass && !highDtiWarning ? 'text-emerald-800' : 'text-red-700'}`}>
                {creditMemo.recommendation}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-slate-900">Key Strengths</p>
              <ul className="space-y-1 text-slate-600 list-disc pl-4">
                {creditMemo.strengths.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-slate-900">Policy Exceptions & Watchouts</p>
              {creditMemo.watchouts.length === 0 ? (
                <p className="text-emerald-800">No policy exceptions detected.</p>
              ) : (
                <ul className="space-y-1 text-amber-800 list-disc pl-4">
                  {creditMemo.watchouts.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
              <p className="font-semibold text-slate-900">Recommended Conditions</p>
              <ul className="space-y-1 text-slate-600 list-disc pl-4">
                {creditMemo.conditions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* STAGE 4: SETUP & GET (OPEN ACCOUNTS, PEXA & DRAWDOWN) */}
      {stage === 4 && (
        <div className="space-y-6">
          {drawdownExecuted && (
            <div className="bg-white border border-emerald-300 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <FileCheck2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    Reference {drawdownRef} · PEXA {pexaWorkspaceId}
                  </p>
                  <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
                    Home Loan Settled & Drawn Down
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 tabular-nums">
                    {computedSplits.length} split(s) funded for {formatAud(costs.loanAmountRequired)} on {settlementDate}.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setStage(5)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  Preview Manage
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenPipeline}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap cursor-pointer"
                >
                  View in Pipeline
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Multi-Split Account Opening */}
            <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-2.5">
                  <Landmark className="w-5 h-5 text-[#C80000] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        1. Open Loan Account(s)
                      </h2>
                      <CapTagGroup codes={['S.3', 'S.7']} />
                    </div>
                    <p className="text-xs text-slate-500">
                      Provision split BSB/accounts and link 100% offset accounts.
                    </p>
                  </div>
                </div>
                {accountOpen && (
                  <span className="text-xs font-medium text-emerald-800 whitespace-nowrap">Active</span>
                )}
              </div>

              <div className="space-y-2.5">
                {computedSplits.map((sp, idx) => (
                  <div key={sp.id} className="border border-slate-200 rounded-lg p-3 text-xs space-y-1">
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>Split #{idx + 1}: {sp.name}</span>
                      <span className="font-mono tabular-nums">{formatAud(sp.amount)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 font-mono tabular-nums">
                      <span>{accountOpen ? `${sp.bsb} · ${sp.accountNumber}` : 'Pending Provisioning'}</span>
                      <span>{sp.rate.toFixed(2)}% p.a.</span>
                    </div>
                    {sp.rateType !== 'Variable' && rateLockActive && (
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-800">
                          <Lock className="w-3 h-3" />
                          Locked until {rateLockExpiryLabel} ({rateLockCertRef})
                        </span>
                        <button
                          type="button"
                          onClick={handleRenewRateLock}
                          className="text-[#C80000] hover:underline font-medium cursor-pointer"
                        >
                          Re-lock 90d
                        </button>
                      </div>
                    )}
                    {sp.offsetAccountNumbers.length > 0 && (
                      <div className="pt-1 space-y-0.5">
                        <p className="text-[11px] font-medium text-teal-800">
                          {sp.offsetAccountNumbers.length} linked 100% offset account(s)
                        </p>
                        {accountOpen ? (
                          <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-teal-900">
                            {sp.offsetAccountNumbers.map((acct) => (
                              <span key={acct} className="px-1.5 py-0.5 bg-teal-50 border border-teal-200 rounded">
                                {acct}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-500 font-mono">Will auto-provision on open</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="direct-debit-acct" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Direct Debit Repayment Account
                </label>
                <input
                  id="direct-debit-acct"
                  type="text"
                  value={directDebitAccount}
                  onChange={(e) => setDirectDebitAccount(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <label className="flex items-start gap-2 p-2.5 rounded-lg bg-teal-50/60 border border-teal-200 text-[11px] text-teal-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={offsetLinkVerified}
                  onChange={(e) => {
                    setOffsetLinkVerified(e.target.checked);
                    logEvent(
                      'REP-837',
                      e.target.checked
                        ? 'Offset account linkage verified against split accounts (ASIC Report 837 control).'
                        : 'Offset linkage verification cleared.'
                    );
                  }}
                  className="w-3.5 h-3.5 mt-0.5 rounded border-teal-400 accent-teal-700 shrink-0"
                />
                <span>
                  <strong>Offset linkage verified (ASIC REP 837):</strong> Confirm every linked offset BSB/account applies 100% interest offset before drawdown.
                </span>
              </label>

              <button
                type="button"
                onClick={handleOpenLoanAccount}
                className={`w-full py-2.5 px-4 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  accountOpen
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-[#C80000] text-white hover:bg-[#A10000]'
                }`}
              >
                {accountOpen ? 'All Split Accounts Provisioned' : `Open ${computedSplits.length} Loan Account(s)`}
              </button>
            </section>

            {/* Settlement Activities */}
            <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-2.5">
                  <ClipboardCheck className="w-5 h-5 text-[#C80000] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        2. Settlement Checklist (PEXA)
                      </h2>
                      <CapTagGroup codes={['S.1', 'S.4', 'S.6', 'S.8', 'S.9']} />
                    </div>
                    <p className="text-xs text-slate-500">
                      {completedActivitiesCount} of {settlementActivities.length} pre-settlement checks done
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-600">{pexaWorkspaceId}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">PEXA Workspace ID</label>
                  <input
                    type="text"
                    value={pexaWorkspaceId}
                    onChange={(e) => setPexaWorkspaceId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Conveyancer / Solicitor</label>
                  <input
                    type="text"
                    value={conveyancerName}
                    onChange={(e) => setConveyancerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Settlement Date</label>
                  <input
                    type="date"
                    value={settlementDate}
                    onChange={(e) => setSettlementDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Confirmation of Payee (CoP) &amp; Scam Hold (SPF Act 2025)
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Verify conveyancer / payout account name matches BSB &amp; number before funds leave.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-0.5 bg-white border border-slate-200 rounded-lg text-[11px]">
                    {(
                      [
                        { id: 'match', label: 'Match' },
                        { id: 'close', label: 'Close' },
                        { id: 'nomatch', label: 'No Match' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setCopStatus(opt.id);
                          logEvent(
                            'REG-30',
                            opt.id === 'nomatch'
                              ? 'CoP NO MATCH — SPF scam hold triggered pending callback verification.'
                              : `CoP check returned ${opt.label.toUpperCase()} for settlement account.`
                          );
                          if (opt.id === 'nomatch') {
                            onNotify?.('SPF Scam Hold active: CoP account name did not match.');
                          }
                        }}
                        className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                          copStatus === opt.id
                            ? opt.id === 'match'
                              ? 'bg-emerald-700 text-white'
                              : opt.id === 'close'
                              ? 'bg-amber-600 text-white'
                              : 'bg-[#C80000] text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                {copStatus === 'nomatch' && (
                  <div className="text-[11px] text-[#C80000] font-medium bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span>
                      Scam Risk Hold active (SPF Act 2025): payout paused pending callback verification. Customers retain AFCA scam dispute rights.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setScamHoldReviewed(true);
                        logEvent('REG-29', 'SPF Act 2025 scam review escalated — disruption logged & AFCA pathway issued.');
                        onNotify?.('SPF scam hold escalated for manual disruption review (AFCA rights shared).');
                      }}
                      className={`px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                        scamHoldReviewed
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#C80000] text-white hover:bg-[#A10000]'
                      }`}
                    >
                      {scamHoldReviewed ? 'SPF Review Logged' : 'Escalate SPF Review'}
                    </button>
                  </div>
                )}
                {hasGuarantor && !guarantorIlaVerified && (
                  <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <strong>Guarantor Gate (REG-13):</strong> Settlement blocked until guarantor meeting log &amp; ILA certificate are verified in Stage 1.
                  </p>
                )}
                {copStatus === 'close' && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    Close match warning: confirm payee spelling with {conveyancerName || 'your conveyancer'} before releasing settlement funds.
                  </p>
                )}
                {copStatus === 'match' && (
                  <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    CoP verified: account name matches BSB &amp; account number — cleared for PEXA disbursement.
                  </p>
                )}
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {settlementActivities.map((act) => (
                  <label key={act.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={act.completed}
                        onChange={() => handleToggleActivity(act.id)}
                        className="w-4 h-4 rounded border-slate-300 accent-[#C80000] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className={`text-sm font-medium truncate ${act.completed ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                            {act.title}
                          </p>
                          <CapTagGroup codes={act.codes} />
                        </div>
                        <p className="text-xs text-slate-500">{act.party} · {act.dueLabel}</p>
                      </div>
                    </div>
                    {act.completed && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                  </label>
                ))}
              </div>
            </section>
          </div>

          {/* Outbound Settlement Docs & Alerts (Key Focus) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold text-slate-900">
                  Outbound Docs & Milestone Alerts
                </p>
                <CapTagGroup codes={['CO.4', 'CO.7']} />
              </div>
              <p className="text-xs text-slate-500">
                Keep borrowers, brokers and solicitors updated before settlement day.
                {notificationCount > 0 ? ` (${notificationCount} alert sent)` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdhocDocRequested(true);
                  logEvent('CO.4', 'Requested ad-hoc building insurance certificate.', 'Outbound Docs');
                  pushCustomerNotification(
                    'Email',
                    'Setup & Get',
                    'Action needed: upload building insurance certificate',
                    `Please upload your certificate of currency noting lender interest via the secure upload link before ${settlementDate}.`
                  );
                  setShowNotifications(true);
                  onNotify?.('Ad-hoc building insurance request sent (CO.4 · CO.7).');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  adhocDocRequested
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                {adhocDocRequested ? 'Doc Requested' : 'Request Ad-hoc Doc'}
              </button>
              <button
                type="button"
                onClick={() => {
                  pushCustomerNotification(
                    'SMS',
                    'Setup & Get',
                    `Settlement update for ${settlementDate}`,
                    `Hi ${primaryName}, your PEXA workspace (${pexaWorkspaceId}) is on track for settlement on ${settlementDate}.`
                  );
                  setShowNotifications(true);
                  onNotify?.(`Settlement update SMS sent to ${phone} (CO.7).`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-[#C80000]" />
                Send Notification
              </button>
            </div>
          </div>

          {/* Drawdown & Funding */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-2.5">
                <Banknote className="w-5 h-5 text-[#C80000] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900">
                      3. Drawdown & Funding
                    </h2>
                    <CapTagGroup codes={['S.11', 'S.5', 'S.10', 'A.6', 'A.7']} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Release funds via RTGS/PEXA, bind LMI policy, and queue broker commission.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStage(3)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Assess & Verify
                </button>
                <button
                  type="button"
                  onClick={handleExecuteDrawdown}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {drawdownExecuted ? 'Re-Sync Drawdown' : 'Execute Drawdown & Settle'}
                </button>
                <button
                  type="button"
                  onClick={() => setStage(5)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  Manage Preview
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Loan Drawdown Amount</p>
                <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
                  {formatAud(costs.loanAmountRequired)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">PEXA Bank Trust Source</p>
              </div>
              <div className="border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Vendor / Outgoing Lender</p>
                <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
                  {formatAud(vendorDisbursement)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">RTGS / PEXA Direction</p>
              </div>
              <div className="border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">State Duty & Registration</p>
                <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-slate-900">
                  {formatAud(stampDutyAndReg)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">{primarySecurity?.state ?? property.state} Revenue Office</p>
              </div>
              <div className="border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Settlement Status</p>
                <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-[#C80000]">
                  {drawdownExecuted ? 'Drawn Down' : accountOpen ? 'Ready' : 'Pending Acct'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {settlementDate} · LMI {formatAud(costs.lmiEstimate)}
                </p>
              </div>
            </div>
            {/* Funds-to-Complete Balance Bar (A.6 / A.7) */}
            <div
              className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                fundsShortfall > 0
                  ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                  : 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
                <span className="font-semibold">Funds-to-Complete (A.6):</span>
                <span>
                  Needed <strong>{formatAud(totalFundsRequired)}</strong>
                </span>
                {rateLockFee > 0 && (
                  <span>
                    Rate Lock deducted from drawdown <strong>-{formatAud(rateLockFee)}</strong>
                  </span>
                )}
                <span>
                  Deposit + Net Loan <strong>{formatAud(totalFundsAvailable)}</strong>
                </span>
              </div>
              <span className="font-semibold whitespace-nowrap">
                {fundsShortfall > 0
                  ? `Shortfall ${formatAud(fundsShortfall)} due at settlement`
                  : 'Balanced for settlement'}
              </span>
            </div>

            {(!accountOpen || completedActivitiesCount < settlementActivities.length) && !drawdownExecuted && (
              <p className="text-[11px] text-slate-500">
                Tip: Executing drawdown auto-completes account setup and the remaining{' '}
                {settlementActivities.length - completedActivitiesCount} checklist item(s) for demo speed.
              </p>
            )}
          </section>
        </div>
      )}

      {/* STAGE 5: MANAGE (EXPERIENCE L2 PREVIEW · CORE OUT OF SCOPE) */}
      {stage === 5 && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C80000]" />
                  <h2 className="text-lg font-semibold text-slate-900">
                    Manage — Home Loan Portfolio Space
                  </h2>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-800 whitespace-nowrap">
                    Experience preview · Core out of scope
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Future customer experience layer after settlement. Core servicing workflows sit outside initial origination scope.
                </p>
              </div>
              <div className="text-left sm:text-right text-xs tabular-nums shrink-0">
                <p className="text-slate-500">{drawdownExecuted ? `Active Loan · ${drawdownRef}` : 'Indicative Settled View'}</p>
                <p className="text-base font-semibold font-mono text-slate-900 mt-0.5">
                  {formatAud(costs.loanAmountRequired)} · {blendedSplitRate.toFixed(2)}% p.a.
                </p>
                <p className="text-[11px] text-slate-500">{splits.length} split(s) · {formatAud(combinedSplitMonthly)}/mo</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {manageExperiences.map((item) => (
                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-1.5"
                >
                  <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.shortNote}</p>
                </div>
              ))}
            </div>

            {/* Interactive NAB-Benchmark Customer Self-Serve Hub */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Self-Serve Redraw Preview ($500 min, variable only) */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">Self-Serve Redraw (NAB Rule)</p>
                  <span className="font-mono text-emerald-700 font-semibold">$18,400 avail.</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Variable splits only (≥1 repayment ahead, <strong>$500 min</strong>). Redraw is blocked during fixed-rate terms.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={18400}
                    step={250}
                    value={redrawAmount}
                    onChange={(e) => {
                      setRedrawAmount(Math.max(0, Number(e.target.value)));
                      setRedrawNotice(null);
                    }}
                    aria-label="Redraw amount"
                    className="w-32 px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg bg-white text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (redrawAmount < 500) {
                        setRedrawNotice('Minimum online redraw is $500 per transaction.');
                      } else if (redrawAmount > 18400) {
                        setRedrawNotice('Amount exceeds available extra repayments ($18,400).');
                      } else {
                        setRedrawNotice(`Redraw of ${formatAud(redrawAmount)} queued (CoP check passed).`);
                        logEvent('M.1', `Self-serve redraw requested for ${formatAud(redrawAmount)}.`);
                      }
                    }}
                    className="px-3 py-1.5 font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] cursor-pointer"
                  >
                    Preview Redraw
                  </button>
                </div>
                {redrawNotice && (
                  <p className={`text-[11px] font-medium ${redrawAmount < 500 || redrawAmount > 18400 ? 'text-amber-800' : 'text-emerald-800'}`}>
                    {redrawNotice}
                  </p>
                )}
              </div>

              {/* 1-Click Fixed-Rate Refix / Rollover */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">Fixed-Term Expiry &amp; 1-Click Refix</p>
                  <span className="font-mono text-slate-500">1–5 yr options</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Choose where a maturing fixed split rolls next — variable (with offset) or a new fixed term.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['Variable', '1yr Fixed', '2yr Fixed', '3yr Fixed', '5yr Fixed'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setRefixChoice(opt);
                        logEvent('M.3', `Customer selected rollover/refix option: ${opt}.`);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border font-medium cursor-pointer transition-colors ${
                        refixChoice === opt
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-600">
                  Selected: <strong>{refixChoice}</strong>
                  {refixChoice === 'Variable' ? ' · 100% offset & redraw active' : ' · Offset paused during fixed term'}
                </p>
              </div>

              {/* Co-Borrower 48-Hour Digital Consent (NAB App Parity) */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">Co-Borrower 48h Digital Consent</p>
                  <span className={`font-semibold ${coBorrowerConsent === 'Approved' ? 'text-emerald-700' : coBorrowerConsent === 'Expired' ? 'text-[#C80000]' : 'text-amber-700'}`}>
                    {coBorrowerConsent}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Joint borrowers ({primaryName} &amp; {coApplicantName || 'Co-borrower'}) receive SMS and have <strong>48 hours</strong> to approve banker/app changes or the request expires.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCoBorrowerConsent('SMS Sent (48h)');
                      onNotify?.('48-hour digital consent SMS sent to all joint borrowers.');
                    }}
                    className="px-2.5 py-1.5 font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] cursor-pointer"
                  >
                    Send SMS Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoBorrowerConsent('Approved');
                      logEvent('CO.7', 'All co-borrowers digitally approved variation within 48h window.');
                    }}
                    className="px-2.5 py-1.5 font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 cursor-pointer"
                  >
                    Approve (All)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoBorrowerConsent('Expired')}
                    className="px-2.5 py-1.5 font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Simulate 48h Expiry
                  </button>
                </div>
              </div>

              {/* Construction Progress Payment Tracker */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                {(() => {
                  const stages = [
                    { id: 'slab', label: 'Slab Down', pct: 15 },
                    { id: 'frame', label: 'Frame', pct: 20 },
                    { id: 'lockup', label: 'Lock-up', pct: 25 },
                    { id: 'fixing', label: 'Fixing', pct: 25 },
                    { id: 'completion', label: 'Completion', pct: 15 },
                  ];
                  const drawnPct = stages.reduce(
                    (sum, s) => sum + (buildStagesDone[s.id] ? s.pct : 0),
                    0
                  );
                  const drawnAmt = Math.round((costs.loanAmountRequired * drawnPct) / 100);
                  return (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900">Construction Progress Payments</p>
                        <span className="font-mono font-semibold text-slate-900">
                          {drawnPct}% · {formatAud(drawnAmt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Interest is charged only on funds actually drawn down to the builder.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {stages.map((s) => (
                          <label
                            key={s.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer text-[11px] ${
                              buildStagesDone[s.id]
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(buildStagesDone[s.id])}
                              onChange={(e) =>
                                setBuildStagesDone((prev) => ({
                                  ...prev,
                                  [s.id]: e.target.checked,
                                }))
                              }
                              className="accent-emerald-700"
                            />
                            <span>{s.label} ({s.pct}%)</span>
                          </label>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStage(4)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Setup & Get
              </button>
              <button
                type="button"
                onClick={() => setStage(6)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                View Close Stage
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 6: CLOSE (OUT OF INITIAL SCOPE) */}
      {stage === 6 && (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 space-y-5">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Lock className="w-5 h-5 text-slate-500" />
              <h2 className="text-lg font-semibold text-slate-900">
                Close — Discharge & Payout
              </h2>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded border border-slate-300 bg-white text-slate-600 whitespace-nowrap">
                Out of initial scope
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Full payout, outgoing refinance discharge, and title release sit under the future{' '}
              <strong className="text-slate-800">Home Loan Portfolio Space</strong> and are intentionally out of scope for the initial origination release.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl">
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-slate-800">Discharge Request · 10-Day SLA</p>
              <p className="text-xs text-slate-500">
                Standard discharge fee: <strong className="font-mono text-slate-900">{formatAud(policy.dischargeFeeAud)}</strong>. Target turnaround: <strong>10 business days</strong> (currently Day {dischargeDaysElapsed} of 10).
              </p>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full"
                  style={{ width: `${Math.min(100, (dischargeDaysElapsed / 10) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400">
                Note: state cooling-off applies to property purchase contracts, not executed loan contracts.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-800">Final Payout & Break Cost</p>
              <p className="text-xs text-slate-500 mt-1">
                {hasFixedSplit
                  ? `Indicative break cost if rates fell 0.50% (18 mo left): ${formatAud(indicativeBreakCost)}.`
                  : 'Variable split has $0 fixed-rate break cost; accrued interest applies.'}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-800">Mortgage Release</p>
              <p className="text-xs text-slate-500 mt-1">Lodge release of security and archive 7-year records.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStage(5)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Manage
            </button>
            <button
              type="button"
              onClick={onOpenPipeline}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Open Pipeline
            </button>
            {onOpenCapabilities && (
              <button
                type="button"
                onClick={onOpenCapabilities}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5" />
                Open Capability List
              </button>
            )}
          </div>
        </div>
      )}

      {/* Customer Notifications Inbox / Log (CO.7) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors">
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            className="flex items-center gap-2 text-xs text-left flex-1 min-w-0 cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#C80000] shrink-0" />
            <span className="font-semibold text-slate-900">Customer Notifications Sent</span>
            <CapTag code="CO.7" />
            <span className="text-slate-500 tabular-nums">
              ({customerNotifications.length} sent to {primaryName})
            </span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const currentStageLabel =
                  L1_STAGES.find((_, idx) => idx + 1 === stage)?.id ?? 'Explore';
                pushCustomerNotification(
                  'In-App',
                  currentStageLabel,
                  `${currentStageLabel} milestone update`,
                  `Hi ${primaryName}, your home loan is now in the ${currentStageLabel} stage. Est. time-to-yes: ${estimatedTimeToYes}.`
                );
                setShowNotifications(true);
                onNotify?.(`Status update sent to ${primaryName} (CO.7).`);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3 h-3 text-[#C80000]" />
              Send Status Update
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications((v) => !v)}
              className="text-xs font-medium text-slate-500 cursor-pointer whitespace-nowrap"
            >
              {showNotifications ? 'Hide' : 'Show alerts'}
            </button>
          </div>
        </div>
        {showNotifications && (
          <div className="border-t border-slate-100 divide-y divide-slate-100 max-h-60 overflow-y-auto">
            {customerNotifications.map((ntf) => (
              <div
                key={ntf.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {ntf.channel}
                    </span>
                    <span className="font-semibold text-slate-900">{ntf.title}</span>
                    <span className="text-[11px] text-emerald-700 font-medium">{ntf.status}</span>
                  </div>
                  <p className="text-slate-600">{ntf.preview}</p>
                </div>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                  {ntf.recipient} · {ntf.stage} · {ntf.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Compact Live Audit & Event History (CO.11) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAuditLog((v) => !v)}
          className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs">
            <History className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-900">Activity &amp; Audit History</span>
            <CapTag code="CO.11" />
            <span className="text-slate-500 tabular-nums">({auditEvents.length} events)</span>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {showAuditLog ? 'Hide' : 'Show log'}
          </span>
        </button>
        {showAuditLog && (
          <div className="border-t border-slate-100 divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {auditEvents.map((ev) => (
              <div key={ev.id} className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <CapTag code={ev.code} />
                  <span className="text-slate-800">{ev.message}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap">
                  {ev.actor} · {ev.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
