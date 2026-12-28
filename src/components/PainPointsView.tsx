import { useMemo, useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import { ArrowRight, Copy, Download, Search } from 'lucide-react';
import {
  generatePainPointsMarkdown,
  LoanStage,
  PAIN_POINTS_AS_OF,
  PAIN_POINTS_SOLUTIONS,
  PainSegment,
  SeverityLevel,
  SOLUTION_INITIATIVES,
  SolutionTier,
} from '../data/painPointsData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { NavSection } from '../types/loan';

interface PainPointsViewProps {
  onNotify: (message: string) => void;
  onNavigate?: (section: NavSection) => void;
}

type ViewTab = 'catalog' | 'roadmap' | 'traceability';

const SEGMENT_FILTERS: Array<'All' | PainSegment> = [
  'All',
  'Broker',
  'Banker & Credit',
  'Settlement & Servicing',
  'Borrower',
];

const STAGE_FILTERS: Array<'All' | LoanStage> = [
  'All',
  'Discovery & Pre-Approval',
  'Application & Verification',
  'Credit Assessment',
  'Valuation & Security',
  'Offer & Settlement',
  'Post-Settlement & Retention',
];

const TIER_FILTERS: Array<'All' | SolutionTier> = [
  'All',
  'Quick Win',
  'Core Platform',
  'Strategic Differentiator',
];

function getSeverityTextClass(level: SeverityLevel): string {
  if (level === 'Critical') return 'text-[#C80000] font-semibold';
  if (level === 'High') return 'text-amber-700 font-semibold';
  return 'text-slate-600 font-medium';
}

function getTierAccentClass(tier: SolutionTier): string {
  if (tier === 'Quick Win') return 'text-emerald-700 font-semibold';
  if (tier === 'Core Platform') return 'text-slate-800 font-semibold';
  return 'text-[#C80000] font-semibold';
}

export function PainPointsView({ onNotify, onNavigate }: PainPointsViewProps) {
  const [activeTab, setActiveTab] = useState<ViewTab>('catalog');
  const [segmentFilter, setSegmentFilter] = useState<'All' | PainSegment>('All');
  const [stageFilter, setStageFilter] = useState<'All' | LoanStage>('All');
  const [tierFilter, setTierFilter] = useState<'All' | SolutionTier>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PAIN_POINTS_SOLUTIONS.filter((item) => {
      const matchSeg = segmentFilter === 'All' || item.segment === segmentFilter;
      const matchStage = stageFilter === 'All' || item.stage === stageFilter;
      const matchTier = tierFilter === 'All' || item.solutionTier === tierFilter;
      if (!matchSeg || !matchStage || !matchTier) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.painDescription.toLowerCase().includes(q) ||
        item.marketEvidence.toLowerCase().includes(q) ||
        item.operationalImpact.toLowerCase().includes(q) ||
        item.solutionTitle.toLowerCase().includes(q) ||
        item.solutionSummary.toLowerCase().includes(q) ||
        item.mappedCapabilities.some((c) => c.toLowerCase().includes(q)) ||
        item.mappedBianDomains.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [segmentFilter, stageFilter, tierFilter, searchQuery]);

  const criticalCount = PAIN_POINTS_SOLUTIONS.filter((p) => p.severity === 'Critical').length;
  const opsFocusedCount = PAIN_POINTS_SOLUTIONS.filter((p) => p.segment !== 'Borrower').length;
  const quickWinCount = PAIN_POINTS_SOLUTIONS.filter((p) => p.solutionTier === 'Quick Win').length;

  const getSegmentCount = (seg: 'All' | PainSegment) =>
    seg === 'All'
      ? PAIN_POINTS_SOLUTIONS.length
      : PAIN_POINTS_SOLUTIONS.filter((p) => p.segment === seg).length;

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generatePainPointsMarkdown());
    onNotify(
      ok
        ? 'Pain points & solutions Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('pain-points-and-solutions.md', generatePainPointsMarkdown());
    onNotify('Downloaded pain-points-and-solutions.md');
  };

  const resetFilters = () => {
    setSegmentFilter('All');
    setStageFilter('All');
    setTierFilter('All');
    setSearchQuery('');
  };

  // Matrix buckets: High/Critical impact vs Low/Med/High effort
  const matrixHighLowMed = PAIN_POINTS_SOLUTIONS.filter(
    (p) => (p.severity === 'Critical' || p.severity === 'High') && p.effort !== 'High'
  );
  const matrixHighHigh = PAIN_POINTS_SOLUTIONS.filter(
    (p) => (p.severity === 'Critical' || p.severity === 'High') && p.effort === 'High'
  );
  const matrixMedLowMed = PAIN_POINTS_SOLUTIONS.filter(
    (p) => p.severity === 'Medium' && p.effort !== 'High'
  );
  const matrixMedHigh = PAIN_POINTS_SOLUTIONS.filter(
    (p) => p.severity === 'Medium' && p.effort === 'High'
  );

  return (
    <div className="space-y-6">
      {/* Header & Exports */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            AU Home Loan Pain Points &amp; Solutions
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Market-researched Australian mortgage friction points across Broker, Banker &amp; Credit, Settlement &amp; Servicing, and Borrower journeys — mapped to target solutions, KPIs, and live prototype workflows.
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
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* Headline KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Pain points summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total AU pain points</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {PAIN_POINTS_SOLUTIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">6 Broker · 6 Banker · 6 Settlement · 6 Borrower</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Broker / Banker / Settlement focus</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {opsFocusedCount} / {PAIN_POINTS_SOLUTIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">75% operational &amp; channel depth</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Critical blockers</p>
          <p className="mt-2 text-2xl font-bold text-[#C80000] tabular-nums">{criticalCount}</p>
          <p className="mt-1 text-xs text-slate-600">LIXI, MIRs, Credit SLA, PEXA &amp; BEC scams</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Solution bundles &amp; quick wins</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {SOLUTION_INITIATIVES.length} / {quickWinCount}
          </p>
          <p className="mt-1 text-xs text-slate-600">{quickWinCount} Phase 1 quick wins (M1–4)</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pain Points &amp; Solutions ({PAIN_POINTS_SOLUTIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('roadmap')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'roadmap'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Solution Roadmap ({SOLUTION_INITIATIVES.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('traceability')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'traceability'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Traceability Register ({PAIN_POINTS_SOLUTIONS.length})
          </button>
        </div>

        <p className="text-xs text-slate-500">Snapshot: {PAIN_POINTS_AS_OF}</p>
      </div>

      {/* Tab 1: Pain Points & Solutions Catalog */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Search + Filters Bar */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pain point, role, or AU rule (e.g. PEXA, clawback, BID, CoP, HEM, DLA, REP 837, DTI)..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
                />
              </div>
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as 'All' | LoanStage)}
                aria-label="Filter by loan lifecycle stage"
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg shrink-0"
              >
                {STAGE_FILTERS.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All 6 lifecycle stages' : st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {SEGMENT_FILTERS.map((seg) => {
                  const active = segmentFilter === seg;
                  return (
                    <button
                      key={seg}
                      type="button"
                      onClick={() => setSegmentFilter(seg)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {seg === 'All' ? 'All segments' : seg} ({getSegmentCount(seg)})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {TIER_FILTERS.map((tier) => {
                  const active = tierFilter === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setTierFilter(tier)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#C80000] text-white border-[#C80000]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {tier === 'All' ? 'All tiers' : tier}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <p>
              Showing {filteredItems.length} of {PAIN_POINTS_SOLUTIONS.length} researched AU pain points &amp; proposed solutions
            </p>
            {(segmentFilter !== 'All' || stageFilter !== 'All' || tierFilter !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#C80000] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Empty State */}
          {filteredItems.length === 0 ? (
            <section className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                No pain points match your current filters
              </p>
              <p className="text-xs text-slate-500">
                Try clearing the search query or switching to All segments.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 px-3.5 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] cursor-pointer"
              >
                Reset all filters
              </button>
            </section>
          ) : (
            /* Paired Problem → Solution Cards */
            <section className="space-y-4">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                >
                  {/* Left: Pain Point */}
                  <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-r border-slate-100 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">{item.id}</span> ·{' '}
                        <span className="font-medium text-slate-700">{item.segment}</span> ·{' '}
                        {item.stage}
                      </p>
                      <span
                        className={`text-xs whitespace-nowrap shrink-0 ${getSeverityTextClass(
                          item.severity
                        )}`}
                      >
                        {item.severity}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-slate-900 leading-snug">{item.title}</h2>

                    <p className="text-xs text-slate-600 leading-relaxed">{item.painDescription}</p>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs">
                      <p className="font-mono text-[11px] text-[#C80000]">
                        Evidence: {item.marketEvidence}
                      </p>
                      <p className="text-slate-700">
                        <span className="font-semibold text-slate-900">Operational impact: </span>
                        {item.operationalImpact}
                      </p>
                      <p className="text-slate-500">
                        <span className="font-semibold text-slate-700">Root cause: </span>
                        {item.rootCause}
                      </p>
                    </div>
                  </div>

                  {/* Right: Proposed Solution */}
                  <div className="lg:col-span-7 p-5 bg-slate-50/40 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-slate-500">
                          <span className={getTierAccentClass(item.solutionTier)}>
                            {item.solutionTier}
                          </span>{' '}
                          · {item.deliveryPhase} · Effort: {item.effort}
                        </p>
                        {item.prototypeNav && onNavigate && (
                          <button
                            type="button"
                            onClick={() => onNavigate(item.prototypeNav!)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#C80000] hover:text-[#A10000] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Open {item.prototypeLabel}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-slate-900">{item.solutionTitle}</h3>
                      <p className="text-xs text-slate-700 leading-relaxed">{item.solutionSummary}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/70 space-y-1.5 text-xs">
                      <p className="text-slate-700">
                        <span className="font-semibold text-slate-900">Target KPI: </span>
                        {item.targetKpi}
                      </p>
                      <p className="text-slate-600">
                        <span className="font-semibold text-slate-700">Enablers: </span>
                        {item.technicalEnablers.join(' · ')}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        Caps: {item.mappedCapabilities.join(', ')} · BIAN:{' '}
                        {item.mappedBianDomains.join(', ')} · BPMN: {item.mappedBpmnNodes.join(', ')}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      )}

      {/* Tab 2: Solution Roadmap & Prioritisation Matrix */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          {/* Impact vs Effort 2x2 Matrix */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">
                Solution Prioritisation Matrix (Severity vs. Delivery Effort)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Sequences low/medium-effort critical blockers ahead of heavier core-platform and AI
                build-outs across all {PAIN_POINTS_SOLUTIONS.length} AU pain points.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-lg p-4 bg-emerald-50/40 space-y-2">
                <p className="text-xs font-semibold text-emerald-800">
                  Do First · High/Critical Impact · Low–Medium Effort ({matrixHighLowMed.length})
                </p>
                <div className="space-y-1.5 text-xs">
                  {matrixHighLowMed.map((p) => (
                    <div key={p.id} className="flex items-start gap-2">
                      <span className="font-mono font-semibold text-emerald-900 shrink-0">
                        {p.id}
                      </span>
                      <span className="text-slate-700">
                        {p.solutionTitle}{' '}
                        <span className="text-slate-400">({p.segment})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-4 bg-red-50/30 space-y-2">
                <p className="text-xs font-semibold text-[#C80000]">
                  Major Bets · High/Critical Impact · High Effort ({matrixHighHigh.length})
                </p>
                <div className="space-y-1.5 text-xs">
                  {matrixHighHigh.map((p) => (
                    <div key={p.id} className="flex items-start gap-2">
                      <span className="font-mono font-semibold text-[#C80000] shrink-0">
                        {p.id}
                      </span>
                      <span className="text-slate-700">
                        {p.solutionTitle}{' '}
                        <span className="text-slate-400">({p.segment})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/70 space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Targeted Fill-Ins · Medium Impact · Low–Medium Effort ({matrixMedLowMed.length})
                </p>
                <div className="space-y-1.5 text-xs">
                  {matrixMedLowMed.map((p) => (
                    <div key={p.id} className="flex items-start gap-2">
                      <span className="font-mono font-semibold text-slate-800 shrink-0">
                        {p.id}
                      </span>
                      <span className="text-slate-600">{p.solutionTitle}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-4 bg-white space-y-2">
                <p className="text-xs font-semibold text-slate-500">
                  Defer / Revisit · Medium Impact · High Effort ({matrixMedHigh.length})
                </p>
                <p className="text-xs text-slate-500">
                  {matrixMedHigh.length > 0
                    ? matrixMedHigh.map((p) => `${p.id} — ${p.solutionTitle}`).join(' · ')
                    : 'No items currently sit in this quadrant.'}
                </p>
              </div>
            </div>
          </section>

          {/* 8 Solution Initiatives Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {SOLUTION_INITIATIVES.map((init) => (
              <article
                key={init.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-800">{init.id}</span> ·{' '}
                      <span className={getTierAccentClass(init.tier)}>{init.tier}</span> ·{' '}
                      {init.phase}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                      {init.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-600 whitespace-nowrap shrink-0">
                    {init.addressesIds.join(', ')}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{init.objective}</p>

                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">Key enablers: </span>
                  {init.keyEnablers.join(' · ')}
                </p>

                <div className="mt-auto pt-3 border-t border-slate-100 text-xs">
                  <span className="font-semibold text-slate-800">Expected outcome: </span>
                  <span className="text-slate-600">{init.expectedOutcome}</span>
                </div>
              </article>
            ))}
          </section>
        </div>
      )}

      {/* Tab 3: Traceability Register Table */}
      {activeTab === 'traceability' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              End-to-End Pain Point → Solution Traceability Register ({PAIN_POINTS_SOLUTIONS.length})
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Links every documented AU pain point to its operational impact, solution tier, target KPI,
              Eric Home capability IDs, BIAN v9.0 Service Domains, and BPMN 2.0 process steps.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">ID</th>
                  <th className="py-3 px-4">Pain point &amp; impact</th>
                  <th className="py-3 px-4 whitespace-nowrap">Segment / Stage</th>
                  <th className="py-3 px-4 whitespace-nowrap">Severity</th>
                  <th className="py-3 px-4">Proposed solution &amp; KPI</th>
                  <th className="py-3 px-4 whitespace-nowrap">Tier / Phase</th>
                  <th className="py-3 px-4">Caps / BIAN / BPMN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {PAIN_POINTS_SOLUTIONS.map((p) => (
                  <tr key={p.id} className="align-top hover:bg-slate-50/70">
                    <td className="py-4 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">
                      {p.id}
                    </td>
                    <td className="py-4 px-4 max-w-[230px] space-y-1">
                      <div className="font-semibold text-slate-900">{p.title}</div>
                      <div className="text-[11px] text-slate-600">{p.operationalImpact}</div>
                      <div className="font-mono text-[10px] text-slate-400">{p.marketEvidence}</div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap text-slate-700">
                      <div className="font-medium">{p.segment}</div>
                      <div className="text-[11px] text-slate-500">{p.stage}</div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={getSeverityTextClass(p.severity)}>{p.severity}</span>
                    </td>
                    <td className="py-4 px-4 max-w-xs space-y-1">
                      <div className="font-semibold text-slate-900">{p.solutionTitle}</div>
                      <div className="text-slate-600">{p.targetKpi}</div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className={getTierAccentClass(p.solutionTier)}>{p.solutionTier}</div>
                      <div className="text-[11px] text-slate-500">{p.deliveryPhase}</div>
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-600 max-w-[220px] space-y-0.5">
                      <div>{p.mappedCapabilities.join(', ')}</div>
                      <div className="text-slate-500">{p.mappedBianDomains.join(', ')}</div>
                      <div className="text-slate-400">{p.mappedBpmnNodes.join(', ')}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Footer Note */}
      <p className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-5 py-3.5 leading-relaxed">
        <strong className="text-slate-700">Alignment &amp; Governance:</strong> Mapped directly to
        Eric Home’s Market Research, Product &amp; Credit Spec, Capability List, BIAN v9.0 Target
        Architecture, BPMN 2.0 Process, Compliance &amp; Legal Register, and 12-Month Delivery
        Roadmap. Target KPIs are indicative benchmarks for discovery and pilot validation.
      </p>

      <DocumentRevisionPanel docKey="painpoints" onNotify={onNotify} />
    </div>
  );
}
