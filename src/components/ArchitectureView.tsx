import { useMemo, useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Gauge,
  Search,
} from 'lucide-react';
import {
  ARCHITECTURE_LAYERS,
  ARCHITECTURE_NODES,
  ArchitectureNode,
  BIAN_ALIGNMENTS,
  BIAN_API_ACTION_MAP,
  BIAN_BUSINESS_AREAS,
  BIAN_CONFORMANCE_CHECKS,
  BianBusinessArea,
  BianServiceDomainMapping,
  generateArchitectureMarkdown,
  SEQUENCE_FLOWS,
  SequenceFlow,
} from '../data/architectureData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';

interface ArchitectureViewProps {
  onNotify: (message: string) => void;
  onOpenNfr?: () => void;
}

type ArchitectureTab = 'landscape' | 'bian' | 'sequences';

export function ArchitectureView({ onNotify, onOpenNfr }: ArchitectureViewProps) {
  const [activeTab, setActiveTab] = useState<ArchitectureTab>('landscape');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('orc-bpm');
  const [selectedFlowId, setSelectedFlowId] = useState<SequenceFlow['id']>('cdr');

  // BIAN 9.0 Mapping tab state
  const [bianSearch, setBianSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState<'All' | BianBusinessArea>('All');
  const [selectedReuse, setSelectedReuse] = useState<
    'All' | BianServiceDomainMapping['reuseScope']
  >('All');
  const [expandedBianId, setExpandedBianId] = useState<string | null>(
    BIAN_ALIGNMENTS[0]?.id ?? null
  );

  const selectedNode = useMemo<ArchitectureNode>(
    () =>
      ARCHITECTURE_NODES.find((node) => node.id === selectedNodeId) ??
      ARCHITECTURE_NODES[0],
    [selectedNodeId]
  );

  const selectedFlow = useMemo<SequenceFlow>(
    () =>
      SEQUENCE_FLOWS.find((flow) => flow.id === selectedFlowId) ?? SEQUENCE_FLOWS[0],
    [selectedFlowId]
  );

  const connectedDownstream = useMemo(
    () => new Set(selectedNode.connectsTo),
    [selectedNode]
  );

  const connectedUpstream = useMemo(
    () =>
      new Set(
        ARCHITECTURE_NODES.filter((n) => n.connectsTo.includes(selectedNode.id)).map(
          (n) => n.id
        )
      ),
    [selectedNode]
  );

  const enterpriseReuseCount = useMemo(
    () => BIAN_ALIGNMENTS.filter((item) => item.reuseScope === 'Enterprise-wide').length,
    []
  );

  const alignedCheckCount = useMemo(
    () => BIAN_CONFORMANCE_CHECKS.filter((c) => c.status === 'Aligned').length,
    []
  );

  const filteredBian = useMemo(() => {
    const query = bianSearch.trim().toLowerCase();
    return BIAN_ALIGNMENTS.filter((item) => {
      if (selectedArea !== 'All' && item.businessArea !== selectedArea) return false;
      if (selectedReuse !== 'All' && item.reuseScope !== selectedReuse) return false;
      if (!query) return true;
      return (
        item.id.toLowerCase().includes(query) ||
        item.businessArea.toLowerCase().includes(query) ||
        item.businessDomain.toLowerCase().includes(query) ||
        item.serviceDomain.toLowerCase().includes(query) ||
        item.controlRecord.toLowerCase().includes(query) ||
        item.semanticApi.toLowerCase().includes(query) ||
        item.restUriTemplate.toLowerCase().includes(query) ||
        item.behaviorQualifiers.some((bq) => bq.toLowerCase().includes(query)) ||
        item.auAlignment.toLowerCase().includes(query) ||
        item.mappedComponents.some((c) => c.toLowerCase().includes(query)) ||
        item.mappedCapabilities.some((c) => c.toLowerCase().includes(query))
      );
    });
  }, [bianSearch, selectedArea, selectedReuse]);

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateArchitectureMarkdown());
    onNotify(
      ok
        ? 'BIAN 9.0 aligned architecture Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('architecture.md', generateArchitectureMarkdown());
    onNotify('Downloaded architecture.md');
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Target Architecture
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Australian-sovereign reference blueprint aligned with{' '}
            <a
              href="https://bian.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-[#C80000] hover:underline"
            >
              BIAN
              <ExternalLink className="w-3 h-3" />
            </a>{' '}
            and{' '}
            <a
              href="https://bian.org/servicelandscape-9-0/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-[#C80000] hover:underline"
            >
              Service Landscape 9.0
              <ExternalLink className="w-3 h-3" />
            </a>{' '}
            across banker/broker channels, document capture, AI OCR, credit decisioning, offer
            generation &amp; e-sign, collateral, PEXA, and core banking.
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

      {/* Compact Key Architecture NFR Cross-Reference */}
      <section
        aria-label="Key Architecture NFR Summary"
        className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
            <Gauge className="w-4 h-4 text-[#C80000] shrink-0" />
            Key NFR Targets
          </span>
          <span className="text-slate-600">
            Uptime <strong className="font-mono text-slate-900">99.95%</strong>
          </span>
          <span className="text-slate-600">
            API p95 <strong className="font-mono text-slate-900">≤ 250ms</strong>
          </span>
          <span className="text-slate-600">
            DR <strong className="font-mono text-slate-900">RTO ≤ 15m / RPO ≤ 5m</strong>
          </span>
          <span className="text-slate-600">
            PDF <strong className="font-mono text-slate-900">≤ 2.5s</strong> · OCR{' '}
            <strong className="font-mono text-slate-900">≤ 8s</strong>
          </span>
          <span className="text-slate-600">
            Hosting <strong className="text-slate-900">AU Only (SYD/MEL)</strong>
          </span>
        </div>
        {onOpenNfr && (
          <button
            type="button"
            onClick={onOpenNfr}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C80000] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View full NFR doc (34)
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </section>

      {/* View Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('landscape')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'landscape'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            System Landscape
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bian')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'bian'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            BIAN 9.0 Mapping ({BIAN_ALIGNMENTS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sequences')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'sequences'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sequence Flows
          </button>
        </div>

        <p className="text-xs text-slate-500">
          BIAN v9.0 · ap-southeast-2 primary · Melbourne DR · CPS 230 / 234
        </p>
      </div>

      {activeTab === 'landscape' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive 6-Layer Diagram */}
          <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">
                Layered platform topology
              </h2>
              <p className="text-xs text-slate-500">
                Select any component to inspect BIAN 9.0 service domains and dependencies
              </p>
            </div>

            <div className="space-y-4">
              {ARCHITECTURE_LAYERS.map((layer) => {
                const nodes = ARCHITECTURE_NODES.filter((node) => node.layer === layer);
                return (
                  <div
                    key={layer}
                    className="grid grid-cols-1 md:grid-cols-[155px_1fr] gap-3 items-center pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <div className="text-xs font-semibold text-slate-500">{layer}</div>
                    <div
                      className={`grid gap-2.5 ${
                        nodes.length === 1
                          ? 'grid-cols-1'
                          : nodes.length === 2
                          ? 'grid-cols-1 sm:grid-cols-2'
                          : nodes.length === 3 || nodes.length >= 5
                          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                      }`}
                    >
                      {nodes.map((node) => {
                        const isSelected = node.id === selectedNode.id;
                        const isDownstream = connectedDownstream.has(node.id);
                        const isUpstream = connectedUpstream.has(node.id);
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => setSelectedNodeId(node.id)}
                            className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-red-50 border-[#C80000] text-slate-900'
                                : isDownstream
                                ? 'bg-amber-50/60 border-amber-300 text-slate-900'
                                : isUpstream
                                ? 'bg-emerald-50/60 border-emerald-300 text-slate-900'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="text-xs font-semibold leading-snug">
                              {node.shortLabel}
                            </div>
                            <div className="mt-1 text-[11px] text-slate-500 truncate">
                              {node.bianRef.serviceDomains[0]}
                            </div>
                            <div className="mt-0.5 text-[10px] font-medium text-slate-400 truncate">
                              {isSelected
                                ? 'Selected'
                                : isDownstream
                                ? 'Downstream target'
                                : isUpstream
                                ? 'Upstream caller'
                                : node.bianRef.functionalPattern}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span>
                <strong className="text-[#C80000]">Red border:</strong> Selected
              </span>
              <span>
                <strong className="text-emerald-700">Green border:</strong> Upstream caller
              </span>
              <span>
                <strong className="text-amber-700">Amber border:</strong> Downstream target
              </span>
            </div>
          </section>

          {/* Component Specification Inspector */}
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-slate-100">
              <p className="text-xs font-medium text-[#C80000]">{selectedNode.layer}</p>
              <h2 className="mt-1 text-base font-bold text-slate-900">{selectedNode.name}</h2>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                {selectedNode.summary}
              </p>
            </div>

            {/* BIAN 9.0 Alignment Block */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">BIAN 9.0 alignment</span>
                <span className="font-mono text-[11px] text-[#C80000] font-medium">
                  {selectedNode.bianRef.functionalPattern}
                </span>
              </div>
              <p className="text-slate-600">
                {selectedNode.bianRef.businessArea} · {selectedNode.bianRef.businessDomain}
              </p>
              <p className="text-slate-800 font-medium">
                {selectedNode.bianRef.serviceDomains.join(' · ')}
              </p>
              <div className="pt-1 border-t border-slate-200/80 space-y-1">
                <p className="text-slate-500">
                  Control record:{' '}
                  <span className="text-slate-700">{selectedNode.bianRef.controlRecord}</span>
                </p>
                <p className="font-mono text-[11px] text-slate-700 break-all">
                  {selectedNode.bianRef.restUriTemplate}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700">Key responsibilities</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                {selectedNode.responsibilities.map((resp) => (
                  <li key={resp}>{resp}</li>
                ))}
              </ul>
            </div>

            <dl className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex flex-col gap-0.5">
                <dt className="font-semibold text-slate-700">Protocols &amp; standards</dt>
                <dd className="font-mono text-slate-600">{selectedNode.protocols}</dd>
              </div>
              <div className="py-2.5 flex flex-col gap-0.5">
                <dt className="font-semibold text-slate-700">SLA target</dt>
                <dd className="text-slate-600 tabular-nums">{selectedNode.slaTarget}</dd>
              </div>
              <div className="py-2.5 flex flex-col gap-0.5">
                <dt className="font-semibold text-slate-700">Data residency</dt>
                <dd className="text-slate-600">{selectedNode.residency}</dd>
              </div>
              <div className="py-2.5 flex flex-col gap-0.5">
                <dt className="font-semibold text-slate-700">Fallback &amp; resilience</dt>
                <dd className="text-slate-600">{selectedNode.fallback}</dd>
              </div>
            </dl>

            {(connectedUpstream.size > 0 || connectedDownstream.size > 0) && (
              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                {connectedDownstream.size > 0 && (
                  <div>
                    <span className="font-semibold text-slate-700">Calls downstream: </span>
                    <span className="text-slate-600">
                      {Array.from(connectedDownstream)
                        .map(
                          (id) =>
                            ARCHITECTURE_NODES.find((n) => n.id === id)?.shortLabel ?? id
                        )
                        .join(' · ')}
                    </span>
                  </div>
                )}
                {connectedUpstream.size > 0 && (
                  <div>
                    <span className="font-semibold text-slate-700">Called by: </span>
                    <span className="text-slate-600">
                      {Array.from(connectedUpstream)
                        .map(
                          (id) =>
                            ARCHITECTURE_NODES.find((n) => n.id === id)?.shortLabel ?? id
                        )
                        .join(' · ')}
                    </span>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      {activeTab === 'bian' && (
        <div className="space-y-5">
          {/* BIAN 9.0 Summary Strip */}
          <section
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            aria-label="BIAN 9.0 alignment summary"
          >
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">BIAN Business Areas</p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {BIAN_BUSINESS_AREAS.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Full v9.0 landscape coverage</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Mapped Service Domains</p>
              <p className="mt-2 text-2xl font-bold text-[#C80000] tabular-nums">
                {BIAN_ALIGNMENTS.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Core lending &amp; compliance set</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Enterprise-wide reusable</p>
              <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
                {enterpriseReuseCount}/{BIAN_ALIGNMENTS.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {Math.round((enterpriseReuseCount / BIAN_ALIGNMENTS.length) * 100)}% coreless reuse
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Conformance review</p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {alignedCheckCount}/{BIAN_CONFORMANCE_CHECKS.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">v9.0 aligned · 1 prod BOM action</p>
            </div>
          </section>

          {/* Semantic API Grammar Callout */}
          <section className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <p className="font-semibold text-slate-900">
                BIAN Semantic REST API naming pattern
              </p>
              <p className="text-slate-600">
                <span className="font-mono text-slate-800">
                  /{'{service-domain}'}/v9/{'{sd-id}'}/{'{control-record}'}/{'{bq?}'}/{'{action}'}
                </span>{' '}
                — separates orchestration (Customer Offer) from collateral (Collateral Asset
                Administration) and core product fulfillment (Mortgage Loan).
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#C80000] whitespace-nowrap shrink-0">
              POST .../mortgage-loan-arrangement/initiate
            </span>
          </section>

          {/* Filters */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={bianSearch}
                  onChange={(e) => setBianSearch(e.target.value)}
                  placeholder="Search BIAN domain, REST URI, Behavior Qualifier, L3 code (A.9, A.18, S.1), or AU rule..."
                  className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
                />
              </div>

              <select
                value={selectedReuse}
                onChange={(e) =>
                  setSelectedReuse(
                    e.target.value as 'All' | BianServiceDomainMapping['reuseScope']
                  )
                }
                aria-label="Filter by reuse scope"
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000] shrink-0"
              >
                <option value="All">All reuse scopes</option>
                <option value="Enterprise-wide">Enterprise-wide</option>
                <option value="Multi-product Lending">Multi-product Lending</option>
                <option value="Mortgage-specific">Mortgage-specific</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', ...BIAN_BUSINESS_AREAS] as Array<'All' | BianBusinessArea>).map(
                  (area) => {
                    const active = selectedArea === area;
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setSelectedArea(area)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#C80000] text-white border-[#C80000]'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {area === 'All' ? 'All business areas' : area}
                      </button>
                    );
                  }
                )}
              </div>
              <p className="text-xs text-slate-500 tabular-nums shrink-0">
                Showing {filteredBian.length} of {BIAN_ALIGNMENTS.length} domains
              </p>
            </div>
          </section>

          {/* Expandable BIAN Alignment Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 pl-4 pr-2 w-8" aria-label="Expand" />
                    <th className="py-3 px-3 whitespace-nowrap">ID</th>
                    <th className="py-3 px-3">BIAN 9.0 Service Domain</th>
                    <th className="py-3 px-3">Control Record &amp; Pattern</th>
                    <th className="py-3 px-3 whitespace-nowrap">Reuse Scope</th>
                    <th className="py-3 px-3">AU Alignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredBian.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 px-4 text-center text-sm text-slate-500">
                        No BIAN 9.0 service domains match your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredBian.map((item) => {
                      const isExpanded = expandedBianId === item.id;
                      return (
                        <BianRow
                          key={item.id}
                          item={item}
                          expanded={isExpanded}
                          onToggle={() => setExpandedBianId(isExpanded ? null : item.id)}
                        />
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* BIAN Conformance & Reusability Review */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                BIAN Conformance &amp; Reusability Review
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Independent alignment check against BIAN principles: MECE ownership, semantic
                CQRS APIs, Coreless composable reuse, BOM canonical payloads, and v9.0 → v12.0
                portability.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Check</th>
                    <th className="py-3 px-4">Principle</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4">Assessment</th>
                    <th className="py-3 px-4">Reusability impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {BIAN_CONFORMANCE_CHECKS.map((chk) => (
                    <tr key={chk.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {chk.id}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-[200px]">
                        {chk.principle}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={
                            chk.status === 'Aligned'
                              ? 'text-emerald-700 font-semibold'
                              : 'text-amber-700 font-semibold'
                          }
                        >
                          {chk.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 leading-relaxed max-w-md">
                        {chk.assessment}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 leading-relaxed max-w-xs">
                        {chk.reusabilityImpact}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* BIAN Action Term & HTTP/CQRS Mapping */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Action Term &amp; HTTP / CQRS Mapping
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Standard REST binding for BIAN semantic APIs across instantiation, invocation,
                and reporting operations.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Action Term</th>
                    <th className="py-3 px-4 whitespace-nowrap">Category</th>
                    <th className="py-3 px-4 whitespace-nowrap">HTTP / Transport</th>
                    <th className="py-3 px-4 whitespace-nowrap">CQRS Role</th>
                    <th className="py-3 px-4">Eric Home Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {BIAN_API_ACTION_MAP.map((row) => (
                    <tr key={row.actionTerm} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {row.actionTerm}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {row.category}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#C80000] whitespace-nowrap">
                        {row.httpMethod}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {row.cqrsRole}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        {row.ericHomeExample}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'sequences' && (
        /* Sequence Flows View */
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {SEQUENCE_FLOWS.map((flow) => {
              const active = flow.id === selectedFlow.id;
              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => setSelectedFlowId(flow.id)}
                  className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C80000] text-white border-[#C80000]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {flow.title}
                </button>
              );
            })}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">{selectedFlow.title}</h2>
              <p className="mt-1 text-xs text-slate-600">{selectedFlow.subtitle}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap w-14">Step</th>
                    <th className="py-3 px-4 whitespace-nowrap">Interaction</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">BIAN 9.0 operation</th>
                    <th className="py-3 px-4 whitespace-nowrap">Protocol</th>
                    <th className="py-3 px-4">Compliance &amp; audit control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {selectedFlow.steps.map((step) => (
                    <tr key={step.step} className="align-top hover:bg-slate-50/70">
                      <td className="py-4 px-4 font-mono text-xs font-semibold text-[#C80000] tabular-nums">
                        {String(step.step).padStart(2, '0')}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-800 whitespace-nowrap">
                        <span className="font-semibold">{step.actorFrom}</span>
                        <ArrowRight className="inline-block w-3 h-3 mx-1.5 text-slate-400" />
                        <span className="font-medium text-slate-600">{step.actorTo}</span>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-700 leading-relaxed max-w-xs">
                        {step.action}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-700 max-w-[230px]">
                        <div className="font-medium text-slate-900">
                          {step.bianOperation.split(' · ')[0]}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#C80000] break-all">
                          {step.bianOperation.split(' · ')[1]}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {step.protocol}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600 leading-relaxed max-w-xs">
                        {step.complianceNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="architecture" onNotify={onNotify} />
    </div>
  );
}

function BianRow({
  item,
  expanded,
  onToggle,
}: {
  item: BianServiceDomainMapping;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`cursor-pointer transition-colors ${
          expanded ? 'bg-red-50/40' : 'hover:bg-slate-50/80'
        }`}
      >
        <td className="py-3.5 pl-4 pr-2 text-slate-400 align-top">
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-[#C80000] mt-0.5" />
          ) : (
            <ChevronRight className="w-4 h-4 mt-0.5" />
          )}
        </td>
        <td className="py-3.5 px-3 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap align-top tabular-nums">
          {item.id}
        </td>
        <td className="py-3.5 px-3 align-top">
          <div className="font-medium text-slate-900">{item.serviceDomain}</div>
          <div className="mt-0.5 text-xs text-slate-500">
            {item.businessArea} · {item.businessDomain}
          </div>
        </td>
        <td className="py-3.5 px-3 text-xs text-slate-700 align-top">
          <div>{item.controlRecord}</div>
          <div className="mt-0.5 text-slate-500">{item.functionalPattern}</div>
        </td>
        <td className="py-3.5 px-3 text-xs whitespace-nowrap align-top">
          <span
            className={
              item.reuseScope === 'Enterprise-wide'
                ? 'text-emerald-700 font-semibold'
                : item.reuseScope === 'Multi-product Lending'
                ? 'text-amber-700 font-medium'
                : 'text-slate-600 font-medium'
            }
          >
            {item.reuseScope}
          </span>
        </td>
        <td className="py-3.5 px-3 text-xs text-slate-600 align-top max-w-xs">
          {item.auAlignment}
        </td>
      </tr>
      {expanded && (
        <tr className="bg-slate-50/70">
          <td />
          <td colSpan={5} className="py-4 px-3 pr-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="md:col-span-2 space-y-2.5">
                <div>
                  <p className="font-semibold text-slate-700">Role in Eric Home</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">{item.roleInEricHome}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">
                    REST API Template ({item.actionTerm} · {item.httpMethod})
                  </p>
                  <p className="mt-0.5 font-mono text-[#C80000] break-all">
                    {item.restUriTemplate}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">Behavior Qualifiers (BQs)</p>
                  <p className="mt-0.5 text-slate-600">
                    {item.behaviorQualifiers.join(' · ')}
                  </p>
                </div>
              </div>
              <div className="space-y-2.5">
                <div>
                  <p className="font-semibold text-slate-700">Eric Home Component(s)</p>
                  <p className="mt-0.5 text-slate-600">
                    {item.mappedComponents.join(' · ')}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">Mapped Capability IDs</p>
                  <p className="mt-0.5 font-mono text-slate-600">
                    {item.mappedCapabilities.join(' · ')}
                  </p>
                </div>
                {item.versionNote && (
                  <div>
                    <p className="font-semibold text-slate-700">Version portability</p>
                    <p className="mt-0.5 text-amber-800">{item.versionNote}</p>
                  </div>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
