import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import {
  AI_MODEL_RISK_CARDS,
  DATA_CLASSIFICATION,
  generatePrivacyAiRiskMarkdown,
  PIA_ASSESSMENT_ROWS,
  PRIVACY_AI_AS_OF,
  THREAT_SCENARIOS,
} from '../data/privacyAiRiskData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface PrivacyAiRiskViewProps {
  onNotify: (message: string) => void;
}

type PrivacyAiTab = 'pia' | 'security' | 'ai';

export function PrivacyAiRiskView({ onNotify }: PrivacyAiRiskViewProps) {
  const [activeTab, setActiveTab] = useState<PrivacyAiTab>('pia');

  const handleCopy = async () => {
    const ok = await copyMarkdownText(generatePrivacyAiRiskMarkdown());
    onNotify(
      ok
        ? 'Privacy Impact & AI Risk Assessment Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownload = () => {
    downloadMarkdownFile('privacy-and-ai-risk.md', generatePrivacyAiRiskMarkdown());
    onNotify('Downloaded privacy-and-ai-risk.md');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{PRIVACY_AI_AS_OF}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Privacy Impact & AI Risk Assessment
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            OAIC Privacy Impact Assessment (APP 1–13 & APP 1.7–1.9 ADM), APRA CPS 234 data classification & threat model, and AI Model Risk Governance cards for OCR and Credit Copilot.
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
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Privacy and AI risk summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">OAIC PIA Controls</p>
          <p className="mt-2 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {PIA_ASSESSMENT_ROWS.length}/{PIA_ASSESSMENT_ROWS.length} Low Residual
          </p>
          <p className="mt-1 text-xs text-slate-500">90d CDR purge · 0 unmasked TFNs</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Data Residency</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            100% Australia
          </p>
          <p className="mt-1 text-xs text-slate-500">Sydney primary · Melbourne DR · KMS</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">AI Decision Boundary</p>
          <p className="mt-2 text-2xl font-bold font-mono text-brand-text tabular-nums">
            0% Auto-Decline
          </p>
          <p className="mt-1 text-xs text-slate-500">Mandatory human DLA sign-off + ADM</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">CPS 234 Breach SLA</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            ≤ 72 Hours
          </p>
          <p className="mt-1 text-xs text-slate-500">APRA notification · FinCrime SMR vault</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
        {(
          [
            ['pia', `Privacy Impact (PIA) (${PIA_ASSESSMENT_ROWS.length})`],
            ['security', `Classification & Threats (${DATA_CLASSIFICATION.length + THREAT_SCENARIOS.length})`],
            ['ai', `AI Model Risk Cards (${AI_MODEL_RISK_CARDS.length})`],
          ] as [PrivacyAiTab, string][]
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

      {activeTab === 'pia' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">OAIC Privacy Impact Assessment Register</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Privacy Principle & Flow</th>
                  <th className="px-4 py-3 font-semibold text-center">Inherent</th>
                  <th className="px-4 py-3 font-semibold">Eric Home Control</th>
                  <th className="px-4 py-3 font-semibold text-center">Residual</th>
                  <th className="px-5 py-3 font-semibold">Linked Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PIA_ASSESSMENT_ROWS.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{p.privacyPrinciple}</p>
                      <p className="text-slate-500 mt-0.5">{p.id} · {p.dataFlow}</p>
                    </td>
                    <td className={`px-4 py-3.5 text-center font-semibold ${p.inherentRisk === 'Critical' ? 'text-brand-text' : 'text-amber-700'}`}>
                      {p.inherentRisk}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{p.ericHomeControl}</td>
                    <td className="px-4 py-3.5 text-center font-semibold text-emerald-700">{p.residualRisk}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-500 whitespace-nowrap">{p.linkedRef}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'security' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Data Classification & Retention (APRA CPS 234)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Tier</th>
                    <th className="px-4 py-3 font-semibold">Data Examples</th>
                    <th className="px-4 py-3 font-semibold">Encryption & Hosting</th>
                    <th className="px-4 py-3 font-semibold">Access Control</th>
                    <th className="px-5 py-3 font-semibold">Retention & Purge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {DATA_CLASSIFICATION.map((c) => (
                    <tr key={c.tier} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">{c.tier}</td>
                      <td className="px-4 py-3.5 text-slate-700">{c.examples}</td>
                      <td className="px-4 py-3.5 text-slate-600">{c.encryptionAndStorage}</td>
                      <td className="px-4 py-3.5 text-slate-600">{c.accessControl}</td>
                      <td className="px-5 py-3.5 text-slate-700">{c.retentionAndPurge}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Key Threat Model & Fraud Scenarios</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Threat</th>
                    <th className="px-4 py-3 font-semibold">Attack Vector</th>
                    <th className="px-4 py-3 font-semibold">Preventive & Detective Control</th>
                    <th className="px-5 py-3 font-semibold text-right">Response SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {THREAT_SCENARIOS.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        <span className="font-mono text-slate-400 mr-2">{t.id}</span>
                        {t.threat}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{t.attackVector}</td>
                      <td className="px-4 py-3.5 text-slate-700">{t.controlAndDetection}</td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-brand-text font-medium whitespace-nowrap">{t.responseSla}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {AI_MODEL_RISK_CARDS.map((m) => (
            <section key={m.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-xs font-mono text-slate-500">{m.id} · AU AI Safety Standard & APP 1.7–1.9</p>
                <h2 className="mt-1 text-base font-bold text-slate-900">{m.modelName}</h2>
                <p className="mt-1 text-xs text-slate-600">{m.purpose}</p>
              </div>
              <dl className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5">
                  <dt className="font-semibold text-slate-900">Hosting & Residency</dt>
                  <dd className="text-slate-600 mt-0.5">{m.hostingAndResidency}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-semibold text-slate-900">Input Redaction</dt>
                  <dd className="text-slate-600 mt-0.5">{m.inputRedaction}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-semibold text-brand-text">Decision Authority Boundary</dt>
                  <dd className="text-slate-700 mt-0.5">{m.decisionAuthority}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-semibold text-slate-900">Accuracy & Latency SLA</dt>
                  <dd className="font-mono tabular-nums text-slate-800 mt-0.5">{m.accuracyAndLatencySla}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-semibold text-slate-900">Human-in-the-Loop Gate</dt>
                  <dd className="text-slate-600 mt-0.5">{m.humanInTheLoopGate}</dd>
                </div>
                <div className="pt-2.5">
                  <dt className="font-semibold text-slate-900">Monitoring & Drift Audit</dt>
                  <dd className="text-slate-600 mt-0.5">{m.driftAndAuditPlan}</dd>
                </div>
              </dl>
            </section>
          ))}
        </div>
      )}

      <DocumentRevisionPanel docKey="privacyai" onNotify={onNotify} />
    </div>
  );
}
