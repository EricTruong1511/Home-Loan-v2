import { useState } from 'react';
import { CloudUpload, RotateCcw, Server, ShieldAlert, Sliders } from 'lucide-react';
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
  canSaveToCloud?: boolean;
  onSavePolicyToCloud?: () => Promise<void> | void;
  onPolicyChange: (next: Partial<PolicyConfig>) => void;
  onResetPolicy: () => void;
  onResetAllDemoData: () => void;
}

export function PolicyControlsView({
  policy,
  assessment,
  costs,
  activeProduct,
  canSaveToCloud = false,
  onSavePolicyToCloud,
  onPolicyChange,
  onResetPolicy,
  onResetAllDemoData,
}: PolicyControlsViewProps) {
  const [vendors, setVendors] = useState<
    Record<'PEXA' | 'AVM' | 'CDR' | 'CoP', 'Healthy' | 'Degraded'>
  >({
    PEXA: 'Healthy',
    AVM: 'Healthy',
    CDR: 'Healthy',
    CoP: 'Healthy',
  });
  const [breachChecks, setBreachChecks] = useState({
    contain: true,
    assess72h: false,
    apraNotify: false,
    oaicNdb: false,
  });
  const degradedCount = Object.values(vendors).filter((s) => s === 'Degraded').length;
  const farOwners = [
    { role: 'Board / CRO', person: 'Chief Risk Officer', scope: 'DTI cap, risk appetite & APS 220 compliance', ref: 'REG-01, REG-02, REG-23' },
    { role: 'Credit Risk', person: 'Head of Retail Credit', scope: 'Underwriting rules, HEM & CPG 229 climate policy', ref: 'REG-03, REG-14, REG-24' },
    { role: 'Settlements & Ops', person: 'GM Home Loan Ops', scope: 'PEXA VOI, CoP, 10d discharge & CPS 230 DR', ref: 'REG-04, REG-19, REG-26, REG-30' },
    { role: 'Customer Care / IDR', person: 'Head of Customer Advocacy', scope: 'Hardship (21d), IDR (30d), DFV & AFCA', ref: 'REG-11, REG-12, REG-25' },
    { role: 'Cyber & Privacy', person: 'CISO & Privacy Officer', scope: 'CPS 234 72h breach, NDB, ADM & FinCrime SMR', ref: 'REG-05, REG-16, REG-17, REG-27' },
  ];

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
        <div className="flex flex-wrap items-center gap-2.5">
          {canSaveToCloud && onSavePolicyToCloud && (
            <button
              type="button"
              onClick={() => void onSavePolicyToCloud()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CloudUpload className="w-4 h-4" />
              Save Org Policy to Cloud
            </button>
          )}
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
            Product {activeProduct.interestRate.toFixed(2)}% + {assessment.effectiveBufferPct.toFixed(2)}%{' '}
            {assessment.usedRefiBuffer ? 'refi buffer' : 'buffer'} (floor {policy.floorRate.toFixed(2)}%)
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="floor-rate-slider" className="text-slate-700">
                  Floor Rate
                </label>
                <span className="font-mono tabular-nums text-slate-900">
                  {policy.floorRate.toFixed(2)}%
                </span>
              </div>
              <input
                id="floor-rate-slider"
                type="range"
                min={5.0}
                max={8.5}
                step={0.25}
                value={policy.floorRate}
                onChange={(e) => onPolicyChange({ floorRate: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="refi-buffer-slider" className="text-slate-700">
                  Refinance Buffer
                </label>
                <span className="font-mono tabular-nums text-slate-900">
                  +{policy.refiBufferRate.toFixed(2)}%
                </span>
              </div>
              <input
                id="refi-buffer-slider"
                type="range"
                min={0.5}
                max={3.0}
                step={0.25}
                value={policy.refiBufferRate}
                onChange={(e) => onPolicyChange({ refiBufferRate: Number(e.target.value) })}
                className="w-full"
              />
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <label className="text-xs font-medium text-slate-700 space-y-1 block">
              <span>APRA DTI ≥ 6x Portfolio Cap (%)</span>
              <input
                type="number"
                min={5}
                max={50}
                step={1}
                value={policy.dtiPortfolioCapPct}
                onChange={(e) =>
                  onPolicyChange({ dtiPortfolioCapPct: Math.max(5, Math.min(50, Number(e.target.value))) })
                }
                className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </label>

            <label className="text-xs font-medium text-slate-700 space-y-1 block">
              <span>Hard DTI Decline Ceiling (x)</span>
              <input
                type="number"
                min={6}
                max={12}
                step={0.5}
                value={policy.dtiHardDecline}
                onChange={(e) =>
                  onPolicyChange({ dtiHardDecline: Math.max(6, Math.min(12, Number(e.target.value))) })
                }
                className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </label>

            <label className="text-xs font-medium text-slate-700 space-y-1 block">
              <span>Rate Lock Fee (% · rounded $10)</span>
              <input
                type="number"
                min={0.05}
                max={0.5}
                step={0.05}
                value={policy.rateLockFeePct}
                onChange={(e) =>
                  onPolicyChange({ rateLockFeePct: Math.max(0.05, Math.min(0.5, Number(e.target.value))) })
                }
                className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </label>

            <label className="text-xs font-medium text-slate-700 space-y-1 block">
              <span>Mortgage Discharge Fee (AUD)</span>
              <input
                type="number"
                min={0}
                max={1500}
                step={25}
                value={policy.dischargeFeeAud}
                onChange={(e) =>
                  onPolicyChange({ dischargeFeeAud: Math.max(0, Math.min(1500, Number(e.target.value))) })
                }
                className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </label>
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
                Enable Australian Government 5% Deposit Scheme & 2% Single-Parent LMI waiver
              </span>
            </label>
            <p className="text-xs text-slate-500 mt-1.5">
              Baseline: Floor {DEFAULT_POLICY.floorRate.toFixed(2)}%, Refi +{DEFAULT_POLICY.refiBufferRate.toFixed(2)}%,
              APRA +{DEFAULT_POLICY.apraBufferRate.toFixed(2)}%, DTI cap {DEFAULT_POLICY.dtiPortfolioCapPct}%,
              Discharge {formatAud(DEFAULT_POLICY.dischargeFeeAud)}.
            </p>
          </div>
        </section>
      </div>

      {/* FAR Accountable Officers (REG-23) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Accountable Officers (FAR Act 2023)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Named executive accountability mapped to credit policy, operational resilience, IDR &amp; remediation (REG-23).
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-700 font-semibold">
            {farOwners.length} roles mapped
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2.5 px-5">Portfolio / Function</th>
                <th className="py-2.5 px-4">Accountable Officer</th>
                <th className="py-2.5 px-4">Covered Decisions &amp; Controls</th>
                <th className="py-2.5 px-5 whitespace-nowrap">Reg Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {farOwners.map((row) => (
                <tr key={row.role} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-5 font-semibold text-slate-900 whitespace-nowrap">{row.role}</td>
                  <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">{row.person}</td>
                  <td className="py-2.5 px-4 text-slate-600">{row.scope}</td>
                  <td className="py-2.5 px-5 font-mono text-[11px] text-slate-500 whitespace-nowrap">{row.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CPS 230 Resilience & CPS 234 / NDB 72h Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-[#C80000]" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  CPS 230 Vendor &amp; Fallback Queue
                </h2>
                <p className="text-[11px] text-slate-500">
                  Simulate critical third-party degradation &amp; manual queue routing (REG-04).
                </p>
              </div>
            </div>
            <span
              className={`text-[11px] font-semibold whitespace-nowrap ${
                degradedCount > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {degradedCount > 0 ? `${degradedCount} in fallback queue` : 'All healthy'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(['PEXA', 'AVM', 'CDR', 'CoP'] as const).map((name) => {
              const isDegraded = vendors[name] === 'Degraded';
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() =>
                    setVendors((prev) => ({
                      ...prev,
                      [name]: prev[name] === 'Healthy' ? 'Degraded' : 'Healthy',
                    }))
                  }
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    isDegraded
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-slate-50/70 border-slate-200 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{name}</span>
                    <span className={isDegraded ? 'text-amber-700' : 'text-emerald-700'}>
                      {vendors[name]}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {isDegraded
                      ? name === 'PEXA'
                        ? 'Routed to manual RTGS desk'
                        : 'Routed to manual ops queue'
                      : 'Primary API · AU failover ready'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#C80000]" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  CPS 234 &amp; OAIC NDB 72h Breach Checklist
                </h2>
                <p className="text-[11px] text-slate-500">
                  Incident response playbook for material cyber or privacy breaches (REG-05, REG-17).
                </p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
              {Object.values(breachChecks).filter(Boolean).length}/4 steps
            </span>
          </div>
          <div className="space-y-2 text-xs text-slate-700">
            {[
              { key: 'contain', label: 'Contain incident, rotate KMS keys & preserve immutable logs' },
              { key: 'assess72h', label: 'Assess materiality & PII exposure inside 72-hour window' },
              { key: 'apraNotify', label: 'Notify APRA within 72h of material security incident (CPS 234)' },
              { key: 'oaicNdb', label: 'Lodge OAIC NDB statement & notify affected borrowers (if eligible)' },
            ].map((item) => (
              <label key={item.key} className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={breachChecks[item.key as keyof typeof breachChecks]}
                  onChange={(e) =>
                    setBreachChecks((prev) => ({
                      ...prev,
                      [item.key]: e.target.checked,
                    }))
                  }
                  className="w-3.5 h-3.5 mt-0.5 rounded border-slate-300 accent-[#C80000] shrink-0"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
