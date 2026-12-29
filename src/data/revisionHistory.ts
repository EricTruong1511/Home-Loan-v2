export type ProgramDocKey =
  | 'proposal'
  | 'market'
  | 'painpoints'
  | 'capabilities'
  | 'architecture'
  | 'bpmn'
  | 'compliance'
  | 'roadmap'
  | 'benchmark'
  | 'documents'
  | 'nfr'
  | 'businesscase'
  | 'productspec'
  | 'tom'
  | 'dataspec'
  | 'dbmodel'
  | 'privacyai'
  | 'designsystem'
  | 'golive';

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
  proposal: {
    docKey: 'proposal',
    docTitle: 'Executive Project Proposal & Board Brief',
    fileName: 'executive-proposal.md',
    entries: [
      {
        version: 'v2.0',
        updatedAt: '29 Dec 2026 · 08:25',
        author: 'Eric',
        changeSummary: 'Created Deloitte EVD-benchmarked Executive Project Proposal & Board Brief (EH-PROP-2026-001): SCQA narrative, 8-lever Enterprise Value Map, 10-dimension Deloitte benchmark audit, 10 International Standards compliance matrix (TOGAF 10, BIAN 9.0, ISO 20022, ISO 27001, ISO 42001, ISSB S2, Basel III), Gate 0–4 capital drawdown schedule, RFP commercial rubric, explicit scope boundaries, Sustainable Finance & ESG pillar, and interactive 6-signatory FAR Board Resolution charter.',
        status: 'Current',
      },
    ],
  },
  designsystem: {
    docKey: 'designsystem',
    docTitle: 'Design System & Brand Guidelines',
    fileName: 'design-system.md',
    entries: [
      {
        version: 'v2.0',
        updatedAt: '29 Dec 2026 · 08:55',
        author: 'Eric',
        changeSummary: 'Defined the Swiss Obsidian & Crimson design system (Deloitte-inspired Ultra-Minimal Swiss Consulting): Obsidian Dark Navigation Rail (#0B0E11), Crisp Light Canvas (#F6F7F9 / #FFFFFF), Eric Home Crimson (#C80000), Deloitte Signal Green (#26890D / #86BC25), 7-step chart palette ramp, institutional A4 bank PDF letterhead, and WCAG 2.1 Level AA governance rules.',
        status: 'Current',
      },
    ],
  },
  market: {
    docKey: 'market',
    docTitle: 'AU Market Research',
    fileName: 'market-research.md',
    entries: [
      {
        version: 'v1.4',
        updatedAt: '29 Dec 2026 · 07:40',
        author: 'Eric',
        changeSummary: 'Added 5-year AU Home Loan Market Share Trend (2021–2026, APRA MADIS & MFAA): Big 4 combined erosion (76.4% → 73.0%, −3.4 pp), individual Big 4 trajectories (CBA, Westpac, NAB, ANZ excl. Suncorp), Macquarie Bank expansion (3.8% → 7.4%+, +3.6 pp), 5-year MFAA broker channel surge (66.5% → 81.7%), interactive stacked share & broker charts, and strategic takeaways.',
        status: 'Current',
      },
      {
        version: 'v1.3',
        updatedAt: '28 Dec 2026 · 08:23',
        author: 'Eric',
        changeSummary: 'Removed duplicated hardcoded pain-point summary entries; now derives 8 balanced executive highlights (2 per group across Borrower, Broker, Banker & Credit, and Settlement & Servicing) directly from the canonical 24-item Pain Points & Solutions catalogue.',
        status: 'Updated',
      },
      {
        version: 'v1.2',
        updatedAt: '28 Dec 2026 · 06:38',
        author: 'Eric',
        changeSummary: 'Aligned Pain Point IDs (PP-01..PP-10) with Pain Points & Solutions doc and replaced legacy CAP-xx codes with canonical dot capability codes.',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added document revision history tracking and verified alignment with Version 3 prototype.',
        status: 'Updated',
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
        version: 'v1.6',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Aligned PP-19 (Contract Re-Issues & Print-and-Sign Defects) with customer e-Sign vs. Wet-Sign delivery capture (A.10 / FEE-08), OB-12 Witnessing Guide, and Wet-Ink Witness QC BPMN nodes (gw-sign-method, task-wet-sign-dispatch, task-wet-sign-qc).',
        status: 'Current',
      },
      {
        version: 'v1.5',
        updatedAt: '28 Dec 2026 · 07:40',
        author: 'Eric',
        changeSummary: 'Cross-document consistency audit: fixed invalid BPMN node references in PP-15 & PP-24 (mapped to task-close-request / task-discharge-title) and aligned PP-15 clawback schedule verbatim with Product & Credit Spec (100% 0–12m · 50% 13–18m · 0% 18+m, hardship/DFV exempt).',
        status: 'Updated',
      },
      {
        version: 'v1.4',
        updatedAt: '28 Dec 2026 · 07:22',
        author: 'Eric',
        changeSummary: 'Expanded AU Pain Points & Solutions from 12 to 24 market-researched items (6 Broker, 6 Banker & Credit, 6 Settlement & Servicing, 6 Borrower) adding RG 273 BID overhead, unpaid back-book repricing, 24m clawbacks, HEM expense scrubbing, DLA policy waivers, live DTI ≥6x caps, PEXA lock-outs, BEC/CoP scams, shortfall drift, REP 837 offsets, and 10-day discharge/construction drawdowns, plus search/stage filters and 8 solution bundles.',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '28 Dec 2026 · 06:38',
        author: 'Eric',
        changeSummary: 'Replaced all 26 legacy CAP-xx codes with canonical dot capability codes (E.x, A.x, AV.x, S.x, CO.x) and updated unified Calculators prototype labels.',
        status: 'Updated',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision tracking; linked latest prototype capabilities and Big-4 pricing rules.',
        status: 'Updated',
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
        version: 'v1.6',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Added e-Sign vs. Wet-Sign customer delivery preference capture to A.10, OB-12 Wet-Sign Express Post dispatch to A.9, and 4-point Wet-Ink Witness QC & defect re-issue to S.1 (preserving 71 unique L3 codes).',
        status: 'Current',
      },
      {
        version: 'v1.5',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added AU Change of Name coverage across EXP-M6 (Manage Self-Serve), A.8 (BDM linking cert DOC-25), AV.12 (DVS + ARNECC VOI re-KYC), and S.6 (optional PEXA Change of Name on Title & Consent of Mortgagee dealing) while preserving 71 unique L3 codes.',
        status: 'Updated',
      },
      {
        version: 'v1.4',
        updatedAt: '28 Dec 2026 · 08:23',
        author: 'Eric',
        changeSummary: 'Deduplicated L3 capabilities: consolidated duplicate E.3 (Perform Customer Onboarding) entries into a single cross-stage capability and assigned Display Digital Landing Page its own unique code E.7 (71 unique 1:1 L3 capabilities with zero duplicates).',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history table to UI and Markdown export.',
        status: 'Updated',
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
        version: 'v1.6',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added Stage 5 Legal Change of Name (BDM/PEXA) self-serve capability and synced Customer Sign Pack references to SIGN-01..11.',
        status: 'Current',
      },
      {
        version: 'v1.5',
        updatedAt: '28 Dec 2026 · 06:38',
        author: 'Eric',
        changeSummary: 'Added Customer Self-Serve Portal & Mobile Web channel node (ch-customer) covering 30-day draft resume, A4 Sign Pack, and Stage 5 hub, and updated High-Level Flow diagram.',
        status: 'Updated',
      },
      {
        version: 'v1.4',
        updatedAt: '28 Dec 2026 · 06:16',
        author: 'Eric',
        changeSummary: 'Aligned SLA/DR targets with Non-Functional Requirements doc (PDF ≤ 2.5s p95, RTO ≤ 15m / RPO ≤ 5m) and added Key Architecture NFR summary cross-reference.',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to Architecture view and exported Markdown.',
        status: 'Updated',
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
        version: 'v1.9',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Added dedicated Wet-Sign / Print & Sign scenario (50 nodes, 61 edges): customer delivery choice capture in task-broker-submit, Delivery & Signing Method gateway (gw-sign-method), OB-12 Express Post / Self-Print dispatch (task-wet-sign-dispatch), 4-point Wet-Ink Witness QC (task-wet-sign-qc), and Defect Re-Issue loop (gw-wet-qc).',
        status: 'Current',
      },
      {
        version: 'v1.8',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added dedicated AU Change of Name scenario (46 nodes, 55 edges): BDM Certificate & ARNECC VOI re-KYC (task-name-voi), Title Update gateway (gw-name-title), optional PEXA Change of Name on Title & Consent of Mortgagee dealing (task-name-title-pexa), DFV Safe Mode alert suppression, and pre-settlement linking cert handling in task-dvs-aml.',
        status: 'Updated',
      },
      {
        version: 'v1.7',
        updatedAt: '28 Dec 2026 · 07:40',
        author: 'Eric',
        changeSummary: 'Cross-document alignment: neutralized external bank names in task-rate-lock & markdown summary to canonical Eric Home 0.15% rounded $10 lower-of Rate Lock policy (FEE-03 / SIGN-06 / OB-05) and added REG-21 tag.',
        status: 'Updated',
      },
      {
        version: 'v1.6',
        updatedAt: '28 Dec 2026 · 06:38',
        author: 'Eric',
        changeSummary: 'Replaced all 16 legacy CAP-xx codes with dot capability codes, mapped all 30 REG-xx obligations (REG-14, REG-23..30), and added 48h co-borrower digital consent & construction progress payment notes.',
        status: 'Updated',
      },
      {
        version: 'v1.5',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to BPMN view and Markdown export.',
        status: 'Updated',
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
        version: 'v1.12',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Aligned REG-12 (DFV Safe Mode blocks shared-address Wet-Sign postage), REG-13 (mandatory solicitor-witnessed wet-ink Guarantor Deed SIGN-05), and REG-21 (ETA 1999 s.9/s.10 borrower opt-out right to $0 Wet-Sign paper pack FEE-08 / OB-12 + Wet-Ink Witness QC).',
        status: 'Current',
      },
      {
        version: 'v1.11',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added AU Change of Name compliance controls across REG-12 (DFV Safe Mode individual safety name change with zero co-borrower alert), REG-15 (BDM DOC-25 + DVS re-KYC), REG-17 (Privacy Act APP 13 $0 correction), and REG-19 (optional PEXA Title Name Change & Consent of Mortgagee), synced with DOC-01..25 / OB-01..11 / SIGN-01..11.',
        status: 'Updated',
      },
      {
        version: 'v1.10',
        updatedAt: '28 Dec 2026 · 07:40',
        author: 'Eric',
        changeSummary: 'Cross-document alignment: aligned REG-21 to neutral Eric Home canonical Rate Lock policy (0.15% rounded $10 lower-of + Contract of Sale gate per FEE-03 / SIGN-06), added 21-day formal offer acceptance window (SIGN-01), and cross-linked DOC-24 / OB-05 / SIGN-01..10.',
        status: 'Updated',
      },
      {
        version: 'v1.9',
        updatedAt: '28 Dec 2026 · 06:38',
        author: 'Eric',
        changeSummary: 'Updated unified CalculatorsView references and cross-linked Outbound Letters / Sign Pack (OB-01..10, SIGN-01..08) and NFR specs (NFR-SEC/REL/OBS).',
        status: 'Updated',
      },
      {
        version: 'v1.8',
        updatedAt: '26 Dec 2026 · 08:31',
        author: 'Eric',
        changeSummary: 'Closed remaining 14 prototype gaps to reach 30/30 (100% prototype workflow alignment) and added Production Residual Risks register (PRR-01..PRR-08) in Audit tab and Markdown export.',
        status: 'Updated',
      },
      {
        version: 'v1.7',
        updatedAt: '26 Dec 2026 · 08:25',
        author: 'Eric',
        changeSummary: 'Added Audit tab separating Supported Compliance & Legal functions from Partial/Not Supported items with risk levels (Critical / High / Medium / Low), regulatory exposure, owners, and mitigations.',
        status: 'Updated',
      },
      {
        version: 'v1.6',
        updatedAt: '26 Dec 2026 · 08:20',
        author: 'Eric',
        changeSummary: 'Implemented P0/P1 compliance controls across live prototype (TMD gate, DFV Safe Mode, CDR revoke/purge, ADM notice, Offset REP 837 check, CoP & SPF scam hold, 10-day discharge SLA, NCC s.72 hardship & FHI notice) and re-scored Prototype Alignment audit.',
        status: 'Updated',
      },
      {
        version: 'v1.5',
        updatedAt: '26 Dec 2026 · 08:11',
        author: 'Eric',
        changeSummary: 'Added Prototype Alignment tab auditing the actual Eric Home codebase against all 30 AU obligations (Aligned / Partial / Gap), with P0–P2 priorities, effort estimates, and concrete improvement recommendations.',
        status: 'Updated',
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
        version: 'v1.5',
        updatedAt: '28 Dec 2026 · 07:40',
        author: 'Eric',
        changeSummary: 'Cross-document alignment: corrected Phase 1 WCAG 2.1 Level AA exit gate to canonical NFR-UX-01.',
        status: 'Current',
      },
      {
        version: 'v1.4',
        updatedAt: '28 Dec 2026 · 06:38',
        author: 'Eric',
        changeSummary: 'Added Customer Self-Serve Portal & A4 Sign Pack deliverables, NFR verification exit gates (p95 ≤ 250ms, WCAG 2.1 AA, RTO ≤ 15m / RPO ≤ 5m, 5× surge k6), and updated MS-01.',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '26 Dec 2026 · 08:31',
        author: 'Eric',
        changeSummary: 'Added RSK-08 (SPF Act 2025 / CoP Jul 2027) and RSK-09 (General Counsel TMD/UCT/ADM & 7-yr WORM sign-off) aligned with Compliance Residual Risks.',
        status: 'Updated',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to Roadmap view and Markdown export.',
        status: 'Updated',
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
        version: 'v1.3',
        updatedAt: '26 Dec 2026 · 08:40',
        author: 'Eric',
        changeSummary: 'Added NAB Home Loan System vs. Eric Home Customer & Banker comparison matrix (10 areas covering 30d save/resume, 48h co-borrower digital consent, live queue SLAs, redraw rules, refix, and construction progress payments).',
        status: 'Current',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:29',
        author: 'Eric',
        changeSummary: 'Added revision history tracking to Platform Benchmark view and Markdown export.',
        status: 'Updated',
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
  documents: {
    docKey: 'documents',
    docTitle: 'Home Loan Documents & Letters',
    fileName: 'home-loan-documents.md',
    entries: [
      {
        version: 'v1.7',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Added OB-12 (Wet-Sign Offer Pack Dispatch & Witnessing Guide — expanding pack to 25 / 12 / 11) and interactive e-Sign vs. Wet-Sign (Print) execution mode toggle inside the Customer Sign Pack preview.',
        status: 'Current',
      },
      {
        version: 'v1.6',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Expanded Documents & Letters Pack to 25 / 11 / 11 for AU Change of Name: added DOC-25 (Official State/Territory BDM Change of Name / Marriage / Divorce Certificate — rejecting ceremonial certs), OB-11 (Legal Name Change & Title Update Confirmation letter), and SIGN-11 (Change of Name Authority & ARNECC VOI Declaration EH-CON-2026.2 with bespoke A4 layout).',
        status: 'Updated',
      },
      {
        version: 'v1.5',
        updatedAt: '28 Dec 2026 · 07:40',
        author: 'Eric',
        changeSummary: 'Cross-document alignment: aligned OB-04 Formal Offer Letter with SIGN-01 21-calendar-day offer acceptance window, $10,000/yr fixed extra repayment cap, and SIGN-01..10 Sign Pack; clarified DOC-21 12-month clean conduct / CCR RHI requirement for 1.00% streamline refinance (POL-01).',
        status: 'Updated',
      },
      {
        version: 'v1.4',
        updatedAt: '28 Dec 2026 · 07:12',
        author: 'Eric',
        changeSummary: 'Upgraded Customer Sign Pack to Big-4 / CBA Consumer Credit Contract standard: 4-page NCCP s.17 Financial Table (Items A–K), Settlement Funding Table, interactive Method of Operation, Usual Terms & Conditions (UTC-2026.2) digest, Schedule 1 Form 5 Information Statement, dual-borrower ETA 1999 execution, plus Authority to Complete (SIGN-09) and Statutory Key Facts Sheet (SIGN-10).',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '28 Dec 2026 · 06:38',
        author: 'Eric',
        changeSummary: 'Removed external bank preset references from customer-facing checklists, outbound bank letters, and signable contract files so all customer documents use neutral Eric Home terms.',
        status: 'Updated',
      },
      {
        version: 'v1.2',
        updatedAt: '26 Dec 2026 · 08:57',
        author: 'Eric',
        changeSummary: 'Upgraded Outbound Bank Letters and Customer Sign Pack from plain text to authentic visual A4 Bank PDF layouts (Eric Home Loans letterhead, structured financial schedule tables, legal warning callouts, numbered clauses, interactive electronic signature execution blocks, SMS phone mockup, and Print/Save PDF button).',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '26 Dec 2026 · 08:52',
        author: 'Eric',
        changeSummary: 'Added Customer Sign Pack tab with 8 outbound contract & legal files requiring customer/guarantor review and signature (Loan Contract, Privacy/Credit Consent, Mortgage, DDR, Guarantor ILA Deed, Rate Lock, Discharge, and 48h Variation Form).',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '26 Dec 2026 · 08:46',
        author: 'Eric',
        changeSummary: 'Created 24-item AU required home loan documents checklist (across 7 categories with interactive check-off & borrower filters) and 10 live-templated outbound bank customer letters/SMS covering Apply through Discharge.',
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
        version: 'v1.9',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Added full Wet-Sign & Document Delivery Method flow: Stage 2 e-Sign vs. Wet-Sign (Express Post / Self-Print / Branch pickup) capture with DFV Safe Mode safe-address warning & Guarantor hybrid note, Stage 3 OB-12 AusPost dispatch, and Stage 4 interactive 4-point Wet-Ink Witness QC & Defect Re-Issue loop.',
        status: 'Current',
      },
      {
        version: 'v1.8',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added interactive Stage 5 AU Change of Name self-serve flow: Marriage/Divorce/BDM/DFV Safety reasons, DOC-25 official BDM certificate & DVS/ARNECC VOI checks, Bank Profile Only ($0) vs. Bank + PEXA Land Title & Consent of Mortgagee option, DFV Safe Mode co-borrower alert suppression (REG-12), live borrower name update, and OB-11 confirmation dispatch.',
        status: 'Updated',
      },
      {
        version: 'v1.7',
        updatedAt: '26 Dec 2026 · 08:40',
        author: 'Eric',
        changeSummary: 'NAB parity upgrade: added 30-day draft resume window (Stage 2) and interactive Stage 5 Customer Self-Serve Hub (Redraw $500 min, 1–5yr Refix/Rollover, 48h Co-Borrower Digital Consent SMS, and 5-stage Construction Progress Payments).',
        status: 'Updated',
      },
      {
        version: 'v1.6',
        updatedAt: '26 Dec 2026 · 08:31',
        author: 'Eric',
        changeSummary: 'Added Guarantor/ILA gate (REG-13), Small Biz <$5M flag (REG-14), Source of Funds & ≥25% UBO/Tranche 2 check (REG-15), CPG 229 Climate/NatHERS (REG-24), Broker BID check (REG-07), Consent Receipt (REG-17), ARNECC VOI label (REG-19), and SPF Review escalation button (REG-29).',
        status: 'Updated',
      },
      {
        version: 'v1.5',
        updatedAt: '26 Dec 2026 · 08:20',
        author: 'Eric',
        changeSummary: 'Added DFV Safe Mode (REG-12), Revoke CDR consent & 90d purge (REG-18), APP 1.7–1.9 ADM notice (REG-27), ASIC REP 837 Offset Linkage check, CoP + SPF scam hold (REG-29/30), and 10-business-day discharge SLA bar (REG-26).',
        status: 'Updated',
      },
      {
        version: 'v1.4',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Updated',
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
        version: 'v1.3',
        updatedAt: '26 Dec 2026 · 08:20',
        author: 'Eric',
        changeSummary: 'Added live DDO / Target Market Determination (TMD) eligibility gating per product (REG-08) based on LVR, repayment type & purpose.',
        status: 'Current',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Updated',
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
        version: 'v1.2',
        updatedAt: '26 Dec 2026 · 08:40',
        author: 'Eric',
        changeSummary: 'Added NAB Broker Portal-style Live Credit Queue SLA strip and 1-click Banker actions (Send 48h Consent SMS & Request Missing Docs).',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Updated',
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
        version: 'v1.5',
        updatedAt: '26 Dec 2026 · 08:31',
        author: 'Eric',
        changeSummary: 'Added Temporary vs. Permanent FHI marker (REG-28), RG 271 Complaints/IDR 30-day SLA intake with systemic-issue flag (REG-11), and role-gated FinCrime-Only SMR Flag (REG-16).',
        status: 'Current',
      },
      {
        version: 'v1.4',
        updatedAt: '26 Dec 2026 · 08:20',
        author: 'Eric',
        changeSummary: 'Added interactive NCC s.72 Hardship Notice intake with 21-day SLA countdown, single co-borrower option, CO.11/CO.7 logs & FHI protection note (REG-25/28).',
        status: 'Updated',
      },
      {
        version: 'v1.3',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Updated',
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
        version: 'v1.3',
        updatedAt: '26 Dec 2026 · 08:31',
        author: 'Eric',
        changeSummary: 'Added FAR Accountable Officers table (REG-23), CPS 230 Vendor Fallback Queue simulator (REG-04), and CPS 234 / OAIC NDB 72h Breach Checklist (REG-05/17).',
        status: 'Current',
      },
      {
        version: 'v1.2',
        updatedAt: '23 Dec 2026 · 05:36',
        author: 'Eric',
        changeSummary: 'Added collapsible Revision History panel with local entry logging.',
        status: 'Updated',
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
  nfr: {
    docKey: 'nfr',
    docTitle: 'Non-Functional Requirements',
    fileName: 'non-functional-requirements.md',
    entries: [
      {
        version: 'v1.1',
        updatedAt: '28 Dec 2026 · 06:16',
        author: 'Eric',
        changeSummary: 'Aligned OCR extraction target (≤ 8s p95) with Target Architecture and cross-linked from ArchitectureView.',
        status: 'Current',
      },
      {
        version: 'v1.0',
        updatedAt: '28 Dec 2026 · 06:12',
        author: 'Eric',
        changeSummary: 'Initial NFR baseline: 34 requirements across Performance, Security & Privacy (CPS 234 / AU Residency / TFN), Availability & DR (CPS 230), Observability, Accessibility (WCAG 2.1 AA), Maintainability, and AI Governance, plus SLO tiers and Verification Plan.',
        status: 'Baseline',
      },
    ],
  },
  businesscase: {
    docKey: 'businesscase',
    docTitle: 'Business Case & Financial Model',
    fileName: 'business-case.md',
    entries: [
      {
        version: 'v1.0',
        updatedAt: '28 Dec 2026 · 06:50',
        author: 'Eric',
        changeSummary: 'Initial executive investment case: 12-month CAPEX/OPEX budget ($11.8M build), third-party AU vendor unit costs, 3-scenario ROI/payback model (Conservative / Base / Growth), unit economics, and RBA rate sensitivity.',
        status: 'Current',
      },
    ],
  },
  productspec: {
    docKey: 'productspec',
    docTitle: 'Product & Credit Policy Specification',
    fileName: 'product-and-credit-spec.md',
    entries: [
      {
        version: 'v1.3',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Added FEE-08 (Wet-Sign / Paper Offer Pack & Express Post Delivery — $0 domestic AU) protecting borrower opt-out rights under Electronic Transactions Act 1999 (Cth) with prepaid Express Return satchel (OB-12).',
        status: 'Current',
      },
      {
        version: 'v1.2',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added FEE-07 (Change of Name — Loan, Offset & Consent of Mortgagee): $0 Eric Home bank admin fee under Privacy Act APP 13 plus optional State/Territory Land Registry statutory pass-through fee (~$110–$230) when borrower elects immediate PEXA Certificate of Title update.',
        status: 'Updated',
      },
      {
        version: 'v1.1',
        updatedAt: '28 Dec 2026 · 07:40',
        author: 'Eric',
        changeSummary: 'Cross-document alignment: cross-linked SIGN-01 (Consumer Credit Contract), SIGN-10 (Key Facts Sheet), and PP-15 (broker-first retention protocol) across fee and broker commission tables.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '28 Dec 2026 · 06:50',
        author: 'Eric',
        changeSummary: 'Initial commercial product specification: 5 Eric Home loan products, APRA/HEM/DTI/LVR credit policy matrix, full fee schedule ($0 early exit, $350 discharge, 0.15% Rate Lock), broker commission/clawback terms, and draft ASIC DDO TMDs.',
        status: 'Baseline',
      },
    ],
  },
  tom: {
    docKey: 'tom',
    docTitle: 'Target Operating Model & Governance',
    fileName: 'operating-model-and-governance.md',
    entries: [
      {
        version: 'v1.0',
        updatedAt: '28 Dec 2026 · 06:50',
        author: 'Eric',
        changeSummary: 'Initial Target Operating Model: Steering Committee charter, FAR Accountable Officers (REG-23), Credit Delegated Lending Authority (DLA) Tiers 1–4, 12-decision RACI matrix, and BAU team sizing across Credit, Settlements, Broker Support, Hardship, FinCrime, and SRE.',
        status: 'Current',
      },
    ],
  },
  dataspec: {
    docKey: 'dataspec',
    docTitle: 'Data, Integration & Migration Spec',
    fileName: 'data-and-integration-spec.md',
    entries: [
      {
        version: 'v1.2',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Synced DocumentArtifact entity (ENT-05) document codes to DOC-01..25, OB-01..11, and SIGN-01..11 for AU Change of Name.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '29 Dec 2026 · 00:55',
        author: 'Eric',
        changeSummary: 'Cross-linked dedicated Database Conceptual & Data Model spec (database-data-model.md) for conceptual ERD, 14-table PostgreSQL 16 schema, Firestore evolution mapping, and SQL DDL.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '28 Dec 2026 · 06:50',
        author: 'Eric',
        changeSummary: 'Initial Data & Integration Specification: canonical lending entities, LIXI 2.2 ↔ BIAN 9.0 ↔ Core field mapping, external AU API contracts, APRA ARS 223 reporting schema, and 4-wave in-flight/back-book migration strategy.',
        status: 'Baseline',
      },
    ],
  },
  dbmodel: {
    docKey: 'dbmodel',
    docTitle: 'Database Conceptual & Data Model',
    fileName: 'database-data-model.md',
    entries: [
      {
        version: 'v1.2',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Added e-Sign vs. Wet-Sign schema fields: doc_delivery_method & wet_sign_postal_address_enc (KMS encrypted, DFV Safe Mode guarded) in loan_applications; execution_method, auspost_tracking_no & wet_ink_qc_status in document_artifacts; synced OB-01..12 across tables & SQL DDL.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added AU Change of Name schema support: previous_legal_names_enc (BYTEA encrypted alias history) in applicant_parties, TITLE_NAME_CHANGE in settlement_instructions, NAME_CHANGE_KYC in compliance_audit_events, and DOC-01..25 / OB-01..11 / SIGN-01..11 document code ranges.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '29 Dec 2026 · 00:55',
        author: 'Eric',
        changeSummary: 'Initial Database Conceptual & Data Model: 6 BIAN 9.0 bounded contexts with interactive conceptual ERD, 14 normalized AU-sovereign PostgreSQL 16 tables (Sydney primary / Melbourne DR), 1:1 mapping of all 8 live prototype Firestore collections (firebase-blueprint.json), WORM/CDR/DFV governance controls, and reference SQL DDL.',
        status: 'Baseline',
      },
    ],
  },
  privacyai: {
    docKey: 'privacyai',
    docTitle: 'Privacy Impact & AI Risk Assessment',
    fileName: 'privacy-and-ai-risk.md',
    entries: [
      {
        version: 'v1.2',
        updatedAt: '29 Dec 2026 · 07:30',
        author: 'Eric',
        changeSummary: 'Updated PIA-05 (DFV Safe Mode Privacy) to enforce safe PO Box / Branch pickup controls on physical Wet-Sign Express Post packs (OB-12) so packs are never posted to a shared residential address.',
        status: 'Current',
      },
      {
        version: 'v1.1',
        updatedAt: '29 Dec 2026 · 07:15',
        author: 'Eric',
        changeSummary: 'Added PIA-08 (APP 13 Correction of Personal Information — Legal Change of Name): official BDM DOC-25 verification, encrypted alias retention, DFV Safe Mode co-borrower alert suppression, and synced DOC-01..25 / SIGN-01..11 references.',
        status: 'Updated',
      },
      {
        version: 'v1.0',
        updatedAt: '28 Dec 2026 · 06:50',
        author: 'Eric',
        changeSummary: 'Initial OAIC Privacy Impact Assessment (APP 1–13, APP 1.7–1.9 ADM, 90-day CDR purge, zero-TFN redaction, DFV Safe Mode), CPS 234 data classification & threat controls, and AI Model Risk Governance Cards for AI OCR and Credit Copilot.',
        status: 'Baseline',
      },
    ],
  },
  golive: {
    docKey: 'golive',
    docTitle: 'Test, Pilot & Go-Live Readiness Plan',
    fileName: 'go-live-and-change-plan.md',
    entries: [
      {
        version: 'v1.0',
        updatedAt: '28 Dec 2026 · 06:50',
        author: 'Eric',
        changeSummary: 'Initial delivery readiness plan: 500-deal calculation parity & NFR verification suite, 30-broker / 200-loan pilot gates, banker/broker/credit training plan, parallel-run cutover & rollback criteria, and 90-day hypercare SLAs.',
        status: 'Current',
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
