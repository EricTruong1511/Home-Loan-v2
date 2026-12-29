import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import {
  BUSINESS_CASE_AS_OF,
  BusinessScenarioId,
  generateBusinessCaseMarkdown,
  getTotalBuildBudget,
  INVESTMENT_BUDGET,
  SCENARIO_PROJECTIONS,
  SENSITIVITY_CASES,
  UNIT_ECONOMICS,
  VENDOR_RUN_COSTS,
} from '../data/businessCaseData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface BusinessCaseViewProps {
  onNotify: (message: string) => void;
}

type BusinessCaseTab = 'summary' | 'budget' | 'vendors' | 'sensitivity';

export function BusinessCaseView({ onNotify }: BusinessCaseViewProps) {
  const [activeTab, setActiveTab] = useState<BusinessCaseTab>('summary');
  const [scenarioId, setScenarioId] = useState<BusinessScenarioId>('base');

  const totals = getTotalBuildBudget();
  const activeScenario =
    SCENARIO_PROJECTIONS.find((s) => s.id === scenarioId) ?? SCENARIO_PROJECTIONS[1];

  const handleCopy = async () => {
    const ok = await copyMarkdownText(generateBusinessCaseMarkdown());
    onNotify(
      ok
        ? 'Business Case Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownload = () => {
    downloadMarkdownFile('business-case.md', generateBusinessCaseMarkdown());
    onNotify('Downloaded business-case.md');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{BUSINESS_CASE_AS_OF}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Business Case & Financial Model
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            12-month CAPEX/OPEX investment ask, third-party Australian vendor run costs, unit economics, and 3-year ROI scenarios for executive sign-off.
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

      {/* Scenario Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900">Financial Model Scenario</p>
          <p className="text-xs text-slate-500 mt-0.5">{activeScenario.description}</p>
        </div>
        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg shrink-0">
          {SCENARIO_PROJECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScenarioId(s.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                scenarioId === s.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.id === 'conservative' ? 'Conservative' : s.id === 'base' ? 'Base Case' : 'Accelerated'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Business case metrics">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">12-Month Build Ask</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            ${totals.totalAudM.toFixed(2)}M
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            ${totals.capexAudM.toFixed(2)}M CAPEX · ${totals.opexAudM.toFixed(2)}M OPEX
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">3-Year NPV (10% WACC)</p>
          <p className="mt-2 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            ${activeScenario.npvAudM.toFixed(1)}M
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {activeScenario.irrPct}% IRR · ${activeScenario.threeYearNetBenefitAudM.toFixed(1)}M net benefit
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Payback Period</p>
          <p className="mt-2 text-2xl font-bold font-mono text-brand-text tabular-nums">
            {activeScenario.paybackMonths} months
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {activeScenario.directChannelSharePct}% direct mix · {activeScenario.netInterestMarginBps} bps NIM
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Target Cost / Loan</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            ${activeScenario.costToOriginateAud.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            vs. $3,250 legacy · ${totals.annualVendorRunAudM.toFixed(2)}M/yr vendor run
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
        {(
          [
            ['summary', 'Unit Economics & Scenarios'],
            ['budget', `CAPEX / OPEX Budget (${INVESTMENT_BUDGET.length})`],
            ['vendors', `Vendor Run Costs (${VENDOR_RUN_COSTS.length})`],
            ['sensitivity', `RBA & Risk Sensitivity (${SENSITIVITY_CASES.length})`],
          ] as [BusinessCaseTab, string][]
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

      {activeTab === 'summary' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Target Unit Economics vs. Legacy Baseline</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Metric</th>
                    <th className="px-4 py-3 font-semibold text-right">Legacy Baseline</th>
                    <th className="px-4 py-3 font-semibold text-right">Eric Home Target</th>
                    <th className="px-4 py-3 font-semibold">Commercial Impact</th>
                    <th className="px-4 py-3 font-semibold">Linked Drivers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {UNIT_ECONOMICS.map((u) => (
                    <tr key={u.metric} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-medium text-slate-900">{u.metric}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-500">{u.legacyBaseline}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700">{u.ericHomeTarget}</td>
                      <td className="px-4 py-3 text-slate-700">{u.impact}</td>
                      <td className="px-4 py-3 text-slate-500">{u.driverRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">3-Year Financial Scenarios (FY27–FY29)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Scenario</th>
                    <th className="px-4 py-3 font-semibold text-right">Y1 / Y2 / Y3 Volume</th>
                    <th className="px-4 py-3 font-semibold text-right">Direct Mix</th>
                    <th className="px-4 py-3 font-semibold text-right">Cost / Loan</th>
                    <th className="px-4 py-3 font-semibold text-right">Payback</th>
                    <th className="px-4 py-3 font-semibold text-right">3-Yr NPV</th>
                    <th className="px-4 py-3 font-semibold text-right">IRR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SCENARIO_PROJECTIONS.map((s) => (
                    <tr
                      key={s.id}
                      className={s.id === scenarioId ? 'bg-red-50/40' : 'hover:bg-slate-50/70'}
                    >
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {s.label}
                        {s.id === scenarioId && (
                          <span className="ml-2 text-[11px] font-semibold text-brand-text">· Active</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                        ${s.y1SettlementsAudB.toFixed(2)}B / ${s.y2SettlementsAudB.toFixed(2)}B / ${s.y3SettlementsAudB.toFixed(2)}B
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">{s.directChannelSharePct}%</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">${s.costToOriginateAud.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900">{s.paybackMonths} mo</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700">${s.npvAudM.toFixed(1)}M</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">{s.irrPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'budget' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">12-Month Build Budget Breakdown (AUD Millions)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Phase</th>
                  <th className="px-4 py-3 font-semibold">Workstream & Scope</th>
                  <th className="px-4 py-3 font-semibold text-right">CAPEX</th>
                  <th className="px-4 py-3 font-semibold text-right">OPEX</th>
                  <th className="px-5 py-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {INVESTMENT_BUDGET.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono text-slate-500">{row.id}</td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{row.phase}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{row.item}</p>
                      <p className="text-slate-500 mt-0.5">{row.notes}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">${row.capexAudM.toFixed(2)}M</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">${row.opexAudM.toFixed(2)}M</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      ${(row.capexAudM + row.opexAudM).toFixed(2)}M
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-5 py-3 text-slate-900" colSpan={3}>Total 12-Month Program Investment</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900">${totals.capexAudM.toFixed(2)}M</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900">${totals.opexAudM.toFixed(2)}M</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-brand-text">${totals.totalAudM.toFixed(2)}M</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'vendors' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Annual Third-Party & AU Cloud Run Costs (Base Case)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Vendor / Service</th>
                  <th className="px-4 py-3 font-semibold">Capability</th>
                  <th className="px-4 py-3 font-semibold">Pricing Model</th>
                  <th className="px-4 py-3 font-semibold">Unit Cost</th>
                  <th className="px-5 py-3 font-semibold text-right">Annual Base</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {VENDOR_RUN_COSTS.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{v.vendor}</p>
                      <p className="text-slate-500 mt-0.5">{v.notes}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">{v.capability}</td>
                    <td className="px-4 py-3 text-slate-700">{v.pricingModel}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">{v.unitCostAud}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">${v.annualBaseAudK}k</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-5 py-3 text-slate-900" colSpan={4}>Total Annual Third-Party & Cloud Run Cost</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-brand-text">${totals.annualVendorRunAudM.toFixed(2)}M</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'sensitivity' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Downside Sensitivity Analysis & Mitigations</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Risk Driver</th>
                  <th className="px-4 py-3 font-semibold">Stress Assumption</th>
                  <th className="px-4 py-3 font-semibold text-right">NPV Impact</th>
                  <th className="px-4 py-3 font-semibold text-right">Payback Shift</th>
                  <th className="px-5 py-3 font-semibold">Commercial Mitigation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SENSITIVITY_CASES.map((sc) => (
                  <tr key={sc.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-medium text-slate-900">{sc.driver}</td>
                    <td className="px-4 py-3 text-slate-600">{sc.stressAssumption}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-brand-text">{sc.npvImpactAudM}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-700 font-medium">{sc.paybackShift}</td>
                    <td className="px-5 py-3 text-slate-700">{sc.mitigation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="businesscase" onNotify={onNotify} />
    </div>
  );
}
