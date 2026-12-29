import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import {
  CUTOVER_STEPS,
  generateGoLivePlanMarkdown,
  GOLIVE_AS_OF,
  HYPERCARE_SLAS,
  PILOT_GATES,
  TEST_STREAMS,
  TRAINING_PROGRAM,
} from '../data/goLivePlanData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface GoLivePlanViewProps {
  onNotify: (message: string) => void;
}

type GoLiveTab = 'testing' | 'pilot' | 'training' | 'cutover';

export function GoLivePlanView({ onNotify }: GoLivePlanViewProps) {
  const [activeTab, setActiveTab] = useState<GoLiveTab>('testing');

  const handleCopy = async () => {
    const ok = await copyMarkdownText(generateGoLivePlanMarkdown());
    onNotify(
      ok
        ? 'Go-Live & Change Plan Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownload = () => {
    downloadMarkdownFile('go-live-and-change-plan.md', generateGoLivePlanMarkdown());
    onNotify('Downloaded go-live-and-change-plan.md');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{GOLIVE_AS_OF}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Test, Pilot & Go-Live Readiness Plan
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            500-deal calculation parity testing, NFR verification, 30-broker / 200-loan pilot gates, banker/broker training rollout, parallel-run cutover playbook, and 90-day hypercare SLAs.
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
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Go-live readiness summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Parity Verification</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            500 Test Deals
          </p>
          <p className="mt-1 text-xs text-slate-500">$0.00 variance across 8 AU states</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Broker Pilot Gate</p>
          <p className="mt-2 text-2xl font-bold font-mono text-brand-text tabular-nums">
            30 Brokers · 200 Loans
          </p>
          <p className="mt-1 text-xs text-slate-500">&gt;98% on-time PEXA settlement target</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Parallel Run</p>
          <p className="mt-2 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            90 Days
          </p>
          <p className="mt-1 text-xs text-slate-500">15-min rollback toggle before sunset</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Hypercare Sev 1 Ack</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            ≤ 15 min
          </p>
          <p className="mt-1 text-xs text-slate-500">24×7 AU SRE · ≤2h target resolution</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
        {(
          [
            ['testing', `Test & Parity Streams (${TEST_STREAMS.length})`],
            ['pilot', `30-Broker Pilot Gates (${PILOT_GATES.length})`],
            ['training', `Training & Change (${TRAINING_PROGRAM.length})`],
            ['cutover', `Cutover & Hypercare (${CUTOVER_STEPS.length + HYPERCARE_SLAS.length})`],
          ] as [GoLiveTab, string][]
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

      {activeTab === 'testing' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">End-to-End Verification & NFR Test Streams</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Test Stream</th>
                  <th className="px-4 py-3 font-semibold">Scope & Method</th>
                  <th className="px-4 py-3 font-semibold">Exit Pass Criteria</th>
                  <th className="px-5 py-3 font-semibold text-right">Gate & Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TEST_STREAMS.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{t.stream}</p>
                      <p className="font-mono text-slate-500 mt-0.5">{t.id}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-700">{t.scope}</p>
                      <p className="text-slate-500 mt-0.5">{t.toolOrMethod}</p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-emerald-700">{t.passCriteria}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <p className="font-medium text-slate-900">{t.phaseGate}</p>
                      <p className="text-slate-500 mt-0.5">{t.owner}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'pilot' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Phase 2 Pilot Governance (30 Brokers · 200 Settled Loans)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Gate Type</th>
                  <th className="px-4 py-3 font-semibold">Criterion</th>
                  <th className="px-4 py-3 font-semibold">Target Metric</th>
                  <th className="px-5 py-3 font-semibold">Approver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PILOT_GATES.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-mono text-slate-400 mr-2">{p.id}</span>
                      <span className={p.gateType === 'Exit Gate' ? 'font-semibold text-brand-text' : 'font-semibold text-slate-800'}>
                        {p.gateType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">{p.criterion}</td>
                    <td className="px-4 py-3.5 text-slate-700">{p.targetMetric}</td>
                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{p.approver}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'training' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Role-Based Change Management & Training Program</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Audience</th>
                  <th className="px-4 py-3 font-semibold">Scale</th>
                  <th className="px-4 py-3 font-semibold">Training Modules</th>
                  <th className="px-4 py-3 font-semibold">Format</th>
                  <th className="px-5 py-3 font-semibold">Completion Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TRAINING_PROGRAM.map((tr) => (
                  <tr key={tr.audience} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{tr.audience}</td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-slate-700 whitespace-nowrap">{tr.headcount}</td>
                    <td className="px-4 py-3.5 text-slate-700">{tr.modules}</td>
                    <td className="px-4 py-3.5 text-slate-600">{tr.deliveryFormat}</td>
                    <td className="px-5 py-3.5 text-emerald-700 font-medium">{tr.completionTarget}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'cutover' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Parallel-Run Cutover & Rollback Playbook</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Stage & Window</th>
                    <th className="px-4 py-3 font-semibold">Key Activities</th>
                    <th className="px-4 py-3 font-semibold">Go / No-Go Check</th>
                    <th className="px-5 py-3 font-semibold">Rollback Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CUTOVER_STEPS.map((c) => (
                    <tr key={c.stage} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{c.stage}</p>
                        <p className="text-slate-500 mt-0.5">{c.window}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{c.activities}</td>
                      <td className="px-4 py-3.5 text-emerald-700 font-medium">{c.goNoGoCheck}</td>
                      <td className="px-5 py-3.5 text-brand-text">{c.rollbackTrigger}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">90-Day Hypercare Incident Response SLAs</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Severity</th>
                    <th className="px-4 py-3 font-semibold">Incident Examples</th>
                    <th className="px-4 py-3 font-semibold text-right">Ack SLA</th>
                    <th className="px-4 py-3 font-semibold text-right">Resolution</th>
                    <th className="px-5 py-3 font-semibold">Escalation Path</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {HYPERCARE_SLAS.map((h) => (
                    <tr key={h.severity} className="hover:bg-slate-50/70">
                      <td className={`px-5 py-3 font-semibold whitespace-nowrap ${h.severity.startsWith('Sev 1') ? 'text-brand-text' : h.severity.startsWith('Sev 2') ? 'text-amber-700' : 'text-slate-800'}`}>
                        {h.severity}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{h.examples}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">{h.ackSla}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">{h.resolutionTarget}</td>
                      <td className="px-5 py-3 text-slate-600">{h.escalationPath}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <DocumentRevisionPanel docKey="golive" onNotify={onNotify} />
    </div>
  );
}
