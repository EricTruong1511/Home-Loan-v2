import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import {
  AU_STATES,
  BorrowingAssessment,
  formatAud,
  PurchaseCosts,
} from '../lib/auHomeLoanMath';
import {
  ApplicationRecord,
  AuState,
  BorrowerProfile,
  CalculatedProduct,
  PolicyConfig,
  PropertyScenario,
} from '../types/loan';
import { ResilientImage } from './ResilientImage';

interface PreApprovalFlowViewProps {
  profile: BorrowerProfile;
  property: PropertyScenario;
  policy: PolicyConfig;
  assessment: BorrowingAssessment;
  costs: PurchaseCosts;
  activeProduct: CalculatedProduct;
  onPropertyChange: (next: Partial<PropertyScenario>) => void;
  onSubmitApplication: (record: ApplicationRecord) => void;
  onOpenSignPack: (appId: string) => void;
  onViewPipeline: () => void;
}

const CDR_BANKS = [
  'Commonwealth Bank (CBA)',
  'Macquarie Bank',
  'ANZ Plus',
  'Westpac',
  'NAB',
  'Up Bank',
];

const PROPERTY_VALUATION_IMG = `${import.meta.env.BASE_URL}src/assets/images/au_coastal_home_1797004218359.jpg`;

export function PreApprovalFlowView({
  profile,
  property,
  policy,
  assessment,
  costs,
  activeProduct,
  onPropertyChange,
  onSubmitApplication,
  onOpenSignPack,
  onViewPipeline,
}: PreApprovalFlowViewProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [streetAddress, setStreetAddress] = useState('42 Eucalyptus Drive');
  const [applicantName, setApplicantName] = useState('Claire Henderson');
  const [coApplicantName, setCoApplicantName] = useState('Liam Henderson');
  const [email, setEmail] = useState('claire.henderson@example.com.au');
  const [phone, setPhone] = useState('0412 889 341');
  const [employmentType, setEmploymentType] = useState<
    'PAYG Full-Time' | 'PAYG Part-Time' | 'Self-Employed (ABN)'
  >('PAYG Full-Time');
  const [employerName, setEmployerName] = useState('Atlassian Pty Ltd');
  const [selectedCdrBank, setSelectedCdrBank] = useState<string>('Macquarie Bank');
  const [cdrConnected, setCdrConnected] = useState(false);
  const [cdrLoading, setCdrLoading] = useState(false);
  const [idMethod, setIdMethod] = useState<'licence' | 'passport' | 'medicare'>('licence');
  const [idVerified, setIdVerified] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<ApplicationRecord | null>(null);

  const canService = assessment.maxBorrowingPower >= costs.loanAmountRequired;
  const withinMaxLvr = costs.lvr <= policy.maxLvrStandard;
  const passesAutoCredit = canService && withinMaxLvr;

  // Deterministic desktop AVM estimate near property value
  const avmEstimate = Math.round((property.propertyValue * 1.015) / 5000) * 5000;
  const avmLow = Math.round((avmEstimate * 0.94) / 5000) * 5000;
  const avmHigh = Math.round((avmEstimate * 1.06) / 5000) * 5000;

  const handleConnectCdr = () => {
    setCdrLoading(true);
    window.setTimeout(() => {
      setCdrLoading(false);
      setCdrConnected(true);
    }, 650);
  };

  const handleFinalSubmit = () => {
    const refNumber = `HL-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const record: ApplicationRecord = {
      id: `app-${Date.now()}`,
      referenceNumber: refNumber,
      createdAt: new Date().toLocaleDateString('en-AU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      status: passesAutoCredit ? 'Conditional Approval' : 'Formal Assessment',
      applicantName: applicantName.trim() || 'Primary Applicant',
      coApplicantName: profile.applicants === 2 ? coApplicantName.trim() : undefined,
      email,
      phone,
      employmentType,
      employerName,
      cdrConnected,
      cdrBankName: cdrConnected ? selectedCdrBank : undefined,
      idVerified,
      avmEstimate,
      avmConfidence: costs.lvr <= 80 ? 'High' : 'Medium',
      propertyAddress: `${streetAddress}, ${property.suburb} ${property.state} ${property.postcode}`,
      state: property.state,
      propertyValue: property.propertyValue,
      loanAmount: costs.loanAmountRequired,
      lvr: costs.lvr,
      productName: activeProduct.name,
      interestRate: activeProduct.interestRate,
      monthlyRepayment: activeProduct.monthlyRepayment,
      serviceabilityPass: passesAutoCredit,
      borrowingPower: assessment.maxBorrowingPower,
    };

    onSubmitApplication(record);
    setSubmittedRecord(record);
  };

  const steps = [
    { num: 1 as const, label: '01. Property & Loan' },
    { num: 2 as const, label: '02. Applicant & Income' },
    { num: 3 as const, label: '03. Open Banking (CDR) & ID' },
    { num: 4 as const, label: '04. AVM & Decision' },
  ];

  if (submittedRecord) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-start gap-3">
              <FileCheck2 className="w-7 h-7 text-brand-text shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-slate-500 font-mono">
                  Reference {submittedRecord.referenceNumber} · Issued {submittedRecord.createdAt}
                </p>
                <h1 className="text-2xl font-semibold text-slate-900 mt-1">
                  {submittedRecord.serviceabilityPass
                    ? 'Conditional Pre-Approval Issued'
                    : 'Referred to Credit Assessor'}
                </h1>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-500">Conditional Limit</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-brand-text">
                {formatAud(submittedRecord.loanAmount)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <dl className="space-y-2.5">
              <div className="flex justify-between">
                <dt className="text-slate-500">Applicants</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.applicantName}
                  {submittedRecord.coApplicantName ? ` & ${submittedRecord.coApplicantName}` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Security Property</dt>
                <dd className="font-medium text-slate-900 text-right">
                  {submittedRecord.propertyAddress}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Selected Product</dt>
                <dd className="font-medium text-slate-900">{submittedRecord.productName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Indicative Rate</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {submittedRecord.interestRate.toFixed(2)}% p.a.
                </dd>
              </div>
            </dl>

            <dl className="space-y-2.5">
              <div className="flex justify-between">
                <dt className="text-slate-500">LVR</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {submittedRecord.lvr.toFixed(1)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Est. Monthly Repayment</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {formatAud(submittedRecord.monthlyRepayment)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">CDR Income & Expense Feed</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.cdrConnected ? `Verified (${submittedRecord.cdrBankName})` : 'Manual Payslips Required'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Desktop AVM Valuation</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {formatAud(submittedRecord.avmEstimate)} ({submittedRecord.avmConfidence})
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-slate-200 pt-5 text-xs text-slate-600 leading-relaxed">
            <p className="font-semibold text-slate-800 mb-1">Standard Conditions (90-Day Validity)</p>
            <p>
              Subject to satisfactory contract of sale review, final property valuation confirmation, acceptable building insurance noting lender interest, and no material adverse change in applicant financial position prior to settlement.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                setStep(1);
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Start Another Application
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onViewPipeline}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                View in Pipeline
              </button>
              <button
                type="button"
                onClick={() => onOpenSignPack(submittedRecord.id)}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
              >
                Review &amp; Sign Documents
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-medium text-slate-500">
          Digital Origination Journey · Responsible Lending & Open Banking (CDR) Prototype
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
          Conditional Pre-Approval Application
        </h1>
      </div>

      {/* Stepper Bar */}
      <nav aria-label="Application steps" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {steps.map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-white border-brand text-slate-900'
                  : isDone
                  ? 'bg-emerald-50/40 border-emerald-200 text-slate-800'
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">{s.label}</span>
                {isDone && <CheckCircle2 className="w-4 h-4 text-brand-text" />}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isCurrent ? 'In progress' : isDone ? 'Completed' : 'Pending'}
              </p>
            </button>
          );
        })}
      </nav>

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  01. Security Property & Loan Summary
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pre-populated from your Borrowing Power scenario. Adjust property details before credit check.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="street-addr" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Target Street Address (Optional for Pre-Approval)
                  </label>
                  <input
                    id="street-addr"
                    type="text"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="app-suburb" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Suburb
                  </label>
                  <input
                    id="app-suburb"
                    type="text"
                    value={property.suburb}
                    onChange={(e) => onPropertyChange({ suburb: e.target.value })}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="app-state" className="block text-xs font-medium text-slate-700 mb-1.5">
                      State
                    </label>
                    <select
                      id="app-state"
                      value={property.state}
                      onChange={(e) => onPropertyChange({ state: e.target.value as AuState })}
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {AU_STATES.map((st) => (
                        <option key={st.code} value={st.code}>
                          {st.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="app-postcode" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Postcode
                    </label>
                    <input
                      id="app-postcode"
                      type="text"
                      maxLength={4}
                      value={property.postcode}
                      onChange={(e) => onPropertyChange({ postcode: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">Purchase Price</p>
                  <p className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {formatAud(property.propertyValue)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Requested Loan</p>
                  <p className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {formatAud(costs.loanAmountRequired)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">LVR / Stamp Duty</p>
                  <p className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {costs.lvr.toFixed(1)}% · {formatAud(costs.stampDuty)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  02. Applicant & Employment Details
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Australian citizen or permanent resident verification and primary PAYG / ABN details.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="primary-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Primary Applicant Full Name
                  </label>
                  <input
                    id="primary-name"
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                {profile.applicants === 2 && (
                  <div>
                    <label htmlFor="co-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Co-Applicant Full Name
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      value={coApplicantName}
                      onChange={(e) => setCoApplicantName(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="app-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="app-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="app-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Australian Mobile
                  </label>
                  <input
                    id="app-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="emp-type" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Employment Basis
                  </label>
                  <select
                    id="emp-type"
                    value={employmentType}
                    onChange={(e) =>
                      setEmploymentType(
                        e.target.value as 'PAYG Full-Time' | 'PAYG Part-Time' | 'Self-Employed (ABN)'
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
                  <label htmlFor="employer-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Employer / Business Name
                  </label>
                  <input
                    id="employer-name"
                    type="text"
                    value={employerName}
                    onChange={(e) => setEmployerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  03. Open Banking (CDR) & Identity Verification
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Connect read-only Consumer Data Right (CDR) bank feeds to automate income, expense, and liability verification in under 60 seconds.
                </p>
              </div>

              {/* CDR Bank Feed Simulation */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Landmark className="w-5 h-5 text-brand-text mt-0.5 shrink-0" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Consumer Data Right (CDR) Bank Feed
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        90-day transaction categorisation replaces manual PDF bank statements and payslips.
                      </p>
                    </div>
                  </div>
                  {cdrConnected && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4" />
                      Verified
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CDR_BANKS.map((bank) => (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => {
                        setSelectedCdrBank(bank);
                        setCdrConnected(false);
                      }}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                        selectedCdrBank === bank
                          ? 'border-brand bg-brand-soft/60 text-slate-900'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {bank}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-slate-500">
                    {cdrConnected
                      ? `Salary credits (${formatAud(assessment.netMonthlyIncome)}/mo) and living expenses verified from ${selectedCdrBank}.`
                      : `Accredited Data Recipient consent for ${selectedCdrBank} (read-only).`}
                  </p>
                  <button
                    type="button"
                    disabled={cdrLoading}
                    onClick={handleConnectCdr}
                    className="px-4 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {cdrLoading
                      ? 'Fetching CDR Feed...'
                      : cdrConnected
                      ? 'Refresh CDR Data'
                      : `Connect ${selectedCdrBank}`}
                  </button>
                </div>
              </div>

              {/* DVS Identity Verification */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-brand-text mt-0.5 shrink-0" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Australian DVS Identity Verification
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Instant Document Verification Service check against government registries.
                      </p>
                    </div>
                  </div>
                  {idVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4" />
                      Matched
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'licence', label: 'AU Driver Licence' },
                        { id: 'passport', label: 'AU Passport' },
                        { id: 'medicare', label: 'Medicare Card' },
                      ] as const
                    ).map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setIdMethod(doc.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          idMethod === doc.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {doc.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIdVerified(true)}
                    className="px-4 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {idVerified ? 'Identity Verified' : 'Run Instant DVS Check'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  04. Automated Valuation (AVM) & Credit Decision
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review desktop security valuation and automated APRA serviceability outcome before issuing conditional approval.
                </p>
              </div>

              {/* AVM Card */}
              <div className="border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 h-44 md:h-auto bg-slate-100">
                  <ResilientImage
                    src={PROPERTY_VALUATION_IMG}
                    alt={`${streetAddress}, ${property.suburb}`}
                    title={property.suburb}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-7 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span>CoreLogic-style Automated Valuation Estimate</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {streetAddress}, {property.suburb} {property.state} {property.postcode}
                  </p>
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <div>
                      <p className="text-xs text-slate-500">Midpoint Estimate</p>
                      <p className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                        {formatAud(avmEstimate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Confidence Range</p>
                      <p className="text-sm font-mono tabular-nums text-slate-700 mt-1">
                        {formatAud(avmLow)} – {formatAud(avmHigh)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Credit Rules Summary */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Responsible Lending & Policy Checks
                </h3>
                <ul className="space-y-2.5 text-sm">
                  <li className="flex items-center justify-between">
                    <span className="text-slate-600">
                      APRA Serviceability (+{policy.apraBufferRate.toFixed(2)}% buffer)
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        canService ? 'text-emerald-800' : 'text-red-700'
                      }`}
                    >
                      {canService ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Pass ({formatAud(assessment.maxBorrowingPower)} capacity)
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-4 h-4" />
                          Manual Review Required
                        </>
                      )}
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-slate-600">
                      LVR Policy Limit (Max {policy.maxLvrStandard}%)
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium font-mono tabular-nums ${
                        withinMaxLvr ? 'text-emerald-800' : 'text-red-700'
                      }`}
                    >
                      {withinMaxLvr ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Pass ({costs.lvr.toFixed(1)}%)
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-4 h-4" />
                          Exceeds ({costs.lvr.toFixed(1)}%)
                        </>
                      )}
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-slate-600">Open Banking (CDR) & Identity</span>
                    <span className="font-medium text-slate-800">
                      {cdrConnected && idVerified
                        ? 'Fully Verified (STP Eligible)'
                        : cdrConnected || idVerified
                        ? 'Partially Verified'
                        : 'Pending Documents'}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* Step Footer Controls */}
          <div className="pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
              >
                {passesAutoCredit
                  ? 'Issue Conditional Pre-Approval'
                  : 'Submit for Credit Assessment'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Sticky Summary Sidebar */}
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 pb-3 border-b border-slate-100">
            Application Summary
          </h3>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Product</dt>
              <dd className="font-medium text-slate-900 text-right">{activeProduct.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Interest Rate</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                {activeProduct.interestRate.toFixed(2)}% p.a.
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Comparison Rate</dt>
              <dd className="font-mono tabular-nums text-slate-700">
                {activeProduct.comparisonRate.toFixed(2)}% p.a.
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Loan Amount</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatAud(costs.loanAmountRequired)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Monthly Repayment</dt>
              <dd className="font-mono tabular-nums font-semibold text-brand-text">
                {formatAud(activeProduct.monthlyRepayment)}
              </dd>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-slate-100">
              <dt className="text-slate-500">State Duty + Fees</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {formatAud(costs.stampDuty + costs.transferAndMortgageFees)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">LMI</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {costs.lmiWaivedByGuarantee ? '$0 (Waived)' : formatAud(costs.lmiEstimate)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
