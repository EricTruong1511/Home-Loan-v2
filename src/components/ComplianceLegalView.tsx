import { useMemo, useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import { ChevronDown, ChevronRight, Copy, Download, Search } from 'lucide-react';
import {
  AlignmentPriority,
  AlignmentStatus,
  BIG4_COMPLIANCE_COMPARISON,
  COMPLIANCE_REQUIREMENTS,
  ComplianceRequirement,
  FRAMEWORK_GUIDES,
  generateComplianceMarkdown,
  getAuditRiskLevel,
  HISTORICAL_BANK_ISSUES,
  ImpactedStage,
  ObligationClass,
  PRODUCTION_RESIDUAL_RISKS,
  PROTOTYPE_ALIGNMENT_AUDIT,
  REGULATOR_GROUPS,
  REGULATORY_TIMELINE,
  RegulatorGroup,
} from '../data/complianceData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';

interface ComplianceLegalViewProps {
  onNotify: (message: string) => void;
}

const OBLIGATION_CLASSES: Array<'All' | ObligationClass> = [
  'All',
  'Mandatory Law',
  'Prudential Standard',
  'Industry Code',
  'Governance Standard',
];

const IMPACTED_STAGES: Array<'All' | ImpactedStage> = [
  'All',
  'Capture',
  'Origination',
  'Fulfillment',
  'Ongoing Servicing',
];

function getStatusClass(status: ComplianceRequirement['prototypeStatus']): string {
  if (status === 'Demonstrated') return 'text-emerald-700 font-semibold';
  if (status === 'Partial') return 'text-amber-700 font-semibold';
  return 'text-slate-600 font-medium';
}

export function ComplianceLegalView({ onNotify }: ComplianceLegalViewProps) {
  const [activeTab, setActiveTab] = useState<'register' | 'audit' | 'alignment' | 'big4' | 'cases' | 'timeline'>('register');
  const [auditViewFilter, setAuditViewFilter] = useState<'all' | 'supported' | 'unsupported' | 'high_risk'>('all');
  const [alignFilter, setAlignFilter] = useState<'All' | AlignmentStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | AlignmentPriority>('All');
  const [search, setSearch] = useState('');
  const [selectedRegulator, setSelectedRegulator] = useState<'All' | RegulatorGroup>('All');
  const [selectedClass, setSelectedClass] = useState<'All' | ObligationClass>('All');
  const [selectedStage, setSelectedStage] = useState<'All' | ImpactedStage>('All');
  const [expandedId, setExpandedId] = useState<string | null>(
    COMPLIANCE_REQUIREMENTS[0]?.id ?? null
  );

  const counts = useMemo(
    () => ({
      total: COMPLIANCE_REQUIREMENTS.length,
      mandatory: COMPLIANCE_REQUIREMENTS.filter((r) => r.obligationClass === 'Mandatory Law')
        .length,
      demonstrated: COMPLIANCE_REQUIREMENTS.filter(
        (r) => r.prototypeStatus === 'Demonstrated'
      ).length,
      targetBuild: COMPLIANCE_REQUIREMENTS.filter(
        (r) => r.prototypeStatus === 'Target Build'
      ).length,
    }),
    []
  );

  const alignmentCounts = useMemo(
    () => ({
      aligned: PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Aligned').length,
      partial: PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Partial').length,
      gap: PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Gap').length,
      p0: PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.priority === 'P0').length,
      scorePct: Math.round(
        ((PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Aligned').length +
          PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Partial').length * 0.5) /
          PROTOTYPE_ALIGNMENT_AUDIT.length) *
          100
      ),
    }),
    []
  );

  const auditSummary = useMemo(() => {
    const riskRank = { Critical: 0, High: 1, Medium: 2, Low: 3 } as const;
    const supported = PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.alignment === 'Aligned');
    const unsupported = PROTOTYPE_ALIGNMENT_AUDIT
      .filter((a) => a.alignment !== 'Aligned')
      .map((item) => ({ item, risk: getAuditRiskLevel(item) }))
      .sort((a, b) => riskRank[a.risk] - riskRank[b.risk]);
    const highOrCritical = unsupported.filter((u) => u.risk === 'Critical' || u.risk === 'High').length;
    const criticalCount = unsupported.filter((u) => u.risk === 'Critical').length;
    return {
      supported,
      unsupported,
      highOrCritical,
      criticalCount,
      posture:
        unsupported.length === 0
          ? 'Proto Complete'
          : criticalCount > 0
          ? 'Elevated'
          : highOrCritical > 0
          ? 'Moderate'
          : 'Controlled',
    };
  }, []);

  const filteredAlignment = useMemo(
    () =>
      PROTOTYPE_ALIGNMENT_AUDIT.filter((item) => {
        if (alignFilter !== 'All' && item.alignment !== alignFilter) return false;
        if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;
        return true;
      }),
    [alignFilter, priorityFilter]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return COMPLIANCE_REQUIREMENTS.filter((item) => {
      if (selectedRegulator !== 'All' && item.regulator !== selectedRegulator) return false;
      if (selectedClass !== 'All' && item.obligationClass !== selectedClass) return false;
      if (selectedStage !== 'All' && !item.stages.includes(selectedStage)) return false;
      if (!query) return true;
      return (
        item.id.toLowerCase().includes(query) ||
        item.regulator.toLowerCase().includes(query) ||
        item.statuteRef.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.requirement.toLowerCase().includes(query) ||
        item.systemControl.toLowerCase().includes(query) ||
        item.owner.toLowerCase().includes(query)
      );
    });
  }, [search, selectedRegulator, selectedClass, selectedStage]);

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateComplianceMarkdown());
    onNotify(
      ok
        ? 'Compliance & Legal Register Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('compliance-and-legal.md', generateComplianceMarkdown());
    onNotify('Downloaded compliance-and-legal.md');
  };

  const hasFilters =
    search.trim() !== '' ||
    selectedRegulator !== 'All' ||
    selectedClass !== 'All' ||
    selectedStage !== 'All';

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Compliance &amp; Legal Register
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Australian regulatory obligations across APRA, ASIC/NCCP, Banking Code 2025, AUSTRAC
            AML/CTF Tranche 2, Privacy/ADM &amp; CDR, Scams Prevention &amp; CoP, PEXA, and AI
            Governance — benchmarked against public Big 4 bank practices.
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

      {/* Summary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Compliance summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total requirements</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{counts.total}</p>
          <p className="mt-1 text-xs text-slate-500">{REGULATOR_GROUPS.length} regulatory frameworks</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Mandatory laws</p>
          <p className="mt-2 text-2xl font-bold text-[#C80000] tabular-nums">
            {counts.mandatory}
          </p>
          <p className="mt-1 text-xs text-slate-500">Statutory obligations</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Demonstrated</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {counts.demonstrated}
          </p>
          <p className="mt-1 text-xs text-slate-500">Shown in interactive prototype</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Target build</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {counts.targetBuild}
          </p>
          <p className="mt-1 text-xs text-slate-500">Production platform controls</p>
        </div>
      </section>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(
          [
            { id: 'register', label: `Obligations Register (${counts.total})` },
            { id: 'audit', label: `Audit (${auditSummary.supported.length}/${counts.total})` },
            { id: 'alignment', label: `Prototype Alignment (${alignmentCounts.scorePct}%)` },
            { id: 'big4', label: `Big 4 AU Bank Matrix (${BIG4_COMPLIANCE_COMPARISON.length})` },
            { id: 'cases', label: `Historical Issues (${HISTORICAL_BANK_ISSUES.length})` },
            { id: 'timeline', label: `2024–2027 Timeline (${REGULATORY_TIMELINE.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'register' && (
        <>
          {/* Filters Surface */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search statute, obligation, control, or owner (e.g. FAR, ADM, SPF, CoP, s.72, DTI)..."
                  className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value as 'All' | ObligationClass)}
                  aria-label="Filter by obligation class"
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
                >
                  {OBLIGATION_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls === 'All' ? 'All classes' : cls}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value as 'All' | ImpactedStage)}
                  aria-label="Filter by origination stage"
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
                >
                  {IMPACTED_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage === 'All' ? 'All stages' : stage}
                    </option>
                  ))}
                </select>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setSelectedRegulator('All');
                      setSelectedClass('All');
                      setSelectedStage('All');
                    }}
                    className="px-3 py-2 text-xs font-medium text-[#C80000] hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', ...REGULATOR_GROUPS] as Array<'All' | RegulatorGroup>).map((reg) => {
                  const active = selectedRegulator === reg;
                  return (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setSelectedRegulator(reg)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#C80000] text-white border-[#C80000]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {reg === 'All' ? 'All frameworks' : reg}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 tabular-nums shrink-0">
                Showing {filtered.length} of {COMPLIANCE_REQUIREMENTS.length}
              </p>
            </div>

            {selectedRegulator === 'All' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100">
                {FRAMEWORK_GUIDES.map((fg) => (
                  <button
                    key={fg.regulator}
                    type="button"
                    onClick={() => setSelectedRegulator(fg.regulator)}
                    className="text-left p-3 rounded-lg bg-slate-50/80 border border-slate-200/80 hover:border-[#C80000]/40 hover:bg-red-50/20 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-slate-900">{fg.regulator}</p>
                    <p className="mt-1 text-[11px] text-slate-600 leading-snug">{fg.summary}</p>
                  </button>
                ))}
              </div>
            ) : (
              (() => {
                const guide = FRAMEWORK_GUIDES.find((g) => g.regulator === selectedRegulator);
                if (!guide) return null;
                return (
                  <div className="p-3.5 rounded-lg bg-red-50/40 border border-red-100 text-xs">
                    <p className="font-semibold text-slate-900">
                      {guide.regulator} — <span className="font-normal text-slate-600">{guide.fullName}</span>
                    </p>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {guide.summary} {guide.whyItMatters}
                    </p>
                  </div>
                );
              })()
            )}
          </section>

          {/* Expandable Compliance Matrix */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 pl-4 pr-2 w-8" aria-label="Expand" />
                    <th className="py-3 px-3 whitespace-nowrap">ID</th>
                    <th className="py-3 px-3">Requirement &amp; statute reference</th>
                    <th className="py-3 px-3 whitespace-nowrap">Class</th>
                    <th className="py-3 px-3">Impacted stages</th>
                    <th className="py-3 px-3 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 px-4 text-center text-sm text-slate-500">
                        No compliance obligations match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => {
                      const isExpanded = expandedId === item.id;
                      return (
                        <ComplianceRow
                          key={item.id}
                          item={item}
                          expanded={isExpanded}
                          onToggle={() => setExpandedId(isExpanded ? null : item.id)}
                        />
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'audit' && (
        <div className="space-y-5">
          {/* Audit KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Supported in Prototype</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {auditSummary.supported.length}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Controls active &amp; verifiable</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Not Yet Fully Supported</p>
              <p className="mt-1.5 text-2xl font-bold text-[#C80000] tabular-nums">
                {auditSummary.unsupported.length}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {alignmentCounts.partial} Partial · {alignmentCounts.gap} Missing
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">High / Critical Risk</p>
              <p className="mt-1.5 text-2xl font-bold text-amber-700 tabular-nums">
                {auditSummary.highOrCritical}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Require pre-launch remediation</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Residual Risk Posture</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">
                {auditSummary.posture}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Pre-production prototype audit</p>
            </div>
          </div>

          {/* Audit View Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${counts.total})` },
                { id: 'supported', label: `Supported (${auditSummary.supported.length})` },
                { id: 'unsupported', label: `Not Fully Supported (${auditSummary.unsupported.length})` },
                { id: 'high_risk', label: `High / Critical Risk (${auditSummary.highOrCritical})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAuditViewFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  auditViewFilter === f.id
                    ? 'bg-[#C80000] text-white border-[#C80000]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Supported Compliance & Legal Functions */}
          {(auditViewFilter === 'all' || auditViewFilter === 'supported') && (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-emerald-50/50">
                <h2 className="text-sm font-semibold text-emerald-950">
                  Supported Compliance &amp; Legal Functions ({auditSummary.supported.length})
                </h2>
                <p className="mt-0.5 text-xs text-emerald-900/80">
                  Australian obligations actively demonstrated inside the Eric Home prototype.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                      <th className="py-2.5 px-4 whitespace-nowrap">ID &amp; Obligation</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Framework</th>
                      <th className="py-2.5 px-3 min-w-[180px]">Prototype Function</th>
                      <th className="py-2.5 px-3 min-w-[240px]">How It Is Supported</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Residual Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditSummary.supported.map((a) => {
                      const reg = COMPLIANCE_REQUIREMENTS.find((r) => r.id === a.regId);
                      return (
                        <tr key={a.regId} className="hover:bg-slate-50/60 align-top">
                          <td className="py-3 px-4 min-w-[190px]">
                            <div className="font-mono font-semibold text-slate-800">{a.regId}</div>
                            <div className="font-medium text-slate-900 mt-0.5">{reg?.title}</div>
                          </td>
                          <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{reg?.regulator}</td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-700">{a.prototypeWhere}</td>
                          <td className="py-3 px-3 text-slate-700 leading-relaxed">{a.currentFinding}</td>
                          <td className="py-3 px-4 whitespace-nowrap font-semibold text-emerald-700">
                            Low · Controlled
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Not Fully Supported & Risk View */}
          {auditViewFilter !== 'supported' && (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-red-50/40">
                <h2 className="text-sm font-semibold text-slate-900">
                  Not Fully Supported in Prototype &amp; Risk View (
                  {auditViewFilter === 'high_risk'
                    ? auditSummary.highOrCritical
                    : auditSummary.unsupported.length}
                  )
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Partial and missing obligations ranked by regulatory risk, showing real-world exposure and required mitigation before launch.
                </p>
              </div>
              {auditSummary.unsupported.length === 0 ? (
                <div className="px-5 py-6 text-xs text-emerald-900 bg-emerald-50/40">
                  <strong>All 30/30 obligations now have interactive workflow support in the Eric Home prototype.</strong>{' '}
                  See the <strong>Production Residual Risks ({PRODUCTION_RESIDUAL_RISKS.length})</strong> register below for real-world legal, security, and live-integration blockers that still require completion before customer launch.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                        <th className="py-2.5 px-4 whitespace-nowrap">ID &amp; Obligation</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Support</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Risk Level</th>
                        <th className="py-2.5 px-3 min-w-[210px]">Risk Exposure / Consequence</th>
                        <th className="py-2.5 px-3 min-w-[210px]">Gap Detail</th>
                        <th className="py-2.5 px-4 min-w-[220px] text-[#C80000]">Required Mitigation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {auditSummary.unsupported
                        .filter((u) =>
                          auditViewFilter === 'high_risk'
                            ? u.risk === 'Critical' || u.risk === 'High'
                            : true
                        )
                        .map(({ item: a, risk }) => {
                          const reg = COMPLIANCE_REQUIREMENTS.find((r) => r.id === a.regId);
                          return (
                            <tr key={a.regId} className="hover:bg-slate-50/60 align-top">
                              <td className="py-3 px-4 min-w-[190px]">
                                <div className="font-mono font-semibold text-slate-800">{a.regId}</div>
                                <div className="font-medium text-slate-900 mt-0.5">{reg?.title}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{reg?.regulator}</div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span
                                  className={`font-semibold ${
                                    a.alignment === 'Gap' ? 'text-[#C80000]' : 'text-amber-700'
                                  }`}
                                >
                                  {a.alignment === 'Gap' ? 'Not Supported' : 'Partial'}
                                </span>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span
                                  className={`font-semibold ${
                                    risk === 'Critical'
                                      ? 'text-[#C80000]'
                                      : risk === 'High'
                                      ? 'text-amber-700'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  {risk}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-slate-800 leading-relaxed">
                                <span className="font-medium text-[#C80000]">{reg?.consequence}</span>
                                <div className="text-[11px] text-slate-500 mt-0.5">Owner: {reg?.owner}</div>
                              </td>
                              <td className="py-3 px-3 text-slate-700 leading-relaxed">
                                {a.currentFinding}
                              </td>
                              <td className="py-3 px-4 text-slate-900 bg-red-50/25 leading-relaxed">
                                {a.suggestedImprovement}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Production Residual Risks (Pre-Launch Blockers) */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-amber-50/60">
              <h2 className="text-sm font-semibold text-slate-900">
                Production Residual Risks — Pre-Launch Blockers ({PRODUCTION_RESIDUAL_RISKS.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                A browser prototype demonstrates workflows only. These real-world legal, security, vendor, and audit items remain open until production sign-off.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                    <th className="py-2.5 px-4 whitespace-nowrap">ID</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Risk</th>
                    <th className="py-2.5 px-3 min-w-[200px]">Area &amp; Related Regs</th>
                    <th className="py-2.5 px-3 min-w-[220px]">Why Prototype Is Not Enough</th>
                    <th className="py-2.5 px-3 min-w-[240px] text-[#C80000]">Required Before Launch</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PRODUCTION_RESIDUAL_RISKS.map((prr) => (
                    <tr key={prr.id} className="hover:bg-slate-50/60 align-top">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">
                        {prr.id}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            prr.riskLevel === 'Critical'
                              ? 'text-[#C80000]'
                              : prr.riskLevel === 'High'
                              ? 'text-amber-700'
                              : 'text-slate-700'
                          }`}
                        >
                          {prr.riskLevel}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{prr.area}</div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">{prr.relatedRegs}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700 leading-relaxed">
                        {prr.whyPrototypeIsNotEnough}
                      </td>
                      <td className="py-3 px-3 text-slate-900 bg-red-50/20 leading-relaxed">
                        {prr.requiredBeforeLaunch}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{prr.owner}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'alignment' && (
        <div className="space-y-4">
          {/* Alignment KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Weighted Readiness</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                {alignmentCounts.scorePct}%
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Aligned = 1 · Partial = 0.5</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Aligned</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {alignmentCounts.aligned}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Working in live prototype</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Partial</p>
              <p className="mt-1.5 text-2xl font-bold text-amber-700 tabular-nums">
                {alignmentCounts.partial}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Needs stronger UI/workflow gate</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Gaps (Missing)</p>
              <p className="mt-1.5 text-2xl font-bold text-[#C80000] tabular-nums">
                {alignmentCounts.gap}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">{alignmentCounts.p0} critical P0 items</p>
            </div>
          </div>

          {/* Top P0 Priority Improvements Banner */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Top Priority Improvements to Align Eric Home with AU Compliance
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Honest code audit comparing the interactive prototype directly against all 30 obligations. Start with these P0 items:
            </p>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {PROTOTYPE_ALIGNMENT_AUDIT.filter((a) => a.priority === 'P0').map((a) => {
                const reg = COMPLIANCE_REQUIREMENTS.find((r) => r.id === a.regId);
                return (
                  <div
                    key={a.regId}
                    className="p-3 rounded-lg bg-red-50/40 border border-red-100"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#C80000]">
                        {a.regId} · {a.alignment}
                      </span>
                      <span className="text-[11px] font-medium text-slate-600">{a.effort}</span>
                    </div>
                    <p className="mt-1 font-semibold text-slate-900">{reg?.title ?? a.regId}</p>
                    <p className="mt-1 text-[11px] text-slate-700 leading-snug">
                      {a.suggestedImprovement}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full 30-item Audit Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Aligned', 'Partial', 'Gap'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAlignFilter(st)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      alignFilter === st
                        ? 'bg-[#C80000] text-white border-[#C80000]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st === 'All' ? `All (${PROTOTYPE_ALIGNMENT_AUDIT.length})` : st}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as 'All' | AlignmentPriority)}
                  aria-label="Filter alignment by priority"
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
                >
                  <option value="All">All priorities</option>
                  <option value="P0">P0 — Critical</option>
                  <option value="P1">P1 — High</option>
                  <option value="P2">P2 — Medium</option>
                </select>
                <span className="text-xs text-slate-500 tabular-nums">
                  {filteredAlignment.length} shown
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID &amp; Rule</th>
                    <th className="py-3 px-3 whitespace-nowrap">Alignment</th>
                    <th className="py-3 px-3 whitespace-nowrap">Priority</th>
                    <th className="py-3 px-3 min-w-[160px]">Where in Prototype</th>
                    <th className="py-3 px-3 min-w-[220px]">Current Finding</th>
                    <th className="py-3 px-4 min-w-[250px] text-[#C80000]">Suggested Improvement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAlignment.map((a) => {
                    const reg = COMPLIANCE_REQUIREMENTS.find((r) => r.id === a.regId);
                    return (
                      <tr key={a.regId} className="hover:bg-slate-50/70 align-top">
                        <td className="py-3.5 px-4 min-w-[200px]">
                          <div className="font-mono font-semibold text-slate-800">{a.regId}</div>
                          <div className="mt-0.5 font-medium text-slate-900">{reg?.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">{reg?.regulator}</div>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`font-semibold ${
                              a.alignment === 'Aligned'
                                ? 'text-emerald-700'
                                : a.alignment === 'Partial'
                                ? 'text-amber-700'
                                : 'text-[#C80000]'
                            }`}
                          >
                            {a.alignment}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="font-mono font-semibold text-slate-800">{a.priority}</div>
                          <div className="text-[11px] text-slate-500">{a.effort}</div>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-slate-600">
                          {a.prototypeWhere}
                        </td>
                        <td className="py-3.5 px-3 text-slate-700 leading-relaxed">
                          {a.currentFinding}
                        </td>
                        <td className="py-3.5 px-4 text-slate-900 bg-red-50/25 leading-relaxed">
                          {a.suggestedImprovement}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'big4' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/60">
            <h2 className="text-sm font-semibold text-slate-900">
              Big 4 AU Bank Public Compliance Comparison
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Side-by-side comparison of public home loan compliance practices across CBA, Westpac,
              NAB, and ANZ, mapped directly to Eric Home&apos;s target product controls.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                  <th className="py-3 px-4 min-w-[180px]">Compliance Area</th>
                  <th className="py-3 px-3 min-w-[180px]">CBA (CommBank)</th>
                  <th className="py-3 px-3 min-w-[180px]">Westpac</th>
                  <th className="py-3 px-3 min-w-[180px]">NAB</th>
                  <th className="py-3 px-3 min-w-[180px]">ANZ</th>
                  <th className="py-3 px-4 min-w-[200px] text-[#C80000]">Eric Home Design</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {BIG4_COMPLIANCE_COMPARISON.map((row) => (
                  <tr key={row.area} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{row.area}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{row.frameworkRef}</div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700 leading-relaxed">{row.cba}</td>
                    <td className="py-3.5 px-3 text-slate-700 leading-relaxed">{row.westpac}</td>
                    <td className="py-3.5 px-3 text-slate-700 leading-relaxed">{row.nab}</td>
                    <td className="py-3.5 px-3 text-slate-700 leading-relaxed">{row.anz}</td>
                    <td className="py-3.5 px-4 text-slate-900 font-medium bg-red-50/30 leading-relaxed">
                      {row.ericHomeDesign}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'cases' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/60">
            <h2 className="text-sm font-semibold text-slate-900">
              Historical AU Bank Non-Compliance &amp; Enforcement Cases
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Publicly reported enforcement actions, penalties, and remediation programs across
              Australian banks (2018–2026) — mapped directly to Eric Home&apos;s preventative controls.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Bank &amp; Year</th>
                  <th className="py-3 px-3 whitespace-nowrap">Regulator / Framework</th>
                  <th className="py-3 px-3 min-w-[260px]">Historical Issue</th>
                  <th className="py-3 px-3 min-w-[180px]">Penalty / Remediation</th>
                  <th className="py-3 px-4 min-w-[220px] text-[#C80000]">Eric Home Safeguard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {HISTORICAL_BANK_ISSUES.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{c.bank}</div>
                      <div className="mt-0.5 text-[11px] font-mono text-slate-500">{c.year}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-800">{c.regulator}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{c.framework}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-slate-900">{c.title}</div>
                      <div className="mt-1 text-slate-600 leading-relaxed">{c.whatWentWrong}</div>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#C80000] leading-relaxed">
                      {c.outcome}
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 bg-red-50/25 leading-relaxed">
                      {c.ericHomeSafeguard}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'timeline' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/60">
            <h2 className="text-sm font-semibold text-slate-900">
              Key 2024–2027 Australian Regulatory Timeline
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Major effective dates shaping residential mortgage origination, privacy disclosures,
              AML/CTF Tranche 2, and scams protection.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Effective Date</th>
                  <th className="py-3 px-3 min-w-[220px]">Milestone</th>
                  <th className="py-3 px-3 whitespace-nowrap">Regulator</th>
                  <th className="py-3 px-3 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4">Operational Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {REGULATORY_TIMELINE.map((m) => (
                  <tr key={m.title} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {m.date}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-900">{m.title}</td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{m.regulator}</td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          m.status === 'Active'
                            ? 'text-emerald-700'
                            : m.status === 'Effective Dec 2026'
                            ? 'text-[#C80000]'
                            : 'text-amber-700'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">{m.impact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Legal Disclaimer */}
      <p className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-5 py-3.5 leading-relaxed">
        <strong className="text-slate-700">Governance note:</strong> This register supports product
        discovery, target architecture, and delivery planning for Eric Home using public Australian
        regulatory sources and Big 4 bank disclosures. Final statutory interpretation, Target Market
        Determinations, credit policy rules, and compliance attestations must be formally reviewed
        and approved by General Counsel and the Chief Risk Officer prior to production launch.
      </p>

      <DocumentRevisionPanel docKey="compliance" onNotify={onNotify} />
    </div>
  );
}

function ComplianceRow({
  item,
  expanded,
  onToggle,
}: {
  item: ComplianceRequirement;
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
          <div className="font-medium text-slate-900">{item.title}</div>
          <div className="mt-0.5 text-xs text-slate-500">
            {item.regulator} · {item.statuteRef}
          </div>
        </td>
        <td className="py-3.5 px-3 text-xs text-slate-700 whitespace-nowrap align-top">
          {item.obligationClass}
        </td>
        <td className="py-3.5 px-3 text-xs text-slate-600 align-top">
          {item.stages.join(' · ')}
        </td>
        <td className="py-3.5 px-3 text-xs whitespace-nowrap align-top">
          <span className={getStatusClass(item.prototypeStatus)}>{item.prototypeStatus}</span>
        </td>
      </tr>
      {expanded && (
        <tr className="bg-slate-50/70">
          <td />
          <td colSpan={5} className="py-4 px-3 pr-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-3">
                <div>
                  <p className="font-semibold text-slate-700">Obligation summary</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">{item.requirement}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">System &amp; workflow control</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">{item.systemControl}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="font-semibold text-slate-700">Audit evidence required</p>
                  <p className="mt-1 text-slate-600 leading-relaxed">{item.evidenceRequired}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="font-semibold text-slate-700">Accountable owner</p>
                    <p className="mt-0.5 text-slate-600">{item.owner}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700">Non-compliance impact</p>
                    <p className="mt-0.5 text-[#C80000]">{item.consequence}</p>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
