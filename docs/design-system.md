# Eric Home — Design System & Brand Guidelines

> **Codename:** Swiss Obsidian & Crimson · **Version:** v2.0 (Deloitte-Inspired Ultra-Minimal Swiss Consulting)
> **Posture:** Obsidian Dark Navigation Rail (#0B0E11) + Crisp Light Analytical Canvas (#F6F7F9 / #FFFFFF)
> **Brand Accent:** Eric Home Crimson (#C80000) + Deloitte Signal Green (#26890D / #86BC25)
> **Accessibility:** WCAG 2.1 Level AA Verified (≥4.5:1 body · ≥3.0:1 display & UI controls)

## 01. Color Token System (Swiss Obsidian & Crimson)

| ID | Token Name | CSS Variable | Hex | Group | Usage | WCAG Contrast |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| CLR-01 | **Obsidian Rail** | `--color-rail-obsidian` | `#0B0E11` | Obsidian Rail | Desktop & mobile left navigation sidebar, A4 contract masthead band, primary chart leader bars. | 19.3:1 vs #FFFFFF (AAA) |
| CLR-02 | **Carbon Surface** | `--color-rail-surface` | `#151A21` | Obsidian Rail | Workspace mode switcher tray, active/hover nav row fill inside Obsidian sidebar. | 16.5:1 vs #FFFFFF (AAA) |
| CLR-03 | **Graphite Hairline** | `--color-rail-border` | `#232A34` | Obsidian Rail | 1px structural dividers, section rules, and subtle borders inside dark rail containers. | Structural 1px rule |
| CLR-04 | **Swiss Canvas** | `--color-canvas` | `#F6F7F9` | Swiss Canvas & Ink | Global workspace backdrop (<2% cool saturation) framing crisp pure-white analytical panels. | 18.1:1 vs #0B0E11 (AAA) |
| CLR-05 | **Pure Surface** | `--color-surface` | `#FFFFFF` | Swiss Canvas & Ink | Flat content panels, tables, calculators, modals, top breadcrumb bar, and A4 bank paper. | 19.3:1 vs #0B0E11 (AAA) |
| CLR-06 | **Swiss Hairline** | `--color-hairline` | `#E2E6EC` | Swiss Canvas & Ink | 1px card borders, table rules, and section dividers — replaces heavy drop shadows. | Structural 1px rule |
| CLR-07 | **Primary Ink** | `--color-ink` | `#0B0E11` | Swiss Canvas & Ink | Display headlines, KPI figures, table primary values, and active light-surface tabs. | 19.3:1 on #FFFFFF (AAA) |
| CLR-08 | **Secondary Ink** | `--color-ink-secondary` | `#475467` | Swiss Canvas & Ink | Analytical prose, card body descriptions, policy clauses, and table secondary columns. | 7.6:1 on #FFFFFF (AAA) |
| CLR-09 | **Muted Metadata** | `--color-subtle` | `#667085` | Swiss Canvas & Ink | Quiet unboxed metadata separated by ·, axis labels, timestamps, and footnotes. | 4.9:1 on #FFFFFF (AA) |
| CLR-10 | **Eric Home Crimson** | `--color-brand` | `#C80000` | Brand & Semantic Signals | Primary CTAs, active Obsidian rail vertical bar, focal challenger/accelerated chart series, A4 signature rule. | 5.9:1 with #FFFFFF (AA) |
| CLR-11 | **Crimson Hover** | `--color-brand-hover` | `#9E0000` | Brand & Semantic Signals | Primary CTA hover & active press states for crisp interactive feedback (≤150ms). | 8.2:1 with #FFFFFF (AAA) |
| CLR-12 | **Deloitte Signal Green** | `--color-signal-green` | `#26890D` | Brand & Semantic Signals | Light-canvas positive outcomes: NPV gains, verified CDR/KYC, Green ESG lending, Endorsed resolutions. | 4.6:1 on #FFFFFF (AA) |
| CLR-13 | **Deloitte Rail Lime** | `--color-signal-lime` | `#86BC25` | Brand & Semantic Signals | Strictly for high-contrast positive/executive accents on #0B0E11 Obsidian surfaces (never on white). | 8.4:1 on #0B0E11 (AAA) |
| CLR-14 | **Advisory Amber** | `--color-signal-amber` | `#B45309` | Brand & Semantic Signals | Conditional approvals, pending witnessing checks, and approaching APRA DTI ≥6x thresholds. | 5.0:1 on #FFFFFF (AA) |

## 02. Typography Hierarchy (2 + 1 Font Rule)

| Level | Font Family | Size & Weight | Tracking / Line-Height | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Page Title (H1)** | Plus Jakarta Sans | 24px · Bold (700) | −0.02em · 1.25 | Top-level screen & Executive Proposal titles (text-wrap: balance). |
| **Section Heading (H2)** | Plus Jakarta Sans | 16px · Bold (700) | −0.02em · 1.35 | Analytical table headers, numbered Swiss chapters (01., 02., 03.). |
| **Body & Analytical Prose** | Public Sans | 13px–14px · Regular (400) | 0em · 1.55 | Executive narratives, policy clauses, compliance descriptions (max 70ch measure). |
| **Financial KPI & Data Table** | JetBrains Mono | 12px–24px · SemiBold (600) | tabular-nums · 1.2 | All AUD currency values, interest rates, LVRs, DTI ratios, NPV, and document IDs. |

## 03. Data Visualization & Chart Palette Ramp

| Step | Name | Hex | Role | Applied Series |
| :--- | :--- | :---: | :--- | :--- |
| Series 1 | **Obsidian Primary** | `#0B0E11` | Dominant market leader or primary baseline series. | CBA (25.0%), Gate 3 Scale, Primary Benchmark |
| Series 2 | **Charcoal Secondary** | `#2B323C` | Second tier major comparison series. | Westpac (20.8%), Gate 1 MVP Tranche |
| Series 3 | **Steel Mid-Tone** | `#525D6C` | Third tier structural peer series. | NAB (14.1%), Standard Amortization Curve |
| Series 4 | **Pewter Neutral** | `#8894A4` | Fourth tier peer or historical comparison series. | ANZ excl. Suncorp (13.1%), Gate 0 Discovery |
| Focal | **Eric Home Crimson** | `#C80000` | Single focal story series (challenger growth, accelerated payoff, record metric). | Macquarie (+3.6 pp), Accelerated Offset Curve, Q3 81.7% Record |
| Positive | **Deloitte Signal Green** | `#26890D` | Positive delta callouts, cumulative interest saved, ESG & compliant milestones. | Broker +15.2 pp 5-Yr Delta, Interest Saved, Approved Status |
| Remainder | **Swiss Silver** | `#DCE1E8` | Rest-of-market / residual bars and horizontal SVG chart gridlines. | Other ADIs (19.6%), Direct Channel Remainder, Grid Rules |

## 04. Institutional A4 Bank PDF & Print Specification

| Document Element | Swiss Print Specification | Hex / Token | Rationale |
| :--- | :--- | :---: | :--- |
| **Top Institutional Masthead** | Obsidian #0B0E11 top bar (6px) paired with Eric Home Crimson #C80000 signature rule (2px) & EH monogram. | `#0B0E11 + #C80000` | Conveys institutional banking permanence while printing cleanly in both color and monochrome laser. |
| **Financial Schedule Grid** | Flat 1px #E2E6EC bordered tables with #F6F7F9 highlight rows and JetBrains Mono right-aligned tabular figures. | `#FFFFFF / #F6F7F9 / #E2E6EC` | Prevents misreading of NCCP s.17 Financial Table amounts, rates, and settlement funding shortfalls. |
| **Section Headings & Statutory Warnings** | Crisp 1.5px #0B0E11 bottom rule under numbered clauses; unboxed high-contrast warning frames (zero thick left stripes). | `#0B0E11 · 1.5px bottom rule` | Aligns with Swiss legal typography standards for Australian consumer credit contracts (SIGN-01..11). |
| **Execution & Witnessing Blocks** | Dual-mode ETA 1999 e-Sign (Deloitte Signal Green #26890D executed confirmation) and Wet-Sign print witness boxes. | `#26890D / #0B0E11` | Clearly separates digital audit hash certificates from wet-ink blue/black pen & witness signature lines. |

## 05. Ultra-Minimal Swiss Consulting Governance Rules

| ID | Principle | Do | Avoid | Reference |
| :--- | :--- | :--- | :--- | :--- |
| SW-01 | **60–30–10 Swiss Surface Discipline** | Keep ≥60% crisp light canvas (#F6F7F9 / #FFFFFF), 30% Obsidian rail & neutral hairlines, and ≤10% Crimson/Green signals. | Never flood screens with red backgrounds, gradient meshes, or competing high-contrast banners. | Executive Readability · 1440px Grid |
| SW-02 | **Flat Hairlines Over Drop Shadows & Thick Stripes** | Separate containers using crisp 1px #E2E6EC borders, subtle surface contrast, and generous 24px spacing. | Prohibit heavy drop shadows, nested card-in-card boxes, and thick left accent bars (border-l-4). | Ultra-Minimal Swiss Consulting |
| SW-03 | **Zero-Pill Metadata & Clean Typography** | Render static metadata (dates, IDs, categories, statuses) as quiet unboxed text with · separators. | Never wrap static labels in rounded pill capsules, decorative status dots, or all-caps micro-shouting. | Information Density & Clarity |
| SW-04 | **Tabular Numerals & Non-Color State Signaling** | Apply font-mono tabular-nums to every financial value and always pair semantic colors (#26890D / #C80000 / #B45309) with explicit text. | Never rely on color alone for credit pass/fail, DTI breaches, or compliance readiness. | WCAG 2.1 Level AA (NFR-UX-01) |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v2.0** | 29 Dec 2026 · 08:55 | Eric | Defined the Swiss Obsidian & Crimson design system (Deloitte-inspired Ultra-Minimal Swiss Consulting): Obsidian Dark Navigation Rail (#0B0E11), Crisp Light Canvas (#F6F7F9 / #FFFFFF), Eric Home Crimson (#C80000), Deloitte Signal Green (#26890D / #86BC25), 7-step chart palette ramp, institutional A4 bank PDF letterhead, and WCAG 2.1 Level AA governance rules. | Current |
