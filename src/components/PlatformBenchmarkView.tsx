import { useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import { ArrowRight, Copy, Download } from 'lucide-react';
import {
  ADOPTED_FEATURES,
  BENCHMARK_PLATFORMS,
  BIG4_POLICY_COMPARISON,
  generateBenchmarkMarkdown,
  NAB_SYSTEM_COMPARISON,
} from '../data/benchmarkData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';

interface PlatformBenchmarkViewProps {
  onNotify: (message: string) => void;
  onOpenPrototype: () => void;
}

export function PlatformBenchmarkView({
  onNotify,
  onOpenPrototype,
}: PlatformBenchmarkViewProps) {
  const [marketFilter, setMarketFilter] = useState<'All' | 'AU' | 'Global'>('All');
  const [audienceFilter, setAudienceFilter] = useState<'All' | 'Customer' | 'Banker / Broker' | 'Both'>('All');

  const visiblePlatforms =
    marketFilter === 'All'
      ? BENCHMARK_PLATFORMS
      : BENCHMARK_PLATFORMS.filter((p) => p.market === marketFilter);

  const visibleNabRows =
    audienceFilter === 'All'
      ? NAB_SYSTEM_COMPARISON
      : NAB_SYSTEM_COMPARISON.filter((r) => r.audience === audienceFilter);

  const liveCount = ADOPTED_FEATURES.filter((f) => f.status === 'Live in Prototype').length;

  const handleCopy = async () => {
    const ok = await copyMarkdownText(generateBenchmarkMarkdown());
    onNotify(ok ? 'Platform benchmark Markdown copied.' : 'Could not copy automatically.');
  };

  const handleDownload = () => {
    downloadMarkdownFile('platform-benchmark.md', generateBenchmarkMarkdown());
    onNotify('Downloaded platform-benchmark.md');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Platform Benchmark
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-xl">
            How Eric Home compares against 7 leading Australian &amp; global home loan systems — and the upgrades now live in the prototype.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Markdown
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Benchmark summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Systems Reviewed</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{BENCHMARK_PLATFORMS.length}</p>
          <p className="mt-1 text-xs text-slate-600">5 AU · 2 Global leaders</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Live in Prototype</p>
          <p className="mt-2 text-2xl font-bold text-brand-text tabular-nums">{liveCount}</p>
          <p className="mt-1 text-xs text-slate-600">Interactive benchmark upgrades</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Offset Cap</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">10 / split</p>
          <p className="mt-1 text-xs text-slate-600">Matches Macquarie multi-offset</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Fast-Track SLA</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">~2 hrs</p>
          <p className="mt-1 text-xs text-slate-600">When CDR + AVM + 100% ready</p>
        </div>
      </section>

      {/* NAB Home Loan System vs Eric Home (Customer & Banker) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              NAB Home Loan System vs. Eric Home — Customer &amp; Banker Readiness
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Benchmarked against NAB Simple Home Loan, Manage My Home Loan, 48h digital consent &amp; NAB Broker Portal SLAs.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Customer', 'Banker / Broker', 'Both'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAudienceFilter(a)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  audienceFilter === a ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-4 min-w-[175px]">Capability / Workflow</th>
                <th className="py-3 px-3 whitespace-nowrap">Helps</th>
                <th className="py-3 px-3 min-w-[210px]">NAB System (Public)</th>
                <th className="py-3 px-3 min-w-[220px]">Eric Home (After Upgrade)</th>
                <th className="py-3 px-4 whitespace-nowrap">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {visibleNabRows.map((row) => (
                <tr key={row.area} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.area}</td>
                  <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{row.audience}</td>
                  <td className="py-3 px-3 text-slate-700 leading-relaxed">{row.nabSystem}</td>
                  <td className="py-3 px-3 text-slate-900 font-medium leading-relaxed">{row.ericHomeNow}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        row.outcome === 'Upgraded'
                          ? 'text-brand-text'
                          : row.outcome === 'Matched'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {row.outcome}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reference Systems Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Reference Systems Reviewed</h2>
            <p className="text-xs text-slate-500 mt-0.5">What each leader does best and what we brought into Eric Home.</p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'AU', 'Global'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setMarketFilter(f)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  marketFilter === f ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Platform</th>
                <th className="py-3 px-3">Market</th>
                <th className="py-3 px-3">Focus</th>
                <th className="py-3 px-3">Standout Strength</th>
                <th className="py-3 px-4">Adopted in Eric Home</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {visiblePlatforms.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">{p.name}</td>
                  <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{p.market}</td>
                  <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{p.focus}</td>
                  <td className="py-3 px-3 text-slate-700 max-w-sm">{p.strength}</td>
                  <td className="py-3 px-4 text-slate-900 font-medium max-w-xs">{p.adopted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Adopted Features Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Improvements Applied &amp; Next Production Steps</h2>
            <p className="text-xs text-slate-500 mt-0.5">Mapped to capability codes and exact screens in the prototype.</p>
          </div>
          <button
            type="button"
            onClick={onOpenPrototype}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Try in Prototype
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Feature</th>
                <th className="py-3 px-3">Inspired By</th>
                <th className="py-3 px-3">Code</th>
                <th className="py-3 px-3">Where</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4">Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {ADOPTED_FEATURES.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.feature}</td>
                  <td className="py-3 px-3 text-slate-600">{row.inspiredBy}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-700 whitespace-nowrap">{row.code}</td>
                  <td className="py-3 px-3 text-slate-700">{row.where}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold ${
                        row.status === 'Live in Prototype' ? 'text-emerald-800' : 'text-amber-700'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{row.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Big-4 Public Policy Matrix: NAB vs CBA vs Eric Home */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">
            Big-4 Public Policy Matrix — NAB vs. CBA vs. Eric Home
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Key differences verified from public NAB and CommBank product documentation, configurable inside the prototype.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Policy Area</th>
                <th className="py-3 px-3">NAB (Public)</th>
                <th className="py-3 px-3">CBA / CommBank (Public)</th>
                <th className="py-3 px-4">Eric Home Design</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {BIG4_POLICY_COMPARISON.map((row) => (
                <tr key={row.topic} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">{row.topic}</td>
                  <td className="py-3 px-3 text-slate-700">{row.nabPublic}</td>
                  <td className="py-3 px-3 text-slate-700">{row.cbaPublic}</td>
                  <td className="py-3 px-4 text-slate-900 font-medium">{row.ericHomeDesign}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <DocumentRevisionPanel docKey="benchmark" onNotify={onNotify} />
    </div>
  );
}
