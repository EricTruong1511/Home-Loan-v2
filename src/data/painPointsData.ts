import { NavSection } from '../types/loan';
import { formatRevisionMarkdown } from './revisionHistory';

export type PainSegment =
  | 'Borrower'
  | 'Broker'
  | 'Banker & Credit'
  | 'Settlement & Servicing';

export type LoanStage =
  | 'Discovery & Pre-Approval'
  | 'Application & Verification'
  | 'Credit Assessment'
  | 'Valuation & Security'
  | 'Offer & Settlement'
  | 'Post-Settlement & Retention';

export type SeverityLevel = 'Critical' | 'High' | 'Medium';

export type EffortLevel = 'Low' | 'Medium' | 'High';

export type SolutionTier = 'Quick Win' | 'Core Platform' | 'Strategic Differentiator';

export type DeliveryPhase =
  | 'Phase 1 (M1–4)'
  | 'Phase 2 (M5–8)'
  | 'Phase 3 (M9–12)';

export interface PainPointSolution {
  id: string;
  segment: PainSegment;
  stage: LoanStage;
  severity: SeverityLevel;
  title: string;
  marketEvidence: string;
  rootCause: string;
  painDescription: string;
  solutionTitle: string;
  solutionSummary: string;
  solutionTier: SolutionTier;
  deliveryPhase: DeliveryPhase;
  effort: EffortLevel;
  targetKpi: string;
  technicalEnablers: string[];
  mappedCapabilities: string[];
  mappedBianDomains: string[];
  mappedBpmnNodes: string[];
  prototypeNav?: NavSection;
  prototypeLabel?: string;
}

export interface SolutionInitiative {
  id: string;
  tier: SolutionTier;
  phase: DeliveryPhase;
  title: string;
  objective: string;
  addressesIds: string[];
  keyEnablers: string[];
  expectedOutcome: string;
}

export const PAIN_POINTS_AS_OF = 'Dec 2026 · AU Market & FY27 Outlook';

export const PAIN_POINTS_SOLUTIONS: PainPointSolution[] = [
  {
    id: 'PP-01',
    segment: 'Borrower',
    stage: 'Discovery & Pre-Approval',
    severity: 'Critical',
    title: 'Stuck in "Mortgage Prison"',
    marketEvidence: '4.85% cash rate + ≥3% buffer = ~9.4%+ test rate',
    rootCause: 'Blanket rate buffers block reliable payers from refinancing.',
    painDescription: 'Borrowers pay on time yet fail the 3% stress test when trying to switch to a cheaper rate.',
    solutionTitle: 'Clear Serviceability Sandbox',
    solutionSummary: 'Show exact stress-test math, card-limit fixes, and refinance options before people apply.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: '25–30% fewer early fall-overs',
    technicalEnablers: ['APRA Rules Engine', 'HEM Lookup', 'Buffer Sandbox'],
    mappedCapabilities: ['CAP-09', 'CAP-12', 'CAP-14'],
    mappedBianDomains: ['Credit Risk Models', 'Credit Management', 'Customer Offer'],
    mappedBpmnNodes: ['task-cis-capture', 'task-decision-engine'],
    prototypeNav: 'borrowing',
    prototypeLabel: 'Borrowing Power',
  },
  {
    id: 'PP-02',
    segment: 'Borrower',
    stage: 'Application & Verification',
    severity: 'High',
    title: 'Endless Document Chasing',
    marketEvidence: 'Payslips, NOAs & 90-day statements per person',
    rootCause: 'Static PDFs get checked by hand, causing repeat requests.',
    painDescription: 'Missing pages and ungrouped expenses trigger frustrating back-and-forth that stalls deals.',
    solutionTitle: 'Open Banking (CDR) + Smart OCR',
    solutionSummary: 'Pull 90-day bank data directly and use AI OCR to read uploads with quick human sign-off.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'High',
    targetKpi: '5–7 days → <15 mins via CDR',
    technicalEnablers: ['CDR Feed', 'AI OCR', 'Doc Vault'],
    mappedCapabilities: ['CAP-03', 'CAP-05', 'CAP-06'],
    mappedBianDomains: ['Document Services', 'Document Library', 'Party Authentication'],
    mappedBpmnNodes: ['task-broker-submit', 'task-ai-ocr', 'task-ocr-review'],
    prototypeNav: 'journey',
    prototypeLabel: 'Home loan prototype',
  },
  {
    id: 'PP-03',
    segment: 'Borrower',
    stage: 'Post-Settlement & Retention',
    severity: 'High',
    title: 'Loyalty Tax & Hidden Pricing',
    marketEvidence: '~6.4% avg existing rate vs. cheaper new offers',
    rootCause: 'Existing customers rarely get proactive rate reviews.',
    painDescription: 'Loyal borrowers pay more than newcomers unless they threaten to leave.',
    solutionTitle: 'Upfront LVR Pricing, Rate Lock & Auto-Retention',
    solutionSummary: 'Show comparison rates, 5-year costs, 90-day lower-rate Rate Lock (0.15% rounded $10, non-refundable), 1.0% streamline refi buffer, and ≤2-borrower self-serve splits.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '15–20% lower avoidable churn',
    technicalEnablers: ['LVR Pricing Matrix', 'Comparison Rates', 'Churn Alerts'],
    mappedCapabilities: ['CAP-08', 'CAP-11', 'CAP-26'],
    mappedBianDomains: ['Product Directory', 'Customer Offer', 'Mortgage Loan'],
    mappedBpmnNodes: ['task-cis-capture'],
    prototypeNav: 'products',
    prototypeLabel: 'Rates & Splits',
  },
  {
    id: 'PP-04',
    segment: 'Borrower',
    stage: 'Offer & Settlement',
    severity: 'High',
    title: 'Slow Refinance & Discharge',
    marketEvidence: '4–6 weeks typical (10–14 days discharge)',
    rootCause: 'Paper discharges and late PEXA invites slow handovers.',
    painDescription: 'Waiting on outgoing banks leaves borrowers paying extra interest and risking late settlements.',
    solutionTitle: 'FASTRefi & Live PEXA Tracking',
    solutionSummary: 'Trigger digital discharges at approval, open PEXA early, and track both banks on one screen.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'High',
    targetKpi: '4–6 weeks → ≤10–14 business days',
    technicalEnablers: ['PEXA API', 'FASTRefi', 'e-Discharge', 'RTGS'],
    mappedCapabilities: ['CAP-22', 'CAP-23', 'CAP-25'],
    mappedBianDomains: ['Payment Execution', 'Mortgage Loan', 'Collateral Asset Administration'],
    mappedBpmnNodes: ['task-pexa-ws', 'task-rtgs-disburse'],
    prototypeNav: 'journey',
    prototypeLabel: 'Home loan prototype',
  },
  {
    id: 'PP-05',
    segment: 'Borrower',
    stage: 'Valuation & Security',
    severity: 'Medium',
    title: 'Surprise Valuation Shortfalls',
    marketEvidence: '28.2% of new loans at LVR ≥80%',
    rootCause: 'Valuations run too late to adjust deposit or structure.',
    painDescription: 'A low valuation pushes loans over 80% LVR, adding unexpected LMI or higher rates.',
    solutionTitle: 'Instant AVM First, Panel Second',
    solutionSummary: 'Run AVMs in parallel with credit checks, auto-escalate low-confidence deals, and flag cross-collateral options.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Medium',
    targetKpi: '65%+ instant AVM · <24h escalation',
    technicalEnablers: ['CoreLogic AVM', 'Panel Valuer Hub', 'LVR Calculator'],
    mappedCapabilities: ['CAP-18', 'CAP-19', 'CAP-20'],
    mappedBianDomains: ['Collateral Asset Administration', 'Collateral Allocation Management'],
    mappedBpmnNodes: ['task-avm-order', 'gw-val-check', 'task-panel-val'],
    prototypeNav: 'journey',
    prototypeLabel: 'Home loan prototype',
  },
  {
    id: 'PP-06',
    segment: 'Borrower',
    stage: 'Discovery & Pre-Approval',
    severity: 'Medium',
    title: 'Confusing Stamp Duty & Cash Needed',
    marketEvidence: '8 different state/territory rules & FHB schemes',
    rootCause: 'Thresholds, rebates, and 5% deposit rules shift often.',
    painDescription: 'Buyers underestimate upfront duty and fees, risking cash shortfalls on auction day.',
    solutionTitle: '8-State Cash-to-Close Calculator',
    solutionSummary: 'Show stamp duty, FHB waivers, LMI, and total cash needed across all 8 states in one view.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: 'Zero upfront cash surprises',
    technicalEnablers: ['State Duty Tables', 'Housing Australia Rules'],
    mappedCapabilities: ['CAP-09', 'CAP-10'],
    mappedBianDomains: ['Customer Offer', 'Product Directory'],
    mappedBpmnNodes: ['task-cis-capture'],
    prototypeNav: 'borrowing',
    prototypeLabel: 'Borrowing Power',
  },
  {
    id: 'PP-07',
    segment: 'Broker',
    stage: 'Application & Verification',
    severity: 'Critical',
    title: 'Re-Typing the Same Deal Twice',
    marketEvidence: '81.7% broker share (MFAA Q3 2026)',
    rootCause: 'Old bank portals don’t cleanly accept LIXI data.',
    painDescription: 'Brokers waste 45–90 minutes re-keying ApplyOnline deals into each lender’s portal.',
    solutionTitle: 'One-Click LIXI 2.2 Ingestion',
    solutionSummary: 'Accept ApplyOnline / LIXI payloads straight into banker review with built-in BID checks.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'High',
    targetKpi: '≥90% zero re-key broker deals',
    technicalEnablers: ['LIXI 2.2 Adapter', 'ApplyOnline API', 'RG 273 Checklist'],
    mappedCapabilities: ['CAP-02', 'CAP-04'],
    mappedBianDomains: ['eBranch Operations', 'Financial Gateway', 'Party Lifecycle Management'],
    mappedBpmnNodes: ['ev-start', 'task-broker-submit'],
    prototypeNav: 'application',
    prototypeLabel: 'Pre-Approval',
  },
  {
    id: 'PP-08',
    segment: 'Broker',
    stage: 'Credit Assessment',
    severity: 'High',
    title: '"Black Box" Deal Status',
    marketEvidence: 'Speed & updates drive Macquarie ~20%+ YoY growth',
    rootCause: 'Workflow tools don’t push live updates to brokers.',
    painDescription: 'Brokers spend hours calling to check valuation, missing items, and approval timing.',
    solutionTitle: 'Live Deal Status & Shared Checklist',
    solutionSummary: 'Push real-time milestone updates and exact missing-item lists straight to broker CRMs.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Medium',
    targetKpi: '≥50% fewer status chase calls',
    technicalEnablers: ['Status Webhooks', 'Shared MIR List', 'SLA Timers'],
    mappedCapabilities: ['CAP-02', 'CAP-17'],
    mappedBianDomains: ['eBranch Operations', 'Customer Offer', 'Mortgage Loan'],
    mappedBpmnNodes: ['gw-parallel-fork', 'task-credit-signoff'],
    prototypeNav: 'scenarios',
    prototypeLabel: 'Pipeline & Saved',
  },
  {
    id: 'PP-09',
    segment: 'Banker & Credit',
    stage: 'Credit Assessment',
    severity: 'High',
    title: 'Slow Manual Credit Memos',
    marketEvidence: '1–2 week assessment queues at peak times',
    rootCause: 'Assessors stitch together payslips, CCR, and valuations by hand.',
    painDescription: 'Manual memo prep creates backlogs, missed finance clauses, and high cost per loan.',
    solutionTitle: 'Parallel Checks + Credit Copilot',
    solutionSummary: 'Run KYC, CCR, and AVM together, then auto-draft a memo for a human credit officer to sign off.',
    solutionTier: 'Strategic Differentiator',
    deliveryPhase: 'Phase 3 (M9–12)',
    effort: 'High',
    targetKpi: '24–48h SLA · 40–60% faster memos',
    technicalEnablers: ['AI Credit Copilot', 'Parallel BPMN', 'DCA Rules'],
    mappedCapabilities: ['CAP-07', 'CAP-15', 'CAP-16', 'CAP-17'],
    mappedBianDomains: ['Credit Management', 'Customer Credit Rating', 'Fraud Evaluation', 'Regulatory Compliance'],
    mappedBpmnNodes: ['gw-parallel-fork', 'task-dvs-aml', 'task-bureau', 'task-copilot-memo', 'task-credit-signoff'],
    prototypeNav: 'journey',
    prototypeLabel: 'Home loan prototype',
  },
  {
    id: 'PP-10',
    segment: 'Banker & Credit',
    stage: 'Application & Verification',
    severity: 'Medium',
    title: 'Spreadsheet Errors on Split Loans',
    marketEvidence: 'Avg $721k–$847k loans mix fixed, variable & offset',
    rootCause: 'Legacy forms handle only one loan account per screen.',
    painDescription: 'Offline spreadsheets cause wrong split ratios, missing offsets, and core setup rework.',
    solutionTitle: 'Built-In Split & Offset Builder',
    solutionSummary: 'Configure multi-tranche splits, offsets, and properties in one place with auto core account setup.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '≥80% less core setup rework',
    technicalEnablers: ['Multi-Split Model', 'Collateral Graph', 'Core APIs'],
    mappedCapabilities: ['CAP-09', 'CAP-18', 'CAP-24'],
    mappedBianDomains: ['Mortgage Loan', 'Current Account', 'Collateral Allocation Management'],
    mappedBpmnNodes: ['task-cis-capture', 'task-core-provision'],
    prototypeNav: 'simulator',
    prototypeLabel: 'Offset Simulator',
  },
  {
    id: 'PP-11',
    segment: 'Banker & Credit',
    stage: 'Credit Assessment',
    severity: 'High',
    title: 'Slow Self-Employed & Rental Checks',
    marketEvidence: '+3–5 extra days for tax/BAS files',
    rootCause: 'Business financials vary wildly and need manual add-backs.',
    painDescription: 'Business owners and investors face slower decisions and inconsistent income shading.',
    solutionTitle: 'Smart Financials & Add-Back Tool',
    solutionSummary: 'Extract NOA, BAS, and rental figures automatically, apply 80% shading rules, and log overrides.',
    solutionTier: 'Strategic Differentiator',
    deliveryPhase: 'Phase 3 (M9–12)',
    effort: 'High',
    targetKpi: '50% faster self-employed review',
    technicalEnablers: ['AI Financial Parser', 'Shading Rules', 'Audit Log'],
    mappedCapabilities: ['CAP-05', 'CAP-13', 'CAP-15'],
    mappedBianDomains: ['Document Services', 'Credit Risk Models', 'Regulatory Compliance'],
    mappedBpmnNodes: ['task-ai-ocr', 'task-ocr-review', 'task-decision-engine'],
    prototypeNav: 'policy',
    prototypeLabel: 'Policy Controls',
  },
  {
    id: 'PP-12',
    segment: 'Settlement & Servicing',
    stage: 'Offer & Settlement',
    severity: 'High',
    title: 'Offer Rework & Missing Support Flags',
    marketEvidence: 'Banking Code 2025 vulnerability duty',
    rootCause: 'Paper offers and lost notes create last-minute fixes.',
    painDescription: 'Late rate tweaks force contract re-issues, and missed vulnerability flags create compliance risk.',
    solutionTitle: 'Digital e-Sign Offers & Support Flag',
    solutionSummary: 'Generate live e-sign contracts tied to settlement checks, and carry vulnerability flags into servicing.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Medium',
    targetKpi: '100% flag tracking · 70% less rework',
    technicalEnablers: ['e-Sign Offers', 'PEXA Checklist', 'Vulnerability Flag'],
    mappedCapabilities: ['CAP-01', 'CAP-21', 'CAP-23', 'CAP-24'],
    mappedBianDomains: ['Party Reference Data Directory', 'Document Services', 'Regulatory Compliance', 'Payment Execution'],
    mappedBpmnNodes: ['task-offer-esign', 'task-pexa-ws', 'task-rtgs-disburse'],
    prototypeNav: 'journey',
    prototypeLabel: 'Home loan prototype',
  },
];

export const SOLUTION_INITIATIVES: SolutionInitiative[] = [
  {
    id: 'SOL-01',
    tier: 'Quick Win',
    phase: 'Phase 1 (M1–4)',
    title: 'Clear Upfront Numbers',
    objective: 'Remove affordability, stamp duty, and valuation surprises early.',
    addressesIds: ['PP-01', 'PP-05', 'PP-06'],
    keyEnablers: ['Serviceability Sandbox', '8-State Duty Table', 'AVM Pre-Check'],
    expectedOutcome: '25–30% fewer early drop-offs.',
  },
  {
    id: 'SOL-02',
    tier: 'Quick Win',
    phase: 'Phase 1 (M1–4)',
    title: 'Live Status & Digital Offers',
    objective: 'Stop broker chase calls and protect vulnerable customers.',
    addressesIds: ['PP-08', 'PP-12'],
    keyEnablers: ['Status Webhooks', 'e-Sign Offers', 'Support Flag'],
    expectedOutcome: '50% fewer status calls · zero lost flags.',
  },
  {
    id: 'SOL-03',
    tier: 'Core Platform',
    phase: 'Phase 2 (M5–8)',
    title: 'CDR Feeds & LIXI Ingestion',
    objective: 'End PDF fatigue and duplicate broker re-keying.',
    addressesIds: ['PP-02', 'PP-07'],
    keyEnablers: ['CDR Open Banking', 'LIXI 2.2 API', 'BID Pack'],
    expectedOutcome: '≥90% zero re-key deals · <15 min CDR checks.',
  },
  {
    id: 'SOL-04',
    tier: 'Core Platform',
    phase: 'Phase 2 (M5–8)',
    title: 'Splits, Pricing & Fast Refi',
    objective: 'Build splits cleanly, reduce loyalty tax, and speed up discharges.',
    addressesIds: ['PP-03', 'PP-04', 'PP-10'],
    keyEnablers: ['Split Builder', 'LVR Pricing', 'PEXA & FASTRefi'],
    expectedOutcome: '≤10–14 day refi · 15–20% less churn.',
  },
  {
    id: 'SOL-05',
    tier: 'Strategic Differentiator',
    phase: 'Phase 3 (M9–12)',
    title: 'Parallel Checks & Credit Copilot',
    objective: 'Hit 24–48h approvals without adding headcount.',
    addressesIds: ['PP-09'],
    keyEnablers: ['Parallel BPMN', 'AI Credit Copilot', 'DCA Rules'],
    expectedOutcome: '40–60% faster credit memos.',
  },
  {
    id: 'SOL-06',
    tier: 'Strategic Differentiator',
    phase: 'Phase 3 (M9–12)',
    title: 'Smart Self-Employed Checks',
    objective: 'Speed up complex tax, BAS, and rental income reviews.',
    addressesIds: ['PP-11'],
    keyEnablers: ['AI Financial Parser', '80% Shading', 'Audit Log'],
    expectedOutcome: '50% faster self-employed reviews.',
  },
];

export function generatePainPointsMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Pain Points & Solutions',
    '',
    `> Short, practical guide to AU home loan pain points and how **Eric Home** solves them. Snapshot: **${PAIN_POINTS_AS_OF}**.`,
    '',
    '## Quick Summary',
    '',
    `- **${PAIN_POINTS_SOLUTIONS.length} pain points** across 4 groups (Borrower, Broker, Banker & Credit, Settlement).`,
    `- **${PAIN_POINTS_SOLUTIONS.filter((p) => p.severity === 'Critical').length} critical blockers:** Mortgage Prison (PP-01) and Broker Re-Keying (PP-07).`,
    `- **${SOLUTION_INITIATIVES.length} solution bundles:** Quick Wins (M1–4) → Core Platform (M5–8) → Differentiators (M9–12).`,
    '',
    '## Solution Bundles',
    '',
    '| ID | Tier | Phase | Focus | Fixes | Target Outcome |',
    '| :--- | :--- | :---: | :--- | :--- | :--- |',
  ];

  for (const s of SOLUTION_INITIATIVES) {
    lines.push(`| ${s.id} | ${s.tier} | ${s.phase} | **${s.title}** — ${s.objective} | ${s.addressesIds.join(', ')} | ${s.expectedOutcome} |`);
  }

  lines.push('', '## Pain Points by Group', '');
  const segments: PainSegment[] = ['Borrower', 'Broker', 'Banker & Credit', 'Settlement & Servicing'];

  for (const seg of segments) {
    const items = PAIN_POINTS_SOLUTIONS.filter((p) => p.segment === seg);
    lines.push(`### ${seg} (${items.length})`, '');
    lines.push('| ID | Pain Point | Severity | Proposed Solution | Phase | Target KPI | Caps / BIAN / BPMN |');
    lines.push('| :--- | :--- | :---: | :--- | :---: | :--- | :--- |');
    for (const p of items) {
      lines.push(
        `| ${p.id} | **${p.title}** — ${p.painDescription} *(${p.marketEvidence})* | ${p.severity} | **${p.solutionTitle}:** ${p.solutionSummary} | ${p.deliveryPhase} | ${p.targetKpi} | ${p.mappedCapabilities.join(', ')} · ${p.mappedBianDomains.join(', ')} · ${p.mappedBpmnNodes.join(', ')} |`
      );
    }
    lines.push('');
  }

  lines.push(formatRevisionMarkdown('painpoints'));
  return lines.join('\n');
}
