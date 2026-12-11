import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Landmark,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  Wallet,
} from 'lucide-react';
import {
  AU_STATES,
  BorrowingAssessment,
  calculateMonthlyRepayment,
  formatAud,
  PurchaseCosts,
} from '../lib/auHomeLoanMath';
import {
  ApplicationRecord,
  AuState,
  BorrowerProfile,
  CalculatedProduct,
  LoanPurpose,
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
  onOpenPipeline: () => void;
}

type MainStage = 1 | 2 | 3;
type CaptureTab = 'customer' | 'product' | 'securities' | 'financial';
type TaskStatus = 'Pending' | 'In Review' | 'Verified' | 'Flagged';

interface SecurityItem {
  id: string;
  address: string;
  suburb: string;
  state: AuState;
  postcode: string;
  propertyType: PropertyType;
  estimatedValue: number;
  titleReference: string;
}

interface VerificationTask {
  id: string;
  category: 'Customer' | 'Financial' | 'Security' | 'Credit & Compliance';
  title: string;
  detail: string;
  owner: string;
  status: TaskStatus;
  verifiedAt?: string;
}

interface SettlementActivity {
  id: string;
  title: string;
  party: string;
  dueLabel: string;
  completed: boolean;
}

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
  onOpenPipeline,
}: LoanJourney3StageViewProps) {
  const [stage, setStage] = useState<MainStage>(1);
  const [captureTab, setCaptureTab] = useState<CaptureTab>('customer');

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
    'PAYG Full-Time' | 'PAYG Part-Time' | 'Self-Employed (ABN)'
  >('PAYG Full-Time');
  const [employerName, setEmployerName] = useState('Canva Pty Ltd');

  // Stage 1: Multi-Security List (synced with primary property)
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
    },
  ]);

  // Stage 2: Origination Verification Tasks
  const [tasks, setTasks] = useState<VerificationTask[]>([
    {
      id: 'tsk-id',
      category: 'Customer',
      title: 'DVS Identity & AML/CTF Sanctions Check',
      detail: 'Verify AU Driver Licence / Passport and screen PEP/sanctions lists.',
      owner: 'KYC Engine',
      status: 'Verified',
      verifiedAt: 'Auto-matched',
    },
    {
      id: 'tsk-income',
      category: 'Financial',
      title: 'Income & Employment Verification (CDR / Payslips)',
      detail: 'Confirm base salary, bonus shading, and continuous employment tenure.',
      owner: 'Credit Analyst',
      status: 'Pending',
    },
    {
      id: 'tsk-hem',
      category: 'Financial',
      title: 'Living Expenses & Credit Card 3.8% Limit Audit',
      detail: 'Reconcile 90-day bank transactions against declared expenses and HEM floor.',
      owner: 'Credit Analyst',
      status: 'Pending',
    },
    {
      id: 'tsk-ccr',
      category: 'Credit & Compliance',
      title: 'Equifax Credit Bureau & CCR Repayment History',
      detail: 'Confirm credit score, undisclosed liabilities, and 24-month conduct.',
      owner: 'Decision Engine',
      status: 'In Review',
    },
    {
      id: 'tsk-val',
      category: 'Security',
      title: 'Property Valuation & Title Encumbrance Check',
      detail: 'Complete AVM / kerbside valuation and verify unencumbered title.',
      owner: 'Panel Valuer',
      status: 'Pending',
    },
    {
      id: 'tsk-nccp',
      category: 'Credit & Compliance',
      title: 'NCCP Responsible Lending & APRA Buffer Sign-off',
      detail: `Confirm positive net monthly surplus at +${policy.apraBufferRate.toFixed(2)}% assessment buffer.`,
      owner: 'Delegated Credit Officer',
      status: 'Pending',
    },
  ]);
  const [creditOfficerNote, setCreditOfficerNote] = useState(
    'Strong PAYG tenure and clean CCR conduct. Subject to final valuation confirmation.'
  );

  // Stage 3: Fulfill the Home Loan State
  const [accountOpen, setAccountOpen] = useState(false);
  const [loanAccountNumber, setLoanAccountNumber] = useState('4829-1049-7721');
  const [offsetAccountNumber, setOffsetAccountNumber] = useState('4829-1049-7799');
  const [directDebitAccount, setDirectDebitAccount] = useState('Macquarie Transaction •••• 4418');
  const [settlementDate, setSettlementDate] = useState('2026-12-22');
  const [pexaWorkspaceId, setPexaWorkspaceId] = useState('PEXA-NSW-994218');
  const [conveyancerName, setConveyancerName] = useState('Harbourside Conveyancing Sydney');

  const [settlementActivities, setSettlementActivities] = useState<SettlementActivity[]>([
    {
      id: 'act-offer',
      title: 'Letter of Offer & Mortgage Documents e-Signed',
      party: 'Borrowers',
      dueLabel: 'T-10 days',
      completed: true,
    },
    {
      id: 'act-pexa',
      title: 'PEXA Electronic Workspace Invited & Verified',
      party: 'Conveyancer',
      dueLabel: 'T-7 days',
      completed: true,
    },
    {
      id: 'act-ins',
      title: 'Building Insurance Certificate Noting Lender Interest',
      party: 'Borrowers',
      dueLabel: 'T-5 days',
      completed: false,
    },
    {
      id: 'act-ftc',
      title: 'Funds-to-Complete & Stamp Duty Cleared in Nominated Account',
      party: 'Settlement Team',
      dueLabel: 'T-2 days',
      completed: false,
    },
    {
      id: 'act-signoff',
      title: 'Final Title Search & Settlement Authority Confirmed',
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

  const verifiedTaskCount = tasks.filter((t) => t.status === 'Verified').length;
  const allTasksVerified = verifiedTaskCount === tasks.length;
  const completedActivitiesCount = settlementActivities.filter((a) => a.completed).length;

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
    const nextItem: SecurityItem = {
      id: `sec-${Date.now()}`,
      address: `${24 + securities.length * 4} Harbour Street`,
      suburb: 'Manly',
      state: primarySecurity?.state ?? 'NSW',
      postcode: primarySecurity?.postcode ?? '2095',
      propertyType: 'apartment',
      estimatedValue: 650000,
      titleReference: `${primarySecurity?.state ?? 'NSW'}-FOL-${8810 + securities.length}/04`,
    };
    syncPrimarySecurityToApp([...securities, nextItem]);
  };

  const handleUpdateSecurity = (id: string, patch: Partial<SecurityItem>) => {
    const updated = securities.map((s) => (s.id === id ? { ...s, ...patch } : s));
    syncPrimarySecurityToApp(updated);
  };

  const handleRemoveSecurity = (id: string) => {
    if (securities.length <= 1) return;
    syncPrimarySecurityToApp(securities.filter((s) => s.id !== id));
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
  };

  const handleToggleActivity = (id: string) => {
    setSettlementActivities((prev) =>
      prev.map((act) => (act.id === id ? { ...act, completed: !act.completed } : act))
    );
  };

  const handleOpenLoanAccount = () => {
    setLoanAccountNumber(`4829-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`);
    setOffsetAccountNumber(`4829-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`);
    setAccountOpen(true);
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
      employmentType,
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
      productName: activeProduct.name,
      interestRate: activeProduct.interestRate,
      monthlyRepayment: activeProduct.monthlyRepayment,
      serviceabilityPass,
      borrowingPower: assessment.maxBorrowingPower,
    };
    onCompleteFulfillment(record);
  };

  const mainStages = [
    {
      num: 1 as MainStage,
      kicker: 'Stage 01',
      title: 'Capture Information',
      summary: 'Customer · Product · Securities · Financial',
    },
    {
      num: 2 as MainStage,
      kicker: 'Stage 02',
      title: 'Origination & Verification',
      summary: `${verifiedTaskCount} of ${tasks.length} verification tasks completed`,
    },
    {
      num: 3 as MainStage,
      kicker: 'Stage 03',
      title: 'Fulfill the Home Loan',
      summary: drawdownExecuted
        ? 'Settled & Drawn Down'
        : accountOpen
        ? 'Account Open · Awaiting Drawdown'
        : 'Account Opening, Settlement & Drawdown',
    },
  ];

  const captureTabs: { id: CaptureTab; label: string; icon: typeof UserCheck }[] = [
    { id: 'customer', label: '01. Customer Information', icon: UserCheck },
    { id: 'product', label: '02. Product', icon: Landmark },
    { id: 'securities', label: '03. Securities', icon: Building2 },
    { id: 'financial', label: '04. Financial', icon: Wallet },
  ];

  // Drawdown breakdown figures
  const stampDutyAndReg = costs.stampDuty + costs.transferAndMortgageFees;
  const vendorDisbursement = Math.max(0, costs.loanAmountRequired - costs.lmiEstimate);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            End-to-End Home Loan Lifecycle · CIS #{cisId} · {primaryName}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Home Loan Origination & Fulfillment
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span>
            Facility: <strong className="text-slate-900 font-mono">{formatAud(costs.loanAmountRequired)}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            LVR: <strong className="text-slate-900 font-mono">{combinedLvr.toFixed(1)}%</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            Rate: <strong className="text-[#C80000] font-mono">{activeProduct.interestRate.toFixed(2)}% p.a.</strong>
          </span>
        </div>
      </div>

      {/* 3 Main Stage Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {mainStages.map((s) => {
          const isActive = stage === s.num;
          const isCompleted =
            (s.num === 1 && stage > 1) ||
            (s.num === 2 && allTasksVerified && stage > 2) ||
            (s.num === 3 && drawdownExecuted);

          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStage(s.num)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white border-[#C80000] shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-semibold ${
                    isActive ? 'text-[#C80000]' : 'text-slate-500'
                  }`}
                >
                  {s.kicker}
                </span>
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                ) : (
                  <span className="text-[11px] font-medium text-slate-400">
                    {isActive ? 'Active' : 'Step ' + s.num}
                  </span>
                )}
              </div>
              <p className="text-base font-semibold text-slate-900 mt-1">{s.title}</p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{s.summary}</p>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* STAGE 1: CAPTURE INFORMATION                                        */}
      {/* =================================================================== */}
      {stage === 1 && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-5">
            {/* 4 Sub-tabs for Capture */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
              {captureTabs.map((tab) => {
                const Icon = tab.icon;
                const active = captureTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCaptureTab(tab.id)}
                    className={`flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#C80000]' : ''}`} />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 1A: Customer Information */}
            {captureTab === 'customer' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Customer Information & Applicants
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Capture borrower identity, CIS profile, residency status, and employment details.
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
                          e.target.value as
                            | 'Australian Citizen'
                            | 'Permanent Resident'
                            | 'Eligible NZ Citizen'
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
                      Primary Applicant Full Name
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
                        Co-Applicant Full Name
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
                        Financial Dependents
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
                        )
                      }
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="PAYG Full-Time">PAYG Full-Time</option>
                      <option value="PAYG Part-Time">PAYG Part-Time</option>
                      <option value="Self-Employed (ABN)">Self-Employed (ABN &gt; 24 months)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="s1-employer" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Employer / Business Name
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

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profile.isFirstHomeBuyer}
                      onChange={(e) => onProfileChange({ isFirstHomeBuyer: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>First Home Buyer (eligible for state duty concessions)</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setCaptureTab('product')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                  >
                    Next: Product
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* 1B: Product Selection */}
            {captureTab === 'product' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Loan Purpose, Structure & Product Selection
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select purpose, repayment type, term, and facility product (Variable, Fixed, or Split).
                  </p>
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
                      Repayment Type
                    </label>
                    <select
                      value={property.repaymentType}
                      onChange={(e) =>
                        onPropertyChange({ repaymentType: e.target.value as RepaymentType })
                      }
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="principal_interest">Principal & Interest</option>
                      <option value="interest_only">Interest Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Loan Term
                    </label>
                    <select
                      value={property.loanTermYears}
                      onChange={(e) =>
                        onPropertyChange({ loanTermYears: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {[15, 20, 25, 30].map((yr) => (
                        <option key={yr} value={yr}>
                          {yr} years
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {products.map((prod) => {
                    const selected = prod.id === property.selectedProductId;
                    return (
                      <div
                        key={prod.id}
                        onClick={() => onPropertyChange({ selectedProductId: prod.id })}
                        className={`p-4 rounded-xl border transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          selected
                            ? 'border-[#C80000] bg-red-50/40'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {prod.name}
                            </span>
                            {selected && (
                              <span className="text-xs font-medium text-[#C80000]">Selected</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{prod.tagline}</p>
                        </div>

                        <div className="flex items-center gap-6 shrink-0">
                          <div className="text-right">
                            <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                              {prod.interestRate.toFixed(2)}% p.a.
                            </p>
                            <p className="text-[11px] font-mono tabular-nums text-slate-500">
                              Comp. {prod.comparisonRate.toFixed(2)}%
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold font-mono tabular-nums text-[#C80000]">
                              {formatAud(prod.monthlyRepayment)}/mo
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {prod.hasOffset ? '100% Offset' : 'Redraw'}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCaptureTab('customer')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaptureTab('securities')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                  >
                    Next: Securities
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* 1C: Securities */}
            {captureTab === 'securities' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Security Properties & Collateral
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Capture single or cross-collateralised Australian property securities and title references.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSecurity}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Security
                  </button>
                </div>

                <div className="space-y-4">
                  {securities.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className="border border-slate-200 rounded-xl p-4 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          Security Property #{idx + 1} · {sec.titleReference}
                        </span>
                        {securities.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSecurity(sec.id)}
                            className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Street Address
                          </label>
                          <input
                            type="text"
                            value={sec.address}
                            onChange={(e) =>
                              handleUpdateSecurity(sec.id, { address: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Estimated Value (AUD)
                          </label>
                          <input
                            type="number"
                            min={100000}
                            step={10000}
                            value={sec.estimatedValue}
                            onChange={(e) =>
                              handleUpdateSecurity(sec.id, {
                                estimatedValue: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Suburb
                          </label>
                          <input
                            type="text"
                            value={sec.suburb}
                            onChange={(e) =>
                              handleUpdateSecurity(sec.id, { suburb: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              State
                            </label>
                            <select
                              value={sec.state}
                              onChange={(e) =>
                                handleUpdateSecurity(sec.id, { state: e.target.value as AuState })
                              }
                              className="w-full px-2.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                            >
                              {AU_STATES.map((st) => (
                                <option key={st.code} value={st.code}>
                                  {st.code}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Postcode
                            </label>
                            <input
                              type="text"
                              maxLength={4}
                              value={sec.postcode}
                              onChange={(e) =>
                                handleUpdateSecurity(sec.id, { postcode: e.target.value })
                              }
                              className="w-full px-2.5 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Property Type
                          </label>
                          <select
                            value={sec.propertyType}
                            onChange={(e) =>
                              handleUpdateSecurity(sec.id, {
                                propertyType: e.target.value as PropertyType,
                              })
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
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCaptureTab('product')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaptureTab('financial')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                  >
                    Next: Financial
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* 1D: Financial Capture */}
            {captureTab === 'financial' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Financial Position (Income, Expenses, Liabilities & Deposit)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Calculates net monthly surplus using HEM benchmark ({formatAud(assessment.hemFloorMonthly)}/mo) and {policy.creditCardCommitmentPct}% credit card limit shading.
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
                      onChange={(e) =>
                        onProfileChange({ applicant1Income: Math.max(0, Number(e.target.value)) })
                      }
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
                        onChange={(e) =>
                          onProfileChange({
                            applicant2Income: Math.max(0, Number(e.target.value)),
                          })
                        }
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
                      onChange={(e) =>
                        onProfileChange({ otherIncome: Math.max(0, Number(e.target.value)) })
                      }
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
                      onChange={(e) =>
                        onPropertyChange({
                          depositAvailable: Math.max(0, Number(e.target.value)),
                        })
                      }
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
                        onProfileChange({
                          monthlyLivingExpenses: Math.max(0, Number(e.target.value)),
                        })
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
                      onChange={(e) =>
                        onProfileChange({ creditCardLimits: Math.max(0, Number(e.target.value)) })
                      }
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
                        onProfileChange({
                          otherMonthlyCommitments: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCaptureTab('securities')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Securities
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                  >
                    Proceed to Stage 2: Origination
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Right Summary Card for Stage 1 */}
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
              Stage 1 Capture Summary
            </h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Borrower</dt>
                <dd className="font-medium text-slate-900 text-right">
                  {primaryName}
                  {profile.applicants === 2 ? ` & ${coApplicantName}` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Product</dt>
                <dd className="font-medium text-slate-900 text-right">{activeProduct.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Security ({securities.length})</dt>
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
                <dt className="text-slate-500">Max Borrowing Capacity</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {formatAud(assessment.maxBorrowingPower)}
                </dd>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-100">
                <dt className="text-slate-600 font-medium">Serviceability</dt>
                <dd
                  className={`font-medium ${
                    serviceabilityPass && lvrPass ? 'text-emerald-800' : 'text-red-700'
                  }`}
                >
                  {serviceabilityPass && lvrPass ? 'Pass' : 'Review Required'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 font-medium">Est. Monthly Repayment</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#C80000]">
                  {formatAud(activeProduct.monthlyRepayment)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setStage(2)}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
            >
              Submit to Stage 2: Origination
            </button>
          </aside>
        </div>
      )}

      {/* =================================================================== */}
      {/* STAGE 2: ORIGINATION — TASKS TO VERIFY THE INFORMATION              */}
      {/* =================================================================== */}
      {stage === 2 && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Verification Task Queue (Credit, KYC, Income & Security)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {verifiedTaskCount} of {tasks.length} verification tasks completed before loan account opening
                </p>
              </div>
              <button
                type="button"
                onClick={handleVerifyAllTasks}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Verify All Remaining Tasks
              </button>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${Math.round((verifiedTaskCount / tasks.length) * 100)}%` }}
                  className="h-full bg-[#C80000] transition-all"
                />
              </div>
            </div>

            {/* Verification Tasks Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-4">Verification Task</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Assigned To</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 max-w-md">
                        <p className="font-semibold text-slate-900">{task.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{task.detail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {task.category}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {task.owner}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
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
                          {task.verifiedAt ? ` (${task.verifiedAt})` : ''}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleTaskStatusChange(task.id, 'Verified')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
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

            {/* Credit Assessor Decision Note */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 items-end">
              <div className="lg:col-span-8">
                <label htmlFor="credit-note" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Credit Assessor Decision Notes
                </label>
                <input
                  id="credit-note"
                  type="text"
                  value={creditOfficerNote}
                  onChange={(e) => setCreditOfficerNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div className="lg:col-span-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setStage(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Capture
                </button>
                <button
                  type="button"
                  onClick={() => setStage(3)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Approve & Fulfill
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* STAGE 3: FULFILL THE HOME LOAN                                      */}
      {/* =================================================================== */}
      {stage === 3 && (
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
                    Facility {loanAccountNumber} funded for {formatAud(costs.loanAmountRequired)} on{' '}
                    {settlementDate}. Linked 100% Offset {offsetAccountNumber} active.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenPipeline}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View in Pipeline
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* A. Open Home Loan Account */}
            <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-2.5">
                  <Landmark className="w-5 h-5 text-[#C80000] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      1. Open Home Loan Account
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Provision core banking loan BSB, facility account, and linked 100% offset account.
                    </p>
                  </div>
                </div>
                {accountOpen && (
                  <span className="text-xs font-medium text-emerald-800 whitespace-nowrap">
                    Account Active
                  </span>
                )}
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Product Facility</dt>
                  <dd className="font-medium text-slate-900">{activeProduct.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">BSB / Loan Account</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">
                    {accountOpen ? `062-000 · ${loanAccountNumber}` : 'Pending Provisioning'}
                  </dd>
                </div>
                {activeProduct.hasOffset && (
                  <div className="flex justify-between">
                    <dt className="text-slate-500">100% Offset Account</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-900">
                      {accountOpen ? `062-000 · ${offsetAccountNumber}` : 'Will auto-link'}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-slate-500">Scheduled Repayment</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#C80000]">
                    {formatAud(
                      calculateMonthlyRepayment(
                        costs.loanAmountRequired,
                        activeProduct.interestRate,
                        property.loanTermYears,
                        property.repaymentType
                      )
                    )}{' '}
                    / month
                  </dd>
                </div>
              </dl>

              <div>
                <label
                  htmlFor="direct-debit-acct"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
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

              <button
                type="button"
                onClick={handleOpenLoanAccount}
                className={`w-full py-2.5 px-4 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  accountOpen
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-[#C80000] text-white hover:bg-[#A10000]'
                }`}
              >
                {accountOpen ? 'Home Loan Account Provisioned' : 'Open Home Loan Account'}
              </button>
            </section>

            {/* B. Settlement Activities */}
            <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-start gap-2.5">
                  <ClipboardCheck className="w-5 h-5 text-[#C80000] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      2. Settlement Activities (PEXA)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {completedActivitiesCount} of {settlementActivities.length} pre-settlement activities completed
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-600">{pexaWorkspaceId}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    PEXA Workspace ID
                  </label>
                  <input
                    type="text"
                    value={pexaWorkspaceId}
                    onChange={(e) => setPexaWorkspaceId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Conveyancer / Solicitor
                  </label>
                  <input
                    type="text"
                    value={conveyancerName}
                    onChange={(e) => setConveyancerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Settlement Date
                  </label>
                  <input
                    type="date"
                    value={settlementDate}
                    onChange={(e) => setSettlementDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {settlementActivities.map((act) => (
                  <label
                    key={act.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={act.completed}
                        onChange={() => handleToggleActivity(act.id)}
                        className="w-4 h-4 rounded border-slate-300 accent-[#C80000] shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            act.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {act.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {act.party} · {act.dueLabel}
                        </p>
                      </div>
                    </div>
                    {act.completed && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                  </label>
                ))}
              </div>
            </section>
          </div>

          {/* C. Drawdown & Funding Schedule */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-2.5">
                <Banknote className="w-5 h-5 text-[#C80000] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    3. Drawdown & Funding Disbursement
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Final settlement funds distribution across vendor, state revenue office, and borrower contribution.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStage(2)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Origination
                </button>
                <button
                  type="button"
                  onClick={handleExecuteDrawdown}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {drawdownExecuted ? 'Re-Sync Drawdown Record' : 'Execute Drawdown & Settle'}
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
                <p className="text-xs text-slate-500">Disbursed to Vendor / Outgoing Lender</p>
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
                <p className="text-[11px] text-slate-500 mt-1">
                  {primarySecurity?.state ?? property.state} Revenue Office
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">LMI / Settlement Status</p>
                <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-[#C80000]">
                  {drawdownExecuted ? 'Drawn Down' : accountOpen ? 'Ready' : 'Pending Acct'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {settlementDate} · LMI {formatAud(costs.lmiEstimate)}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
