import { useMemo, useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import { ArrowRight, Copy, Download } from 'lucide-react';
import {
  APRA_PORTFOLIO_TREND,
  BIG_FOUR_PERFORMANCE,
  BROKER_SHARE_SERIES,
  CHANNEL_STRATEGY_INSIGHT,
  CUSTOMER_PAIN_POINTS,
  CustomerPainPoint,
  FIVE_YEAR_MARKET_SHARE,
  FIVE_YEAR_SHARE_TAKEAWAYS,
  FY2027_OUTLOOK_PHASES,
  FY2027_TRENDS,
  generateMarketResearchMarkdown,
  HEADLINE_METRICS,
  MARKET_DATA_AS_OF,
  MARKET_DRIVERS,
  MarketDriver,
  OTHER_ADIS_SHARE_PCT,
  SEGMENT_BREAKDOWN_Q3_2026,
  STATE_AVG_LOAN_SIZES,
} from '../data/marketResearchData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';

interface MarketResearchViewProps {
  onNotify: (message: string) => void;
  onOpenPainPointsDoc?: () => void;
}

type MarketTab = 'volume' | 'big4' | 'fy2027' | 'drivers' | 'painpoints';

const SEGMENT_FILTERS: Array<'All' | CustomerPainPoint['segment']> = [
  'All',
  'Borrower',
  'Broker',
  'Banker & Credit',
  'Settlement & Servicing',
];

function getSeverityClass(level: 'Critical' | 'High' | 'Medium'): string {
  if (level === 'Critical') return 'text-brand-text font-semibold';
  if (level === 'High') return 'text-amber-700 font-semibold';
  return 'text-slate-600 font-medium';
}

export function MarketResearchView({ onNotify, onOpenPainPointsDoc }: MarketResearchViewProps) {
  const [activeTab, setActiveTab] = useState<MarketTab>('volume');
  const [fiveYearChartMode, setFiveYearChartMode] = useState<'lenders' | 'channel'>('lenders');
  const [selectedSegment, setSelectedSegment] =
    useState<'All' | CustomerPainPoint['segment']>('All');
  const [selectedDriverCat, setSelectedDriverCat] =
    useState<'All' | MarketDriver['category']>('All');

  const filteredPainPoints = useMemo(() => {
    if (selectedSegment === 'All') return CUSTOMER_PAIN_POINTS;
    return CUSTOMER_PAIN_POINTS.filter((p) => p.segment === selectedSegment);
  }, [selectedSegment]);

  const filteredDrivers = useMemo(() => {
    if (selectedDriverCat === 'All') return MARKET_DRIVERS;
    return MARKET_DRIVERS.filter((d) => d.category === selectedDriverCat);
  }, [selectedDriverCat]);

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateMarketResearchMarkdown());
    onNotify(
      ok
        ? 'Market research Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('market-research.md', generateMarketResearchMarkdown());
    onNotify('Downloaded market-research.md');
  };

  return (
    <div className="space-y-6">
      {/* Header & Exports */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            AU Home Loan Market Research
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-xl">
            AU mortgage volumes, 5-year market share trends, Big 4 results, FY2027 outlook, and key
            market shifts in plain view.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* Headline KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="AU market KPIs">
        {HEADLINE_METRICS.map((metric, idx) => (
          <div key={metric.label} className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">{metric.label}</p>
            <p
              className={`mt-2 text-2xl font-bold tabular-nums ${
                idx === 2 ? 'text-brand-text' : 'text-slate-900'
              }`}
            >
              {metric.value}
            </p>
            <p className="mt-1 text-xs text-slate-600 tabular-nums">{metric.changeNote}</p>
            <p className="mt-1.5 text-[11px] text-slate-400">{metric.source}</p>
          </div>
        ))}
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('volume')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'volume'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Volume &amp; Trends
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('big4')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'big4'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Market Share &amp; Big 4
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('fy2027')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'fy2027'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            FY2027 Outlook ({FY2027_TRENDS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('drivers')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'drivers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Market Drivers ({MARKET_DRIVERS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('painpoints')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'painpoints'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pain Points ({CUSTOMER_PAIN_POINTS.length})
          </button>
        </div>

        <p className="text-xs text-slate-500">Snapshot: {MARKET_DATA_AS_OF}</p>
      </div>

      {/* Volume & Trends Tab */}
      {activeTab === 'volume' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Broker Channel Dominance Bar Chart */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-semibold text-slate-900">
                  Mortgage broker market share (MFAA)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  New residential home loans originated via brokers crossed 80% in 2026.
                </p>
              </div>
              <div className="space-y-3">
                {BROKER_SHARE_SERIES.map((pt) => {
                  const widthPct = Math.max(20, ((pt.sharePct - 65) / 22) * 100);
                  const isRecord = pt.quarter === 'Q3 2026';
                  return (
                    <div key={pt.quarter} className="space-y-1">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-medium text-slate-700">{pt.quarter}</span>
                        <span className="text-slate-600">
                          <strong className={isRecord ? 'text-brand-text' : 'text-slate-900'}>
                            {pt.sharePct.toFixed(1)}%
                          </strong>
                          {pt.settledBillions > 0 ? ` · $${pt.settledBillions.toFixed(1)}B` : ''}
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isRecord ? 'bg-brand' : 'bg-slate-700'
                          }`}
                          style={{ width: `${Math.min(100, widthPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Average New Loan Size by State */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-semibold text-slate-900">
                  Average new owner-occupier loan size (ABS Sep 2026)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Excludes refinancing. ACT available in ABS Table 4 original series.
                </p>
              </div>
              <div className="space-y-3">
                {STATE_AVG_LOAN_SIZES.map((row) => {
                  const widthPct = (row.avgThousands / 900) * 100;
                  const isNat = row.state === 'National';
                  const isTop = row.state === 'NSW';
                  return (
                    <div key={row.state} className="space-y-1">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span
                          className={`font-medium ${
                            isNat ? 'text-brand-text font-semibold' : 'text-slate-700'
                          }`}
                        >
                          {row.state}{' '}
                          <span className="font-normal text-slate-400">· {row.note}</span>
                        </span>
                        <span className="font-semibold text-slate-900">
                          ${row.avgThousands}k
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isNat
                              ? 'bg-brand'
                              : isTop
                              ? 'bg-slate-900'
                              : 'bg-slate-500'
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Q3 2026 Commitments Breakdown */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Q3 2026 New Loan Commitments (ABS 5601.0 · Total $81.2B)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Seasonally adjusted, excluding refinancing. Steepest quarterly contraction since
                2002, led by investor lending.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Segment</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Value ($B)</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">QoQ Change</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Share</th>
                    <th className="py-3 px-4">Key context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {SEGMENT_BREAKDOWN_Q3_2026.map((row) => (
                    <tr key={row.segment} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {row.segment}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        ${row.valueBillions.toFixed(1)}B
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-brand-text tabular-nums">
                        {row.qoqChange}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700 tabular-nums">
                        {row.shareOfTotalPct.toFixed(1)}%
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* APRA Portfolio Risk Trend */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                APRA ADI Residential Mortgage Book &amp; Risk Ratios
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                High-LVR (≥80%) and high-DTI (≥6x) shares eased as rates and macroprudential caps
                tightened.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Quarter</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Total Book ($T)</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">
                      New Loans LVR ≥80%
                    </th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">
                      New Loans DTI ≥6x
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                  {APRA_PORTFOLIO_TREND.map((r) => (
                    <tr key={r.quarter} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{r.quarter}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-800">
                        ${r.bookTrillions.toFixed(2)}T
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700">
                        {r.lvrGe80NewPct > 0 ? `${r.lvrGe80NewPct.toFixed(1)}%` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-emerald-700">
                        {r.dtiGe6xNewPct.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Market Share & Big 4 Banks Tab */}
      {activeTab === 'big4' && (
        <div className="space-y-6">
          {/* 5-Year Structural Shift Takeaway Cards */}
          <section
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            aria-label="5-year AU home loan market share takeaways"
          >
            {FIVE_YEAR_SHARE_TAKEAWAYS.map((item) => (
              <div
                key={item.id}
                className={`bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3 ${
                  item.tone === 'red' ? 'border-t-2 border-t-brand' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">{item.metricLabel}</p>
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums ${
                        item.tone === 'red'
                          ? 'text-brand-text'
                          : item.tone === 'emerald'
                          ? 'text-[#26890D]'
                          : 'text-[#525D6C]'
                      }`}
                    >
                      {item.deltaLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {item.trendValue}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.summary}</p>
                </div>
                <div className="pt-2.5 border-t border-slate-100 text-xs">
                  <span className="font-semibold text-slate-700">Eric Home: </span>
                  <span className="text-slate-600">{item.ericHomeTakeaway}</span>
                </div>
              </div>
            ))}
          </section>

          {/* 5-Year AU Home Loan Market Share Visual (2021–2026) */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  5-Year AU Home Loan Market Share Trend (2021–2026)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {fiveYearChartMode === 'lenders'
                    ? 'APRA MADIS resident housing loan share across Big 4 banks, Macquarie Bank, and Other ADIs ($1.95T → $2.56T).'
                    : 'MFAA / CoreLogic–Cotality share of new residential home loans settled via mortgage brokers vs. direct lender channels.'}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setFiveYearChartMode('lenders')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    fiveYearChartMode === 'lenders'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Lender Share (APRA)
                </button>
                <button
                  type="button"
                  onClick={() => setFiveYearChartMode('channel')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    fiveYearChartMode === 'channel'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Broker vs. Direct (MFAA)
                </button>
              </div>
            </div>

            {fiveYearChartMode === 'lenders' ? (
              <div className="space-y-4">
                {/* Legend */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#0B0E11]" />
                    CBA
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#2B323C]" />
                    Westpac
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#525D6C]" />
                    NAB
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#8894A4]" />
                    ANZ (excl. Suncorp)
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-brand-text">
                    <span className="w-2.5 h-2.5 rounded-xs bg-brand" />
                    Macquarie Bank
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#DCE1E8] border border-[#C6CED9]" />
                    Other ADIs / Mutuals
                  </span>
                </div>

                {/* Stacked Bars */}
                <div className="space-y-3">
                  {FIVE_YEAR_MARKET_SHARE.map((row) => (
                    <div key={row.year} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0B0E11] w-10">{row.year}</span>
                          <span className="font-mono text-[11px] text-slate-500">
                            Book ${row.totalBookTrillions.toFixed(2)}T
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px]">
                          <span className="text-slate-600">
                            Big 4:{' '}
                            <strong className="text-[#0B0E11]">
                              {row.big4CombinedPct.toFixed(1)}%
                            </strong>
                          </span>
                          <span className="text-brand-text font-semibold">
                            Macquarie: {row.macquariePct.toFixed(1)}%
                          </span>
                          <span className="text-slate-500 hidden sm:inline">
                            Other: {row.otherAdisPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="h-6 w-full flex rounded-md overflow-hidden border border-[#E2E6EC] text-[10px] font-mono font-semibold">
                        <div
                          title={`CBA (${row.year}): ${row.cbaPct.toFixed(1)}%`}
                          className="bg-[#0B0E11] text-white flex items-center justify-center overflow-hidden"
                          style={{ width: `${row.cbaPct}%` }}
                        >
                          {row.cbaPct.toFixed(1)}%
                        </div>
                        <div
                          title={`Westpac (${row.year}): ${row.westpacPct.toFixed(1)}%`}
                          className="bg-[#2B323C] text-white flex items-center justify-center overflow-hidden border-l border-white/15"
                          style={{ width: `${row.westpacPct}%` }}
                        >
                          {row.westpacPct.toFixed(1)}%
                        </div>
                        <div
                          title={`NAB (${row.year}): ${row.nabPct.toFixed(1)}%`}
                          className="bg-[#525D6C] text-white flex items-center justify-center overflow-hidden border-l border-white/15"
                          style={{ width: `${row.nabPct}%` }}
                        >
                          {row.nabPct.toFixed(1)}%
                        </div>
                        <div
                          title={`ANZ excl. Suncorp (${row.year}): ${row.anzPct.toFixed(1)}%`}
                          className="bg-[#8894A4] text-white flex items-center justify-center overflow-hidden border-l border-white/15"
                          style={{ width: `${row.anzPct}%` }}
                        >
                          {row.anzPct.toFixed(1)}%
                        </div>
                        <div
                          title={`Macquarie Bank (${row.year}): ${row.macquariePct.toFixed(1)}%`}
                          className="bg-brand text-brand-on flex items-center justify-center overflow-hidden border-l border-white/25"
                          style={{ width: `${row.macquariePct}%` }}
                        >
                          {row.macquariePct >= 5 ? `${row.macquariePct.toFixed(1)}%` : ''}
                        </div>
                        <div
                          title={`Other ADIs & Mutuals (${row.year}): ${row.otherAdisPct.toFixed(1)}%`}
                          className="bg-[#DCE1E8] text-[#0B0E11] flex items-center justify-center overflow-hidden border-l border-white/40"
                          style={{ width: `${row.otherAdisPct}%` }}
                        >
                          {row.otherAdisPct.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-brand-text">
                    <span className="w-2.5 h-2.5 rounded-xs bg-brand" />
                    Mortgage Broker Channel (MFAA — FY2026 Peak)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#0B0E11]" />
                    Broker Share (Historical)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#DCE1E8] border border-[#C6CED9]" />
                    Direct Bank / Proprietary Channel
                  </span>
                </div>

                <div className="space-y-3">
                  {FIVE_YEAR_MARKET_SHARE.map((row) => {
                    const directPct = Number((100 - row.brokerChannelPct).toFixed(1));
                    const isLatest = row.year === '2026';
                    return (
                      <div key={row.year} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="font-bold text-[#0B0E11]">
                            {row.year}{' '}
                            <span className="font-normal text-slate-400">· {row.periodLabel}</span>
                          </span>
                          <span className="text-[11px]">
                            <strong className={isLatest ? 'text-brand-text' : 'text-[#0B0E11]'}>
                              {row.brokerChannelPct.toFixed(1)}% broker
                            </strong>{' '}
                            <span className="text-slate-500">· {directPct.toFixed(1)}% direct</span>
                          </span>
                        </div>
                        <div className="h-6 w-full flex rounded-md overflow-hidden border border-[#E2E6EC] text-[10px] font-mono font-semibold">
                          <div
                            title={`Broker share (${row.year}): ${row.brokerChannelPct.toFixed(1)}%`}
                            className={`${
                              isLatest ? 'bg-brand text-brand-on' : 'bg-[#0B0E11] text-white'
                            } flex items-center justify-end pr-2.5`}
                            style={{ width: `${row.brokerChannelPct}%` }}
                          >
                            {row.brokerChannelPct.toFixed(1)}%
                          </div>
                          <div
                            title={`Direct channel (${row.year}): ${directPct.toFixed(1)}%`}
                            className="bg-[#DCE1E8] text-[#0B0E11] flex items-center justify-center border-l border-white/40"
                            style={{ width: `${directPct}%` }}
                          >
                            {directPct.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* 5-Year Market Share Data Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                5-Year AU Residential Mortgage Market Share Table (2021–2026)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Annual APRA MADIS resident housing loan shares paired with MFAA new-loan broker
                channel share. *ANZ figures exclude Suncorp Bank (reported separately by APRA).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Year</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">ADI Book</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">CBA</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Westpac</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">NAB</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">ANZ*</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Big 4 Total</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap text-brand-text">
                      Macquarie
                    </th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Other ADIs</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Broker (MFAA)</th>
                    <th className="py-3 px-4">Key Market Shift</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                  {FIVE_YEAR_MARKET_SHARE.map((row) => {
                    const isLatest = row.year === '2026';
                    return (
                      <tr
                        key={row.year}
                        className={`align-top hover:bg-slate-50/70 ${
                          isLatest ? 'bg-slate-50/40' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-bold text-slate-900">{row.year}</div>
                          <div className="text-[11px] text-slate-400">{row.periodLabel}</div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-800 whitespace-nowrap">
                          ${row.totalBookTrillions.toFixed(2)}T
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                          {row.cbaPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                          {row.westpacPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                          {row.nabPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                          {row.anzPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {row.big4CombinedPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-brand-text whitespace-nowrap">
                          {row.macquariePct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-600 whitespace-nowrap">
                          {row.otherAdisPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {row.brokerChannelPct.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 min-w-[220px] leading-relaxed">
                          {row.keyTheme}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-slate-100/80 border-t-2 border-slate-200 font-semibold">
                    <td className="py-3.5 px-4 text-slate-900 whitespace-nowrap">
                      5-Yr Change
                      <div className="text-[11px] font-normal text-slate-500">2021 → 2026</div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-900 whitespace-nowrap">
                      +$0.61T
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                      −0.4 pp
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                      −1.6 pp
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                      −0.5 pp
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                      −0.9 pp
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-900 whitespace-nowrap">
                      −3.4 pp
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-brand-text whitespace-nowrap">
                      +3.6 pp
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                      −0.2 pp
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-[#26890D] whitespace-nowrap">
                      +15.2 pp
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      Structural shift to brokers &amp; agile digital challengers
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              *ANZ excludes Suncorp Bank (reported separately as a distinct ADI in APRA MADIS).
              Macquarie Bank expanded from ~3.8% in 2021 to ~7.4%–7.6% (~$198B) in late 2026,
              capturing roughly a quarter of net system mortgage growth across 2025–2026.
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Latest FY2026 Market Share Snapshot Chart */}
            <section className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-semibold text-slate-900">
                  Latest FY2026 lender share snapshot (est. APRA MADIS)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Big 4 combined share (~73.0%) fell 3.4 pp over 5 years as Macquarie climbed to
                  ~7.4%+.
                </p>
              </div>
              <div className="space-y-3">
                {BIG_FOUR_PERFORMANCE.map((bank) => {
                  const widthPct = (bank.marketSharePct / 28) * 100;
                  const isChallenger = bank.tier === 'Challenger Benchmark';
                  const isLeader = bank.id === 'CBA';
                  return (
                    <div key={bank.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs tabular-nums gap-3">
                        <span className="font-medium text-slate-800 truncate">
                          {bank.shortName}{' '}
                          <span className="font-normal text-slate-400">
                            · {bank.portfolioLabel} · {bank.tier}
                          </span>
                        </span>
                        <span
                          className={`font-semibold shrink-0 ${
                            isChallenger ? 'text-brand-text' : 'text-slate-900'
                          }`}
                        >
                          {bank.marketShareLabel}
                        </span>
                      </div>
                      <div className="h-2.5 bg-[#F6F7F9] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isChallenger
                              ? 'bg-brand'
                              : isLeader
                              ? 'bg-[#0B0E11]'
                              : 'bg-[#525D6C]'
                          }`}
                          style={{ width: `${Math.min(100, widthPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className="space-y-1 pt-1 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs tabular-nums gap-3">
                    <span className="font-medium text-slate-600">
                      Other ADIs, mutuals &amp; regional lenders
                    </span>
                    <span className="font-semibold text-slate-700">
                      ~{OTHER_ADIS_SHARE_PCT.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#F6F7F9] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#DCE1E8]"
                      style={{ width: `${(OTHER_ADIS_SHARE_PCT / 28) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Channel Strategy Tension Callout */}
            <section className="lg:col-span-2 bg-white border border-[#0B0E11] rounded-xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-text">
                  Channel Economics Insight
                </p>
                <h2 className="text-base font-bold text-slate-900 leading-snug">
                  {CHANNEL_STRATEGY_INSIGHT.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {CHANNEL_STRATEGY_INSIGHT.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs leading-relaxed">
                <span className="font-semibold text-slate-800">Why Eric Home supports both: </span>
                <span className="text-slate-600">{CHANNEL_STRATEGY_INSIGHT.implication}</span>
              </div>
            </section>
          </div>

          {/* Big 4 + Macquarie Comparison Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                FY2026 Performance Benchmark: Big 4 Banks &amp; Macquarie
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Share and portfolio sizes are rounded estimates from APRA MADIS and FY2026
                investor disclosures. Arrears figures reflect published or directional FY2026 status.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Lender</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Est. Share</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Loan Book</th>
                    <th className="py-3 px-4">Channel Mix (Broker vs. Proprietary)</th>
                    <th className="py-3 px-4">90+ DPD Arrears</th>
                    <th className="py-3 px-4">FY2026 Highlight &amp; Momentum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {BIG_FOUR_PERFORMANCE.map((b) => (
                    <tr key={b.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{b.bank}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">{b.tier}</div>
                      </td>
                      <td
                        className={`py-4 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          b.tier === 'Challenger Benchmark' ? 'text-brand-text' : 'text-slate-900'
                        }`}
                      >
                        {b.marketShareLabel}
                      </td>
                      <td className="py-4 px-4 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                        {b.portfolioLabel}
                      </td>
                      <td className="py-4 px-4 max-w-xs space-y-1">
                        <div className="font-medium text-slate-900">{b.brokerShareLabel}</div>
                        <div className="text-slate-500">{b.proprietaryFocus}</div>
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-mono text-[11px] tabular-nums max-w-[180px]">
                        {b.arrears90Plus}
                      </td>
                      <td className="py-4 px-4 max-w-sm space-y-1">
                        <div className="text-slate-800 font-medium">{b.fy26Highlight}</div>
                        <div className="text-slate-500">{b.growthMomentum}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* FY2027 Outlook Tab */}
      {activeTab === 'fy2027' && (
        <div className="space-y-6">
          {/* 3-Band Horizon Strip */}
          <section
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            aria-label="FY2027 outlook phases"
          >
            {FY2027_OUTLOOK_PHASES.map((phase, idx) => (
              <div
                key={phase.period}
                className={`bg-white border border-slate-200 rounded-xl p-5 space-y-2 ${
                  idx === 1 ? 'border-t-2 border-t-brand' : ''
                }`}
              >
                <p
                  className={`font-mono text-xs font-semibold ${
                    idx === 1 ? 'text-brand-text' : 'text-slate-500'
                  }`}
                >
                  {phase.period}
                </p>
                <h2 className="text-sm font-bold text-slate-900">{phase.headline}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{phase.summary}</p>
              </div>
            ))}
          </section>

          {/* 6 FY2027 Trends Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {FY2027_TRENDS.map((t) => (
              <article
                key={t.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">{t.id}</span> ·{' '}
                      {t.category} · <span className="font-medium text-slate-700">{t.horizon}</span>
                    </p>
                    <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                      {t.title}
                    </h2>
                  </div>
                  <span className={`text-xs whitespace-nowrap shrink-0 ${getSeverityClass(t.impact)}`}>
                    {t.impact} impact
                  </span>
                </div>

                <p className="font-mono text-xs text-brand-text font-medium tabular-nums">
                  {t.signalMetric}
                </p>

                <p className="text-xs text-slate-600 leading-relaxed">{t.summary}</p>

                <div className="mt-auto pt-3 border-t border-slate-100 text-xs">
                  <span className="font-semibold text-slate-700">
                    Eric Home roadmap implication:{' '}
                  </span>
                  <span className="text-slate-600">{t.ericHomeImplication}</span>
                </div>
              </article>
            ))}
          </section>
        </div>
      )}

      {/* Market Drivers Tab */}
      {activeTab === 'drivers' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                'All',
                'Macro & Rates',
                'Regulation',
                'Channel & Tech',
                'Housing Supply',
              ] as const
            ).map((cat) => {
              const active = selectedDriverCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedDriverCat(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-brand text-brand-on border-brand'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat === 'All' ? 'All drivers' : cat}
                </button>
              );
            })}
          </div>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredDrivers.map((d) => (
              <article
                key={d.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">{d.id}</span> ·{' '}
                      {d.category}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                      {d.title}
                    </h2>
                  </div>
                  <span className={`text-xs whitespace-nowrap shrink-0 ${getSeverityClass(d.impact)}`}>
                    {d.impact} impact
                  </span>
                </div>

                <p className="font-mono text-xs text-brand-text font-medium tabular-nums">
                  {d.metricHighlight}
                </p>

                <p className="text-xs text-slate-600 leading-relaxed">{d.summary}</p>

                <div className="mt-auto pt-3 border-t border-slate-100 text-xs">
                  <span className="font-semibold text-slate-700">Implication for Eric Home: </span>
                  <span className="text-slate-600">{d.implicationForEricHome}</span>
                </div>
              </article>
            ))}
          </section>
        </div>
      )}

      {/* Customer Pain Points Tab */}
      {activeTab === 'painpoints' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {SEGMENT_FILTERS.map((seg) => {
                const active = selectedSegment === seg;
                return (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => setSelectedSegment(seg)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {seg === 'All' ? 'All segments' : seg}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-4">
              <p className="text-xs text-slate-500 tabular-nums">
                Showing {filteredPainPoints.length} of {CUSTOMER_PAIN_POINTS.length} pain points
              </p>
              {onOpenPainPointsDoc && (
                <button
                  type="button"
                  onClick={onOpenPainPointsDoc}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:text-brand-text whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open full Pain Points &amp; Solutions doc
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID</th>
                    <th className="py-3 px-4">Pain point &amp; market evidence</th>
                    <th className="py-3 px-4 whitespace-nowrap">Segment</th>
                    <th className="py-3 px-4 whitespace-nowrap">Severity</th>
                    <th className="py-3 px-4">How Eric Home solves it</th>
                    <th className="py-3 px-4 whitespace-nowrap">Caps / BPMN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredPainPoints.map((p) => (
                    <tr key={p.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-4 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {p.id}
                      </td>
                      <td className="py-4 px-4 max-w-sm space-y-1">
                        <div className="font-semibold text-slate-900">{p.title}</div>
                        <p className="text-slate-600 leading-relaxed">{p.painDescription}</p>
                        <p className="font-mono text-[11px] text-slate-500">{p.evidence}</p>
                      </td>
                      <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                        {p.segment}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className={getSeverityClass(p.severity)}>{p.severity}</span>
                      </td>
                      <td className="py-4 px-4 text-slate-700 leading-relaxed max-w-xs">
                        {p.ericHomeSolution}
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-600 whitespace-nowrap">
                        <div>{p.mappedCapabilities.join(', ')}</div>
                        <div className="mt-0.5 text-slate-400">
                          {p.mappedBpmnNodes.join(', ')}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Sources Footer */}
      <p className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-5 py-3.5 leading-relaxed">
        <strong className="text-slate-700">Sources:</strong> ABS Lending Indicators (5601.0, Sep
        2026 quarter) · APRA Quarterly ADI Property Exposures &amp; Monthly ADI Statistics (MADIS
        5-year back-series, 2021–Sep 2026) · Big 4 FY2026 Full-Year Results &amp; Investor
        Disclosures (CBA, Westpac, NAB, ANZ &amp; Macquarie benchmark) · MFAA / CoreLogic–Cotality
        broker market share (2021–Q3 2026) · RBA, major bank &amp; rating agency FY2027 forecasts.
      </p>

      <DocumentRevisionPanel docKey="market" onNotify={onNotify} />
    </div>
  );
}
