import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import {
  ARS_223_SCHEMA,
  CANONICAL_ENTITIES,
  DATA_SPEC_AS_OF,
  EXTERNAL_API_CONTRACTS,
  generateDataIntegrationMarkdown,
  LIXI_BIAN_MAPPINGS,
  MIGRATION_WAVES,
} from '../data/dataIntegrationData';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface DataIntegrationViewProps {
  onNotify: (message: string) => void;
}

type DataSpecTab = 'entities' | 'mapping' | 'apis' | 'migration';

export function DataIntegrationView({ onNotify }: DataIntegrationViewProps) {
  const [activeTab, setActiveTab] = useState<DataSpecTab>('entities');

  const handleCopy = async () => {
    const ok = await copyMarkdownText(generateDataIntegrationMarkdown());
    onNotify(
      ok
        ? 'Data & Integration Specification Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownload = () => {
    downloadMarkdownFile('data-and-integration-spec.md', generateDataIntegrationMarkdown());
    onNotify('Downloaded data-and-integration-spec.md');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{DATA_SPEC_AS_OF}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Data, Integration & Migration Spec
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Canonical lending data entities, LIXI 2.2 to BIAN 9.0 field mapping, external Australian API contracts, APRA ARS 223 reporting schema, and 4-wave zero-disruption migration strategy.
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
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Data specification summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Canonical Entities</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {CANONICAL_ENTITIES.length} Entities
          </p>
          <p className="mt-1 text-xs text-slate-500">BIAN 9.0 aligned · 7-yr WORM audit</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Partner Contracts</p>
          <p className="mt-2 text-2xl font-bold font-mono text-brand-text tabular-nums">
            {EXTERNAL_API_CONTRACTS.length} AU APIs
          </p>
          <p className="mt-1 text-xs text-slate-500">CDR · DVS · Equifax · AVM · PEXA · AI</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">APRA Reporting</p>
          <p className="mt-2 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            ARS 223 Ready
          </p>
          <p className="mt-1 text-xs text-slate-500">Daily DTI ≥6x monitor · quarterly file</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Migration Approach</p>
          <p className="mt-2 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {MIGRATION_WAVES.length} Waves
          </p>
          <p className="mt-1 text-xs text-slate-500">Drain-out in-flight · zero core downtime</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
        {(
          [
            ['entities', `Canonical Data Model (${CANONICAL_ENTITIES.length})`],
            ['mapping', `LIXI 2.2 ↔ BIAN (${LIXI_BIAN_MAPPINGS.length})`],
            ['apis', `AU APIs & ARS 223 (${EXTERNAL_API_CONTRACTS.length + ARS_223_SCHEMA.length})`],
            ['migration', `Migration Waves (${MIGRATION_WAVES.length})`],
          ] as [DataSpecTab, string][]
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

      {activeTab === 'entities' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Canonical Lending Entities (BIAN 9.0 Aligned)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Entity & Domain</th>
                  <th className="px-4 py-3 font-semibold">Primary Key</th>
                  <th className="px-4 py-3 font-semibold">Key Attributes</th>
                  <th className="px-5 py-3 font-semibold">Classification & Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CANONICAL_ENTITIES.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-mono font-semibold text-slate-900">{e.entity}</p>
                      <p className="text-slate-500 mt-0.5">{e.id} · {e.bianDomain}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-700">{e.primaryKey}</td>
                    <td className="px-4 py-3.5 text-slate-700">{e.keyAttributes}</td>
                    <td className="px-5 py-3.5 text-slate-600">{e.retentionAndClass}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'mapping' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">LIXI 2.2 ↔ Canonical ↔ BIAN 9.0 Field Mapping</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Domain</th>
                  <th className="px-4 py-3 font-semibold">LIXI 2.2 Source Path</th>
                  <th className="px-4 py-3 font-semibold">Canonical Field</th>
                  <th className="px-4 py-3 font-semibold">BIAN 9.0 Operation</th>
                  <th className="px-5 py-3 font-semibold">Core / Engine Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {LIXI_BIAN_MAPPINGS.map((m) => (
                  <tr key={m.domain} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">{m.domain}</td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600">{m.lixi22Path}</td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-900">{m.canonicalField}</td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-brand-text">{m.bianOperation}</td>
                    <td className="px-5 py-3.5 text-slate-700">{m.coreSystemTarget}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'apis' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">External Australian Partner API Contracts</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Partner & Protocol</th>
                    <th className="px-4 py-3 font-semibold">SLA & Timeout</th>
                    <th className="px-4 py-3 font-semibold">Idempotency & Fallback</th>
                    <th className="px-5 py-3 font-semibold">Security Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {EXTERNAL_API_CONTRACTS.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{a.partner}</p>
                        <p className="text-slate-500 font-mono text-[11px] mt-0.5">{a.id} · {a.capabilityRef} · {a.protocol}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-slate-800 whitespace-nowrap">{a.slaAndTimeout}</td>
                      <td className="px-4 py-3.5 text-slate-700">{a.idempotencyAndFallback}</td>
                      <td className="px-5 py-3.5 text-slate-600">{a.securityControl}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">APRA ARS 223 Regulatory Reporting Schema</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Code</th>
                    <th className="px-4 py-3 font-semibold">Reporting Field</th>
                    <th className="px-4 py-3 font-semibold">Source Entity</th>
                    <th className="px-4 py-3 font-semibold">Validation Rule</th>
                    <th className="px-5 py-3 font-semibold text-right">Cadence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ARS_223_SCHEMA.map((f) => (
                    <tr key={f.arsCode} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono font-semibold text-slate-900 whitespace-nowrap">{f.arsCode}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{f.fieldName}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{f.sourceEntity}</td>
                      <td className="px-4 py-3 text-slate-700">{f.validationRule}</td>
                      <td className="px-5 py-3 text-right text-slate-600 whitespace-nowrap">{f.frequency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'migration' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">4-Wave In-Flight & Back-Book Migration Strategy</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Wave</th>
                  <th className="px-4 py-3 font-semibold">Scope & Strategy</th>
                  <th className="px-4 py-3 font-semibold">Zero-Disruption Control</th>
                  <th className="px-5 py-3 font-semibold">Exit Criteria</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MIGRATION_WAVES.map((w) => (
                  <tr key={w.wave} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">{w.wave}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">{w.scope}</p>
                      <p className="text-slate-600 mt-0.5">{w.strategy}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{w.zeroDisruptionControl}</td>
                    <td className="px-5 py-3.5 text-emerald-700 font-medium">{w.exitCriteria}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="dataspec" onNotify={onNotify} />
    </div>
  );
}
