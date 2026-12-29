import { formatRevisionMarkdown } from './revisionHistory';

export interface ColorTokenSpec {
  id: string;
  name: string;
  cssVar: string;
  hex: string;
  group: 'Obsidian Rail' | 'Swiss Canvas & Ink' | 'Brand & Semantic Signals';
  usage: string;
  wcagContrast: string;
  textOnSwatch: 'light' | 'dark';
}

export interface TypographyScaleSpec {
  level: string;
  fontFamily: string;
  sizeWeight: string;
  trackingLineHeight: string;
  usage: string;
  sampleText: string;
}

export interface ChartRampStep {
  step: string;
  name: string;
  hex: string;
  role: string;
  exampleSeries: string;
}

export interface A4PrintRuleSpec {
  element: string;
  specification: string;
  hexOrToken: string;
  rationale: string;
}

export interface SwissPrincipleRule {
  id: string;
  principle: string;
  doRule: string;
  dontRule: string;
  standardRef: string;
}

export const DESIGN_SYSTEM_META = {
  codename: 'Swiss Obsidian & Crimson',
  version: 'v2.0 (Deloitte-Inspired Ultra-Minimal Swiss Consulting)',
  posture: 'Obsidian Dark Navigation Rail (#0B0E11) + Crisp Light Analytical Canvas (#F6F7F9 / #FFFFFF)',
  brandAccent: 'Eric Home Crimson (#C80000) + Deloitte Signal Green (#26890D / #86BC25)',
  accessibility: 'WCAG 2.1 Level AA Verified (≥4.5:1 body · ≥3.0:1 display & UI controls)',
};

export const COLOR_TOKENS: ColorTokenSpec[] = [
  {
    id: 'CLR-01',
    name: 'Obsidian Rail',
    cssVar: '--color-rail-obsidian',
    hex: '#0B0E11',
    group: 'Obsidian Rail',
    usage: 'Desktop & mobile left navigation sidebar, A4 contract masthead band, primary chart leader bars.',
    wcagContrast: '19.3:1 vs #FFFFFF (AAA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-02',
    name: 'Carbon Surface',
    cssVar: '--color-rail-surface',
    hex: '#151A21',
    group: 'Obsidian Rail',
    usage: 'Workspace mode switcher tray, active/hover nav row fill inside Obsidian sidebar.',
    wcagContrast: '16.5:1 vs #FFFFFF (AAA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-03',
    name: 'Graphite Hairline',
    cssVar: '--color-rail-border',
    hex: '#232A34',
    group: 'Obsidian Rail',
    usage: '1px structural dividers, section rules, and subtle borders inside dark rail containers.',
    wcagContrast: 'Structural 1px rule',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-04',
    name: 'Swiss Canvas',
    cssVar: '--color-canvas',
    hex: '#F6F7F9',
    group: 'Swiss Canvas & Ink',
    usage: 'Global workspace backdrop (<2% cool saturation) framing crisp pure-white analytical panels.',
    wcagContrast: '18.1:1 vs #0B0E11 (AAA)',
    textOnSwatch: 'dark',
  },
  {
    id: 'CLR-05',
    name: 'Pure Surface',
    cssVar: '--color-surface',
    hex: '#FFFFFF',
    group: 'Swiss Canvas & Ink',
    usage: 'Flat content panels, tables, calculators, modals, top breadcrumb bar, and A4 bank paper.',
    wcagContrast: '19.3:1 vs #0B0E11 (AAA)',
    textOnSwatch: 'dark',
  },
  {
    id: 'CLR-06',
    name: 'Swiss Hairline',
    cssVar: '--color-hairline',
    hex: '#E2E6EC',
    group: 'Swiss Canvas & Ink',
    usage: '1px card borders, table rules, and section dividers — replaces heavy drop shadows.',
    wcagContrast: 'Structural 1px rule',
    textOnSwatch: 'dark',
  },
  {
    id: 'CLR-07',
    name: 'Primary Ink',
    cssVar: '--color-ink',
    hex: '#0B0E11',
    group: 'Swiss Canvas & Ink',
    usage: 'Display headlines, KPI figures, table primary values, and active light-surface tabs.',
    wcagContrast: '19.3:1 on #FFFFFF (AAA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-08',
    name: 'Secondary Ink',
    cssVar: '--color-ink-secondary',
    hex: '#475467',
    group: 'Swiss Canvas & Ink',
    usage: 'Analytical prose, card body descriptions, policy clauses, and table secondary columns.',
    wcagContrast: '7.6:1 on #FFFFFF (AAA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-09',
    name: 'Muted Metadata',
    cssVar: '--color-subtle',
    hex: '#667085',
    group: 'Swiss Canvas & Ink',
    usage: 'Quiet unboxed metadata separated by ·, axis labels, timestamps, and footnotes.',
    wcagContrast: '4.9:1 on #FFFFFF (AA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-10',
    name: 'Eric Home Crimson',
    cssVar: '--color-brand',
    hex: '#C80000',
    group: 'Brand & Semantic Signals',
    usage: 'Primary CTAs, active Obsidian rail vertical bar, focal challenger/accelerated chart series, A4 signature rule.',
    wcagContrast: '5.9:1 with #FFFFFF (AA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-11',
    name: 'Crimson Hover',
    cssVar: '--color-brand-hover',
    hex: '#9E0000',
    group: 'Brand & Semantic Signals',
    usage: 'Primary CTA hover & active press states for crisp interactive feedback (≤150ms).',
    wcagContrast: '8.2:1 with #FFFFFF (AAA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-12',
    name: 'Deloitte Signal Green',
    cssVar: '--color-signal-green',
    hex: '#26890D',
    group: 'Brand & Semantic Signals',
    usage: 'Light-canvas positive outcomes: NPV gains, verified CDR/KYC, Green ESG lending, Endorsed resolutions.',
    wcagContrast: '4.6:1 on #FFFFFF (AA)',
    textOnSwatch: 'light',
  },
  {
    id: 'CLR-13',
    name: 'Deloitte Rail Lime',
    cssVar: '--color-signal-lime',
    hex: '#86BC25',
    group: 'Brand & Semantic Signals',
    usage: 'Strictly for high-contrast positive/executive accents on #0B0E11 Obsidian surfaces (never on white).',
    wcagContrast: '8.4:1 on #0B0E11 (AAA)',
    textOnSwatch: 'dark',
  },
  {
    id: 'CLR-14',
    name: 'Advisory Amber',
    cssVar: '--color-signal-amber',
    hex: '#B45309',
    group: 'Brand & Semantic Signals',
    usage: 'Conditional approvals, pending witnessing checks, and approaching APRA DTI ≥6x thresholds.',
    wcagContrast: '5.0:1 on #FFFFFF (AA)',
    textOnSwatch: 'light',
  },
];

export const TYPOGRAPHY_SCALE: TypographyScaleSpec[] = [
  {
    level: 'Page Title (H1)',
    fontFamily: 'Plus Jakarta Sans',
    sizeWeight: '24px · Bold (700)',
    trackingLineHeight: '−0.02em · 1.25',
    usage: 'Top-level screen & Executive Proposal titles (text-wrap: balance).',
    sampleText: 'Executive Project Proposal & Board Brief',
  },
  {
    level: 'Section Heading (H2)',
    fontFamily: 'Plus Jakarta Sans',
    sizeWeight: '16px · Bold (700)',
    trackingLineHeight: '−0.02em · 1.35',
    usage: 'Analytical table headers, numbered Swiss chapters (01., 02., 03.).',
    sampleText: '01. 5-Year AU Home Loan Market Share Trend',
  },
  {
    level: 'Body & Analytical Prose',
    fontFamily: 'Public Sans',
    sizeWeight: '13px–14px · Regular (400)',
    trackingLineHeight: '0em · 1.55',
    usage: 'Executive narratives, policy clauses, compliance descriptions (max 70ch measure).',
    sampleText: 'Australian ADI residential mortgages expanded +31% over five years to $2.56T.',
  },
  {
    level: 'Financial KPI & Data Table',
    fontFamily: 'JetBrains Mono',
    sizeWeight: '12px–24px · SemiBold (600)',
    trackingLineHeight: 'tabular-nums · 1.2',
    usage: 'All AUD currency values, interest rates, LVRs, DTI ratios, NPV, and document IDs.',
    sampleText: '$11.80M · 5.92% p.a. · LVR 79.1% · NPV +$19.2M',
  },
];

export const CHART_PALETTE_SERIES: ChartRampStep[] = [
  {
    step: 'Series 1',
    name: 'Obsidian Primary',
    hex: '#0B0E11',
    role: 'Dominant market leader or primary baseline series.',
    exampleSeries: 'CBA (25.0%), Gate 3 Scale, Primary Benchmark',
  },
  {
    step: 'Series 2',
    name: 'Charcoal Secondary',
    hex: '#2B323C',
    role: 'Second tier major comparison series.',
    exampleSeries: 'Westpac (20.8%), Gate 1 MVP Tranche',
  },
  {
    step: 'Series 3',
    name: 'Steel Mid-Tone',
    hex: '#525D6C',
    role: 'Third tier structural peer series.',
    exampleSeries: 'NAB (14.1%), Standard Amortization Curve',
  },
  {
    step: 'Series 4',
    name: 'Pewter Neutral',
    hex: '#8894A4',
    role: 'Fourth tier peer or historical comparison series.',
    exampleSeries: 'ANZ excl. Suncorp (13.1%), Gate 0 Discovery',
  },
  {
    step: 'Focal',
    name: 'Eric Home Crimson',
    hex: '#C80000',
    role: 'Single focal story series (challenger growth, accelerated payoff, record metric).',
    exampleSeries: 'Macquarie (+3.6 pp), Accelerated Offset Curve, Q3 81.7% Record',
  },
  {
    step: 'Positive',
    name: 'Deloitte Signal Green',
    hex: '#26890D',
    role: 'Positive delta callouts, cumulative interest saved, ESG & compliant milestones.',
    exampleSeries: 'Broker +15.2 pp 5-Yr Delta, Interest Saved, Approved Status',
  },
  {
    step: 'Remainder',
    name: 'Swiss Silver',
    hex: '#DCE1E8',
    role: 'Rest-of-market / residual bars and horizontal SVG chart gridlines.',
    exampleSeries: 'Other ADIs (19.6%), Direct Channel Remainder, Grid Rules',
  },
];

export const A4_PRINT_SPEC: A4PrintRuleSpec[] = [
  {
    element: 'Top Institutional Masthead',
    specification: 'Obsidian #0B0E11 top bar (6px) paired with Eric Home Crimson #C80000 signature rule (2px) & EH monogram.',
    hexOrToken: '#0B0E11 + #C80000',
    rationale: 'Conveys institutional banking permanence while printing cleanly in both color and monochrome laser.',
  },
  {
    element: 'Financial Schedule Grid',
    specification: 'Flat 1px #E2E6EC bordered tables with #F6F7F9 highlight rows and JetBrains Mono right-aligned tabular figures.',
    hexOrToken: '#FFFFFF / #F6F7F9 / #E2E6EC',
    rationale: 'Prevents misreading of NCCP s.17 Financial Table amounts, rates, and settlement funding shortfalls.',
  },
  {
    element: 'Section Headings & Statutory Warnings',
    specification: 'Crisp 1.5px #0B0E11 bottom rule under numbered clauses; unboxed high-contrast warning frames (zero thick left stripes).',
    hexOrToken: '#0B0E11 · 1.5px bottom rule',
    rationale: 'Aligns with Swiss legal typography standards for Australian consumer credit contracts (SIGN-01..11).',
  },
  {
    element: 'Execution & Witnessing Blocks',
    specification: 'Dual-mode ETA 1999 e-Sign (Deloitte Signal Green #26890D executed confirmation) and Wet-Sign print witness boxes.',
    hexOrToken: '#26890D / #0B0E11',
    rationale: 'Clearly separates digital audit hash certificates from wet-ink blue/black pen & witness signature lines.',
  },
];

export const SWISS_DESIGN_PRINCIPLES: SwissPrincipleRule[] = [
  {
    id: 'SW-01',
    principle: '60–30–10 Swiss Surface Discipline',
    doRule: 'Keep ≥60% crisp light canvas (#F6F7F9 / #FFFFFF), 30% Obsidian rail & neutral hairlines, and ≤10% Crimson/Green signals.',
    dontRule: 'Never flood screens with red backgrounds, gradient meshes, or competing high-contrast banners.',
    standardRef: 'Executive Readability · 1440px Grid',
  },
  {
    id: 'SW-02',
    principle: 'Flat Hairlines Over Drop Shadows & Thick Stripes',
    doRule: 'Separate containers using crisp 1px #E2E6EC borders, subtle surface contrast, and generous 24px spacing.',
    dontRule: 'Prohibit heavy drop shadows, nested card-in-card boxes, and thick left accent bars (border-l-4).',
    standardRef: 'Ultra-Minimal Swiss Consulting',
  },
  {
    id: 'SW-03',
    principle: 'Zero-Pill Metadata & Clean Typography',
    doRule: 'Render static metadata (dates, IDs, categories, statuses) as quiet unboxed text with · separators.',
    dontRule: 'Never wrap static labels in rounded pill capsules, decorative status dots, or all-caps micro-shouting.',
    standardRef: 'Information Density & Clarity',
  },
  {
    id: 'SW-04',
    principle: 'Tabular Numerals & Non-Color State Signaling',
    doRule: 'Apply font-mono tabular-nums to every financial value and always pair semantic colors (#26890D / #C80000 / #B45309) with explicit text.',
    dontRule: 'Never rely on color alone for credit pass/fail, DTI breaches, or compliance readiness.',
    standardRef: 'WCAG 2.1 Level AA (NFR-UX-01)',
  },
];

export function generateDesignSystemMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Design System & Brand Guidelines',
    '',
    `> **Codename:** ${DESIGN_SYSTEM_META.codename} · **Version:** ${DESIGN_SYSTEM_META.version}`,
    `> **Posture:** ${DESIGN_SYSTEM_META.posture}`,
    `> **Brand Accent:** ${DESIGN_SYSTEM_META.brandAccent}`,
    `> **Accessibility:** ${DESIGN_SYSTEM_META.accessibility}`,
    '',
    '## 01. Color Token System (Swiss Obsidian & Crimson)',
    '',
    '| ID | Token Name | CSS Variable | Hex | Group | Usage | WCAG Contrast |',
    '| :--- | :--- | :--- | :---: | :--- | :--- | :--- |',
  ];

  for (const c of COLOR_TOKENS) {
    lines.push(
      `| ${c.id} | **${c.name}** | \`${c.cssVar}\` | \`${c.hex}\` | ${c.group} | ${c.usage} | ${c.wcagContrast} |`
    );
  }

  lines.push('', '## 02. Typography Hierarchy (2 + 1 Font Rule)', '');
  lines.push('| Level | Font Family | Size & Weight | Tracking / Line-Height | Usage |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const t of TYPOGRAPHY_SCALE) {
    lines.push(`| **${t.level}** | ${t.fontFamily} | ${t.sizeWeight} | ${t.trackingLineHeight} | ${t.usage} |`);
  }

  lines.push('', '## 03. Data Visualization & Chart Palette Ramp', '');
  lines.push('| Step | Name | Hex | Role | Applied Series |');
  lines.push('| :--- | :--- | :---: | :--- | :--- |');
  for (const ch of CHART_PALETTE_SERIES) {
    lines.push(`| ${ch.step} | **${ch.name}** | \`${ch.hex}\` | ${ch.role} | ${ch.exampleSeries} |`);
  }

  lines.push('', '## 04. Institutional A4 Bank PDF & Print Specification', '');
  lines.push('| Document Element | Swiss Print Specification | Hex / Token | Rationale |');
  lines.push('| :--- | :--- | :---: | :--- |');
  for (const p of A4_PRINT_SPEC) {
    lines.push(`| **${p.element}** | ${p.specification} | \`${p.hexOrToken}\` | ${p.rationale} |`);
  }

  lines.push('', '## 05. Ultra-Minimal Swiss Consulting Governance Rules', '');
  lines.push('| ID | Principle | Do | Avoid | Reference |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const r of SWISS_DESIGN_PRINCIPLES) {
    lines.push(`| ${r.id} | **${r.principle}** | ${r.doRule} | ${r.dontRule} | ${r.standardRef} |`);
  }

  lines.push(formatRevisionMarkdown('designsystem'));
  return lines.join('\n');
}
