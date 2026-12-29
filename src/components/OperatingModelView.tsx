import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import {
  BAU_TEAM_SIZING,
  CREDIT_DLA_TIERS,
  FAR_ACCOUNTABLE_OFFICERS,
  generateOperatingModelMarkdown,
  GOVERNANCE_FORUMS,
  RACI_MATRIX,
  TOM_AS_OF,
} from '../data/operatingModelData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface OperatingModelViewProps {
  onNotify: (message: string) => void;
}

type TomTab = 'governance' | 'dla' | 'raci' | 'sizing';

function raciClass(val: 'R' | 'A' | 'C' | 'I'): string {
  if (val === 'A') return 'text-brand-text font-bold';
  if (val === 'R') return 'text-slate-900 font-semibold';
  if (val === 'C') return 'text-amber-700 font-medium';
  return 'text-slate-400';
}

export function OperatingModelView({ onNotify }: OperatingModelViewProps) {
  const [activeTab, setActiveTab] = useState<TomTab>('governance');

  const totalP1 = BAU_TEAM_SIZING.reduce((s, r) => s + r.phase1Fte, 0);
  const totalP2 = BAU_TEAM_SIZING.reduce((s, r) => s + r.phase2Fte, 0);
  const totalP3 = BAU_TEAM_SIZING.reduce((s, r) => s + r.phase3Fte, 0);

  const handleCopy = async () => {
    const ok = await copyMarkdownText(generateOperatingModelMarkdown());
    onNotify(
      ok
        ? 'Target Operating Model Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownload = () => {
    downloadMarkdownFile('operating-model-and-governance.md', generateOperatingModelMarkdown());
    onNotify('Downloaded operating-model-and-governance.md');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{TOM_AS_OF}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Target Operating Model & Governance
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Program Steering Committee charter, Financial Accountability Regime (FAR) officers, Credit Delegated Lending Authority tiers, RACI decision matrix, and BAU operations sizing.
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

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Operating model summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">FAR Accountable Roles</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {FAR_ACCOUNTABLE_OFFICERS.length} Executives
          </p>
          <p className="mt-1 text-xs text-slate-500">Aligned to REG-23 · 4 governance forums</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Credit DLA Hierarchy</p>
          <p className="mt-2 text-2xl font-bold font-mono text-brand-text tabular-nums">
            4 Tiers
          </p>
          <p className="mt-1 text-xs text-slate-500">$1M → $2M → $3.5M → Credit Committee</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">BAU Operations Ramp</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {totalP1} → {totalP3} FTE
          </p>
          <p className="mt-1 text-xs text-slate-500">MVP ({totalP1}) · Pilot ({totalP2}) · Scale ({totalP3})</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Decision Accountability</p>
          <p className="mt-2 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {RACI_MATRIX.length} RACI Gates
          </p>
          <p className="mt-1 text-xs text-slate-500">Single Accountable owner per gate</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
        {(
          [
            ['governance', 'Governance & FAR'],
            ['dla', `Credit DLA Tiers (${CREDIT_DLA_TIERS.length})`],
            ['raci', `RACI Matrix (${RACI_MATRIX.length})`],
            ['sizing', `BAU Team Sizing (${BAU_TEAM_SIZING.length})`],
          ] as [TomTab, string][]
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

      {activeTab === 'governance' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Program & Risk Governance Forums</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Forum & Chair</th>
                    <th className="px-4 py-3 font-semibold">Cadence</th>
                    <th className="px-4 py-3 font-semibold">Decision Authority</th>
                    <th className="px-5 py-3 font-semibold">Key Outputs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {GOVERNANCE_FORUMS.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{g.forum}</p>
                        <p className="text-slate-500 mt-0.5">{g.id} · Chair: {g.chair}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">{g.cadence}</td>
                      <td className="px-4 py-3.5 text-slate-700">{g.decisionAuthority}</td>
                      <td className="px-5 py-3.5 text-slate-600">{g.keyOutputs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">FAR Accountable Executives (REG-23)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Executive Role</th>
                    <th className="px-4 py-3 font-semibold">FAR Accountability Area</th>
                    <th className="px-4 py-3 font-semibold">Key Controls Owned</th>
                    <th className="px-5 py-3 font-semibold">Linked Regs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FAR_ACCOUNTABLE_OFFICERS.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">{f.executiveRole}</td>
                      <td className="px-4 py-3.5 text-slate-700">{f.farResponsibilityArea}</td>
                      <td className="px-4 py-3.5 text-slate-600">{f.keyControlsOwned}</td>
                      <td className="px-5 py-3.5 font-mono text-slate-500">{f.linkedRegs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'dla' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Credit Delegated Lending Authority (DLA) Tiers</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Tier & Role</th>
                  <th className="px-4 py-3 font-semibold">Max Exposure</th>
                  <th className="px-4 py-3 font-semibold">Max LVR</th>
                  <th className="px-4 py-3 font-semibold">DTI & Policy Scope</th>
                  <th className="px-5 py-3 font-semibold text-right">Target SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CREDIT_DLA_TIERS.map((d) => (
                  <tr key={d.tier} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{d.tier}</p>
                      <p className="text-slate-500 mt-0.5">{d.role}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">{d.maxExposureAud}</td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-slate-700">{d.maxLvrPct}</td>
                    <td className="px-4 py-3.5 text-slate-700">{d.dtiAndPolicyScope}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-emerald-700 font-medium whitespace-nowrap">{d.slaTarget}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'raci' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Key Program & BAU Decisions (RACI)</h2>
            <p className="text-xs text-slate-500">A = Accountable · R = Responsible · C = Consulted · I = Informed</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Decision / Gate</th>
                  <th className="px-3 py-3 font-semibold text-center">PO (Eric)</th>
                  <th className="px-3 py-3 font-semibold text-center">Credit Risk</th>
                  <th className="px-3 py-3 font-semibold text-center">Tech & Arch</th>
                  <th className="px-3 py-3 font-semibold text-center">Legal & Comp</th>
                  <th className="px-3 py-3 font-semibold text-center">Ops & Sett</th>
                  <th className="px-3 py-3 font-semibold text-center">Exec Sponsor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RACI_MATRIX.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      <span className="font-mono text-slate-400 mr-2">{r.id}</span>
                      {r.decision}
                    </td>
                    <td className={`px-3 py-3 text-center font-mono ${raciClass(r.productOwner)}`}>{r.productOwner}</td>
                    <td className={`px-3 py-3 text-center font-mono ${raciClass(r.creditRisk)}`}>{r.creditRisk}</td>
                    <td className={`px-3 py-3 text-center font-mono ${raciClass(r.techArch)}`}>{r.techArch}</td>
                    <td className={`px-3 py-3 text-center font-mono ${raciClass(r.legalComp)}`}>{r.legalComp}</td>
                    <td className={`px-3 py-3 text-center font-mono ${raciClass(r.opsSettlement)}`}>{r.opsSettlement}</td>
                    <td className={`px-3 py-3 text-center font-mono ${raciClass(r.execSponsor)}`}>{r.execSponsor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'sizing' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">BAU Operations Team Sizing Across Phases</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Operations Function</th>
                  <th className="px-3 py-3 font-semibold text-right">P1 (MVP)</th>
                  <th className="px-3 py-3 font-semibold text-right">P2 (Pilot)</th>
                  <th className="px-3 py-3 font-semibold text-right">P3 (Scale)</th>
                  <th className="px-4 py-3 font-semibold">Core Responsibilities</th>
                  <th className="px-5 py-3 font-semibold">Primary SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {BAU_TEAM_SIZING.map((t) => (
                  <tr key={t.team} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{t.team}</td>
                    <td className="px-3 py-3.5 text-right font-mono tabular-nums text-slate-700">{t.phase1Fte}</td>
                    <td className="px-3 py-3.5 text-right font-mono tabular-nums text-slate-700">{t.phase2Fte}</td>
                    <td className="px-3 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">{t.phase3Fte}</td>
                    <td className="px-4 py-3.5 text-slate-600">{t.coreResponsibilities}</td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-emerald-700 whitespace-nowrap">{t.primarySla}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold">
                  <td className="px-5 py-3 text-slate-900">Total BAU FTE</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-900">{totalP1}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-900">{totalP2}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-brand-text">{totalP3}</td>
                  <td className="px-4 py-3 text-slate-600" colSpan={2}>Scales cleanly with 24–48h SLA via CDR, AI OCR & Credit Copilot</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="tom" onNotify={onNotify} />
    </div>
  );
}
