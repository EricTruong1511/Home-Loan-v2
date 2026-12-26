import { useMemo, useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import { Copy, Download, Search, X } from 'lucide-react';
import {
  CAP_FAMILY_LABEL,
  CAPABILITIES_L3,
  CapabilityL3,
  CapBand,
  CapFamily,
  CROSS_STAGE_SPANS,
  EXPERIENCE_CAPABILITIES,
  generateCapabilityMarkdown,
  getCapChipClass,
  L1_STAGES,
  L1Stage,
  L2_GROUPS,
} from '../data/capabilityData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';

interface CapabilityListViewProps {
  onNotify: (message: string) => void;
}

type CapTab = 'map' | 'list' | 'experience';

const FAMILY_ORDER: CapFamily[] = ['E', 'A', 'AV', 'S', 'CO', 'C'];
const ACTIVE_STAGES: L1Stage[] = ['Explore', 'Apply', 'Assess & Verify', 'Setup & Get'];

export function CapabilityListView({ onNotify }: CapabilityListViewProps) {
  const [activeTab, setActiveTab] = useState<CapTab>('map');
  const [search, setSearch] = useState('');
  const [selectedStage, setSelectedStage] = useState<'All' | L1Stage>('All');
  const [selectedFamily, setSelectedFamily] = useState<'All' | CapFamily>('All');
  const [selectedBand, setSelectedBand] = useState<'All' | CapBand>('All');
  const [selectedCap, setSelectedCap] = useState<CapabilityL3 | null>(null);

  const uniqueCodeCount = useMemo(
    () => new Set(CAPABILITIES_L3.map((c) => c.code)).size,
    []
  );

  const businessGroups = useMemo(
    () => L2_GROUPS.filter((g) => g.band === 'Business'),
    []
  );
  const sharedGroups = useMemo(
    () => L2_GROUPS.filter((g) => g.band === 'Shared'),
    []
  );

  const query = search.trim().toLowerCase();

  const matchesCap = (item: CapabilityL3): boolean => {
    if (selectedStage !== 'All' && !item.stages.includes(selectedStage)) return false;
    if (selectedFamily !== 'All' && item.family !== selectedFamily) return false;
    if (selectedBand !== 'All' && item.band !== selectedBand) return false;
    if (!query) return true;
    return (
      item.code.toLowerCase().includes(query) ||
      item.name.toLowerCase().includes(query) ||
      item.l2Group.toLowerCase().includes(query) ||
      item.shortNote.toLowerCase().includes(query) ||
      item.stages.some((s) => s.toLowerCase().includes(query))
    );
  };

  const filteredL3 = useMemo(
    () => CAPABILITIES_L3.filter(matchesCap),
    [query, selectedStage, selectedFamily, selectedBand]
  );

  const hasFilters =
    query !== '' ||
    selectedStage !== 'All' ||
    selectedFamily !== 'All' ||
    selectedBand !== 'All';

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateCapabilityMarkdown());
    onNotify(
      ok
        ? 'Capability list Markdown copied.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('capability-list.md', generateCapabilityMarkdown());
    onNotify('Downloaded capability-list.md');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Capability List (L1–L3)
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-xl">
            6 home loan stages from Explore to Close — combining Experience (L2) and coded
            Business &amp; Platform capabilities (L3).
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

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Capability summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">L1 Lifecycle Stages</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{L1_STAGES.length}</p>
          <p className="mt-1 text-xs text-slate-600">4 core in scope · 2 post-settle</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">L2 Experience Tiles</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {EXPERIENCE_CAPABILITIES.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">+3 cross-stage themes</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">L2 Capability Groups</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{L2_GROUPS.length}</p>
          <p className="mt-1 text-xs text-slate-600">9 business · 4 shared/platform</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">L3 Coded Capabilities</p>
          <p className="mt-2 text-2xl font-bold text-[#C80000] tabular-nums">{uniqueCodeCount}</p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            {CAPABILITIES_L3.length} mapped tiles total
          </p>
        </div>
      </section>

      {/* Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'map'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            6-Stage Map
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'list'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Grouped List ({filteredL3.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('experience')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'experience'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Experience L2 ({EXPERIENCE_CAPABILITIES.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[230px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code or name (e.g. A.9, LMI, OCR)..."
              className="w-full pl-8 pr-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
            />
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedStage('All');
                setSelectedFamily('All');
                setSelectedBand('All');
              }}
              className="px-2.5 py-1.5 text-xs font-medium text-[#C80000] hover:bg-red-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Family Color Legend */}
      {activeTab !== 'experience' && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
          <span className="font-semibold text-slate-800">Code groups:</span>
          {FAMILY_ORDER.map((fam) => {
            const active = selectedFamily === fam;
            return (
              <button
                key={fam}
                type="button"
                onClick={() => setSelectedFamily(active ? 'All' : fam)}
                className={`inline-flex items-center gap-1.5 transition-opacity cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedFamily !== 'All' && !active ? 'opacity-40 hover:opacity-80' : ''
                }`}
              >
                <span
                  className={`inline-block w-3 h-3 rounded-sm border ${getCapChipClass(
                    fam,
                    'In Scope'
                  )}`}
                />
                <span>{CAP_FAMILY_LABEL[fam]}</span>
              </button>
            );
          })}
          <span className="ml-auto text-slate-500 hidden md:inline">
            Click any tile to see details
          </span>
        </div>
      )}

      {/* TAB 1: Interactive 6-Stage Visual Blueprint */}
      {activeTab === 'map' && (
        <div className="space-y-4">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="min-w-[1140px]">
                {/* L1 Stage Header Row */}
                <div className="grid grid-cols-6 border-b border-slate-200">
                  {L1_STAGES.map((st, idx) => (
                    <div
                      key={st.id}
                      className={`${st.headerBg} text-white px-3.5 py-3 ${
                        idx < 5 ? 'border-r border-white/20' : ''
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold tracking-tight">{st.label}</span>
                        <span className="text-[10px] text-white/75 font-mono">L1-{idx + 1}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-white/85 leading-tight">
                        {st.shortGoal}
                      </p>
                    </div>
                  ))}
                </div>

                {/* L2 Experience Band */}
                <div className="border-b border-slate-200 bg-slate-50/40">
                  <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                    L2 · Experience Capabilities
                  </div>

                  {/* Cross-Stage Spans */}
                  <div className="grid grid-cols-6 gap-2 px-3 pt-2.5 pb-1">
                    <div className="col-span-4 border border-slate-300 bg-slate-100/90 rounded-full px-3 py-1 text-center text-[11px] font-medium text-slate-700">
                      {CROSS_STAGE_SPANS[0].name}
                    </div>
                    <div className="col-span-2 border border-amber-400 bg-amber-50/40 rounded-full px-3 py-1 text-center text-[11px] font-medium text-amber-800">
                      {CROSS_STAGE_SPANS[2].name}
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-2 px-3 pb-2">
                    <div className="col-span-2" />
                    <div className="col-span-2 border border-slate-300 bg-white rounded-full px-3 py-0.5 text-center text-[10px] font-medium text-slate-600">
                      {CROSS_STAGE_SPANS[1].name}
                    </div>
                    <div className="col-span-2" />
                  </div>

                  {/* Stage Experience Tiles */}
                  <div className="grid grid-cols-6 divide-x divide-slate-200/80 border-t border-slate-100">
                    {L1_STAGES.map((st) => {
                      const items = EXPERIENCE_CAPABILITIES.filter((e) => e.stage === st.id);
                      const isManage = st.id === 'Manage';
                      const isClose = st.id === 'Close';
                      return (
                        <div
                          key={st.id}
                          className={`p-2.5 ${isManage || isClose ? 'bg-slate-100/70' : ''}`}
                        >
                          {items.length === 0 ? (
                            <div className="h-full min-h-[120px] flex items-center justify-center text-center text-[11px] text-slate-500 border border-dashed border-slate-300 rounded-lg p-2">
                              Closure &amp; discharge — out of initial scope
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-1.5">
                              {items.map((exp) => (
                                <div
                                  key={exp.id}
                                  title={exp.shortNote}
                                  className={`px-2 py-1.5 rounded-md border text-[10px] leading-tight font-medium text-center flex items-center justify-center min-h-[38px] ${
                                    isManage
                                      ? 'bg-white border-amber-300 text-slate-800'
                                      : st.id === 'Setup & Get'
                                      ? 'bg-white border-teal-300 text-slate-800'
                                      : 'bg-white border-slate-200 text-slate-700'
                                  }`}
                                >
                                  {exp.name}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* L2 → L3 Business Capabilities Matrix */}
                <div className="grid grid-cols-6">
                  {/* Left 4 columns: Active L1 stages */}
                  <div className="col-span-4 divide-y divide-slate-200 border-r border-slate-200">
                    <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 bg-white">
                      L2 → L3 · Business Capabilities (In Scope)
                    </div>

                    {businessGroups.map((grp) => {
                      const groupItems = CAPABILITIES_L3.filter((c) => c.l2GroupId === grp.id);
                      return (
                        <div key={grp.id} className="px-3 py-2.5 bg-white">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold text-slate-800">
                              {grp.name}
                              {grp.highlighted ? ' · Key Focus' : ''}
                            </span>
                            <span className="text-[10px] text-slate-400">{grp.shortNote}</span>
                          </div>

                          <div className="grid grid-cols-4 gap-2">
                            {ACTIVE_STAGES.map((stage) => {
                              const stageCaps = groupItems.filter((c) =>
                                c.stages.includes(stage)
                              );
                              return (
                                <div key={stage} className="space-y-1 min-h-[28px]">
                                  {stageCaps.map((cap) => {
                                    const matched = matchesCap(cap);
                                    const isSel = selectedCap?.key === cap.key;
                                    return (
                                      <button
                                        key={`${cap.key}-${stage}`}
                                        type="button"
                                        onClick={() => setSelectedCap(cap)}
                                        className={`w-full text-left px-2 py-1.5 rounded-md border text-[10px] leading-snug transition-all cursor-pointer ${getCapChipClass(
                                          cap.family,
                                          cap.scope
                                        )} ${
                                          isSel ? 'ring-2 ring-offset-1 ring-slate-700' : ''
                                        } ${
                                          matched
                                            ? 'opacity-100 hover:brightness-110'
                                            : 'opacity-20'
                                        }`}
                                      >
                                        <span className="font-mono font-bold mr-1">
                                          {cap.code}
                                        </span>
                                        <span>{cap.name}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right 2 columns: Manage & Close (Out of initial scope) */}
                  <div className="col-span-2 bg-slate-200/70 flex flex-col items-center justify-center p-8 text-center">
                    <p className="text-xl font-bold text-slate-700 tracking-tight">
                      Not in scope
                    </p>
                    <p className="mt-2 text-xs text-slate-600 max-w-[200px] leading-relaxed">
                      Core servicing for <strong>Manage</strong> and <strong>Close</strong> sits
                      outside Phase 1–2 origination scope.
                    </p>
                  </div>
                </div>

                {/* Shared & Platform L2 Groups */}
                <div className="border-t border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Shared &amp; Platform Capabilities (Used Across Stages)
                    </p>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    {sharedGroups.map((grp) => {
                      const items = CAPABILITIES_L3.filter((c) => c.l2GroupId === grp.id);
                      return (
                        <div
                          key={grp.id}
                          className="bg-white border border-slate-200 rounded-lg p-3 space-y-2"
                        >
                          <div>
                            <h3 className="text-[11px] font-bold text-slate-800">{grp.name}</h3>
                            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                              {grp.shortNote}
                            </p>
                          </div>
                          <div className="space-y-1">
                            {items.map((cap) => {
                              const matched = matchesCap(cap);
                              const isSel = selectedCap?.key === cap.key;
                              return (
                                <button
                                  key={cap.key}
                                  type="button"
                                  onClick={() => setSelectedCap(cap)}
                                  className={`w-full text-left px-2 py-1.5 rounded-md border text-[10px] leading-snug transition-all cursor-pointer ${getCapChipClass(
                                    cap.family,
                                    cap.scope
                                  )} ${isSel ? 'ring-2 ring-offset-1 ring-slate-700' : ''} ${
                                    matched ? 'opacity-100 hover:brightness-110' : 'opacity-20'
                                  }`}
                                >
                                  <span className="font-mono font-bold mr-1">{cap.code}</span>
                                  <span>{cap.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Selected L3 Capability Inspector */}
          {selectedCap && (
            <section className="bg-white border border-slate-200 border-l-4 border-l-[#C80000] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded border text-[11px] ${getCapChipClass(
                      selectedCap.family,
                      selectedCap.scope
                    )}`}
                  >
                    {selectedCap.code}
                  </span>
                  <span className="font-semibold text-slate-900 text-sm">{selectedCap.name}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{selectedCap.shortNote}</p>
                <p className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">L1 Stage(s):</strong>{' '}
                  {selectedCap.stages.join(' · ')} ·{' '}
                  <strong className="text-slate-700">L2 Group:</strong> {selectedCap.l2Group} ·{' '}
                  <strong className="text-slate-700">Band:</strong> {selectedCap.band} ·{' '}
                  <strong className="text-slate-700">Scope:</strong> {selectedCap.scope}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCap(null)}
                aria-label="Close detail panel"
                className="p-1.5 text-slate-400 hover:text-slate-700 self-start sm:self-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: Grouped List Table */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value as 'All' | L1Stage)}
              aria-label="Filter by L1 stage"
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              <option value="All">All L1 stages</option>
              {L1_STAGES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>

            <select
              value={selectedBand}
              onChange={(e) => setSelectedBand(e.target.value as 'All' | CapBand)}
              aria-label="Filter by band"
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              <option value="All">All bands</option>
              <option value="Business">Business capabilities</option>
              <option value="Shared">Shared &amp; platform</option>
            </select>
          </div>

          <section className="space-y-4">
            {L2_GROUPS.map((grp) => {
              const items = filteredL3.filter((c) => c.l2GroupId === grp.id);
              if (items.length === 0) return null;
              return (
                <div
                  key={grp.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-900">
                      {grp.name}{' '}
                      <span className="font-normal text-xs text-slate-500">
                        · {grp.band} ({items.length})
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500">{grp.shortNote}</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {items.map((cap) => (
                          <tr key={cap.key} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-4 w-24 whitespace-nowrap">
                              <span
                                className={`inline-block font-mono font-bold text-[11px] px-2 py-0.5 rounded border ${getCapChipClass(
                                  cap.family,
                                  cap.scope
                                )}`}
                              >
                                {cap.code}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900 min-w-[220px]">
                              {cap.name}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">{cap.shortNote}</td>
                            <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap text-right">
                              {cap.stages.join(' · ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
            {filteredL3.length === 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                No capabilities match your filters.
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: Experience Capabilities (L2) */}
      {activeTab === 'experience' && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CROSS_STAGE_SPANS.map((sp) => (
              <div key={sp.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                <p className="text-[11px] font-mono text-[#C80000] font-semibold">
                  {sp.stages.join(' → ')}
                </p>
                <h2 className="text-sm font-bold text-slate-900">{sp.name}</h2>
                <p className="text-xs text-slate-600">{sp.shortNote}</p>
              </div>
            ))}
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {L1_STAGES.map((st) => {
              const items = EXPERIENCE_CAPABILITIES.filter((e) => e.stage === st.id);
              return (
                <div
                  key={st.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className={`${st.headerBg} text-white px-4 py-3`}>
                    <h3 className="text-sm font-bold">{st.label}</h3>
                    <p className="text-[11px] text-white/85">{st.shortGoal}</p>
                  </div>
                  <div className="p-4 flex-1">
                    {items.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Out of initial scope — future discharge &amp; payout self-service.
                      </p>
                    ) : (
                      <ul className="divide-y divide-slate-100 text-xs">
                        {items.map((exp) => (
                          <li key={exp.id} className="py-2 first:pt-0 last:pb-0">
                            <span className="font-semibold text-slate-900">{exp.name}</span>
                            <span className="block text-slate-500 mt-0.5">{exp.shortNote}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}

      <DocumentRevisionPanel docKey="capabilities" onNotify={onNotify} />
    </div>
  );
}
