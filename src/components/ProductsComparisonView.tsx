import { useState } from 'react';
import { ArrowRight, Check, SlidersHorizontal } from 'lucide-react';
import { formatAud } from '../lib/auHomeLoanMath';
import {
  BorrowerProfile,
  CalculatedProduct,
  PolicyConfig,
  PropertyScenario,
  RepaymentType,
} from '../types/loan';

interface ProductsComparisonViewProps {
  profile: BorrowerProfile;
  property: PropertyScenario;
  policy: PolicyConfig;
  products: CalculatedProduct[];
  loanAmount: number;
  lvr: number;
  onPropertyChange: (next: Partial<PropertyScenario>) => void;
  onProceedToSimulator: () => void;
  onStartPreApproval: () => void;
}

export function ProductsComparisonView({
  profile,
  property,
  policy,
  products,
  loanAmount,
  lvr,
  onPropertyChange,
  onProceedToSimulator,
  onStartPreApproval,
}: ProductsComparisonViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'variable' | 'fixed' | 'split'>('all');

  const filteredProducts = products.filter((p) =>
    categoryFilter === 'all' ? true : p.category === categoryFilter
  );

  const selectedProduct =
    products.find((p) => p.id === property.selectedProductId) ?? products[0];

  const fixedPortionAmount = Math.round((loanAmount * property.splitFixedRatio) / 100);
  const variablePortionAmount = Math.max(0, loanAmount - fixedPortionAmount);

  const lvrTierLabel =
    lvr <= 60 ? '≤ 60% LVR Tier' : lvr <= 70 ? '60–70% LVR Tier' : lvr <= 80 ? '70–80% LVR Tier' : '> 80% LVR Tier';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500 tabular-nums">
            {profile.purpose === 'investor' ? 'Investment Lending' : 'Owner-Occupier Lending'} · {lvrTierLabel} · Loan {formatAud(loanAmount)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Home Loan Products & Rate Matrix
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onProceedToSimulator}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Model Offset Savings
          </button>
          <button
            type="button"
            onClick={onStartPreApproval}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Apply with Selected
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'all', label: 'All Products' },
              { id: 'variable', label: 'Variable' },
              { id: 'fixed', label: 'Fixed' },
              { id: 'split', label: 'Split' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Repayment</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'principal_interest', label: 'Principal & Interest' },
                  { id: 'interest_only', label: 'Interest Only' },
                ] as { id: RepaymentType; label: string }[]
              ).map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => onPropertyChange({ repaymentType: rt.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    property.repaymentType === rt.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {rt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Term</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {[15, 20, 25, 30].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => onPropertyChange({ loanTermYears: yr })}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors tabular-nums cursor-pointer ${
                    property.loanTermYears === yr
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {yr}y
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* High-Density Product Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3.5 px-5">Loan Product</th>
                <th className="py-3.5 px-4 text-right">Interest Rate</th>
                <th className="py-3.5 px-4 text-right">Comparison Rate*</th>
                <th className="py-3.5 px-4 text-right">Monthly Repayment</th>
                <th className="py-3.5 px-4 text-right">5-Year Cost</th>
                <th className="py-3.5 px-4">Features</th>
                <th className="py-3.5 px-4 text-right">Annual Fee</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredProducts.map((product) => {
                const isSelected = product.id === property.selectedProductId;
                const exceedsStandardLvr = lvr > policy.maxLvrStandard;
                const ioOwnerOccHighLvr =
                  property.repaymentType === 'interest_only' &&
                  profile.purpose === 'owner_occupier' &&
                  lvr > 80;
                const fixedOver90 = product.category === 'fixed' && lvr > 90;
                const tmdEligible = !exceedsStandardLvr && !ioOwnerOccHighLvr && !fixedOver90;
                const tmdReason = exceedsStandardLvr
                  ? `LVR > ${policy.maxLvrStandard}%`
                  : ioOwnerOccHighLvr
                  ? 'OO IO > 80% LVR'
                  : fixedOver90
                  ? 'Fixed > 90% LVR'
                  : 'Matches target market';
                return (
                  <tr
                    key={product.id}
                    onClick={() => onPropertyChange({ selectedProductId: product.id })}
                    className={`transition-colors cursor-pointer ${
                      isSelected ? 'bg-red-50/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-4 px-5 max-w-xs">
                      <div className="font-semibold text-slate-900 flex flex-wrap items-center gap-2">
                        <span>{product.name}</span>
                        {isSelected && (
                          <span className="text-xs font-medium text-brand-text">Selected</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {product.tagline}
                      </p>
                      <p
                        className={`mt-1 text-[11px] font-medium ${
                          tmdEligible ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        DDO/TMD: {tmdEligible ? 'Eligible' : 'Outside TMD'} · {tmdReason}
                      </p>
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {product.interestRate.toFixed(2)}% p.a.
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {product.comparisonRate.toFixed(2)}% p.a.
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-brand-text whitespace-nowrap">
                      {formatAud(product.monthlyRepayment)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatAud(product.fiveYearTotalCost)}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                      <span>{product.hasOffset ? '100% Offset' : 'No Offset'}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span>{product.hasRedraw ? 'Free Redraw' : 'Fixed Term'}</span>
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {product.annualFee === 0 ? '$0' : `${formatAud(product.annualFee)}/yr`}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPropertyChange({ selectedProductId: product.id });
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-brand text-brand-on'
                            : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Selected
                          </>
                        ) : (
                          'Select'
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Split Loan Builder */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <SlidersHorizontal className="w-5 h-5 text-brand-text mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Tailored Split Loan Configurator
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hedge RBA cash rate movements with a fixed tranche while retaining a 100% offset account on your variable tranche.
              </p>
            </div>
          </div>
          {property.selectedProductId !== 'split-hybrid' && (
            <button
              type="button"
              onClick={() => onPropertyChange({ selectedProductId: 'split-hybrid' })}
              className="px-3.5 py-1.5 text-xs font-medium text-brand-text bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Switch to Split Loan
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700 tabular-nums">
                2-Year Fixed Portion: {property.splitFixedRatio}% ({formatAud(fixedPortionAmount)})
              </span>
              <span className="text-brand-text tabular-nums">
                Variable Offset Portion: {100 - property.splitFixedRatio}% ({formatAud(variablePortionAmount)})
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={80}
              step={5}
              value={property.splitFixedRatio}
              onChange={(e) =>
                onPropertyChange({
                  splitFixedRatio: Number(e.target.value),
                  selectedProductId: 'split-hybrid',
                })
              }
              className="w-full"
              aria-label="Fixed vs Variable split ratio"
            />
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100">
              <div
                style={{ width: `${property.splitFixedRatio}%` }}
                className="bg-slate-800 h-full transition-all"
              />
              <div
                style={{ width: `${100 - property.splitFixedRatio}%` }}
                className="bg-brand h-full transition-all"
              />
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
            <div>
              <p className="text-xs text-slate-500">Blended Rate</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {(products.find((p) => p.id === 'split-hybrid')?.interestRate ?? 0).toFixed(2)}% p.a.
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                RBA delta: {policy.rbaCashRateDelta >= 0 ? '+' : ''}
                {policy.rbaCashRateDelta.toFixed(2)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Combined Monthly</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-brand-text mt-1">
                {formatAud(products.find((p) => p.id === 'split-hybrid')?.monthlyRepayment ?? 0)}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {selectedProduct.id === 'split-hybrid' ? 'Active product' : 'Click slider to apply'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Australian NCCP Comparison Rate & DDO/TMD Statutory Warning */}
      <div className="space-y-1.5 text-xs text-slate-500 leading-relaxed">
        <p>
          *Comparison rate warning: Comparison rates are calculated in accordance with the National Consumer Credit Protection Regulations based on a secured loan of $150,000 over a 25-year term. WARNING: This comparison rate is true only for the examples given and may not include all fees and charges. Different terms, fees or other loan amounts might result in a different comparison rate.
        </p>
        <p>
          DDO / Target Market Determination (Corps Act s.994A–C): Each product&apos;s eligibility badge above is checked live against your LVR, repayment type, and loan purpose. Applications outside a product&apos;s TMD require specialist review before credit submission.
        </p>
      </div>
    </div>
  );
}
