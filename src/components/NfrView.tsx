import { useMemo, useState } from 'react';
import {
  Activity,
  Copy,
  Download,
  Gauge,
  Search,
  ShieldCheck,
  TestTube2,
} from 'lucide-react';
import {
  generateNfrMarkdown,
  NFR_CATEGORIES,
  NFR_ITEMS,
  NFR_VERIFICATION_PLAN,
  NfrCategory,
  NfrPriority,
  NfrReadiness,
  SLO_TIERS,
} from '../data/nfrData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface NfrViewProps {
  onNotify: (message: string) => void;
}

type NfrTab = 'catalogue' | 'slo' | 'verification';

function getPriorityClass(priority: NfrPriority): string {
  if (priority === 'Must') return 'text-[#C80000] font-semibold';
  if (priority === 'Should') return 'text-amber-700 font-semibold';
  return 'text-slate-600 font-medium';
}

function getStatusClass(status: NfrReadiness): string {
  if (status === 'Demonstrated') return 'text-emerald-700 font-semibold';
  if (status === 'Planned (MVP)') return 'text-slate-700 font-medium';
  return 'text-amber-800 font-semibold';
}

export function NfrView({ onNotify }: NfrViewProps) {
  const [activeTab, setActiveTab] = useState<NfrTab>('catalogue');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | NfrCategory>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | NfrPriority>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | NfrReadiness>('All');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NFR_ITEMS.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.requirement.toLowerCase().includes(q) ||
        item.targetMetric.toLowerCase().includes(q) ||
        item.standardRef.toLowerCase().includes(q) ||
        item.verification.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter, priorityFilter, statusFilter]);

  const mustCount = NFR_ITEMS.filter((i) => i.priority === 'Must').length;
  const demoCount = NFR_ITEMS.filter((i) => i.status === 'Demonstrated').length;
  const prodGateCount = NFR_ITEMS.filter((i) => i.status === 'Production Gate').length;

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateNfrMarkdown());
    onNotify(
      ok
        ? 'Non-Functional Requirements Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('non-functional-requirements.md', generateNfrMarkdown());
    onNotify('Downloaded non-functional-requirements.md');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Non-Functional Requirements (NFR)
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Performance, security, privacy, availability, observability, accessibility, and AI governance standards required to move Eric Home from prototype to national Australian production.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="NFR summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total NFRs Defined</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {NFR_ITEMS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {mustCount} Must-have · {NFR_CATEGORIES.length} domains
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Target Availability</p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#C80000] tabular-nums">
            99.95%
          </p>
          <p className="mt-1 text-xs text-slate-500">RTO ≤ 15m · RPO ≤ 5m (AU)</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">API Latency Target</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            ≤ 250ms
          </p>
          <p className="mt-1 text-xs text-slate-500">p95 read/write · 5× surge ready</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Readiness Split</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {demoCount} Demo
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {prodGateCount} Production Gate items
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => setActiveTab('catalogue')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'catalogue'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          NFR Catalogue ({NFR_ITEMS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('slo')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'slo'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Gauge className="w-3.5 h-3.5" />
          SLO Targets &amp; Tiers ({SLO_TIERS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('verification')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'verification'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TestTube2 className="w-3.5 h-3.5" />
          Verification Plan ({NFR_VERIFICATION_PLAN.length})
        </button>
      </div>

      {/* Tab 1: NFR Catalogue */}
      {activeTab === 'catalogue' && (
        <div className="space-y-4">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search NFR, metric, or standard (e.g. TLS, CPS 230, latency, WCAG, TFN)..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as 'All' | NfrPriority)}
                  aria-label="Filter by priority"
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
                >
                  <option value="All">All priorities</option>
                  <option value="Must">Must</option>
                  <option value="Should">Should</option>
                  <option value="Could">Could</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | NfrReadiness)}
                  aria-label="Filter by status"
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
                >
                  <option value="All">All statuses</option>
                  <option value="Demonstrated">Demonstrated</option>
                  <option value="Planned (MVP)">Planned (MVP)</option>
                  <option value="Production Gate">Production Gate</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...NFR_CATEGORIES] as Array<'All' | NfrCategory>).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                      categoryFilter === cat
                        ? 'bg-[#C80000] text-white border-[#C80000]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                Showing {filteredItems.length} of {NFR_ITEMS.length}
              </span>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {filteredItems.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-medium text-slate-900">No matching requirements</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategoryFilter('All');
                    setPriorityFilter('All');
                    setStatusFilter('All');
                  }}
                  className="text-xs font-medium text-[#C80000] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-medium">
                      <th className="py-3 px-4">ID &amp; Requirement</th>
                      <th className="py-3 px-3">Domain</th>
                      <th className="py-3 px-3">Target Metric</th>
                      <th className="py-3 px-3">Priority</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4">Standard &amp; Check</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="align-top hover:bg-slate-50/60">
                        <td className="py-3.5 px-4 max-w-md">
                          <div className="font-mono text-[11px] font-semibold text-[#C80000]">
                            {item.id}
                          </div>
                          <div className="font-semibold text-slate-900 mt-0.5">{item.title}</div>
                          <p className="text-slate-600 mt-1 leading-relaxed">{item.requirement}</p>
                          <p className="text-[11px] text-slate-400 mt-1">{item.rationale}</p>
                        </td>
                        <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] font-medium text-slate-900">
                          {item.targetMetric}
                        </td>
                        <td className={`py-3.5 px-3 whitespace-nowrap ${getPriorityClass(item.priority)}`}>
                          {item.priority}
                        </td>
                        <td className={`py-3.5 px-3 whitespace-nowrap ${getStatusClass(item.status)}`}>
                          {item.status}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          <div className="font-medium text-slate-800">{item.standardRef}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{item.verification}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab 2: SLO Tiers */}
      {activeTab === 'slo' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#C80000]" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Progressive SLO Targets by Environment
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Clear bar for what is acceptable in today&apos;s demo vs. Pilot MVP vs. full national production.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-medium">
                  <th className="py-3 px-5">Metric</th>
                  <th className="py-3 px-4">Domain</th>
                  <th className="py-3 px-4">Prototype (Current)</th>
                  <th className="py-3 px-4">Pilot / MVP</th>
                  <th className="py-3 px-5 text-[#C80000] font-semibold">Production (National)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SLO_TIERS.map((row) => (
                  <tr key={row.metric} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5 font-semibold text-slate-900">{row.metric}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.category}</td>
                    <td className="py-3.5 px-4 text-slate-500">{row.prototype}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{row.pilotMvp}</td>
                    <td className="py-3.5 px-5 font-mono text-[11px] font-semibold text-slate-900 bg-red-50/30">
                      {row.production}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 3: Verification & Testing Plan */}
      {activeTab === 'verification' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              How Each NFR Is Verified Before Go-Live
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Recommended tooling, test cadence, and sign-off ownership across engineering, security, and risk.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-medium">
                  <th className="py-3 px-4">ID &amp; Domain</th>
                  <th className="py-3 px-3">Verification Method</th>
                  <th className="py-3 px-3">Suggested Tooling</th>
                  <th className="py-3 px-3">Cadence</th>
                  <th className="py-3 px-3">Pass Criteria</th>
                  <th className="py-3 px-4">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {NFR_VERIFICATION_PLAN.map((v) => (
                  <tr key={v.id} className="align-top hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono text-[11px] font-semibold text-[#C80000]">{v.id}</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{v.domain}</div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700">{v.method}</td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-slate-700">{v.suggestedTooling}</td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{v.cadence}</td>
                    <td className="py-3.5 px-3 text-slate-800">{v.passCriteria}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium whitespace-nowrap">{v.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="nfr" onNotify={onNotify} />
    </div>
  );
}
