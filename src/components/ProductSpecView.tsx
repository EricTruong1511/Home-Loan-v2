import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import {
  BROKER_COMMISSION_TERMS,
  CREDIT_POLICY_MATRIX,
  FEE_SCHEDULE,
  generateProductSpecMarkdown,
  PRODUCT_CATALOGUE,
  PRODUCT_SPEC_AS_OF,
  TMD_DRAFTS,
} from '../data/productSpecData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface ProductSpecViewProps {
  onNotify: (message: string) => void;
}

type ProductSpecTab = 'products' | 'policy' | 'fees' | 'tmd';

export function ProductSpecView({ onNotify }: ProductSpecViewProps) {
  const [activeTab, setActiveTab] = useState<ProductSpecTab>('products');

  const handleCopy = async () => {
    const ok = await copyMarkdownText(generateProductSpecMarkdown());
    onNotify(
      ok
        ? 'Product & Credit Policy Specification copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownload = () => {
    downloadMarkdownFile('product-and-credit-spec.md', generateProductSpecMarkdown());
    onNotify('Downloaded product-and-credit-spec.md');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{PRODUCT_SPEC_AS_OF}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Product & Credit Policy Specification
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Complete Eric Home product suite, APRA/HEM/DTI credit underwriting rules, transparent fee schedule, broker commission terms, and draft ASIC DDO Target Market Determinations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Markdown
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Product specification summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Product Suite</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {PRODUCT_CATALOGUE.length} Products
          </p>
          <p className="mt-1 text-xs text-slate-500">Variable · Fixed · Split · Construction</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">APRA Stress Test</p>
          <p className="mt-2 text-2xl font-bold font-mono text-brand-text tabular-nums">
            +3.00% / 5.75%
          </p>
          <p className="mt-1 text-xs text-slate-500">1.0% streamline refi · 20% DTI ≥6x cap</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Customer Fees</p>
          <p className="mt-2 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            $0 Exit · $350 Disch.
          </p>
          <p className="mt-1 text-xs text-slate-500">0.15% rounded $10 lower-of Rate Lock</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">DDO Governance</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {TMD_DRAFTS.length} Draft TMDs
          </p>
          <p className="mt-1 text-xs text-slate-500">Live TMD gate enforced per quote</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
        {(
          [
            ['products', `Product Suite (${PRODUCT_CATALOGUE.length})`],
            ['policy', `Credit Policy Matrix (${CREDIT_POLICY_MATRIX.length})`],
            ['fees', `Fees & Broker Terms (${FEE_SCHEDULE.length + BROKER_COMMISSION_TERMS.length})`],
            ['tmd', `Draft DDO TMDs (${TMD_DRAFTS.length})`],
          ] as [ProductSpecTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'products' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Eric Home Residential Lending Products</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Purpose & Repayments</th>
                  <th className="px-4 py-3 font-semibold">Max LVR & Limits</th>
                  <th className="px-4 py-3 font-semibold">Offset / Redraw</th>
                  <th className="px-5 py-3 font-semibold text-right">Indicative OO Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PRODUCT_CATALOGUE.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{p.name}</p>
                      <p className="text-slate-500 mt-0.5">{p.id} · {p.category} · {p.annualFeeAud}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-800">{p.eligiblePurpose}</p>
                      <p className="text-slate-500 mt-0.5">{p.repaymentTypes}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono tabular-nums text-slate-900">{p.maxLvrPct}</p>
                      <p className="text-slate-500 mt-0.5 font-mono tabular-nums">{p.minMaxLoanAud}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-800">{p.offsetAndRedraw}</p>
                      <p className="text-slate-500 mt-0.5">{p.keyRules}</p>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums font-semibold text-brand-text whitespace-nowrap">
                      {p.indicativeRateOO}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'policy' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Credit Underwriting & APRA Policy Matrix</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">ID / Domain</th>
                  <th className="px-4 py-3 font-semibold">Parameter & Policy Rule</th>
                  <th className="px-4 py-3 font-semibold">Exception Escalation</th>
                  <th className="px-5 py-3 font-semibold">Compliance & Caps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CREDIT_POLICY_MATRIX.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-mono font-semibold text-slate-900">{r.id}</p>
                      <p className="text-slate-500 mt-0.5">{r.domain}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{r.parameter}</p>
                      <p className="text-slate-600 mt-0.5">{r.ericHomeRule}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{r.exceptionEscalation}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <p>{r.regulatoryRef}</p>
                      <p className="font-mono text-slate-500 mt-0.5">{r.capabilityRef}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'fees' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Customer Fee Schedule</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Fee</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">When Charged</th>
                    <th className="px-5 py-3 font-semibold">Disclosure Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FEE_SCHEDULE.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-medium text-slate-900">{f.feeName}</td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold text-slate-900">{f.amount}</td>
                      <td className="px-4 py-3 text-slate-600">{f.whenCharged}</td>
                      <td className="px-5 py-3 text-slate-600">{f.legalNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Accredited Broker Commission & Clawback Terms</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Component</th>
                    <th className="px-4 py-3 font-semibold">Rate / Rule</th>
                    <th className="px-4 py-3 font-semibold">Conditions</th>
                    <th className="px-5 py-3 font-semibold">Governance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BROKER_COMMISSION_TERMS.map((b) => (
                    <tr key={b.item} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-medium text-slate-900">{b.item}</td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold text-slate-900">{b.rateOrRule}</td>
                      <td className="px-4 py-3 text-slate-600">{b.condition}</td>
                      <td className="px-5 py-3 text-slate-500">{b.governanceRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'tmd' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Draft ASIC DDO Target Market Determinations (TMDs)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">TMD / Product</th>
                  <th className="px-4 py-3 font-semibold">Target Market</th>
                  <th className="px-4 py-3 font-semibold">Excluded Segments</th>
                  <th className="px-5 py-3 font-semibold">Distribution & Review Triggers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TMD_DRAFTS.map((t) => (
                  <tr key={t.tmdId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-mono font-semibold text-slate-900">{t.tmdId}</p>
                      <p className="text-slate-700 font-medium mt-0.5">{t.productName}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{t.targetMarket}</td>
                    <td className="px-4 py-3.5 text-slate-600">{t.excludedSegments}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-800">{t.distributionConditions}</p>
                      <p className="text-slate-500 mt-1">Review triggers: {t.reviewTriggers}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="productspec" onNotify={onNotify} />
    </div>
  );
}
