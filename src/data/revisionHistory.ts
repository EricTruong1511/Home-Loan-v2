export type ProgramDocKey =
  | 'market'
  | 'painpoints'
  | 'capabilities'
  | 'architecture'
  | 'bpmn'
  | 'compliance'
  | 'roadmap'
  | 'benchmark';

export type WorkbenchPageKey =
  | 'journey'
  | 'borrowing'
  | 'products'
  | 'simulator'
  | 'application'
  | 'scenarios'
  | 'portfolio'
  | 'policy';

export type RevisionItemKey = ProgramDocKey | WorkbenchPageKey;

export interface RevisionEntry {
  version: string;
  updatedAt: string; // e.g. "23 Dec 2026 · 05:25"
  author: string;
  changeSummary: string;
  status: 'Baseline' | 'Updated' | 'Current';
}

export interface DocumentRevisionMeta {
  docKey: RevisionItemKey;
  docTitle: string;
  fileName: string;
  isWorkbenchPage?: boolean;
  entries: RevisionEntry[]; // newest first
}

const STORAGE_KEY = 'eric_home_doc_revisions_v1';

export const DEFAULT_DOCUMENT_REVISIONS: Record<RevisionItemKey, DocumentRevisionMeta> = {
  market: {
    docKey: 'market',
    docTitle: 'AU Market Research',
    fileName: 'market-research.md',
    entries: [
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added document revision history tracking and verified alignment with Version 3 prototype.',
        status: 'Current',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 09:00',
        author: 'Eric',
        changeSummary: 'Initial Australian home loan market research baseline (APRA DTI, LVR, rates, and pain points).',
        status: 'Baseline',
      },
    ],
  },
  painpoints: {
    docKey: 'painpoints',
    docTitle: 'Pain Points & Solutions',
    fileName: 'pain-points-and-solutions.md',
    entries: [
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision tracking; linked latest prototype capabilities and Big-4 pricing rules.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Updated PP-03 with 90-day lower-rate Rate Lock, 1.0% streamline refinance buffer, and ≤2-borrower self-serve splits.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 09:15',
        author: 'Eric',
        changeSummary: 'Initial borrower, broker, and banker pain points mapped to target solutions.',
        status: 'Baseline',
      },
    ],
  },
  capabilities: {
    docKey: 'capabilities',
    docTitle: 'Program Capability List',
    fileName: 'capability-list.md',
    entries: [
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history table to UI and Markdown export.',
        status: 'Current',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Aligned E.8 (floor/refi buffer/DTI cap), AV.1 (biometric liveness), A.7 (Rate Lock/break cost/$350 discharge), S.5 (5%/2% schemes), S.7 (≤2-borrower split), and A.9.',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '22 Dec 2026 · 14:20',
        author: 'Eric',
        changeSummary: 'Aligned document capture (CO.1/A.18), outbound e-sign docs (A.9), and customer notifications (CO.7).',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 09:30',
        author: 'Eric',
        changeSummary: 'Initial L1–L2 capability catalogue covering Explore, Apply, Assess & Verify, Setup & Get, Manage, and Close.',
        status: 'Baseline',
      },
    ],
  },
  architecture: {
    docKey: 'architecture',
    docTitle: 'Target Architecture',
    fileName: 'architecture.md',
    entries: [
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to Architecture view and exported Markdown.',
        status: 'Current',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Updated Credit Rules Engine (5.75% floor, 1.0% refi buffer, DTI ≥6x cap + new-build exemption, Rate Lock, $350 discharge) and DVS + biometric liveness gateway.',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '22 Dec 2026 · 14:20',
        author: 'Eric',
        changeSummary: 'Added document capture/e-sign generation pipeline and customer notification service (CO.7).',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 10:00',
        author: 'Eric',
        changeSummary: 'Initial BIAN-aligned 4-layer target architecture for Australian home loan origination.',
        status: 'Baseline',
      },
    ],
  },
  bpmn: {
    docKey: 'bpmn',
    docTitle: 'BPMN 2.0 Loan Process',
    fileName: 'bpmn-process.md',
    entries: [
      {
        version: 'v1.5',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to BPMN view and Markdown export.',
        status: 'Current',
      },
      {
        version: 'v1.4',
        updatedAt: '23 Dec 2026 · 05:24',
        author: 'Eric',
        changeSummary: 'Added CBA public rules: $750 flat Rate Lock with signed Contract of Sale gate, $10k/yr fixed ERA cap, and $50 digital switch fee benchmark.',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:10',
        author: 'Eric',
        changeSummary: 'Updated NAB rules: biometric liveness ID, 90-day pre-approval expiry, lower-of-rate $10-rounded Rate Lock, ≤2-borrower self-serve split, and $350 discharge fee.',
        status: 'Updated',
      },
      {
        version: 'v1.2',
        updatedAt: '22 Dec 2026 · 16:40',
        author: 'Eric',
        changeSummary: 'Added Rate Lock, Modify Home Loan, and Close Home Loan end-to-end servicing flows (43 nodes, 50 edges).',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '22 Dec 2026 · 15:10',
        author: 'Eric',
        changeSummary: 'Added Declined (IDR/AFCA), Fast Refinance, and Request Ad-hoc Document (CO.4) edge cases.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 10:30',
        author: 'Eric',
        changeSummary: 'Initial end-to-end BPMN 2.0 happy-path diagram across Capture, Origination, and Fulfillment.',
        status: 'Baseline',
      },
    ],
  },
  compliance: {
    docKey: 'compliance',
    docTitle: 'Compliance & Legal Register',
    fileName: 'compliance-and-legal.md',
    entries: [
      {
        version: 'v1.5',
        updatedAt: '26 Dec 2026 · 08:11',
        author: 'Eric',
        changeSummary: 'Added Prototype Alignment tab auditing the actual Eric Home codebase against all 30 AU obligations (Aligned / Partial / Gap), with P0–P2 priorities, effort estimates, and concrete improvement recommendations.',
        status: 'Current',
      },
      {
        version: 'v1.4',
        updatedAt: '26 Dec 2026 · 08:01',
        author: 'Eric',
        changeSummary: 'Added plain-English descriptions for all 8 regulatory frameworks and a Historical Issues tab with 9 verified AU bank enforcement/remediation cases (2018–2026) mapped to Eric Home safeguards.',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '26 Dec 2026 · 07:53',
        author: 'Eric',
        changeSummary: 'Deep-dive AU & Big 4 update: expanded to 30 obligations across 8 frameworks (added Scams & Payments — SPF Act 2025 & CoP), FAR, CPG 229, NCC s.72 hardship, 10-day discharge, Privacy ADM (APP 1.7–1.9), CCR/FHI, Big 4 bank comparison matrix, and 2024–2027 timeline.',
        status: 'Updated',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to register and Markdown export.',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Updated REG-02 (DTI ≥6x 20% cap, new-build/bridging exemption & >8x hard ceiling) and REG-21 (5% & 2% deposit schemes, Rate Lock cert, $350 discharge disclosure).',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 11:00',
        author: 'Eric',
        changeSummary: 'Initial NCCP, APRA, AML/CTF, Privacy/CDR, and eConveyancing legal obligations register.',
        status: 'Baseline',
      },
    ],
  },
  roadmap: {
    docKey: 'roadmap',
    docTitle: 'Delivery Roadmap & Risks',
    fileName: 'delivery-roadmap.md',
    entries: [
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to Roadmap view and Markdown export.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Updated MS-01 and MS-02 to reflect completed Version 3 prototype, BPMN, and compliance baseline.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 11:30',
        author: 'Eric',
        changeSummary: 'Initial 3-phase delivery roadmap (MVP, Pilot, Scale) and risk register.',
        status: 'Baseline',
      },
    ],
  },
  benchmark: {
    docKey: 'benchmark',
    docTitle: 'Platform Benchmark',
    fileName: 'platform-benchmark.md',
    entries: [
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to Platform Benchmark view and Markdown export.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:24',
        author: 'Eric',
        changeSummary: 'Added Big-4 Public Policy Matrix comparing NAB vs. CBA (CommBank) vs. Eric Home across 8 core rules.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 12:00',
        author: 'Eric',
        changeSummary: 'Initial comparison against 7 AU and global home loan origination platforms.',
        status: 'Baseline',
      },
    ],
  },
  journey: {
    docKey: 'journey',
    docTitle: 'Home Loan Prototype (6-Stage)',
    fileName: 'LoanJourney3StageView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.4',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:24',
        author: 'Eric',
        changeSummary: 'Added NAB vs. CBA Rate Lock policy toggle ($750 flat/fixed + signed Contract of Sale gate vs. 0.15% rounded $10 lower-of rule) and $350 FASTRefi discharge buffer.',
        status: 'Updated',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Upgraded to Version 3 rules: 5%/2% deposit schemes, biometric liveness check, ≤2-borrower self-serve split, break-cost estimator, and Rate Lock certificate.',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '22 Dec 2026 · 14:10',
        author: 'Eric',
        changeSummary: 'Added Modify Home Loan, Close/Discharge, Rate Lock, Declined, Fast Refinance, and Ad-Hoc Document Request flows.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 09:30',
        author: 'Eric',
        changeSummary: 'Initial 6-stage interactive Explore → Close Australian home loan prototype.',
        status: 'Baseline',
      },
    ],
  },
  borrowing: {
    docKey: 'borrowing',
    docTitle: 'Borrowing Power & Duty',
    fileName: 'BorrowingPowerView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Synced serviceability engine with Version 3 assessment floor rate, 1.0% streamline refinance buffer, and DTI ≥6x / >8x checks.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 09:40',
        author: 'Eric',
        changeSummary: 'Initial AU borrowing power, HEM living expense floor, LMI, and state-by-state stamp duty calculator.',
        status: 'Baseline',
      },
    ],
  },
  products: {
    docKey: 'products',
    docTitle: 'Home Loan Products & Splits',
    fileName: 'ProductsComparisonView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:24',
        author: 'Eric',
        changeSummary: 'Aligned fixed/variable/split pricing matrix with Big-4 package and offset tier rules.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 09:50',
        author: 'Eric',
        changeSummary: 'Initial LVR-tiered AU home loan product comparison and fixed/variable split slider.',
        status: 'Baseline',
      },
    ],
  },
  simulator: {
    docKey: 'simulator',
    docTitle: 'Offset & Repayment Simulator',
    fileName: 'OffsetSimulatorView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 10:00',
        author: 'Eric',
        changeSummary: 'Initial offset balance, extra repayment, and weekly/fortnightly/monthly amortisation simulator.',
        status: 'Baseline',
      },
    ],
  },
  application: {
    docKey: 'application',
    docTitle: 'Customer Pre-Approval Flow',
    fileName: 'PreApprovalFlowView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Aligned pre-approval validity window (90-day / 3-month expiry) and conditional/formal auto-decisioning checks.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 10:15',
        author: 'Eric',
        changeSummary: 'Initial 4-step self-serve pre-approval with CDR bank connect, ID check, and desktop AVM estimate.',
        status: 'Baseline',
      },
    ],
  },
  scenarios: {
    docKey: 'scenarios',
    docTitle: 'Origination Pipeline & Saved Scenarios',
    fileName: 'ScenariosPipelineView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 10:30',
        author: 'Eric',
        changeSummary: 'Initial banker origination pipeline worklist and saved borrower scenarios manager.',
        status: 'Baseline',
      },
    ],
  },
  portfolio: {
    docKey: 'portfolio',
    docTitle: 'Portfolio & APRA DTI Cap',
    fileName: 'PortfolioDashboardView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:20',
        author: 'Eric',
        changeSummary: 'Added instant Preview Mode with 6 realistic AU loans, audit trail, notices, and optional Cloud Sign-In.',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Connected live Firestore loan portfolio, APRA DTI ≥6x 20% cap tracker, CO.11 audit trail, and CO.7 notifications.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 10:45',
        author: 'Eric',
        changeSummary: 'Initial portfolio governance and APRA DTI concentration monitoring dashboard.',
        status: 'Baseline',
      },
    ],
  },
  policy: {
    docKey: 'policy',
    docTitle: 'Credit Policy & Pricing Controls',
    fileName: 'PolicyControlsView.tsx',
    isWorkbenchPage: true,
    entries: [
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:17',
        author: 'Eric',
        changeSummary: 'Added NAB-aligned policy controls (floor rate, streamline refinance buffer, DTI cap) and optional cloud save.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '10 Dec 2026 · 11:00',
        author: 'Eric',
        changeSummary: 'Initial product owner credit policy and RBA rate sensitivity sandbox.',
        status: 'Baseline',
      },
    ],
  },
};

export function loadCustomRevisions(docKey: RevisionItemKey): RevisionEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<Record<RevisionItemKey, RevisionEntry[]>>;
    return Array.isArray(parsed[docKey]) ? parsed[docKey] : [];
  } catch {
    return [];
  }
}

export function saveCustomRevision(docKey: RevisionItemKey, entry: RevisionEntry): RevisionEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Record<RevisionItemKey, RevisionEntry[]>>) : {};
    const existing = Array.isArray(parsed[docKey]) ? parsed[docKey] : [];
    const updated = [entry, ...existing];
    parsed[docKey] = updated;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    return updated;
  } catch {
    return [entry];
  }
}

export function getMergedRevisions(docKey: RevisionItemKey): RevisionEntry[] {
  const custom = typeof window !== 'undefined' ? loadCustomRevisions(docKey) : [];
  const base = DEFAULT_DOCUMENT_REVISIONS[docKey].entries;
  if (custom.length === 0) return base;
  return [
    ...custom.map((c, idx) => ({ ...c, status: idx === 0 ? ('Current' as const) : ('Updated' as const) })),
    ...base.map((b) => ({ ...b, status: b.status === 'Baseline' ? ('Baseline' as const) : ('Updated' as const) })),
  ];
}

export function bumpPatchVersion(version: string): string {
  const m = /^v(\d+)\.(\d+)$/.exec(version.trim());
  if (!m) return 'v1.1';
  return `v${m[1]}.${Number(m[2]) + 1}`;
}

export function formatRevisionTimestamp(date = new Date()): string {
  const day = date.toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = date.toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${day} · ${time}`;
}

export function formatRevisionMarkdown(docKey: ProgramDocKey): string {
  const entries = getMergedRevisions(docKey);
  const lines: string[] = [
    '',
    '## Revision History',
    '',
    '| Version | Date & Time | Author | Change Summary | Status |',
    '| :---: | :--- | :--- | :--- | :---: |',
  ];
  for (const r of entries) {
    lines.push(`| **${r.version}** | ${r.updatedAt} | ${r.author} | ${r.changeSummary} | ${r.status} |`);
  }
  return lines.join('\n');
}
