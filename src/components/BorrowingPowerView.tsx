import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  AU_STATES,
  BorrowingAssessment,
  formatAud,
  PurchaseCosts,
} from '../lib/auHomeLoanMath';
import {
  AuState,
  BorrowerProfile,
  CalculatedProduct,
  LoanPurpose,
  PolicyConfig,
  PropertyScenario,
  PropertyType,
} from '../types/loan';
import { ResilientImage } from './ResilientImage';

interface BorrowingPowerViewProps {
  profile: BorrowerProfile;
  property: PropertyScenario;
  policy: PolicyConfig;
  assessment: BorrowingAssessment;
  costs: PurchaseCosts;
  activeProduct: CalculatedProduct;
  onProfileChange: (next: Partial<BorrowerProfile>) => void;
  onPropertyChange: (next: Partial<PropertyScenario>) => void;
  onSaveScenario: () => void;
  onNavigateProducts: () => void;
  onStartPreApproval: () => void;
}

const PROPERTY_HERO_IMG = `${import.meta.env.BASE_URL}src/assets/images/au_coastal_home_1797004218359.jpg`;

export function BorrowingPowerView({
  profile,
  property,
  policy,
  assessment,
  costs,
  activeProduct,
  onProfileChange,
  onPropertyChange,
  onSaveScenario,
  onNavigateProducts,
  onStartPreApproval,
}: BorrowingPowerViewProps) {
  const canServiceLoan = assessment.maxBorrowingPower >= costs.loanAmountRequired;
  const serviceabilityGap = costs.loanAmountRequired - assessment.maxBorrowingPower;
  const exceedsMaxLvr = costs.lvr > policy.maxLvrStandard;

  const handleStateSelect = (code: AuState) => {
    const found = AU_STATES.find((s) => s.code === code);
    onPropertyChange({
      state: code,
      suburb: found?.sampleSuburb ?? property.suburb,
      postcode: found?.postcode ?? property.postcode,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Focal Context */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Serviceability & Upfront Costs · APRA +{policy.apraBufferRate.toFixed(2)}% Buffer
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Borrowing Power & Purchase Budget
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onSaveScenario}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" />
            Save Scenario
          </button>
          <button
            type="button"
            onClick={onNavigateProducts}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Compare Rates
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top KPI Summary Strip (Full-Width 4-Column Row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Max Borrowing Power</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatAud(assessment.maxBorrowingPower)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Assessed at {assessment.assessmentRatePct.toFixed(2)}% p.a. · DTI {assessment.dtiRatio.toFixed(1)}x
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Loan Amount Required</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatAud(costs.loanAmountRequired)}
          </p>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            {canServiceLoan ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="text-emerald-800 font-medium">
                  Within serviceability (+{formatAud(assessment.maxBorrowingPower - costs.loanAmountRequired)})
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-red-700 shrink-0" />
                <span className="text-red-700 font-medium">
                  Shortfall of {formatAud(serviceabilityGap)}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Estimated LVR & LMI</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {costs.lvr.toFixed(1)}%
          </p>
          <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
            {exceedsMaxLvr ? (
              <span className="text-red-700 font-medium">Exceeds {policy.maxLvrStandard}% max LVR policy</span>
            ) : costs.lmiWaivedByGuarantee ? (
              <span className="text-emerald-800 font-medium">LMI waived · First Home Guarantee</span>
            ) : costs.lmiEstimate > 0 ? (
              <span className="text-amber-700 font-medium">Est. LMI {formatAud(costs.lmiEstimate)}</span>
            ) : (
              <span>No LMI required (≤ 80% LVR)</span>
            )}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Est. Monthly Repayment</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#C80000] font-mono tabular-nums">
            {formatAud(activeProduct.monthlyRepayment)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums truncate">
            {activeProduct.name} · {activeProduct.interestRate.toFixed(2)}% p.a.
          </p>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Customer Inputs */}
        <div className="xl:col-span-7 space-y-6">
          {/* Section 1: Loan Purpose & Applicant Income */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  1. Household & Income Profile
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Uses Australian FY2025–26 resident tax brackets, 2% Medicare levy, and {policy.otherIncomeShadingPct}% shading on variable income.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'owner_occupier', label: 'Owner-Occupier' },
                    { id: 'investor', label: 'Investor' },
                    { id: 'refinance', label: 'Refinance' },
                  ] as { id: LoanPurpose; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onProfileChange({ purpose: item.id })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      profile.purpose === item.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Applicants
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  {([1, 2] as const).map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onProfileChange({ applicants: count })}
                      className={`py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        profile.applicants === count
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {count === 1 ? 'Single Applicant' : 'Joint Applicants'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Dependents
                </label>
                <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-lg">
                  {[0, 1, 2, 3, 4].map((dep) => (
                    <button
                      key={dep}
                      type="button"
                      onClick={() => onProfileChange({ dependents: dep })}
                      className={`py-2 text-xs font-medium rounded-md transition-colors tabular-nums cursor-pointer ${
                        profile.dependents === dep
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {dep === 4 ? '4+' : dep}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="applicant1-income"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Applicant 1 Gross Salary (p.a.)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    $
                  </span>
                  <input
                    id="applicant1-income"
                    type="number"
                    min={0}
                    step={5000}
                    value={profile.applicant1Income}
                    onChange={(e) =>
                      onProfileChange({ applicant1Income: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {profile.applicants === 2 ? (
                <div>
                  <label
                    htmlFor="applicant2-income"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Applicant 2 Gross Salary (p.a.)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      $
                    </span>
                    <input
                      id="applicant2-income"
                      type="number"
                      min={0}
                      step={5000}
                      value={profile.applicant2Income}
                      onChange={(e) =>
                        onProfileChange({ applicant2Income: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full pl-7 pr-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="other-income-single"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Bonus / Rental Income (p.a., shaded {policy.otherIncomeShadingPct}%)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      $
                    </span>
                    <input
                      id="other-income-single"
                      type="number"
                      min={0}
                      step={2000}
                      value={profile.otherIncome}
                      onChange={(e) =>
                        onProfileChange({ otherIncome: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full pl-7 pr-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>

            {profile.applicants === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="other-income-joint"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Bonus / Rental Income (p.a., shaded {policy.otherIncomeShadingPct}%)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      $
                    </span>
                    <input
                      id="other-income-joint"
                      type="number"
                      min={0}
                      step={2000}
                      value={profile.otherIncome}
                      onChange={(e) =>
                        onProfileChange({ otherIncome: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full pl-7 pr-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div className="flex items-end pb-1">
                  <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={profile.hasHecsDebt}
                      onChange={(e) => onProfileChange({ hasHecsDebt: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>Primary applicant has HECS / HELP debt</span>
                  </label>
                </div>
              </div>
            )}

            {profile.applicants === 1 && (
              <div>
                <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={profile.hasHecsDebt}
                    onChange={(e) => onProfileChange({ hasHecsDebt: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                  />
                  <span>Applicant has HECS / HELP study loan</span>
                </label>
              </div>
            )}

            {/* Expenses & Existing Liabilities */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="living-expenses"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Declared Living Expenses / mo
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    $
                  </span>
                  <input
                    id="living-expenses"
                    type="number"
                    min={500}
                    step={100}
                    value={profile.monthlyLivingExpenses}
                    onChange={(e) =>
                      onProfileChange({ monthlyLivingExpenses: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                  HEM benchmark: {formatAud(assessment.hemFloorMonthly)}/mo
                  {assessment.usedHemFloor ? ' (applied)' : ''}
                </p>
              </div>

              <div>
                <label
                  htmlFor="cc-limits"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Total Credit Card Limits
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    $
                  </span>
                  <input
                    id="cc-limits"
                    type="number"
                    min={0}
                    step={1000}
                    value={profile.creditCardLimits}
                    onChange={(e) =>
                      onProfileChange({ creditCardLimits: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                  Assessed at {policy.creditCardCommitmentPct}% ({formatAud(assessment.creditCardMonthlyCommitment)}/mo)
                </p>
              </div>

              <div>
                <label
                  htmlFor="other-loans"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Other Loan Repayments / mo
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    $
                  </span>
                  <input
                    id="other-loans"
                    type="number"
                    min={0}
                    step={50}
                    value={profile.otherMonthlyCommitments}
                    onChange={(e) =>
                      onProfileChange({ otherMonthlyCommitments: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">Car, novated lease, personal</p>
              </div>
            </div>
          </section>

          {/* Section 2: Property & State Stamp Duty Setup */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-semibold text-slate-900">
                2. Target Property, Deposit & State Duty
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Automatically applies Australian state transfer duty tiers and First Home Buyer concessions.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                State / Territory
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {AU_STATES.map((s) => (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => handleStateSelect(s.code)}
                    className={`py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      property.state === s.code
                        ? 'bg-[#C80000] text-white border-[#C80000]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {s.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="suburb-input"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Suburb
                </label>
                <input
                  id="suburb-input"
                  type="text"
                  value={property.suburb}
                  onChange={(e) => onPropertyChange({ suburb: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="postcode-input"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Postcode
                </label>
                <input
                  id="postcode-input"
                  type="text"
                  maxLength={4}
                  value={property.postcode}
                  onChange={(e) => onPropertyChange({ postcode: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="property-type-select"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Property Type
                </label>
                <select
                  id="property-type-select"
                  value={property.propertyType}
                  onChange={(e) =>
                    onPropertyChange({ propertyType: e.target.value as PropertyType })
                  }
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                >
                  <option value="house">Established House</option>
                  <option value="townhouse">Townhouse / Terrace</option>
                  <option value="apartment">Apartment / Unit</option>
                  <option value="land_build">House & Land / New Build</option>
                </select>
              </div>
            </div>

            {/* Sliders for Property Value & Deposit */}
            <div className="space-y-5 pt-2">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="prop-value-slider" className="text-xs font-medium text-slate-700">
                    {profile.purpose === 'refinance' ? 'Estimated Property Value' : 'Target Purchase Price'}
                  </label>
                  <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                    {formatAud(property.propertyValue)}
                  </span>
                </div>
                <input
                  id="prop-value-slider"
                  type="range"
                  min={300000}
                  max={2500000}
                  step={10000}
                  value={property.propertyValue}
                  onChange={(e) => onPropertyChange({ propertyValue: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                  <span>$300k</span>
                  <span>$1.0M</span>
                  <span>$1.75M</span>
                  <span>$2.5M</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="deposit-slider" className="text-xs font-medium text-slate-700">
                    {profile.purpose === 'refinance' ? 'Current Equity Available' : 'Total Cash Savings / Deposit'}
                  </label>
                  <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                    {formatAud(property.depositAvailable)}
                  </span>
                </div>
                <input
                  id="deposit-slider"
                  type="range"
                  min={30000}
                  max={Math.min(1200000, property.propertyValue)}
                  step={5000}
                  value={Math.min(property.depositAvailable, property.propertyValue)}
                  onChange={(e) => onPropertyChange({ depositAvailable: Number(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
                  <span>$30k</span>
                  <span>{Math.round((property.depositAvailable / property.propertyValue) * 100)}% of price</span>
                  <span>{formatAud(Math.min(1200000, property.propertyValue))}</span>
                </div>
              </div>
            </div>

            {profile.purpose === 'owner_occupier' && (
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-4">
                <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={profile.isFirstHomeBuyer}
                    onChange={(e) => onProfileChange({ isFirstHomeBuyer: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                  />
                  <span>First Home Buyer</span>
                </label>

                {profile.isFirstHomeBuyer && policy.fhbGuaranteeEnabled && (
                  <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={profile.useFirstHomeGuarantee}
                      onChange={(e) =>
                        onProfileChange({ useFirstHomeGuarantee: e.target.checked })
                      }
                      className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
                    />
                    <span>Apply First Home Guarantee (5% deposit, LMI waived)</span>
                  </label>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Live Lending Breakdown & Property Preview */}
        <div className="xl:col-span-5 space-y-6">
          {/* Property Preview & Instant Action */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="relative h-44 w-full bg-slate-100">
              <ResilientImage
                src={PROPERTY_HERO_IMG}
                alt={`${property.suburb} ${property.state} property`}
                title={`${property.suburb}, ${property.state}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <p className="text-xs text-slate-200">
                    {property.suburb}, {property.state} {property.postcode}
                  </p>
                  <p className="text-lg font-semibold font-mono tabular-nums">
                    {formatAud(property.propertyValue)}
                  </p>
                </div>
                <p className="text-xs text-slate-200 tabular-nums">
                  LVR {costs.lvr.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Selected Product</span>
                <span className="font-semibold text-slate-900">{activeProduct.name}</span>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">
                    {property.state} Stamp Duty
                    {costs.fhbDutySavings > 0 ? ' (FHB Concession)' : ''}
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatAud(costs.stampDuty)}
                  </span>
                </div>
                {costs.fhbDutySavings > 0 && (
                  <div className="flex items-center justify-between text-xs text-emerald-800">
                    <span>First Home Buyer Duty Saved</span>
                    <span className="font-mono tabular-nums font-medium">
                      −{formatAud(costs.fhbDutySavings)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Transfer & Mortgage Reg. Fees</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {formatAud(costs.transferAndMortgageFees)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Lenders Mortgage Insurance (LMI)</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {costs.lmiWaivedByGuarantee ? '$0 (Waived)' : formatAud(costs.lmiEstimate)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-slate-200 font-semibold text-slate-900">
                  <span>Net Loan Required</span>
                  <span className="font-mono tabular-nums">
                    {formatAud(costs.loanAmountRequired)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 pt-2 text-xs text-slate-600">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{costs.fhbSchemeNote}</span>
              </div>

              <button
                type="button"
                onClick={onStartPreApproval}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer"
              >
                Start Digital Pre-Approval with This Scenario
              </button>
            </div>
          </div>

          {/* Credit Policy Serviceability Worksheet */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Credit Serviceability Breakdown (Monthly)
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Net Monthly Income (after Tax & Medicare)</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {formatAud(assessment.netMonthlyIncome)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">
                  Living Expenses {assessment.usedHemFloor ? '(HEM Floor Applied)' : '(Declared)'}
                </dt>
                <dd className="font-mono tabular-nums text-slate-700">
                  −{formatAud(assessment.assessedLivingExpensesMonthly)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">
                  Credit Card Commitment ({policy.creditCardCommitmentPct}%)
                </dt>
                <dd className="font-mono tabular-nums text-slate-700">
                  −{formatAud(assessment.creditCardMonthlyCommitment)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Other Existing Loans</dt>
                <dd className="font-mono tabular-nums text-slate-700">
                  −{formatAud(assessment.otherMonthlyCommitments)}
                </dd>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-200 font-semibold">
                <dt className="text-slate-900">Net Monthly Surplus (NMI)</dt>
                <dd className="font-mono tabular-nums text-[#C80000]">
                  {formatAud(assessment.netMonthlySurplus)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
