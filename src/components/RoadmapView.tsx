import { useMemo, useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import { Copy, Download } from 'lucide-react';
import {
  generateRoadmapMarkdown,
  PROGRAM_RISKS,
  ProgramRisk,
  ROADMAP_MILESTONES,
  ROADMAP_PHASES,
} from '../data/roadmapData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';

interface RoadmapViewProps {
  onNotify: (message: string) => void;
}

type RoadmapTab = 'phases' | 'milestones' | 'risks';

const PHASE_FILTERS = ['All', 'Phase 1: MVP', 'Phase 2: Pilot', 'Phase 3: Scale'] as const;
const RISK_DOMAINS: Array<'All' | ProgramRisk['domain']> = [
  'All',
  'Regulatory',
  'Integration',
  'AI / Model Risk',
  'Delivery',
  'Security',
];

function getImpactClass(impact: ProgramRisk['impact']): string {
  if (impact === 'Critical') return 'text-[#C80000] font-semibold';
  if (impact === 'High') return 'text-amber-700 font-semibold';
  return 'text-slate-700 font-medium';
}

function getMilestoneStatusClass(
  status: (typeof ROADMAP_MILESTONES)[number]['status']
): string {
  if (status === 'Complete') return 'text-emerald-700 font-semibold';
  if (status === 'In Progress') return 'text-[#C80000] font-semibold';
  return 'text-slate-600 font-medium';
}

export function RoadmapView({ onNotify }: RoadmapViewProps) {
  const [activeTab, setActiveTab] = useState<RoadmapTab>('phases');
  const [selectedPhase, setSelectedPhase] =
    useState<(typeof PHASE_FILTERS)[number]>('All');
  const [selectedRiskDomain, setSelectedRiskDomain] =
    useState<'All' | ProgramRisk['domain']>('All');
  const [selectedImpact, setSelectedImpact] = useState<'All' | ProgramRisk['impact']>('All');

  const filteredMilestones = useMemo(() => {
    if (selectedPhase === 'All') return ROADMAP_MILESTONES;
    return ROADMAP_MILESTONES.filter((m) => m.phase === selectedPhase);
  }, [selectedPhase]);

  const filteredRisks = useMemo(() => {
    return PROGRAM_RISKS.filter((risk) => {
      if (selectedRiskDomain !== 'All' && risk.domain !== selectedRiskDomain) return false;
      if (selectedImpact !== 'All' && risk.impact !== selectedImpact) return false;
      return true;
    });
  }, [selectedRiskDomain, selectedImpact]);

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateRoadmapMarkdown());
    onNotify(
      ok
        ? 'Delivery Roadmap Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('delivery-roadmap.md', generateRoadmapMarkdown());
    onNotify('Downloaded delivery-roadmap.md');
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Delivery Roadmap &amp; Risk Register
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            12-month phased program plan moving Eric Home from interactive prototype to assisted
            banker MVP, broker/CDR/AI/PEXA pilot, and national scale across all 8 states.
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

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('phases')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'phases'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phased Roadmap
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('milestones')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'milestones'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Milestones ({ROADMAP_MILESTONES.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('risks')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'risks'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Risk Register ({PROGRAM_RISKS.length})
          </button>
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          3 phases · 10 milestones · {PROGRAM_RISKS.length} tracked risks
        </p>
      </div>

      {/* Phased Roadmap View */}
      {activeTab === 'phases' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {ROADMAP_PHASES.map((phase) => (
            <article
              key={phase.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col gap-5"
            >
              <div className="pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#C80000]">{phase.phase}</span>
                  <span className="text-slate-500 tabular-nums">{phase.horizon}</span>
                </div>
                <h2 className="mt-2 text-base font-bold text-slate-900 leading-snug">
                  {phase.title}
                </h2>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{phase.objective}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700">Key deliverables</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {phase.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700">Exit gates</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {phase.exitGates.map((gate) => (
                    <li key={gate}>{gate}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto pt-4 border-t border-slate-100 space-y-2.5 text-xs">
                <div>
                  <span className="font-semibold text-slate-700">Squads: </span>
                  <span className="text-slate-600">{phase.squads.join(' · ')}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Target KPIs: </span>
                  <span className="text-emerald-700 font-medium tabular-nums">
                    {phase.targetMetrics.join(' · ')}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Milestones Table */}
      {activeTab === 'milestones' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {PHASE_FILTERS.map((phase) => {
                const active = selectedPhase === phase;
                return (
                  <button
                    key={phase}
                    type="button"
                    onClick={() => setSelectedPhase(phase)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {phase === 'All' ? 'All phases' : phase}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {filteredMilestones.length} of {ROADMAP_MILESTONES.length} milestones
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID</th>
                    <th className="py-3 px-4 whitespace-nowrap">Window</th>
                    <th className="py-3 px-4">Milestone</th>
                    <th className="py-3 px-4 whitespace-nowrap">Owner</th>
                    <th className="py-3 px-4">Key dependency</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredMilestones.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70 align-top">
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {m.id}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {m.window}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-sm font-medium text-slate-900">{m.title}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{m.phase}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {m.owner}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">{m.dependency}</td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <span className={getMilestoneStatusClass(m.status)}>{m.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Risk Register */}
      {activeTab === 'risks' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedRiskDomain}
                onChange={(e) =>
                  setSelectedRiskDomain(e.target.value as 'All' | ProgramRisk['domain'])
                }
                aria-label="Filter risks by domain"
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
              >
                {RISK_DOMAINS.map((domain) => (
                  <option key={domain} value={domain}>
                    {domain === 'All' ? 'All risk domains' : domain}
                  </option>
                ))}
              </select>

              <select
                value={selectedImpact}
                onChange={(e) =>
                  setSelectedImpact(e.target.value as 'All' | ProgramRisk['impact'])
                }
                aria-label="Filter risks by impact"
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C80000]/20 focus:border-[#C80000]"
              >
                <option value="All">All impact levels</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {filteredRisks.length} of {PROGRAM_RISKS.length} risks
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">ID</th>
                    <th className="py-3 px-4">Risk &amp; domain</th>
                    <th className="py-3 px-4 whitespace-nowrap">Rating</th>
                    <th className="py-3 px-4">Mitigation &amp; contingency</th>
                    <th className="py-3 px-4 whitespace-nowrap">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredRisks.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70 align-top">
                      <td className="py-4 px-4 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {r.id}
                      </td>
                      <td className="py-4 px-4 max-w-xs">
                        <div className="font-medium text-slate-900">{r.title}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{r.domain}</div>
                      </td>
                      <td className="py-4 px-4 text-xs whitespace-nowrap">
                        <div className={getImpactClass(r.impact)}>{r.impact} impact</div>
                        <div className="mt-0.5 text-slate-500">{r.likelihood} likelihood</div>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600 leading-relaxed max-w-md space-y-1.5">
                        <p>
                          <strong className="text-slate-700">Mitigation:</strong> {r.mitigation}
                        </p>
                        <p>
                          <strong className="text-slate-700">Contingency:</strong>{' '}
                          {r.contingency}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {r.owner}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="roadmap" onNotify={onNotify} />
    </div>
  );
}
