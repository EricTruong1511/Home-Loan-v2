import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  A4_PRINT_SPEC,
  CHART_PALETTE_SERIES,
  COLOR_TOKENS,
  ColorTokenSpec,
  DESIGN_SYSTEM_META,
  generateDesignSystemMarkdown,
  SWISS_DESIGN_PRINCIPLES,
  TYPOGRAPHY_SCALE,
} from '../data/designSystemData';
import { BANK_THEMES, BankThemeId } from '../lib/bankThemes';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';

interface DesignSystemViewProps {
  activeTheme: BankThemeId;
  onSelectTheme: (themeId: BankThemeId) => void;
  onNotify: (message: string) => void;
}

type DesignTab = 'colors' | 'typography' | 'charts' | 'governance';

export function DesignSystemView({
  activeTheme,
  onSelectTheme,
  onNotify,
}: DesignSystemViewProps) {
  const [activeTab, setActiveTab] = useState<DesignTab>('colors');
  const [colorGroup, setColorGroup] = useState<'All' | ColorTokenSpec['group']>('All');
  const [surfacePreview, setSurfacePreview] = useState<'light' | 'obsidian'>('light');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredTokens = useMemo(() => {
    if (colorGroup === 'All') return COLOR_TOKENS;
    return COLOR_TOKENS.filter((t) => t.group === colorGroup);
  }, [colorGroup]);

  const handleCopyToken = async (id: string, value: string, label: string) => {
    const ok = await copyMarkdownText(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
      onNotify(`Copied ${label} (${value})`);
    }
  };

  const handleCopyMarkdown = async () => {
    const ok = await copyMarkdownText(generateDesignSystemMarkdown());
    onNotify(
      ok
        ? 'Design System Markdown copied to clipboard.'
        : 'Could not copy automatically. Use Download .md instead.'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadMarkdownFile('design-system.md', generateDesignSystemMarkdown());
    onNotify('Downloaded design-system.md');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-mono font-semibold text-slate-700">DS-2026-V2</span>
            <span aria-hidden="true">·</span>
            <span>{DESIGN_SYSTEM_META.codename}</span>
            <span aria-hidden="true">·</span>
            <span>Ultra-Minimal Swiss Consulting</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B0E11]">
            Design System &amp; Brand Guidelines
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Canonical color tokens, typography scale, chart ramp, institutional A4 PDF print rules,
            and WCAG 2.1 AA contrast standards powering Eric Home.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-[#E2E6EC] rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

      {/* Live Big 4 AU Bank Theme Switcher */}
      <section
        className="bg-white border border-hairline rounded-lg p-5 space-y-4"
        aria-label="Big 4 Australian Bank Theme Switcher"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-ink">
              Live Project Theme Switcher — Eric Home &amp; Big 4 AU Banks
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Click any institutional theme below (or use the sidebar rail switcher) to re-theme the
              entire app, charts, controls, and A4 bank PDFs instantaneously.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
            5 Presets · WCAG AA Verified
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {BANK_THEMES.map((theme) => {
            const isSelected = activeTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectTheme(theme.id)}
                className={`text-left rounded-lg border p-3.5 transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-ink bg-canvas ring-1 ring-ink'
                    : 'border-hairline bg-white hover:border-slate-300'
                }`}
              >
                <div className="space-y-2.5">
                  {/* 3-Band Institutional Swatch Bar */}
                  <div className="h-7 w-full rounded-md overflow-hidden flex border border-black/10">
                    <div
                      className="w-1/2 h-full"
                      style={{ backgroundColor: theme.railBg }}
                      title={`Rail: ${theme.railBg}`}
                    />
                    <div
                      className="w-1/3 h-full"
                      style={{ backgroundColor: theme.brand }}
                      title={`Primary Accent: ${theme.brand}`}
                    />
                    <div
                      className="w-1/6 h-full"
                      style={{ backgroundColor: theme.canvas }}
                      title={`Canvas: ${theme.canvas}`}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{theme.name}</span>
                      {isSelected && (
                        <span className="text-[10px] font-mono font-semibold text-[#26890D]">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">{theme.subtitle}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] font-mono text-slate-500">
                  <span>{theme.railBg}</span>
                  <span style={{ color: theme.brandText }} className="font-semibold">
                    {theme.brand}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* System Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Design system summary">
        <div className="bg-rail-obsidian text-white border border-rail-border rounded-lg p-5">
          <p className="text-xs text-rail-muted">Navigation Posture</p>
          <p className="mt-2 text-lg font-bold font-mono tabular-nums">
            {BANK_THEMES.find((t) => t.id === activeTheme)?.railBg ?? '#0B0E11'}
          </p>
          <p className="mt-1 text-xs text-rail-signal">
            {BANK_THEMES.find((t) => t.id === activeTheme)?.subtitle}
          </p>
        </div>
        <div className="bg-white border border-hairline rounded-lg p-5">
          <p className="text-xs text-slate-500">Primary Brand Accent</p>
          <p className="mt-2 text-lg font-bold font-mono text-brand-text tabular-nums">
            {BANK_THEMES.find((t) => t.id === activeTheme)?.brand ?? '#C80000'}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {BANK_THEMES.find((t) => t.id === activeTheme)?.contrastNote}
          </p>
        </div>
        <div className="bg-white border border-hairline rounded-lg p-5">
          <p className="text-xs text-slate-500">Deloitte Positive Signal</p>
          <p className="mt-2 text-lg font-bold font-mono text-[#26890D] tabular-nums">#26890D</p>
          <p className="mt-1 text-xs text-slate-600">Verified · NPV · ESG (#86BC25 dark)</p>
        </div>
        <div className="bg-white border border-hairline rounded-lg p-5">
          <p className="text-xs text-slate-500">Typography &amp; Grid</p>
          <p className="mt-2 text-lg font-bold text-ink">2 + 1 Swiss</p>
          <p className="mt-1 text-xs text-slate-600">Plus Jakarta · Public · JetBrains Mono</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          {(
            [
              { id: 'colors', label: `Colors & Tokens (${COLOR_TOKENS.length})` },
              { id: 'typography', label: 'Typography & Layout' },
              { id: 'charts', label: 'Charts & A4 Print' },
              { id: 'governance', label: 'Swiss Governance & WCAG' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#0B0E11] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B0E11]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500">{DESIGN_SYSTEM_META.accessibility}</p>
      </div>

      {/* TAB 1: COLORS & TOKENS */}
      {activeTab === 'colors' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(
                ['All', 'Obsidian Rail', 'Swiss Canvas & Ink', 'Brand & Semantic Signals'] as const
              ).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setColorGroup(grp)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    colorGroup === grp
                      ? 'bg-white text-[#0B0E11] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B0E11]'
                  }`}
                >
                  {grp === 'All' ? 'All 14 Tokens' : grp}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">Click any swatch to copy hex code</p>
          </div>

          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTokens.map((tok) => {
              const isCopied = copiedId === tok.id;
              return (
                <article
                  key={tok.id}
                  className="bg-white border border-[#E2E6EC] rounded-lg overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => void handleCopyToken(tok.id, tok.hex, tok.name)}
                    className="h-20 px-4 py-3 flex flex-col justify-between text-left transition-opacity hover:opacity-95 cursor-pointer border-b border-[#E2E6EC]"
                    style={{ backgroundColor: tok.hex }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          tok.textOnSwatch === 'light' ? 'text-white/80' : 'text-[#0B0E11]/70'
                        }`}
                      >
                        {tok.id} · {tok.group}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          tok.textOnSwatch === 'light' ? 'text-white' : 'text-[#0B0E11]'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> {tok.hex}
                          </>
                        )}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-bold tracking-tight ${
                        tok.textOnSwatch === 'light' ? 'text-white' : 'text-[#0B0E11]'
                      }`}
                    >
                      {tok.name}
                    </span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3 text-xs">
                    <p className="text-slate-600 leading-relaxed">{tok.usage}</p>
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyToken(`${tok.id}-var`, `var(${tok.cssVar})`, tok.cssVar)
                        }
                        className="font-mono text-[11px] text-slate-600 hover:text-[#C80000] truncate cursor-pointer"
                      >
                        {tok.cssVar}
                      </button>
                      <span className="font-mono text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0">
                        {tok.wcagContrast}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Interactive Surface Contrast Specimen */}
          <section className="bg-white border border-[#E2E6EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-[#0B0E11]">
                  Live Surface &amp; Contrast Specimen
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Compare how Eric Home Crimson and Deloitte Signal Green adapt between Crisp Light
                  Canvas and Obsidian Dark Rail contexts.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start shrink-0">
                <button
                  type="button"
                  onClick={() => setSurfacePreview('light')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    surfacePreview === 'light'
                      ? 'bg-white text-[#0B0E11] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B0E11]'
                  }`}
                >
                  Light Analytical Canvas
                </button>
                <button
                  type="button"
                  onClick={() => setSurfacePreview('obsidian')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    surfacePreview === 'obsidian'
                      ? 'bg-[#0B0E11] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0B0E11]'
                  }`}
                >
                  Obsidian Navigation Rail
                </button>
              </div>
            </div>

            {surfacePreview === 'light' ? (
              <div className="bg-[#F6F7F9] border border-[#E2E6EC] rounded-lg p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-[#E2E6EC] rounded-lg p-4 space-y-1.5">
                  <p className="text-xs text-[#667085]">Primary KPI · Light Surface</p>
                  <p className="text-2xl font-bold font-mono text-[#0B0E11] tabular-nums">$19.2M</p>
                  <p className="text-xs font-semibold text-[#26890D]">
                    +44% IRR · Deloitte Signal Green AA
                  </p>
                </div>
                <div className="bg-white border border-[#E2E6EC] rounded-lg p-4 space-y-1.5">
                  <p className="text-xs text-[#667085]">Focal Action · Eric Home Crimson</p>
                  <p className="text-sm font-bold text-[#0B0E11]">Approval SLA Benchmark</p>
                  <button
                    type="button"
                    onClick={() => onNotify('Primary Crimson CTA (#C80000 · 5.9:1 AA) verified.')}
                    className="mt-1 px-3.5 py-1.5 text-xs font-medium text-white bg-[#C80000] hover:bg-[#9E0000] rounded-md transition-colors cursor-pointer"
                  >
                    Approve Gate 1 Tranche
                  </button>
                </div>
                <div className="bg-white border border-[#E2E6EC] rounded-lg p-4 space-y-1.5">
                  <p className="text-xs text-[#667085]">Unboxed Swiss Metadata</p>
                  <p className="text-xs text-[#475467]">
                    TOGAF 10 · BIAN 9.0 · ISO 20022 · APRA CPS 230
                  </p>
                  <p className="text-xs font-semibold text-[#B45309]">
                    Conditional · Pending Witness QC
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-[#0B0E11] border border-[#232A34] rounded-lg p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-white">
                <div className="bg-[#151A21] border border-[#232A34] rounded-lg p-4 space-y-1.5">
                  <p className="text-xs text-slate-400">Active Rail State · Obsidian</p>
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                    <span className="w-0.5 h-4 bg-[#C80000] rounded-full" />
                    Executive Proposal
                  </div>
                  <p className="text-xs text-[#86BC25] font-mono">
                    8.4:1 AAA · Signal Lime on Obsidian
                  </p>
                </div>
                <div className="bg-[#151A21] border border-[#232A34] rounded-lg p-4 space-y-1.5">
                  <p className="text-xs text-slate-400">Mode Switcher Contrast</p>
                  <div className="grid grid-cols-3 gap-1 bg-[#0B0E11] p-1 rounded-md border border-[#232A34] text-[11px] font-semibold">
                    <span className="text-center py-1 text-slate-400">Customer</span>
                    <span className="text-center py-1 text-slate-400">Banker</span>
                    <span className="text-center py-1 bg-white text-[#0B0E11] rounded-xs">Docs</span>
                  </div>
                  <p className="text-[11px] text-slate-400">19.3:1 active segment contrast</p>
                </div>
                <div className="bg-[#151A21] border border-[#232A34] rounded-lg p-4 space-y-1.5">
                  <p className="text-xs text-slate-400">Institutional Masthead Rule</p>
                  <p className="text-sm font-bold text-white">Eric Home Loans Pty Ltd</p>
                  <div className="h-0.5 w-16 bg-[#C80000]" />
                  <p className="text-[11px] text-slate-400 font-mono">ACL 000000 · AU Sovereign</p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: TYPOGRAPHY & LAYOUT */}
      {activeTab === 'typography' && (
        <div className="space-y-6">
          <section className="bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
            <div className="p-5 border-b border-[#E2E6EC]">
              <h2 className="text-base font-bold text-[#0B0E11]">
                Typography Scale — 2 + 1 Swiss Font Architecture
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Pairs Plus Jakarta Sans for display structure with Public Sans for dense prose and
                JetBrains Mono (tabular-nums) for every financial and regulatory number.
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {TYPOGRAPHY_SCALE.map((row) => (
                <div
                  key={row.level}
                  className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  <div className="lg:col-span-3 space-y-0.5">
                    <p className="text-xs font-bold text-[#0B0E11]">{row.level}</p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {row.fontFamily} · {row.sizeWeight}
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">{row.trackingLineHeight}</p>
                  </div>
                  <div className="lg:col-span-6">
                    <p
                      className={
                        row.level.startsWith('Page Title')
                          ? 'text-2xl font-bold tracking-tight text-[#0B0E11]'
                          : row.level.startsWith('Section Heading')
                          ? 'text-base font-bold tracking-tight text-[#0B0E11]'
                          : row.level.startsWith('Financial KPI')
                          ? 'text-base font-mono font-semibold text-[#0B0E11] tabular-nums'
                          : 'text-sm text-slate-700 leading-relaxed'
                      }
                    >
                      {row.sampleText}
                    </p>
                  </div>
                  <div className="lg:col-span-3 text-xs text-slate-500">{row.usage}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: CHARTS & A4 PRINT */}
      {activeTab === 'charts' && (
        <div className="space-y-6">
          {/* 7-Step Swiss Chart Ramp */}
          <section className="bg-white border border-[#E2E6EC] rounded-lg p-6 space-y-5">
            <div className="pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#0B0E11]">
                Unified Swiss Data Visualization Ramp
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                High-contrast monochrome Obsidian-to-Silver neutral steps keep multi-series charts
                calm so Eric Home Crimson (#C80000) and Deloitte Signal Green (#26890D) immediately
                direct executive attention.
              </p>
            </div>

            {/* Live Ramp Strip */}
            <div className="h-9 w-full flex rounded-md overflow-hidden border border-[#E2E6EC] text-[10px] font-mono font-semibold">
              {CHART_PALETTE_SERIES.map((step) => {
                const isLightText = step.hex !== '#DCE1E8';
                return (
                  <div
                    key={step.step}
                    style={{ backgroundColor: step.hex }}
                    className={`flex-1 flex items-center justify-center border-l first:border-l-0 border-white/25 ${
                      isLightText ? 'text-white' : 'text-[#0B0E11]'
                    }`}
                  >
                    {step.hex}
                  </div>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E6EC] bg-[#F6F7F9] text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Series Step</th>
                    <th className="py-3 px-4 whitespace-nowrap">Token Name</th>
                    <th className="py-3 px-4 whitespace-nowrap">Hex</th>
                    <th className="py-3 px-4">Analytical Role</th>
                    <th className="py-3 px-4">Applied Across Eric Home</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {CHART_PALETTE_SERIES.map((ch) => (
                    <tr key={ch.step} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-600 whitespace-nowrap">
                        {ch.step}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0B0E11] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-xs border border-black/10 shrink-0"
                            style={{ backgroundColor: ch.hex }}
                          />
                          {ch.name}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {ch.hex}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{ch.role}</td>
                      <td className="py-3 px-4 text-slate-500">{ch.exampleSeries}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* A4 Institutional PDF Print Specification */}
          <section className="bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
            <div className="p-5 border-b border-[#E2E6EC] space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#0B0E11]">
                  Institutional A4 Bank PDF &amp; Letterhead Standard
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Applied across all 12 Outbound Letters (OB-01..12) and 11 Signable Legal Contracts
                  (SIGN-01..11) for screen preview and browser PDF print.
                </p>
              </div>

              {/* Mini Masthead Specimen */}
              <div className="border border-slate-300 rounded-md overflow-hidden max-w-2xl bg-white">
                <div className="h-1.5 bg-[#0B0E11]" />
                <div className="h-0.5 bg-[#C80000]" />
                <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC]">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-sm bg-[#0B0E11] text-white flex items-center justify-center font-bold text-xs tracking-tight">
                      EH
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#0B0E11]">Eric Home Loans Pty Ltd</p>
                      <p className="text-[10px] text-slate-500">
                        ACL 000000 · Swiss Institutional Letterhead Specimen
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[10px] text-slate-600 tabular-nums">
                    <p className="font-semibold text-[#0B0E11]">SIGN-01 · EH-HL-2026.2</p>
                    <p className="text-[#26890D] font-semibold">ETA 1999 / Wet-Sign Ready</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E6EC] bg-[#F6F7F9] text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Document Element</th>
                    <th className="py-3 px-4">Swiss Print Specification</th>
                    <th className="py-3 px-4 whitespace-nowrap">Token / Hex</th>
                    <th className="py-3 px-4">Design Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {A4_PRINT_SPEC.map((spec) => (
                    <tr key={spec.element} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-semibold text-[#0B0E11] whitespace-nowrap">
                        {spec.element}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 leading-relaxed max-w-md">
                        {spec.specification}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {spec.hexOrToken}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 leading-relaxed max-w-sm">
                        {spec.rationale}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: SWISS GOVERNANCE & WCAG */}
      {activeTab === 'governance' && (
        <section className="bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
          <div className="p-5 border-b border-[#E2E6EC]">
            <h2 className="text-base font-bold text-[#0B0E11]">
              Ultra-Minimal Swiss Consulting Governance &amp; WCAG 2.1 AA Rules
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Non-negotiable visual and accessibility guardrails enforced across all 19 program
              documents, calculators, and origination screens.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E6EC] bg-[#F6F7F9] text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Design Principle</th>
                  <th className="py-3 px-4">Mandatory Standard (Do)</th>
                  <th className="py-3 px-4">Prohibited Pattern (Avoid)</th>
                  <th className="py-3 px-4 whitespace-nowrap">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {SWISS_DESIGN_PRINCIPLES.map((r) => (
                  <tr key={r.id} className="align-top hover:bg-slate-50/70">
                    <td className="py-4 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {r.id}
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#0B0E11] whitespace-nowrap">
                      {r.principle}
                    </td>
                    <td className="py-4 px-4 text-slate-700 leading-relaxed max-w-sm">
                      {r.doRule}
                    </td>
                    <td className="py-4 px-4 text-slate-500 leading-relaxed max-w-sm">
                      {r.dontRule}
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      {r.standardRef}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <DocumentRevisionPanel docKey="designsystem" onNotify={onNotify} />
    </div>
  );
}
