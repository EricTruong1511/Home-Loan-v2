import { useMemo, useState } from 'react';
import { ArrowRight, CheckSquare, Copy, Download, Printer, Square } from 'lucide-react';
import {
  BOARD_SIGN_OFF_CHARTER,
  COMMERCIAL_EVALUATION_CRITERIA,
  DELOITTE_BENCHMARK_MATRIX,
  DeloitteBenchmarkDimension,
  ENTERPRISE_VALUE_MAP,
  ESG_PILLAR_INITIATIVES,
  EXECUTIVE_SCQA,
  generateExecutiveProposalMarkdown,
  INTERNATIONAL_STANDARDS_MATRIX,
  InternationalStandardItem,
  PROPOSAL_DOC_CONTROL,
  PROPOSAL_VOLUMES,
  SCOPE_BOUNDARIES,
  STAGE_GATE_RELEASES,
  ValueMapLever,
} from '../data/executiveProposalData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { NavSection } from '../types/loan';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface ExecutiveProposalViewProps {
  onNotify: (message: string) => void;
  onNavigate: (section: NavSection) => void;
}

type ProposalTab = 'brief' | 'deloitte' | 'valuemap' | 'standards' | 'governance';

function getMaturityClass(status: DeloitteBenchmarkDimension['maturityStatus']): string {
  if (status === 'Exceeds Standard') return 'text-[#26890D] font-semibold';
  if (status === 'Upgraded v2.0') return 'text-brand-text font-semibold';
  return 'text-slate-700 font-semibold';
}

function getComplianceClass(level: InternationalStandardItem['complianceLevel']): string {
  if (level === 'Adopted') return 'text-[#26890D] font-semibold';
  if (level === 'Designed — Phase 1–2') return 'text-[#0B0E11] font-semibold';
  return 'text-[#B45309] font-semibold';
}

export function ExecutiveProposalView({ onNotify, onNavigate }: ExecutiveProposalViewProps) {
  const [activeTab, setActiveTab] = useState<ProposalTab>('brief');
  const [valuePillarFilter, setValuePillarFilter] = useState<'All' | ValueMapLever['pillar']>('All');
  const [stdDomainFilter, setStdDomainFilter] = useState<'All' | InternationalStandardItem['domain']>('All');
  const [benchmarkFilter, setBenchmarkFilter] = useState<
    'All' | DeloitteBenchmarkDimension['maturityStatus']
  >('All');
  const [endorsedRoles, setEndorsedRoles] = useState<Record<string, boolean>>({
    'SIG-06': true,
  });

  const filteredValueLevers = useMemo(() => {
    if (valuePillarFilter === 'All') return ENTERPRISE_VALUE_MAP;
    return ENTERPRISE_VALUE_MAP.filter((v) => v.pillar === valuePillarFilter);
  }, [valuePillarFilter]);

  const filteredStandards = useMemo(() => {
    if (stdDomainFilter === 'All') return INTERNATIONAL_STANDARDS_MATRIX;
    return INTERNATIONAL_STANDARDS_MATRIX.filter((s) => s.domain === stdDomainFilter);
  }, [stdDomainFilter]);

  const filteredBenchmark = useMemo(() => {
    if (benchmarkFilter === 'All') return DELOITTE_BENCHMARK_MATRIX;
    return DELOITTE_BENCHMARK_MATRIX.filter((d) => d.maturityStatus === benchmarkFilter);
  }, [benchmarkFilter]);

  const endorsedCount = useMemo(
    () => BOARD_SIGN_OFF_CHARTER.filter((r) => endorsedRoles[r.id]).length,
    [endorsedRoles]
  );

  const toggleEndorsement = (id: string) => {
    setEndorsedRoles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateExecutiveProposalMarkdown());
    onNotify(
      ok
        ? 'Executive Proposal Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('executive-proposal.md', generateExecutiveProposalMarkdown());
    onNotify('Downloaded executive-proposal.md');
  };

  const handlePrintBoardPack = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Executive Proposal Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-mono font-semibold text-slate-700">
              {PROPOSAL_DOC_CONTROL.proposalRef}
            </span>
            <span aria-hidden="true">·</span>
            <span>{PROPOSAL_DOC_CONTROL.classification}</span>
            <span aria-hidden="true">·</span>
            <span>Deloitte EVD Benchmarked</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Executive Project Proposal &amp; Board Brief
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            International-standard investment charter for the Eric Home Australian Digital Mortgage
            Platform — uniting Deloitte Enterprise Value Delivery governance, TOGAF 10 / BIAN 9.0 /
            ISO 20022 standards, ESG lending, and stage-gated capital controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={handlePrintBoardPack}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Board Brief
          </button>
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

      {/* Board Investment Headline Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Board proposal KPIs">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Stage-Gated Funding Ask</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">$11.80M</p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            5 investment gates (M1–M12) · 15% reserve
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Base-Case 3-Year Value</p>
          <p className="mt-2 text-2xl font-bold font-mono text-[#26890D] tabular-nums">
            $19.2M NPV
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            44% IRR · 19-month payback (10% WACC)
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Deloitte Benchmark Parity</p>
          <p className="mt-2 text-2xl font-bold font-mono text-brand-text tabular-nums">10 / 10</p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            4 exceeds standard · 6 upgraded to v2.0
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">International Standards</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">10 Global</p>
          <p className="mt-1 text-xs text-slate-600">
            TOGAF 10 · BIAN 9.0 · ISO 20022 · ISO 42001
          </p>
        </div>
      </section>

      {/* Primary Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          {(
            [
              { id: 'brief', label: 'Executive Brief (SCQA)' },
              { id: 'deloitte', label: 'Deloitte Benchmark (10)' },
              { id: 'valuemap', label: 'Value Map & ESG' },
              { id: 'standards', label: 'International Standards (10)' },
              { id: 'governance', label: 'Stage-Gates & Commercial' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500">19-Document Program Dossier · FY27–FY29</p>
      </div>

      {/* TAB 1: EXECUTIVE BRIEF (SCQA), DOSSIER INDEX & BOARD SIGN-OFF */}
      {activeTab === 'brief' && (
        <div className="space-y-6">
          {/* Document Control Strip */}
          <section className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              Proposal Control &amp; Mandate Metadata
            </h2>
            <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 text-xs">
              <div>
                <dt className="text-slate-500 font-medium">Prepared For</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {PROPOSAL_DOC_CONTROL.preparedFor}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 font-medium">Prepared By</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {PROPOSAL_DOC_CONTROL.preparedBy}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 font-medium">Advisory Benchmark</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {PROPOSAL_DOC_CONTROL.benchmarkStandard}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 font-medium">Investment Horizon</dt>
                <dd className="mt-0.5 text-slate-800">{PROPOSAL_DOC_CONTROL.horizon}</dd>
              </div>
              <div>
                <dt className="text-slate-500 font-medium">Regulatory Jurisdiction</dt>
                <dd className="mt-0.5 text-slate-800">
                  {PROPOSAL_DOC_CONTROL.regulatoryJurisdiction}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 font-medium">Document Version</dt>
                <dd className="mt-0.5 font-mono text-slate-800">{PROPOSAL_DOC_CONTROL.version}</dd>
              </div>
            </dl>
          </section>

          {/* SCQA Narrative Grid */}
          <section className="space-y-3" aria-label="Executive SCQA Narrative">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base font-bold text-slate-900">
                01. Executive Narrative (SCQA Consulting Structure)
              </h2>
              <span className="text-xs text-slate-500">
                Situation · Complication · Question · Resolution
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {EXECUTIVE_SCQA.map((block) => (
                <article
                  key={block.step}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-500">
                        {block.step}. {block.label}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-brand-text tabular-nums">
                        {block.evidenceMetric}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {block.headline}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{block.narrative}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">Supporting evidence</span>
                    <button
                      type="button"
                      onClick={() => onNavigate(block.linkedDoc)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:text-brand-text whitespace-nowrap cursor-pointer"
                    >
                      Open {block.linkedDocLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 3-Volume Supporting Dossier Directory */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  02. Complete 3-Volume Proposal Dossier (18 Supporting Artifacts)
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Structured to Big-4 Board pack conventions. Click any document to inspect live
                  data, interactive models, or export Markdown.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('journey')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:text-brand-text whitespace-nowrap shrink-0 cursor-pointer"
              >
                Launch Live 6-Stage Prototype
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Proposal Volume</th>
                    <th className="py-3 px-4 whitespace-nowrap">Document</th>
                    <th className="py-3 px-4">Role in Investment Decision</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap print:hidden">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {PROPOSAL_VOLUMES.map((doc) => (
                    <tr key={doc.docId} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{doc.volume}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{doc.title}</div>
                        <div className="font-mono text-[11px] text-slate-400">{doc.fileName}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{doc.roleInProposal}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap print:hidden">
                        <button
                          type="button"
                          onClick={() => onNavigate(doc.docId)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-brand-text cursor-pointer"
                        >
                          Open
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Interactive Board Resolution & Executive Sign-Off Charter */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  03. Board Resolution &amp; Executive Sign-Off Charter
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Formal Gate 0 approval matrix mapped to Financial Accountability Regime (FAR
                  REG-23). Track committee endorsements live during review sessions.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                {endorsedCount} / {BOARD_SIGN_OFF_CHARTER.length} Endorsed
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Signatory Role</th>
                    <th className="py-3 px-4 whitespace-nowrap">Accountability Area</th>
                    <th className="py-3 px-4">Resolution Scope</th>
                    <th className="py-3 px-4 whitespace-nowrap">FAR Ref</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {BOARD_SIGN_OFF_CHARTER.map((sig) => {
                    const checked = Boolean(endorsedRoles[sig.id]);
                    return (
                      <tr key={sig.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                          {sig.role}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {sig.accountabilityArea}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 max-w-md">{sig.decisionScope}</td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {sig.farReference}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleEndorsement(sig.id)}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                              checked
                                ? 'text-[#26890D]'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                            {checked ? 'Endorsed' : 'Pending Sign-Off'}
                          </button>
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

      {/* TAB 2: DELOITTE PROPOSAL STANDARD BENCHMARK */}
      {activeTab === 'deloitte' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(['All', 'Upgraded v2.0', 'Exceeds Standard'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setBenchmarkFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    benchmarkFilter === status
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status === 'All' ? 'All 10 Dimensions' : status}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {filteredBenchmark.length} of {DELOITTE_BENCHMARK_MATRIX.length} Deloitte
              proposal dimensions
            </p>
          </div>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Deloitte Tier-1 Banking Proposal Benchmark Audit
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Side-by-side comparison against Deloitte Enterprise Value Delivery (EVD) and global
                core banking transformation RFP standards — highlighting gaps closed in v2.0 and
                areas where Eric Home exceeds standard consulting decks.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID</th>
                    <th className="py-3 px-4">Proposal Dimension</th>
                    <th className="py-3 px-4">Deloitte Tier-1 Standard</th>
                    <th className="py-3 px-4">Prior Baseline (17 Docs)</th>
                    <th className="py-3 px-4">Eric Home International Standard (v2.0)</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredBenchmark.map((row) => (
                    <tr key={row.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-4 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                        {row.id}
                      </td>
                      <td className="py-4 px-4 min-w-[170px]">
                        <div className="font-semibold text-slate-900">{row.dimension}</div>
                        <button
                          type="button"
                          onClick={() => onNavigate(row.linkedDoc)}
                          className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-brand-text hover:underline cursor-pointer"
                        >
                          {row.artifactRefs}
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                      <td className="py-4 px-4 text-slate-600 leading-relaxed max-w-xs">
                        {row.deloitteStandard}
                      </td>
                      <td className="py-4 px-4 text-slate-500 leading-relaxed max-w-xs">
                        {row.ericHomeBaseline}
                      </td>
                      <td className="py-4 px-4 text-slate-800 leading-relaxed max-w-xs font-medium">
                        {row.internationalUpgrade}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className={getMaturityClass(row.maturityStatus)}>
                          {row.maturityStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: ENTERPRISE VALUE MAP & SUSTAINABLE FINANCE (ESG) */}
      {activeTab === 'valuemap' && (
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {(
                  [
                    'All',
                    'Revenue Growth',
                    'Operating Margin',
                    'Capital & Asset Efficiency',
                    'Risk, ESG & Resilience',
                  ] as const
                ).map((pillar) => (
                  <button
                    key={pillar}
                    type="button"
                    onClick={() => setValuePillarFilter(pillar)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      valuePillarFilter === pillar
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {pillar === 'All' ? 'All 4 Value Pillars' : pillar}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                Reconciled to Base Case: $28.4M cumulative 3-yr net benefit · $19.2M NPV
              </p>
            </div>

            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-slate-200">
                <h2 className="text-base font-bold text-slate-900">
                  Deloitte Enterprise Value Map — Benefits Realization Ledger
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Every quantified value lever is assigned to a statutory FAR Accountable Executive
                  with an auditable verification ledger.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4 whitespace-nowrap">ID</th>
                      <th className="py-3 px-4 whitespace-nowrap">Value Pillar</th>
                      <th className="py-3 px-4">Value Lever</th>
                      <th className="py-3 px-4">Baseline → Target</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">3-Year Value</th>
                      <th className="py-3 px-4 whitespace-nowrap">Accountable Owner</th>
                      <th className="py-3 px-4">Audit Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                    {filteredValueLevers.map((v) => (
                      <tr key={v.id} className="align-top hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                          {v.id}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{v.pillar}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-xs">
                          <button
                            type="button"
                            onClick={() => onNavigate(v.linkedDoc)}
                            className="text-left hover:text-brand-text transition-colors cursor-pointer"
                          >
                            {v.lever}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          <div>{v.baseline}</div>
                          <div className="font-semibold text-slate-900 mt-0.5">→ {v.target}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#26890D] whitespace-nowrap">
                          {v.threeYearValueAudM}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {v.ownerFar}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{v.verificationSource}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Sustainable Finance & ESG Mortgage Pillar */}
          <section className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Sustainable Finance &amp; ESG Mortgage Pillar
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Aligns Eric Home with international green lending, ISSB IFRS S2 / APRA CPG 229
                climate disclosure, inclusive social access, and ISO/IEC 42001 responsible AI.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {ESG_PILLAR_INITIATIVES.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-500">
                        {item.id} · {item.pillar}
                      </span>
                      <span className="text-[11px] font-medium text-[#26890D]">
                        {item.globalFramework}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{item.initiative}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.measurableTarget}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Implementation hook: </span>
                    {item.implementationHook}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: INTERNATIONAL STANDARDS & ARCHITECTURE COMPLIANCE */}
      {activeTab === 'standards' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(
                [
                  'All',
                  'Architecture',
                  'Messaging & Data',
                  'Security & Privacy',
                  'AI & ESG',
                  'Capital & Delivery',
                ] as const
              ).map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setStdDomainFilter(dom)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    stdDomainFilter === dom
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {dom === 'All' ? 'All 10 Standards' : dom}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {filteredStandards.length} of {INTERNATIONAL_STANDARDS_MATRIX.length} global
              standards
            </p>
          </div>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                International Banking, Security, AI &amp; Delivery Standards Matrix
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Maps every global enterprise standard adopted across Eric Home’s architecture, data
                exchange, cybersecurity, ESG, and project delivery methodology.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID</th>
                    <th className="py-3 px-4">International Standard</th>
                    <th className="py-3 px-4 whitespace-nowrap">Domain</th>
                    <th className="py-3 px-4">Implementation in Eric Home</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4">Audit Artifact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredStandards.map((std) => (
                    <tr key={std.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-4 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                        {std.id}
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-900 min-w-[200px]">
                        {std.standard}
                      </td>
                      <td className="py-4 px-4 text-slate-600 whitespace-nowrap">{std.domain}</td>
                      <td className="py-4 px-4 text-slate-600 leading-relaxed max-w-md">
                        {std.scopeInEricHome}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className={getComplianceClass(std.complianceLevel)}>
                          {std.complianceLevel}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => onNavigate(std.linkedDoc)}
                          className="inline-flex items-center gap-1 text-left font-medium text-brand-text hover:underline cursor-pointer"
                        >
                          {std.auditEvidence}
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: STAGE-GATES, COMMERCIAL RFP RUBRIC & SCOPE BOUNDARIES */}
      {activeTab === 'governance' && (
        <div className="space-y-6">
          {/* Stage-Gate Funding Release Bar + Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Stage-Gate Capital Governance (Gate 0 – Gate 4 · $11.80M Total)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Capital is never released as an unconditional lump sum. Each tranche requires
                verified Go/No-Go exit evidence before SteerCo / Board authorization.
              </p>

              {/* Visual Tranche Allocation Strip */}
              <div className="mt-4 space-y-2">
                <div className="h-6 w-full flex rounded-md overflow-hidden border border-[#E2E6EC] text-[10px] font-mono font-semibold">
                  {STAGE_GATE_RELEASES.map((g, idx) => {
                    const widthPct = (g.trancheAudM / 11.8) * 100;
                    const bgClasses = [
                      'bg-[#8894A4] text-white',
                      'bg-[#2B323C] text-white',
                      'bg-brand text-brand-on',
                      'bg-[#0B0E11] text-white',
                      'bg-[#DCE1E8] text-[#0B0E11]',
                    ];
                    return (
                      <div
                        key={g.gate}
                        title={`${g.gate}: $${g.trancheAudM.toFixed(2)}M (${g.phase})`}
                        className={`${bgClasses[idx]} flex items-center justify-center border-l first:border-l-0 border-white/25 overflow-hidden`}
                        style={{ width: `${widthPct}%` }}
                      >
                        {g.gate} · ${g.trancheAudM.toFixed(2)}M
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Gate</th>
                    <th className="py-3 px-4">Delivery Phase &amp; Window</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Tranche</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Cumulative</th>
                    <th className="py-3 px-4 whitespace-nowrap">Approval Authority</th>
                    <th className="py-3 px-4">Mandatory Go/No-Go Exit Criteria</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                  {STAGE_GATE_RELEASES.map((g) => (
                    <tr key={g.gate} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {g.gate}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{g.phase}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{g.timing}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-brand-text whitespace-nowrap">
                        ${g.trancheAudM.toFixed(2)}M
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-800 whitespace-nowrap">
                        ${g.cumulativeAudM.toFixed(2)}M
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {g.approvalAuthority}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 leading-relaxed max-w-md">
                        {g.mandatoryExitCriteria}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Vendor & SI RFP Commercial Rubric */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Commercial Contracting &amp; SI / Vendor RFP Evaluation Rubric
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Standardized 100% weighted procurement scorecard enforcing outcome-based milestones,
                15% SLA holdbacks, AU data sovereignty, and zero vendor lock-in.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID</th>
                    <th className="py-3 px-4">Evaluation Criterion</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Weight</th>
                    <th className="py-3 px-4">Scoring Focus</th>
                    <th className="py-3 px-4">Mandatory Contract Guardrail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                  {COMMERCIAL_EVALUATION_CRITERIA.map((c) => (
                    <tr key={c.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                        {c.id}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-xs">
                        {c.category}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-brand-text whitespace-nowrap">
                        {c.weightPct}%
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 leading-relaxed max-w-sm">
                        {c.evaluationFocus}
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 leading-relaxed max-w-xs font-medium">
                        {c.contractGuardrail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Explicit Scope Boundaries */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Explicit Scope Boundaries (In-Scope vs. Non-Goals)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Protects schedule certainty and capital discipline by defining exact FY27 release
                boundaries upfront.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Domain</th>
                    <th className="py-3 px-4">In-Scope (FY27 Release)</th>
                    <th className="py-3 px-4">Explicitly Out-of-Scope</th>
                    <th className="py-3 px-4">Strategic Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {SCOPE_BOUNDARIES.map((sb) => (
                    <tr key={sb.domain} className="align-top hover:bg-slate-50/70">
                      <td className="py-4 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {sb.domain}
                      </td>
                      <td className="py-4 px-4 text-slate-700 leading-relaxed max-w-sm">
                        {sb.inScope}
                      </td>
                      <td className="py-4 px-4 text-slate-500 leading-relaxed max-w-sm">
                        {sb.outOfScope}
                      </td>
                      <td className="py-4 px-4 text-slate-600 leading-relaxed max-w-xs">
                        {sb.rationale}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <DocumentRevisionPanel docKey="proposal" onNotify={onNotify} />
    </div>
  );
}
