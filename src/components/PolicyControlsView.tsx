import { RotateCcw, Sliders } from 'lucide-react';
import {
  BorrowingAssessment,
  DEFAULT_POLICY,
  formatAud,
  PurchaseCosts,
} from '../lib/auHomeLoanMath';
import { CalculatedProduct, PolicyConfig } from '../types/loan';

interface PolicyControlsViewProps {
  policy: PolicyConfig;
  assessment: BorrowingAssessment;
  costs: PurchaseCosts;
  activeProduct: CalculatedProduct;
  onPolicyChange: (next: Partial<PolicyConfig>) => void;
  onResetPolicy: () => void;
  onResetAllDemoData: () => void;
}

export function PolicyControlsView({
  policy,
  assessment,
  costs,
  activeProduct,
  onPolicyChange,
  onResetPolicy,
  onResetAllDemoData,
}: PolicyControlsViewProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Product Owner Credit Policy & RBA Sensitivity Sandbox
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Credit Policy & Pricing Controls
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onResetPolicy}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Policy Defaults
          </button>
          <button
            type="button"
            onClick={onResetAllDemoData}
            className="px-3.5 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset Prototype Data
          </button>
        </div>
      </div>

      {/* Live Impact Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Resulting Borrowing Power</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {formatAud(assessment.maxBorrowingPower)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            DTI {assessment.dtiRatio.toFixed(1)}x gross income
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Effective Assessment Rate</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {assessment.assessmentRatePct.toFixed(2)}% p.a.
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Product {activeProduct.interestRate.toFixed(2)}% + {policy.apraBufferRate.toFixed(2)}% buffer
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Monthly Repayment Impact</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-[#C80000]">
            {formatAud(activeProduct.monthlyRepayment)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            RBA delta {policy.rbaCashRateDelta >= 0 ? '+' : ''}
            {policy.rbaCashRateDelta.toFixed(2)}%
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">HEM Benchmark Floor</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {formatAud(assessment.hemFloorMonthly)}/mo
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            LMI Estimate: {formatAud(costs.lmiEstimate)}
          </p>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
            <Sliders className="w-5 h-5 text-[#C80000] mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                RBA Cash Rate & APRA Prudential Settings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjust live credit rules to demonstrate policy trade-offs in stakeholder workshops.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="rba-delta-slider" className="text-slate-700">
                RBA Cash Rate Scenario Shift
              </label>
              <span className="font-mono tabular-nums text-slate-900">
                {policy.rbaCashRateDelta >= 0 ? '+' : ''}
                {policy.rbaCashRateDelta.toFixed(2)}%
              </span>
            </div>
            <input
              id="rba-delta-slider"
              type="range"
              min={-0.75}
              max={1.25}
              step={0.25}
              value={policy.rbaCashRateDelta}
              onChange={(e) => onPolicyChange({ rbaCashRateDelta: Number(e.target.value) })}
              className="w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
              <span>-0.75% (3 cuts)</span>
              <span>0.00% (Current)</span>
              <span>+1.25% (5 hikes)</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="apra-buffer-slider" className="text-slate-700">
                APRA Serviceability Buffer
              </label>
              <span className="font-mono tabular-nums text-slate-900">
                +{policy.apraBufferRate.toFixed(2)}%
              </span>
            </div>
            <input
              id="apra-buffer-slider"
              type="range"
              min={2.0}
              max={4.0}
              step={0.25}
              value={policy.apraBufferRate}
              onChange={(e) => onPolicyChange({ apraBufferRate: Number(e.target.value) })}
              className="w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
              <span>+2.00%</span>
              <span>+3.00% (Standard APRA)</span>
              <span>+4.00%</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="max-lvr-slider" className="text-slate-700">
                Maximum Standard LVR Policy
              </label>
              <span className="font-mono tabular-nums text-slate-900">
                {policy.maxLvrStandard}%
              </span>
            </div>
            <input
              id="max-lvr-slider"
              type="range"
              min={80}
              max={95}
              step={5}
              value={policy.maxLvrStandard}
              onChange={(e) => onPolicyChange({ maxLvrStandard: Number(e.target.value) })}
              className="w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
              <span>80% (No LMI)</span>
              <span>90%</span>
              <span>95%</span>
            </div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Expense, Income Shading & Scheme Rules
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Controls how credit cards, variable income, HEM floors, and government schemes are assessed.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="cc-shade-slider" className="text-slate-700">
                Credit Card Monthly Commitment (% of Total Limit)
              </label>
              <span className="font-mono tabular-nums text-slate-900">
                {policy.creditCardCommitmentPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="cc-shade-slider"
              type="range"
              min={3.0}
              max={5.0}
              step={0.1}
              value={policy.creditCardCommitmentPct}
              onChange={(e) =>
                onPolicyChange({ creditCardCommitmentPct: Number(e.target.value) })
              }
              className="w-full"
            />
            <p className="text-[11px] text-slate-500">
              Industry standard is 3.8% of total credit limit regardless of balance.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="income-shade-slider" className="text-slate-700">
                Bonus & Rental Income Shading
              </label>
              <span className="font-mono tabular-nums text-slate-900">
                {policy.otherIncomeShadingPct}%
              </span>
            </div>
            <input
              id="income-shade-slider"
              type="range"
              min={60}
              max={100}
              step={5}
              value={policy.otherIncomeShadingPct}
              onChange={(e) =>
                onPolicyChange({ otherIncomeShadingPct: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="hem-mult-slider" className="text-slate-700">
                HEM Benchmark Indexation Multiplier
              </label>
              <span className="font-mono tabular-nums text-slate-900">
                {policy.hemMultiplier.toFixed(2)}x
              </span>
            </div>
            <input
              id="hem-mult-slider"
              type="range"
              min={0.85}
              max={1.2}
              step={0.05}
              value={policy.hemMultiplier}
              onChange={(e) => onPolicyChange({ hemMultiplier: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={policy.fhbGuaranteeEnabled}
                onChange={(e) => onPolicyChange({ fhbGuaranteeEnabled: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 accent-[#C80000]"
              />
              <span>
                Enable Australian Government First Home Guarantee (5% deposit LMI waiver)
              </span>
            </label>
            <p className="text-xs text-slate-500 mt-1.5">
              Default baseline: RBA {DEFAULT_POLICY.rbaCashRateDelta.toFixed(2)}%, APRA +
              {DEFAULT_POLICY.apraBufferRate.toFixed(2)}%, Credit Card{' '}
              {DEFAULT_POLICY.creditCardCommitmentPct}%.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
