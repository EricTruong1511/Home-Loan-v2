import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Copy,
  Database,
  Download,
  GitBranch,
  KeyRound,
  Layers,
  Search,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import {
  BoundedContextId,
  CONCEPTUAL_DOMAINS,
  CONCEPTUAL_ENTITIES,
  CONCEPTUAL_RELATIONSHIPS,
  DataClassification,
  FIRESTORE_TO_TARGET_MAPPING,
  generateDatabaseModelMarkdown,
  PHYSICAL_TABLES,
  POSTGRES_DDL_EXCERPT,
  STORAGE_GOVERNANCE_RULES,
} from '../data/databaseModelData';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface DatabaseModelViewProps {
  onNotify?: (msg: string) => void;
  onOpenDataSpec?: () => void;
}

type DbModelTab = 'conceptual' | 'physical' | 'firestore' | 'ddl';

const NODE_W = 200;
const NODE_H = 104;

function getDomainMeta(domainId: BoundedContextId) {
  return CONCEPTUAL_DOMAINS.find((d) => d.id === domainId) ?? CONCEPTUAL_DOMAINS[0];
}

function getClassificationStyle(classification: DataClassification): string {
  switch (classification) {
    case 'Restricted PII':
      return 'text-red-700 font-semibold';
    case 'Regulated WORM':
      return 'text-amber-700 font-semibold';
    case 'Confidential':
      return 'text-blue-700 font-medium';
    default:
      return 'text-slate-600';
  }
}

export function DatabaseModelView({ onNotify, onOpenDataSpec }: DatabaseModelViewProps) {
  const [activeTab, setActiveTab] = useState<DbModelTab>('conceptual');
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Conceptual diagram selection state
  const [selectedEntityId, setSelectedEntityId] = useState<string>('LoanApplication');

  // Physical ERD explorer state
  const [domainFilter, setDomainFilter] = useState<BoundedContextId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTableId, setSelectedTableId] = useState<string>(PHYSICAL_TABLES[0].id);

  // Governance filter state
  const [govCategory, setGovCategory] = useState<string>('All');

  const selectedEntity = useMemo(
    () =>
      CONCEPTUAL_ENTITIES.find((e) => e.id === selectedEntityId) ?? CONCEPTUAL_ENTITIES[0],
    [selectedEntityId]
  );

  const relatedRelationships = useMemo(
    () =>
      CONCEPTUAL_RELATIONSHIPS.filter(
        (r) => r.from === selectedEntity.id || r.to === selectedEntity.id
      ),
    [selectedEntity.id]
  );

  const connectedEntityIds = useMemo(() => {
    const ids = new Set<string>([selectedEntity.id]);
    for (const r of relatedRelationships) {
      ids.add(r.from);
      ids.add(r.to);
    }
    return ids;
  }, [selectedEntity.id, relatedRelationships]);

  const filteredTables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PHYSICAL_TABLES.filter((t) => {
      if (domainFilter !== 'all' && t.domainId !== domainFilter) return false;
      if (!q) return true;
      return (
        t.tableName.toLowerCase().includes(q) ||
        t.displayName.toLowerCase().includes(q) ||
        t.bianDomain.toLowerCase().includes(q) ||
        t.regRefs.some((r) => r.toLowerCase().includes(q)) ||
        t.columns.some(
          (c) =>
            c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
        )
      );
    });
  }, [domainFilter, searchQuery]);

  const activeTable = useMemo(() => {
    const exact = filteredTables.find((t) => t.id === selectedTableId);
    return exact ?? filteredTables[0] ?? null;
  }, [filteredTables, selectedTableId]);

  const totalColumns = useMemo(
    () => PHYSICAL_TABLES.reduce((sum, t) => sum + t.columns.length, 0),
    []
  );

  const governanceCategories = useMemo(
    () => ['All', ...Array.from(new Set(STORAGE_GOVERNANCE_RULES.map((r) => r.category)))],
    []
  );

  const filteredGovRules = useMemo(
    () =>
      govCategory === 'All'
        ? STORAGE_GOVERNANCE_RULES
        : STORAGE_GOVERNANCE_RULES.filter((r) => r.category === govCategory),
    [govCategory]
  );

  const handleCopyMarkdown = () => {
    const md = generateDatabaseModelMarkdown();
    navigator.clipboard.writeText(md);
    setCopiedMd(true);
    onNotify?.('Database Conceptual & Data Model copied as Markdown.');
    window.setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const md = generateDatabaseModelMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'database-data-model.md';
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('Downloaded database-data-model.md.');
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(POSTGRES_DDL_EXCERPT);
    setCopiedSql(true);
    onNotify?.('PostgreSQL 16 DDL copied to clipboard.');
    window.setTimeout(() => setCopiedSql(false), 2000);
  };

  const jumpToPhysicalTable = (tableName: string) => {
    const cleaned = tableName.split('(')[0].trim();
    const match = PHYSICAL_TABLES.find((t) => t.tableName === cleaned);
    if (!match) return;
    setDomainFilter('all');
    setSearchQuery('');
    setSelectedTableId(match.id);
    setActiveTab('physical');
  };

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-brand-text uppercase tracking-wider">
            Design &amp; Engineering · Database Architecture
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Database Conceptual &amp; Data Model
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Conceptual domain ERD, 14-table normalized AU-sovereign PostgreSQL 16 logical &amp;
            physical schema (Sydney primary / Melbourne DR), live prototype Firestore evolution
            mapping, and WORM / CDR / DFV data governance controls.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedMd ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedMd ? 'Copied' : 'Copy Markdown'}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Bounded Contexts</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {CONCEPTUAL_DOMAINS.length} Domains
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {CONCEPTUAL_ENTITIES.length} entities · {CONCEPTUAL_RELATIONSHIPS.length} relationships
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Target Relational Schema</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {PHYSICAL_TABLES.length} Tables
          </p>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {totalColumns} columns · PostgreSQL 16 (3NF)
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Live Prototype Mapping</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {FIRESTORE_TO_TARGET_MAPPING.length} Collections
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Firestore blueprint → Cloud SQL + WORM
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Sovereign Compliance</p>
          <p className="text-2xl font-bold text-brand-text mt-1 tabular-nums">
            7-Yr WORM · 90d CDR
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            ap-southeast-2 / -4 · Zero TFN stored
          </p>
        </div>
      </div>

      {/* Companion Doc Separation Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
        <span>
          <strong className="text-slate-900">Scope Boundary:</strong> This document defines
          internal database persistence (Conceptual ERD, PostgreSQL 16 tables, FKs, indexes, RLS,
          and Firestore mapping). External LIXI 2.2 ↔ BIAN payloads, AU partner APIs, ARS 223, and
          migration waves live in{' '}
          <strong className="text-slate-800">Data &amp; Integration Spec</strong>.
        </span>
        {onOpenDataSpec && (
          <button
            type="button"
            onClick={onOpenDataSpec}
            className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Data &amp; Integration Spec
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Primary Section Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-slate-200/70 p-1 rounded-lg w-fit">
        {(
          [
            { id: 'conceptual', label: 'Conceptual Model', icon: Layers },
            { id: 'physical', label: `Logical & Physical ERD (${PHYSICAL_TABLES.length})`, icon: Table2 },
            { id: 'firestore', label: `Prototype Firestore ↔ Target DB (${FIRESTORE_TO_TARGET_MAPPING.length})`, icon: GitBranch },
            { id: 'ddl', label: 'SQL DDL & Governance', icon: Code2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CONCEPTUAL MODEL */}
      {activeTab === 'conceptual' && (
        <div className="space-y-6">
          {/* Interactive Conceptual ERD Canvas + Inspector */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Interactive Conceptual Entity-Relationship Diagram
                  </h2>
                  <p className="text-xs text-slate-500">
                    Click any entity to inspect cardinalities, business rules, and underlying
                    PostgreSQL tables.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  BIAN 9.0 · Crow&apos;s Foot Cardinality
                </span>
              </div>

              {/* Domain Legend Strip */}
              <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                {CONCEPTUAL_DOMAINS.map((d) => (
                  <span key={d.id} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: d.accentHex }}
                    />
                    <span className="font-medium text-slate-700">{d.name}</span>
                  </span>
                ))}
              </div>

              {/* SVG Conceptual Canvas */}
              <div className="p-3 overflow-x-auto bg-[#FAFBFC]">
                <svg
                  viewBox="0 0 1080 540"
                  className="w-full min-w-[760px] h-auto select-none"
                  role="img"
                  aria-label="Eric Home Conceptual Entity Relationship Diagram"
                >
                  <defs>
                    <marker
                      id="arrow-muted"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
                    </marker>
                    <marker
                      id="arrow-active"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--theme-brand-text)" />
                    </marker>
                  </defs>

                  {/* Relationships */}
                  {CONCEPTUAL_RELATIONSHIPS.map((rel) => {
                    const fromNode = CONCEPTUAL_ENTITIES.find((n) => n.id === rel.from);
                    const toNode = CONCEPTUAL_ENTITIES.find((n) => n.id === rel.to);
                    if (!fromNode || !toNode) return null;

                    const x1 = fromNode.x + NODE_W / 2;
                    const y1 = fromNode.y + NODE_H / 2;
                    const x2 = toNode.x + NODE_W / 2;
                    const y2 = toNode.y + NODE_H / 2;

                    const isHighlighted =
                      rel.from === selectedEntity.id || rel.to === selectedEntity.id;
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;

                    return (
                      <g key={rel.id}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={isHighlighted ? 'var(--theme-brand-text)' : '#CBD5E1'}
                          strokeWidth={isHighlighted ? 2.2 : 1.25}
                          strokeDasharray={rel.cardinality === 'M:N' ? '5 3' : undefined}
                          markerEnd={isHighlighted ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                          opacity={isHighlighted ? 1 : 0.65}
                        />
                        {isHighlighted && (
                          <g transform={`translate(${mx}, ${my})`}>
                            <rect
                              x={-20}
                              y={-10}
                              width={40}
                              height={20}
                              rx={4}
                              fill="#FFFFFF"
                              stroke="var(--theme-brand-text)"
                              strokeWidth={1.2}
                            />
                            <text
                              x={0}
                              y={4}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="700"
                              fontFamily="monospace"
                              fill="var(--theme-brand-text)"
                            >
                              {rel.cardinality}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Entity Nodes */}
                  {CONCEPTUAL_ENTITIES.map((node) => {
                    const domain = getDomainMeta(node.domainId);
                    const isSelected = node.id === selectedEntity.id;
                    const isConnected = connectedEntityIds.has(node.id);
                    const dimmed = !isConnected;

                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        onClick={() => setSelectedEntityId(node.id)}
                        className="cursor-pointer"
                        opacity={dimmed ? 0.45 : 1}
                      >
                        <rect
                          x={0}
                          y={0}
                          width={NODE_W}
                          height={NODE_H}
                          rx={10}
                          fill="#FFFFFF"
                          stroke={isSelected ? 'var(--theme-brand-text)' : domain.accentHex}
                          strokeWidth={isSelected ? 2.5 : 1.2}
                        />
                        {/* Header Strip */}
                        <path
                          d={`M 0 10 Q 0 0 10 0 L ${NODE_W - 10} 0 Q ${NODE_W} 0 ${NODE_W} 10 L ${NODE_W} 28 L 0 28 Z`}
                          fill={isSelected ? 'var(--theme-brand-text)' : domain.accentHex}
                        />
                        <text
                          x={10}
                          y={18}
                          fontSize="11"
                          fontWeight="700"
                          fill="#FFFFFF"
                        >
                          {node.name}
                        </text>
                        <text
                          x={NODE_W - 10}
                          y={18}
                          textAnchor="end"
                          fontSize="9.5"
                          fontFamily="monospace"
                          fill="#F8FAFC"
                        >
                          {node.canonicalRef}
                        </text>

                        {/* Key Attributes Preview */}
                        {node.keyAttributes.slice(0, 3).map((attr, idx) => (
                          <text
                            key={attr}
                            x={10}
                            y={46 + idx * 16}
                            fontSize="10"
                            fontFamily="monospace"
                            fill="#334155"
                          >
                            {idx === 0 ? 'PK ' : '·  '}
                            {attr.replace(' (UUID)', '')}
                          </text>
                        ))}
                        <text
                          x={10}
                          y={95}
                          fontSize="9"
                          fill="#64748B"
                        >
                          {node.physicalTables.join(', ')}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Entity Inspector Side Panel */}
            <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Selected Conceptual Entity · {selectedEntity.canonicalRef}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {selectedEntity.name}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {getDomainMeta(selectedEntity.domainId).name} ·{' '}
                    {getDomainMeta(selectedEntity.domainId).bianServiceDomain}
                  </p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedEntity.description}
                </p>

                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Core Identifiers &amp; Attributes
                  </p>
                  <div className="space-y-1 font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    {selectedEntity.keyAttributes.map((attr) => (
                      <div key={attr} className="truncate">
                        · {attr}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Connected Relationships ({relatedRelationships.length})
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {relatedRelationships.map((rel) => {
                      const peer = rel.from === selectedEntity.id ? rel.to : rel.from;
                      return (
                        <div
                          key={rel.id}
                          className="text-xs border border-slate-200 rounded-lg p-2.5 bg-white"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {rel.from === selectedEntity.id ? `→ ${peer}` : `← ${peer}`}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-brand-text">
                              {rel.cardinality}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">{rel.label}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Inspect Physical PostgreSQL Table
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedEntity.physicalTables.map((tbl) => (
                    <button
                      key={tbl}
                      type="button"
                      onClick={() => jumpToPhysicalTable(tbl)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono font-medium text-brand-text bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <Table2 className="w-3.5 h-3.5" />
                      {tbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bounded Contexts Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-900">
                Bounded Contexts &amp; Domain Ownership (BIAN 9.0)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 px-4">Domain</th>
                    <th className="py-2.5 px-4">BIAN 9.0 Service Domain</th>
                    <th className="py-2.5 px-4">Entity Ref</th>
                    <th className="py-2.5 px-4">Owning Squad</th>
                    <th className="py-2.5 px-4">Responsibility Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CONCEPTUAL_DOMAINS.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: d.accentHex }}
                          />
                          {d.name}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-slate-700">{d.bianServiceDomain}</td>
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-700">
                        {d.canonicalEntities}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{d.owner}</td>
                      <td className="py-2.5 px-4 text-slate-600 leading-relaxed">{d.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Conceptual Relationships Matrix */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-900">
                Conceptual Relationships &amp; Business Rules ({CONCEPTUAL_RELATIONSHIPS.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 px-4">ID</th>
                    <th className="py-2.5 px-4">From → To</th>
                    <th className="py-2.5 px-4 text-center">Cardinality</th>
                    <th className="py-2.5 px-4">Predicate</th>
                    <th className="py-2.5 px-4">Business &amp; Regulatory Rule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CONCEPTUAL_RELATIONSHIPS.map((rel) => (
                    <tr key={rel.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-700">
                        {rel.id}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                        {rel.from} → {rel.to}
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono font-bold text-brand-text">
                        {rel.cardinality}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">{rel.label}</td>
                      <td className="py-2.5 px-4 text-slate-600 leading-relaxed">
                        {rel.businessRule}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LOGICAL & PHYSICAL RELATIONAL MODEL */}
      {activeTab === 'physical' && (
        <div className="space-y-4">
          {/* Search & Domain Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search table, column, REG-xx, or BIAN domain..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-brand"
              />
            </div>

            <div className="flex flex-wrap gap-1 bg-slate-200/70 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setDomainFilter('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  domainFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({PHYSICAL_TABLES.length})
              </button>
              {CONCEPTUAL_DOMAINS.map((d) => {
                const count = PHYSICAL_TABLES.filter((t) => t.domainId === d.id).length;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDomainFilter(d.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      domainFilter === d.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {d.name.split('&')[0].trim()} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredTables.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <Database className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-900">No matching tables or columns</p>
              <p className="text-xs text-slate-500">
                Try searching for a PostgreSQL column name (e.g. <span className="font-mono">dti_ratio</span>,{' '}
                <span className="font-mono">cdr_purge_due_at</span>, <span className="font-mono">REG-18</span>) or reset filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDomainFilter('all');
                  setSearchQuery('');
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Master Table List */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    PostgreSQL 16 Tables ({filteredTables.length})
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">lending.*</span>
                </div>
                <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
                  {filteredTables.map((t) => {
                    const domain = getDomainMeta(t.domainId);
                    const isSelected = activeTable?.id === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTableId(t.id)}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                          isSelected ? 'bg-red-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-xs font-semibold truncate ${
                              isSelected ? 'text-brand-text' : 'text-slate-900'
                            }`}
                          >
                            {t.tableName}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                            {t.columns.length} cols
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {domain.name} · {t.tableKind}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Physical Table Inspector */}
              {activeTable && (
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="p-5 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-mono text-slate-500">
                          lending.{activeTable.tableName} · {activeTable.canonicalRef} ·{' '}
                          {activeTable.bianDomain}
                        </p>
                        <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                          {activeTable.displayName}
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-slate-700 font-mono">
                        {activeTable.tableKind}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{activeTable.summary}</p>

                    {/* Structured Table Metadata */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <p className="text-[11px] font-semibold text-slate-500">
                          Volume &amp; Partitioning
                        </p>
                        <p className="text-slate-800 mt-1">{activeTable.estimatedVolume}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Partition: {activeTable.partitioning}
                        </p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <p className="text-[11px] font-semibold text-slate-500">
                          Retention &amp; Regulatory Scope
                        </p>
                        <p className="text-slate-800 mt-1">{activeTable.retention}</p>
                        <p className="text-[11px] font-mono text-slate-600 mt-0.5">
                          {activeTable.regRefs.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                      <p>
                        <strong className="text-slate-900">RLS &amp; Security Policy:</strong>{' '}
                        {activeTable.rlsPolicy}
                      </p>
                      <p className="font-mono text-[11px] text-slate-600">
                        <strong className="font-sans text-slate-900">Indexes:</strong>{' '}
                        {activeTable.indexes.join('  |  ')}
                      </p>
                    </div>
                  </div>

                  {/* Column Dictionary Grid */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                          <th className="py-2.5 px-4">Column</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3">Key</th>
                          <th className="py-2.5 px-3">Null</th>
                          <th className="py-2.5 px-3">Classification</th>
                          <th className="py-2.5 px-4">Description / FK Target</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeTable.columns.map((col) => (
                          <tr key={col.name} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                              {col.name}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                              {col.pgType}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold whitespace-nowrap">
                              {col.key ? (
                                <span
                                  className={
                                    col.key.includes('PK')
                                      ? 'text-brand-text inline-flex items-center gap-1'
                                      : 'text-blue-700'
                                  }
                                >
                                  {col.key.includes('PK') && <KeyRound className="w-3 h-3" />}
                                  {col.key}
                                </span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                              {col.nullable ? 'NULL' : 'NOT NULL'}
                            </td>
                            <td
                              className={`py-2.5 px-3 whitespace-nowrap ${getClassificationStyle(
                                col.classification
                              )}`}
                            >
                              {col.classification}
                            </td>
                            <td className="py-2.5 px-4 text-slate-600 leading-relaxed">
                              {col.description}
                              {col.fkTarget && (
                                <button
                                  type="button"
                                  onClick={() => jumpToPhysicalTable(col.fkTarget!)}
                                  className="ml-1.5 font-mono text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                                >
                                  → {col.fkTarget}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PROTOTYPE FIRESTORE <-> TARGET PRODUCTION DB */}
      {activeTab === 'firestore' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-900">
              Live Prototype Firestore Collections ↔ Production PostgreSQL 16 Mapping
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              1:1 traceability from all 8 active schemas in{' '}
              <span className="font-mono text-slate-700">firebase-blueprint.json</span> to the
              target AU-sovereign relational + WORM Object Store architecture.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="py-2.5 px-4">ID</th>
                  <th className="py-2.5 px-4">Live Firestore Path &amp; Schema</th>
                  <th className="py-2.5 px-4">Prototype Role</th>
                  <th className="py-2.5 px-4">Target Production Store &amp; Tables</th>
                  <th className="py-2.5 px-4">Evolution &amp; Security Invariants</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FIRESTORE_TO_TARGET_MAPPING.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {m.id}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono font-semibold text-slate-900">{m.firestorePath}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 font-mono">{m.schemaName}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600 leading-relaxed max-w-xs">
                      {m.prototypeRole}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-[11px] font-semibold text-slate-800">
                        {m.targetStorageTier}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {m.targetTables.map((tbl) => {
                          const isPgTable = PHYSICAL_TABLES.some((pt) => pt.tableName === tbl);
                          return isPgTable ? (
                            <button
                              key={tbl}
                              type="button"
                              onClick={() => jumpToPhysicalTable(tbl)}
                              className="font-mono text-[11px] text-brand-text hover:underline cursor-pointer"
                            >
                              {tbl}
                            </button>
                          ) : (
                            <span key={tbl} className="font-mono text-[11px] text-slate-600">
                              {tbl}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 leading-relaxed max-w-md space-y-1">
                      <p>{m.evolutionNotes}</p>
                      <p className="text-[11px] text-slate-500">
                        <strong className="text-slate-700">Security:</strong> {m.securityInvariants}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SQL DDL & GOVERNANCE */}
      {activeTab === 'ddl' && (
        <div className="space-y-6">
          {/* Governance Controls Matrix */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-text" />
                <h2 className="text-sm font-bold text-slate-900">
                  Storage, Indexing, Partitioning &amp; Security Governance
                </h2>
              </div>
              <div className="flex flex-wrap gap-1 bg-slate-200/70 p-1 rounded-lg">
                {governanceCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGovCategory(cat)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                      govCategory === cat
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 px-4">ID</th>
                    <th className="py-2.5 px-4">Category</th>
                    <th className="py-2.5 px-4">Control</th>
                    <th className="py-2.5 px-4">Specification</th>
                    <th className="py-2.5 px-4">NFR / Reg Ref</th>
                    <th className="py-2.5 px-4">Enforcement Layer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredGovRules.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50/70 align-top">
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-700">
                        {g.id}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                        {g.category}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">
                        {g.controlName}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 leading-relaxed max-w-md">
                        {g.specification}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                        {g.nfrOrRegRef}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{g.enforcementLayer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Copyable PostgreSQL 16 DDL Preview */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Target PostgreSQL 16 DDL Excerpt (Constraints, Partitioning &amp; RLS)
                </h2>
                <p className="text-xs text-slate-500">
                  Reference DDL demonstrating UUIDv7 keys, APRA LVR/DTI constraints, monthly WORM
                  partitioning, and DFV Safe Mode row-level security.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedSql ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedSql ? 'Copied SQL' : 'Copy SQL'}
              </button>
            </div>
            <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{POSTGRES_DDL_EXCERPT}</code>
            </pre>
          </div>
        </div>
      )}

      <DocumentRevisionPanel docKey="dbmodel" onNotify={onNotify} />
    </div>
  );
}
