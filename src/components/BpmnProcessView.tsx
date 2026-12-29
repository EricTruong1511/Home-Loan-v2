import { useMemo, useState } from 'react';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import { Copy, Download, ZoomIn, ZoomOut } from 'lucide-react';
import {
  BPMN_CANVAS_H,
  BPMN_CANVAS_W,
  BPMN_EDGES,
  BPMN_LANE_H,
  BPMN_LANE_HEADER_W,
  BPMN_LANES,
  BPMN_NODES,
  BPMN_SCENARIO_META,
  BPMN_STAGE_BANDS,
  BpmnElementType,
  BpmnNode,
  BpmnScenario,
  BpmnStage,
  generateBpmnMarkdown,
  generateBpmnXml,
} from '../data/bpmnData';
import {
  copyMarkdownText,
  downloadMarkdownFile,
  downloadTextFile,
} from '../lib/markdownExport';

interface BpmnProcessViewProps {
  onNotify: (message: string) => void;
}

type BpmnViewTab = 'diagram' | 'table' | 'xml';

const ELEMENT_TYPE_LABELS: Record<BpmnElementType, string> = {
  startEvent: 'Start Event',
  endEvent: 'End Event',
  userTask: 'User Task',
  serviceTask: 'Service Task',
  businessRuleTask: 'Business Rule Task',
  exclusiveGateway: 'Exclusive Gateway (×)',
  parallelGateway: 'Parallel Gateway (+)',
};

function pointsToString(pts: Array<{ x: number; y: number }>): string {
  return pts.map((p) => `${p.x},${p.y}`).join(' ');
}

function formatScenarioLabels(scenarios?: BpmnScenario[]): string {
  if (!scenarios || scenarios.length === 0) return 'All paths';
  return scenarios
    .map((s) => BPMN_SCENARIO_META.find((m) => m.id === s)?.label ?? s)
    .join(' · ');
}

export function BpmnProcessView({ onNotify }: BpmnProcessViewProps) {
  const [activeTab, setActiveTab] = useState<BpmnViewTab>('diagram');
  const [stageFilter, setStageFilter] = useState<'All' | BpmnStage>('All');
  const [scenarioFilter, setScenarioFilter] = useState<'all' | BpmnScenario>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('task-decision-engine');
  const [zoom, setZoom] = useState<number>(0.62);

  const selectedNode = useMemo<BpmnNode>(
    () => BPMN_NODES.find((n) => n.id === selectedNodeId) ?? BPMN_NODES[0],
    [selectedNodeId]
  );

  const xmlContent = useMemo(() => generateBpmnXml(), []);

  const selectedLane = useMemo(
    () => BPMN_LANES.find((l) => l.id === selectedNode.laneId),
    [selectedNode]
  );

  const taskCount = useMemo(
    () =>
      BPMN_NODES.filter(
        (n) =>
          n.type === 'userTask' ||
          n.type === 'serviceTask' ||
          n.type === 'businessRuleTask'
      ).length,
    []
  );

  const parallelGatewayCount = useMemo(
    () => BPMN_NODES.filter((n) => n.type === 'parallelGateway').length,
    []
  );

  const exclusiveGatewayCount = useMemo(
    () => BPMN_NODES.filter((n) => n.type === 'exclusiveGateway').length,
    []
  );

  const gatewayCount = parallelGatewayCount + exclusiveGatewayCount;

  const activeScenarioMeta = useMemo(
    () => BPMN_SCENARIO_META.find((m) => m.id === scenarioFilter) ?? BPMN_SCENARIO_META[0],
    [scenarioFilter]
  );

  const filteredTableNodes = useMemo(() => {
    return BPMN_NODES.filter((n) => {
      const stageOk = stageFilter === 'All' || n.stage === stageFilter;
      const scenarioOk =
        scenarioFilter === 'all' || !n.scenarios || n.scenarios.includes(scenarioFilter);
      return stageOk && scenarioOk;
    });
  }, [stageFilter, scenarioFilter]);

  const handleSelectScenario = (id: 'all' | BpmnScenario) => {
    setScenarioFilter(id);
    if (id === 'declined') setSelectedNodeId('task-decline-notice');
    else if (id === 'fast_refi') setSelectedNodeId('task-fast-refi');
    else if (id === 'adhoc_doc') setSelectedNodeId('task-adhoc-request');
    else if (id === 'happy') setSelectedNodeId('task-pexa-ws');
    else if (id === 'modify') setSelectedNodeId('task-modify-request');
    else if (id === 'close') setSelectedNodeId('task-close-request');
    else if (id === 'rate_lock') setSelectedNodeId('task-rate-lock');
  };

  const handleDownloadBpmn = () => {
    downloadTextFile(
      'eric-home-loan-process.bpmn',
      xmlContent,
      'application/xml;charset=utf-8'
    );
    onNotify('Downloaded eric-home-loan-process.bpmn (BPMN 2.0 XML).');
  };

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateBpmnMarkdown());
    onNotify(
      ok
        ? 'BPMN process Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('bpmn-process.md', generateBpmnMarkdown());
    onNotify('Downloaded bpmn-process.md');
  };

  const handleCopyXml = async () => {
    const ok = await copyMarkdownText(xmlContent);
    onNotify(
      ok
        ? 'BPMN 2.0 XML copied to clipboard.'
        : 'Could not copy automatically. Use Download .bpmn instead.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Exports */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            BPMN 2.0 Home Loan Process
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            End-to-end 6-swimlane Australian home loan origination and fulfillment workflow
            mapped to BIAN 9.0 Service Domains, Capabilities, and APRA/NCCP/PEXA controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
          <button
            type="button"
            onClick={handleDownloadBpmn}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .bpmn
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="BPMN summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Swimlanes</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {BPMN_LANES.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Customer, Banker, AI, Risk &amp; PEXA</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Activities / tasks</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{taskCount}</p>
          <p className="mt-1 text-xs text-slate-500">User, Service &amp; Rule tasks</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Decision gateways</p>
          <p className="mt-2 text-2xl font-bold text-brand-text tabular-nums">{gatewayCount}</p>
          <p className="mt-1 text-xs text-slate-500">
            {parallelGatewayCount} parallel fork · {exclusiveGatewayCount} exclusive
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Export standard</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">2.0</p>
          <p className="mt-1 text-xs text-slate-500">Camunda · Signavio · Bizagi ready</p>
        </div>
      </section>

      {/* View Mode & Stage Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('diagram')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'diagram'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            BPMN Diagram
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('table')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'table'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Process Steps ({BPMN_NODES.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('xml')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'xml'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            BPMN 2.0 XML
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Capture', 'Origination', 'Fulfillment', 'Servicing'] as const).map((stage) => {
            const active = stageFilter === stage;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-brand text-brand-on border-brand'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {stage === 'All' ? 'All stages' : stage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Diagram Tab */}
      {activeTab === 'diagram' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Scrollable Swimlane SVG */}
          <section className="xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 space-y-2.5 bg-slate-50/70">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Highlight BPMN scenario">
                  <span className="text-[11px] font-semibold text-slate-500 mr-1">
                    Scenario:
                  </span>
                  {BPMN_SCENARIO_META.map((sc) => {
                    const active = scenarioFilter === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => handleSelectScenario(sc.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {sc.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))}
                    aria-label="Zoom out"
                    className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono text-slate-700 w-12 text-center tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                    aria-label="Zoom in"
                    className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600">
                {activeScenarioMeta.summary} Click any task, gateway, or event to inspect BIAN
                9.0, capability, and compliance traceability.
              </p>
            </div>

            <div className="overflow-x-auto overflow-y-hidden p-2 bg-[#FAFBFC]">
              <svg
                viewBox={`0 -32 ${BPMN_CANVAS_W} ${BPMN_CANVAS_H + 38}`}
                style={{ width: `${Math.round(BPMN_CANVAS_W * zoom)}px` }}
                className="block max-w-none select-none"
                role="img"
                aria-label="Eric Home AU Home Loan BPMN 2.0 swimlane diagram"
              >
                <defs>
                  <marker
                    id="bpmn-arrow"
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#475569" />
                  </marker>
                  <marker
                    id="bpmn-arrow-red"
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#C80000" />
                  </marker>
                </defs>

                {/* Stage Header Bands */}
                {BPMN_STAGE_BANDS.map((band) => {
                  const dimmed = stageFilter !== 'All' && stageFilter !== band.stage;
                  return (
                    <g key={band.stage} opacity={dimmed ? 0.35 : 1}>
                      <rect
                        x={band.x}
                        y={-28}
                        width={band.width}
                        height={24}
                        fill="#F1F5F9"
                        stroke="#CBD5E1"
                        strokeWidth={1}
                      />
                      <text
                        x={band.x + 12}
                        y={-12}
                        fontSize={11}
                        fontWeight={600}
                        fill="#334155"
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {band.label}
                      </text>
                    </g>
                  );
                })}

                {/* Pool & Swimlanes */}
                {BPMN_LANES.map((lane) => {
                  const top = lane.index * BPMN_LANE_H;
                  return (
                    <g key={lane.id}>
                      <rect
                        x={0}
                        y={top}
                        width={BPMN_CANVAS_W}
                        height={BPMN_LANE_H}
                        fill={lane.index % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}
                        stroke="#CBD5E1"
                        strokeWidth={1}
                      />
                      <rect
                        x={0}
                        y={top}
                        width={BPMN_LANE_HEADER_W}
                        height={BPMN_LANE_H}
                        fill="#F1F5F9"
                        stroke="#CBD5E1"
                        strokeWidth={1}
                      />
                      <text
                        x={14}
                        y={top + BPMN_LANE_H / 2 - 5}
                        fontSize={12}
                        fontWeight={700}
                        fill="#0F172A"
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {lane.name}
                      </text>
                      <text
                        x={14}
                        y={top + BPMN_LANE_H / 2 + 12}
                        fontSize={10}
                        fill="#64748B"
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {lane.subtitle}
                      </text>
                    </g>
                  );
                })}

                {/* Stage Separator Guidelines */}
                {BPMN_STAGE_BANDS.slice(1).map((band) => (
                  <line
                    key={`sep-${band.stage}`}
                    x1={band.x}
                    y1={0}
                    x2={band.x}
                    y2={BPMN_CANVAS_H}
                    stroke="#CBD5E1"
                    strokeDasharray="4 4"
                    strokeWidth={1}
                  />
                ))}

                {/* Sequence Flow Edges */}
                {BPMN_EDGES.map((edge) => {
                  const src = BPMN_NODES.find((n) => n.id === edge.sourceRef);
                  const tgt = BPMN_NODES.find((n) => n.id === edge.targetRef);
                  const stageDimmed =
                    stageFilter !== 'All' &&
                    src?.stage !== stageFilter &&
                    tgt?.stage !== stageFilter;
                  const scenarioDimmed =
                    scenarioFilter !== 'all' &&
                    !!edge.scenarios &&
                    !edge.scenarios.includes(scenarioFilter);
                  const dimmed = stageDimmed || scenarioDimmed;
                  const isHighlightedEdge =
                    scenarioFilter !== 'all' &&
                    !!edge.scenarios &&
                    edge.scenarios.includes(scenarioFilter);
                  const stroke = edge.isException ? '#C80000' : '#475569';
                  return (
                    <g key={edge.id} opacity={dimmed ? 0.14 : 1}>
                      <polyline
                        points={pointsToString(edge.points)}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={isHighlightedEdge ? 2.25 : 1.5}
                        strokeDasharray={edge.isException ? '4 3' : undefined}
                        markerEnd={
                          edge.isException ? 'url(#bpmn-arrow-red)' : 'url(#bpmn-arrow)'
                        }
                      />
                      {edge.label && edge.labelPos && (
                        <text
                          x={edge.labelPos.x}
                          y={edge.labelPos.y}
                          fontSize={9.5}
                          fontWeight={600}
                          fill={edge.isException ? '#C80000' : '#334155'}
                          fontFamily="Inter, system-ui, sans-serif"
                        >
                          {edge.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* BPMN Elements */}
                {BPMN_NODES.map((node) => {
                  const isSelected = node.id === selectedNode.id;
                  const stageDimmed = stageFilter !== 'All' && node.stage !== stageFilter;
                  const scenarioDimmed =
                    scenarioFilter !== 'all' &&
                    !!node.scenarios &&
                    !node.scenarios.includes(scenarioFilter);
                  const dimmed = stageDimmed || scenarioDimmed;
                  const cx = node.x + node.width / 2;
                  const cy = node.y + node.height / 2;

                  if (node.type === 'startEvent' || node.type === 'endEvent') {
                    const isEnd = node.type === 'endEvent';
                    const ringColor = isSelected
                      ? 'var(--theme-brand-text)'
                      : node.isDeclineEnd
                      ? '#C80000'
                      : isEnd
                      ? '#0F172A'
                      : '#047857';
                    const fill = node.isDeclineEnd
                      ? '#FEF2F2'
                      : isEnd
                      ? '#F1F5F9'
                      : '#ECFDF5';
                    return (
                      <g
                        key={node.id}
                        onClick={() => setSelectedNodeId(node.id)}
                        opacity={dimmed ? 0.25 : 1}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={cx}
                          cy={cy}
                          r={node.width / 2}
                          fill={fill}
                          stroke={ringColor}
                          strokeWidth={isEnd ? 3.5 : 2}
                        />
                        <text
                          x={cx}
                          y={node.y + node.height + 14}
                          textAnchor="middle"
                          fontSize={10}
                          fontWeight={600}
                          fill={node.isDeclineEnd ? '#C80000' : '#334155'}
                          fontFamily="Inter, system-ui, sans-serif"
                        >
                          {node.shortLines[0]}
                        </text>
                      </g>
                    );
                  }

                  if (node.type === 'exclusiveGateway' || node.type === 'parallelGateway') {
                    const symbol = node.type === 'parallelGateway' ? '+' : '×';
                    const points = `${cx},${node.y} ${node.x + node.width},${cy} ${cx},${
                      node.y + node.height
                    } ${node.x},${cy}`;
                    return (
                      <g
                        key={node.id}
                        onClick={() => setSelectedNodeId(node.id)}
                        opacity={dimmed ? 0.25 : 1}
                        className="cursor-pointer"
                      >
                        <polygon
                          points={points}
                          fill={isSelected ? 'var(--theme-brand-soft)' : '#FFFBEB'}
                          stroke={isSelected ? 'var(--theme-brand-text)' : '#B45309'}
                          strokeWidth={isSelected ? 2.5 : 1.75}
                        />
                        <text
                          x={cx}
                          y={cy + 6}
                          textAnchor="middle"
                          fontSize={18}
                          fontWeight={700}
                          fill={isSelected ? 'var(--theme-brand-text)' : '#92400E'}
                          fontFamily="Inter, system-ui, sans-serif"
                        >
                          {symbol}
                        </text>
                        {node.type === 'exclusiveGateway' && (
                          <text
                            x={node.gatewayLabelPos?.x ?? cx}
                            y={node.gatewayLabelPos?.y ?? node.y + node.height + 14}
                            textAnchor="middle"
                            fontSize={9.5}
                            fontWeight={600}
                            fill="#475569"
                            fontFamily="Inter, system-ui, sans-serif"
                          >
                            {node.shortLines.join(' ')}
                          </text>
                        )}
                      </g>
                    );
                  }

                  // Task nodes (User / Service / Business Rule)
                  const typeTag =
                    node.type === 'userTask'
                      ? 'USER'
                      : node.type === 'businessRuleTask'
                      ? 'RULE'
                      : 'AUTO';
                  const tagColor =
                    node.type === 'userTask'
                      ? '#334155'
                      : node.type === 'businessRuleTask'
                      ? 'var(--theme-brand-text)'
                      : '#047857';

                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      opacity={dimmed ? 0.25 : 1}
                      className="cursor-pointer"
                    >
                      <rect
                        x={node.x}
                        y={node.y}
                        width={node.width}
                        height={node.height}
                        rx={8}
                        fill={isSelected ? 'var(--theme-brand-soft)' : '#FFFFFF'}
                        stroke={isSelected ? 'var(--theme-brand-text)' : '#64748B'}
                        strokeWidth={isSelected ? 2.5 : 1.25}
                      />
                      <text
                        x={node.x + 8}
                        y={node.y + 13}
                        fontSize={8}
                        fontWeight={700}
                        fill={tagColor}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {typeTag}
                      </text>
                      {node.shortLines.map((line, i) => (
                        <text
                          key={line}
                          x={cx}
                          y={node.y + (node.shortLines.length === 1 ? 37 : 31 + i * 14)}
                          textAnchor="middle"
                          fontSize={10.5}
                          fontWeight={600}
                          fill="#0F172A"
                          fontFamily="Inter, system-ui, sans-serif"
                        >
                          {line}
                        </text>
                      ))}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Compact Legend */}
            <div className="px-4 py-2.5 border-t border-slate-200 flex flex-wrap items-center gap-4 text-[11px] text-slate-600 bg-white">
              <span>
                <strong className="font-mono text-slate-800">USER</strong> Human task
              </span>
              <span>
                <strong className="font-mono text-emerald-700">AUTO</strong> Service / AI task
              </span>
              <span>
                <strong className="font-mono text-brand-text">RULE</strong> DMN policy rules
              </span>
              <span>
                <strong className="text-amber-700">+ / ×</strong> Parallel / Exclusive gateway
              </span>
              <span>
                <strong className="text-emerald-700">○ Start</strong> ·{' '}
                <strong className="text-slate-900">◎ Settled</strong> ·{' '}
                <strong className="text-brand-text">◎ Declined</strong>
              </span>
              <span>
                <strong className="text-brand-text tracking-tighter">┄┄</strong> Exception / edge
                case path
              </span>
            </div>
          </section>

          {/* Right-hand Element Inspector */}
          <aside className="xl:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <p className="text-xs font-medium text-brand-text">
                {ELEMENT_TYPE_LABELS[selectedNode.type]} · {selectedNode.stage}
              </p>
              <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                {selectedNode.name}
              </h2>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                {selectedNode.description}
              </p>
            </div>

            <dl className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5">
                <dt className="font-semibold text-slate-700">Swimlane / owner</dt>
                <dd className="mt-0.5 text-slate-600">
                  {selectedLane?.name ?? selectedNode.laneId}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-semibold text-slate-700">Scenario path</dt>
                <dd className="mt-0.5 text-slate-600">
                  {formatScenarioLabels(selectedNode.scenarios)}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-semibold text-slate-700">BPMN element ID</dt>
                <dd className="mt-0.5 font-mono text-slate-600">{selectedNode.id}</dd>
              </div>
              <div className="py-2.5">
                <dt className="font-semibold text-slate-700">BIAN 9.0 Service Domain</dt>
                <dd className="mt-0.5 text-slate-800 font-medium">
                  {selectedNode.bianDomain}
                </dd>
                {selectedNode.bianApi && (
                  <dd className="mt-1 font-mono text-[11px] text-brand-text break-all">
                    {selectedNode.bianApi}
                  </dd>
                )}
              </div>
              <div className="py-2.5">
                <dt className="font-semibold text-slate-700">Mapped capabilities</dt>
                <dd className="mt-0.5 font-mono text-slate-600">
                  {selectedNode.capabilities.join(' · ')}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-semibold text-slate-700">Compliance controls</dt>
                <dd className="mt-0.5 font-mono text-slate-600">
                  {selectedNode.compliance.join(' · ')}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-semibold text-slate-700">SLA target</dt>
                <dd className="mt-0.5 text-slate-600 tabular-nums">
                  {selectedNode.slaTarget}
                </dd>
              </div>
              {selectedNode.exceptionPath && (
                <div className="py-2.5">
                  <dt className="font-semibold text-slate-700">Exception / fallback</dt>
                  <dd className="mt-0.5 text-amber-800 leading-relaxed">
                    {selectedNode.exceptionPath}
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      )}

      {/* Process Table Tab */}
      {activeTab === 'table' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Stage</th>
                  <th className="py-3 px-4 whitespace-nowrap">ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Type</th>
                  <th className="py-3 px-4 whitespace-nowrap">Path</th>
                  <th className="py-3 px-4">Activity &amp; Swimlane</th>
                  <th className="py-3 px-4">BIAN 9.0 Domain</th>
                  <th className="py-3 px-4 whitespace-nowrap">Caps / Regs</th>
                  <th className="py-3 px-4 whitespace-nowrap">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTableNodes.map((node) => {
                  const laneName =
                    BPMN_LANES.find((l) => l.id === node.laneId)?.name ?? node.laneId;
                  return (
                    <tr
                      key={node.id}
                      onClick={() => {
                        setSelectedNodeId(node.id);
                        setActiveTab('diagram');
                      }}
                      className="cursor-pointer hover:bg-slate-50/80 align-top"
                    >
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap font-medium">
                        {node.stage}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {node.id}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                        {ELEMENT_TYPE_LABELS[node.type]}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                        {formatScenarioLabels(node.scenarios)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{node.name}</div>
                        <div className="mt-0.5 text-slate-500">{laneName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-xs">
                        {node.bianDomain}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                        <div>{node.capabilities.join(', ')}</div>
                        <div className="mt-0.5 text-slate-400">
                          {node.compliance.join(', ')}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums">
                        {node.slaTarget}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Raw BPMN 2.0 XML Tab */}
      {activeTab === 'xml' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Standards-compliant BPMN 2.0 XML (with BPMN-DI layout)
              </h2>
              <p className="text-xs text-slate-500">
                Open directly in Camunda Modeler, Signavio, Bizagi, or draw.io.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyXml}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy XML
              </button>
              <button
                type="button"
                onClick={handleDownloadBpmn}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download .bpmn
              </button>
            </div>
          </div>
          <pre className="p-5 overflow-x-auto max-h-[560px] text-[11px] leading-relaxed font-mono text-slate-700 bg-slate-50">
            {xmlContent}
          </pre>
        </section>
      )}

      <DocumentRevisionPanel docKey="bpmn" onNotify={onNotify} />
    </div>
  );
}
