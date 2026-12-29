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
  operationalImpact: string;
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
  /* ==========================================================================
     BORROWER (6 ITEMS: PP-01 TO PP-06)
     ========================================================================== */
  {
    id: 'PP-01',
    segment: 'Borrower',
    stage: 'Discovery & Pre-Approval',
    severity: 'Critical',
    title: 'Stuck in "Mortgage Prison"',
    marketEvidence: '4.85% cash rate + ≥3.00% APRA buffer = ~9.0%+ stress test',
    operationalImpact: '25–35% of clean-conduct refinance enquiries fail standard 3% stress test',
    rootCause: 'Blanket serviceability buffers block reliable existing payers from switching to a lower rate.',
    painDescription:
      'Borrowers with spotless 24-month repayment histories fail the 3.00% APRA buffer when attempting to refinance to a cheaper lender, leaving them trapped on uncompetitive back-book rates.',
    solutionTitle: 'Clear Serviceability Sandbox & 1.0% Streamline Refi Path',
    solutionSummary:
      'Show transparent APRA/HEM stress-test math, credit-card limit reduction levers, and eligible 1.00% like-for-like streamline refinance rules upfront before formal submission.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: '25–30% fewer early fall-overs · +18% refi conversion',
    technicalEnablers: ['APRA Rules Engine', 'HEM Lookup', '1.0% Streamline Buffer'],
    mappedCapabilities: ['E.6', 'E.8', 'A.19'],
    mappedBianDomains: ['Credit Risk Models', 'Credit Management', 'Customer Offer'],
    mappedBpmnNodes: ['task-cis-capture', 'task-decision-engine'],
    prototypeNav: 'borrowing',
    prototypeLabel: 'Calculators · Borrowing Power',
  },
  {
    id: 'PP-02',
    segment: 'Borrower',
    stage: 'Application & Verification',
    severity: 'High',
    title: 'Endless Document Chasing & PDF Fatigue',
    marketEvidence: 'Payslips, ATO NOAs & 90-day bank statements per applicant',
    operationalImpact: '5–7 calendar days lost waiting on incomplete or unreadable PDF uploads',
    rootCause: 'Static PDF statements are checked manually days after submission, triggering repeat requests.',
    painDescription:
      'Borrowers repeatedly re-upload cropped payslips, missing statement pages, and unredacted TFNs because portals do not verify completeness or expense categories at intake.',
    solutionTitle: 'Open Banking (CDR) + Smart AI OCR with Instant TFN Redaction',
    solutionSummary:
      'Pull 90-day read-only CDR bank feeds in <15 minutes (auto-purged at Day 90) and run AU-hosted AI OCR with real-time completeness checks and automatic TFN masking.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'High',
    targetKpi: '5–7 days → <15 mins via CDR · ≥92% OCR accuracy',
    technicalEnablers: ['CDR Feed', 'AU-Hosted AI OCR', 'TFN Redaction Vault'],
    mappedCapabilities: ['A.17', 'CO.1', 'A.18', 'CO.12'],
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
    title: 'Loyalty Tax & Opaque Back-Book Pricing',
    marketEvidence: 'Existing borrowers often pay +35–65 bps above front-book offers',
    operationalImpact: 'Elevated preventable refinancing churn & poor post-settlement NPS',
    rootCause: 'Existing customers rarely receive proactive LVR tier reviews or transparent fixed-rollover offers.',
    painDescription:
      'Loyal borrowers quietly drift onto uncompetitive revert rates after fixed terms expire unless they call retention desks or lodge an outgoing discharge authority.',
    solutionTitle: 'Upfront LVR Pricing, 90-Day Rate Lock & Proactive Retention Alerts',
    solutionSummary:
      'Publish clear LVR-tiered pricing, 5-year cost comparisons, 90-day lower-of Rate Lock (0.15% rounded $10), and automated 60-day pre-expiry fixed-rollover options with self-serve splits.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '15–20% lower avoidable back-book churn',
    technicalEnablers: ['LVR Pricing Matrix', 'Comparison Rates', 'Fixed-Expiry Alerts'],
    mappedCapabilities: ['E.4', 'A.11', 'A.12', 'A.7'],
    mappedBianDomains: ['Product Directory', 'Customer Offer', 'Mortgage Loan'],
    mappedBpmnNodes: ['task-cis-capture', 'task-rate-lock'],
    prototypeNav: 'products',
    prototypeLabel: 'Calculators · Rates & Splits',
  },
  {
    id: 'PP-04',
    segment: 'Borrower',
    stage: 'Offer & Settlement',
    severity: 'High',
    title: 'Slow Refinance Switch & Double-Interest Overlap',
    marketEvidence: '4–6 week typical AU refinance cycle (10–14+ day outgoing discharge)',
    operationalImpact: 'Borrowers pay higher incumbent rate for weeks & risk missed rate-lock expiry',
    rootCause: 'Discharge requests wait until late in formal approval and lack unified two-bank tracking.',
    painDescription:
      'Refinancers endure opaque handoffs between outgoing and incoming banks, paying avoidable extra interest while chasing settlement dates.',
    solutionTitle: 'FASTRefi Pathway & Live Two-Bank Settlement Tracker',
    solutionSummary:
      'Trigger digital Discharge Authorities immediately at unconditional approval, offer FASTRefi for eligible switches, and show real-time PEXA readiness to borrower, broker, and conveyancer.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'High',
    targetKpi: '4–6 weeks → ≤10–14 business days end-to-end',
    technicalEnablers: ['PEXA API', 'FASTRefi', 'e-Discharge', 'RTGS'],
    mappedCapabilities: ['S.6', 'S.9', 'S.11'],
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
    title: 'Late Valuation Shortfalls & Surprise LMI',
    marketEvidence: '28.2% of new AU loans sit at LVR ≥80% (APRA)',
    operationalImpact: 'Late 5–8% valuation shortfall triggers unexpected $15k–$30k LMI or deal collapse',
    rootCause: 'Physical valuations are ordered only after full credit review, leaving no time to restructure.',
    painDescription:
      'A conservative valuation arriving days before finance-clause expiry pushes LVR above 80%, adding unexpected LMI, bumping the rate tier, or forcing desperate deposit top-ups.',
    solutionTitle: 'Upfront AVM Pre-Check + Parallel Panel Valuation Escalation',
    solutionSummary:
      'Run instant AVM estimates at pre-approval, trigger full panel valuations in parallel with credit checks when confidence is low, and model LMI or Family Guarantee options immediately.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Medium',
    targetKpi: '65%+ instant AVM · <24h panel escalation',
    technicalEnablers: ['CoreLogic AVM', 'Panel Valuer Hub', 'LVR & LMI Simulator'],
    mappedCapabilities: ['A.13', 'AV.14', 'S.8'],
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
    title: 'Confusing 8-State Stamp Duty & Deposit Scheme Rules',
    marketEvidence: '8 distinct state/territory duty brackets + Housing Australia 5%/2% schemes',
    operationalImpact: 'Buyers miscalculate upfront cash-to-close by $15k–$45k on auction weekend',
    rootCause: 'State FHB concessions, foreign surcharges, and federal LMI waiver caps change frequently.',
    painDescription:
      'First-home buyers and upgraders underestimate stamp duty, transfer fees, and LMI waivers across NSW/VIC/QLD/WA/SA/TAS/ACT/NT, risking deposit shortfalls after signing an unconditional contract.',
    solutionTitle: '8-State Cash-to-Close & Housing Australia Scheme Calculator',
    solutionSummary:
      'Compute exact state stamp duty, FHB exemptions, 5% First Home Guarantee / 2% Family Home Guarantee LMI waivers, and net cash-to-close in one live view.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: 'Zero upfront cash-to-close surprises at exchange',
    technicalEnablers: ['8-State Duty Engine', 'Housing Australia Caps', 'FHB Waiver Rules'],
    mappedCapabilities: ['E.6', 'A.6', 'A.7'],
    mappedBianDomains: ['Customer Offer', 'Product Directory'],
    mappedBpmnNodes: ['task-cis-capture'],
    prototypeNav: 'borrowing',
    prototypeLabel: 'Calculators · Borrowing Power',
  },

  /* ==========================================================================
     BROKER (6 ITEMS: PP-07, PP-08, PP-13 TO PP-16)
     ========================================================================== */
  {
    id: 'PP-07',
    segment: 'Broker',
    stage: 'Application & Verification',
    severity: 'Critical',
    title: 'ApplyOnline / Lender Portal Re-Keying & LIXI Drop-Outs',
    marketEvidence: '81.7% AU residential broker market share (MFAA Q3 2026)',
    operationalImpact: '45–90 min manual re-keying per deal · 15–20% rework from schema mismatches',
    rootCause: 'Legacy bank origination portals strip LIXI fields, forcing manual re-entry of liabilities, splits, and notes.',
    painDescription:
      'Brokers lodge full fact-finds in aggregator CRMs / ApplyOnline, only to re-key borrower details, trust entities, and supporting notes into lender-specific portals — introducing avoidable keying defects.',
    solutionTitle: 'Zero-Rekey LIXI 2.2 Ingestion & Pre-Lodgement Schema Validator',
    solutionSummary:
      'Ingest ApplyOnline / LIXI 2.2 XML/JSON payloads straight into Eric Home’s canonical lending model, validate mandatory fields pre-submit, and preserve broker notes end-to-end.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'High',
    targetKpi: '≥90% zero re-key broker lodgements · <10 min intake',
    technicalEnablers: ['LIXI 2.2 Adapter', 'ApplyOnline API', 'Pre-Submit Schema Validator'],
    mappedCapabilities: ['A.1', 'AV.11', 'AV.8'],
    mappedBianDomains: ['eBranch Operations', 'Financial Gateway', 'Party Lifecycle Management'],
    mappedBpmnNodes: ['ev-start', 'task-broker-submit'],
    prototypeNav: 'dataspec',
    prototypeLabel: 'Data & Integration Spec',
  },
  {
    id: 'PP-08',
    segment: 'Broker',
    stage: 'Credit Assessment',
    severity: 'Critical',
    title: '"Black Box" Turnaround & Missing Item (MIR) Ping-Pong',
    marketEvidence: 'Broker Pulse shows 2–10+ day SLA swings during RBA rate shifts',
    operationalImpact: '3–5 follow-up calls/emails per deal · 40% of files hit ≥1 MIR rework loop',
    rootCause: 'Lenders issue piecemeal Missing Information Requests (MIRs) days apart and lack live queue SLAs.',
    painDescription:
      'Brokers cannot see exact queue position, valuation status, or assessor queries — forcing hours on hold with BDMs while finance clauses tick down and piecemeal MIRs reset assessment queues.',
    solutionTitle: 'Live Deal Status Webhooks & Single-Touch Consolidated MIR Checklist',
    solutionSummary:
      'Push real-time milestone webhooks (Intake → AVM → Credit → Formal → PEXA) to broker CRMs, enforce a single consolidated MIR per file, and guarantee a 1-business-day supporting-doc review SLA.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Medium',
    targetKpi: '≥50% fewer BDM status calls · 1-day MIR turnaround',
    technicalEnablers: ['Broker Status Webhooks', 'Consolidated MIR Queue', 'Live SLA Clocks'],
    mappedCapabilities: ['CO.4', 'CO.7', 'CO.11'],
    mappedBianDomains: ['eBranch Operations', 'Customer Offer', 'Mortgage Loan'],
    mappedBpmnNodes: ['gw-parallel-fork', 'task-credit-signoff'],
    prototypeNav: 'scenarios',
    prototypeLabel: 'Pipeline & Saved',
  },
  {
    id: 'PP-13',
    segment: 'Broker',
    stage: 'Application & Verification',
    severity: 'High',
    title: 'Best Interests Duty (RG 273) Compliance & Audit Burden',
    marketEvidence: 'ASIC RG 273 & aggregator audits mandate 3+ compared options & written rationale',
    operationalImpact: '2–3 hours of manual compliance pack assembly per residential application',
    rootCause: 'Lender product fees, comparison rates, and policy nuances are scattered across PDFs rather than structured APIs.',
    painDescription:
      'Brokers spend non-revenue hours compiling product comparison spreadsheets, justifying feature trade-offs (offset vs. basic), and manually checking DDO Target Market Determinations (TMDs) to survive audits.',
    solutionTitle: 'Auto-Generated BID Comparison Pack & Live TMD Gate',
    solutionSummary:
      'Provide structured Product & TMD APIs plus a one-click BID Credit Proposal summary (DOC-23) showing 3+ compared products, 5-year total cost, offset value, and fee disclosure aligned to RG 273.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: '60% faster BID file assembly · 100% TMD audit pass',
    technicalEnablers: ['Product & TMD API', '5-Year Cost Comparator', 'DOC-23 BID Template'],
    mappedCapabilities: ['E.4', 'A.11', 'CO.11'],
    mappedBianDomains: ['Product Directory', 'Regulatory Compliance', 'Customer Offer'],
    mappedBpmnNodes: ['task-cis-capture', 'task-broker-submit'],
    prototypeNav: 'productspec',
    prototypeLabel: 'Product & Credit Spec',
  },
  {
    id: 'PP-14',
    segment: 'Broker',
    stage: 'Post-Settlement & Retention',
    severity: 'High',
    title: 'Unpaid Back-Book Repricing & Retention Admin Overload',
    marketEvidence: 'BrokerEngine / MFAA report surging unpaid annual rate-review requests',
    operationalImpact: '15–30 min manual bank portal/email repricing per existing client for $0 upfront fee',
    rootCause: 'Banks force brokers to submit ad-hoc pricing forms every 6–12 months just to keep back-book clients competitive.',
    painDescription:
      'Brokers face a flood of unpaid repricing requests to defend clients against loyalty tax, draining brokerage support staff while legacy lender pricing desks take 5–10 business days to reply.',
    solutionTitle: 'Instant Broker Repricing API & Transparent Back-Book Rate Parity',
    solutionSummary:
      'Give accredited brokers a 1-click self-serve pricing review widget inside the Broker Portal with instant automated discount approval based on live LVR and clean conduct — zero email forms.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '<2 min digital repricing · ≥70% less broker retention admin',
    technicalEnablers: ['Broker Repricing API', 'Auto-LVR Valuation Check', 'Digital Rate Letter'],
    mappedCapabilities: ['E.4', 'A.11', 'CO.7'],
    mappedBianDomains: ['Product Directory', 'Mortgage Loan', 'eBranch Operations'],
    mappedBpmnNodes: ['task-cis-capture'],
    prototypeNav: 'products',
    prototypeLabel: 'Calculators · Rates & Splits',
  },
  {
    id: 'PP-15',
    segment: 'Broker',
    stage: 'Post-Settlement & Retention',
    severity: 'High',
    title: '24-Month Commission Clawback & Channel Conflict Poaching',
    marketEvidence: 'Legacy 18–24m clawbacks (up to 100% yr 1 / 50% yr 2) create severe small-broker cash-flow shock',
    operationalImpact: 'Unexpected $4k–$8k commission debits per early refinance + strained client trust',
    rootCause: 'Punitive flat clawback windows and aggressive bank retention teams bypassing the originating broker on discharge.',
    painDescription:
      'When rate volatility drives early refinancing, brokers suffer steep upfront commission clawbacks while incumbent lender retention teams call the borrower directly to undercut the broker without notifying them.',
    solutionTitle: 'Fair 18-Month Tapered Clawback & Broker-First Retention Protocol',
    solutionSummary:
      'Apply a transparent 18-month tapered clawback (100% 0–12 mo · 50% 13–18 mo · 0% 18+ mo, waived in genuine hardship or DFV per REG-12/REG-25), notify the originating broker automatically on any discharge or rate-review trigger, and never bypass brokers on retention offers.',
    solutionTier: 'Strategic Differentiator',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Low',
    targetKpi: 'Top-quartile Broker NPS (+55) · 0 channel-conflict complaints',
    technicalEnablers: ['Broker-First Discharge Alert', 'Commission Ledger S.10', 'Clawback Waiver Rules'],
    mappedCapabilities: ['S.10', 'CO.7', 'CO.11'],
    mappedBianDomains: ['eBranch Operations', 'Mortgage Loan', 'Regulatory Compliance'],
    mappedBpmnNodes: ['task-close-request', 'task-discharge-title'],
    prototypeNav: 'productspec',
    prototypeLabel: 'Product & Credit Spec',
  },
  {
    id: 'PP-16',
    segment: 'Broker',
    stage: 'Discovery & Pre-Approval',
    severity: 'High',
    title: 'Mid-Deal Policy & APRA DTI ≥6x Cap Rejections',
    marketEvidence: 'APRA 20% DTI ≥6x cap (eff. Feb 2026) + shifting postcode LVR & BNPL shading',
    operationalImpact: '10–15% of lodged deals decline or require major restructure after credit pull',
    rootCause: 'Static lender policy PDFs fall out of sync with live portfolio DTI headroom, postcode caps, and credit rules.',
    painDescription:
      'Brokers spend days packaging a deal only to hit an unexpected policy wall — such as a lender quietly tightening high-DTI intake near the 20% APRA speed limit or shading overtime/BNPL differently than expected.',
    solutionTitle: 'Live Pre-Lodgement Policy & DTI Appetite API for Brokers',
    solutionSummary:
      'Expose Eric Home’s live Policy Engine (APRA buffer, floor rate, live DTI ≥6x headroom, postcode LVR tier, and 80% shading rules) directly in the pre-lodgement calculator so brokers know pass/refer status before credit enquiry.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: '≥35% drop in policy-mismatch declines · zero blind credit hits',
    technicalEnablers: ['Live Policy Rules API', 'DTI Headroom Signal', 'Pre-Check Sandbox'],
    mappedCapabilities: ['E.6', 'E.8', 'AV.4'],
    mappedBianDomains: ['Credit Risk Models', 'Credit Management', 'eBranch Operations'],
    mappedBpmnNodes: ['task-decision-engine'],
    prototypeNav: 'policy',
    prototypeLabel: 'Policy Controls',
  },

  /* ==========================================================================
     BANKER & CREDIT (6 ITEMS: PP-09 TO PP-11, PP-17 TO PP-19)
     ========================================================================== */
  {
    id: 'PP-09',
    segment: 'Banker & Credit',
    stage: 'Credit Assessment',
    severity: 'Critical',
    title: 'Slow Manual Credit Memos & Peak Queue Blowouts',
    marketEvidence: 'Big-4 & tier-2 assessment queues swing 1–10+ business days in peak surges',
    operationalImpact: '60–110 min manual assessor memo prep per file · missed 14-day finance clauses',
    rootCause: 'Credit officers manually cross-check payslips, CCR bureau files, AVMs, and policy rules across 5+ disconnected tabs.',
    painDescription:
      'Assessors spend more time copying numbers between OCR PDFs, Equifax reports, and serviceability sheets than applying credit judgement, causing approval bottlenecks and high origination cost per loan.',
    solutionTitle: 'Parallel Automated Checks + AU-Hosted AI Credit Copilot',
    solutionSummary:
      'Execute DVS/AML, CCR bureau, and CoreLogic AVM in parallel at submission, then auto-draft an auditable Credit Memo (with zero AI auto-declines) for a delegated human credit officer (DLA Tier 1–4) to sign off.',
    solutionTier: 'Strategic Differentiator',
    deliveryPhase: 'Phase 3 (M9–12)',
    effort: 'High',
    targetKpi: '24–48h formal SLA · 40–60% faster credit memo prep',
    technicalEnablers: ['AU AI Credit Copilot', 'Parallel BPMN Orchestrator', 'DLA Tier Routing'],
    mappedCapabilities: ['AV.10', 'CO.12', 'AV.4', 'AV.13'],
    mappedBianDomains: ['Credit Management', 'Customer Credit Rating', 'Fraud Evaluation', 'Regulatory Compliance'],
    mappedBpmnNodes: ['gw-parallel-fork', 'task-dvs-aml', 'task-bureau', 'task-copilot-memo', 'task-credit-signoff'],
    prototypeNav: 'journey',
    prototypeLabel: 'Home loan prototype',
  },
  {
    id: 'PP-10',
    segment: 'Banker & Credit',
    stage: 'Application & Verification',
    severity: 'High',
    title: 'Swivel-Chair Split Loans & Core Banking Setup Rework',
    marketEvidence: 'Avg $721k–$847k AU loans commonly combine Variable Offset + Fixed splits',
    operationalImpact: '20–35 min manual core re-keying · high risk of wrong split ratio or unlinked offset',
    rootCause: 'Legacy front-end origination forms support only one loan account per screen and lack direct Core Banking APIs.',
    painDescription:
      'Bankers model multi-split loans and multiple securities in offline Excel sheets, then operations staff re-key each sub-account into Core Banking — causing wrong rate discounts, broken offset links, and contract re-issues.',
    solutionTitle: 'Unified Multi-Split, Collateral Graph & Automated Core Provisioning',
    solutionSummary:
      'Configure multi-tranche Variable/Fixed/Construction splits, linked 100% Everyday Offsets, and cross-collateralised securities in one canonical model that provisions Core Banking accounts automatically via BIAN APIs.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '≥80% reduction in core setup rework · 0 manual split keying',
    technicalEnablers: ['Multi-Split Builder', 'Collateral Graph', 'BIAN Core APIs'],
    mappedCapabilities: ['A.12', 'S.3', 'S.7', 'S.8'],
    mappedBianDomains: ['Mortgage Loan', 'Current Account', 'Collateral Allocation Management'],
    mappedBpmnNodes: ['task-cis-capture', 'task-core-provision'],
    prototypeNav: 'simulator',
    prototypeLabel: 'Calculators · Offset',
  },
  {
    id: 'PP-11',
    segment: 'Banker & Credit',
    stage: 'Credit Assessment',
    severity: 'High',
    title: 'Complex Self-Employed Tax Returns, Trusts & Add-Backs',
    marketEvidence: '+3–5 extra assessment days for ABN, company & family trust applications',
    operationalImpact: '90–150 min forensic accounting per file · inconsistent depreciation/director add-backs',
    rootCause: 'Lagging 2-year ATO NOAs, multi-tiered trust deeds (≥25% UBO), and non-standard MYOB/Xero P&Ls require manual spreadsheets.',
    painDescription:
      'Credit assessors manually trace profit distributions across trading companies and family trusts while applying inconsistent add-back rules — frustrating small-business borrowers and slowing Small Biz <$5M deals.',
    solutionTitle: 'AI Financial Statement Parser, Standard Add-Back Engine & UBO Mapper',
    solutionSummary:
      'Auto-extract 2-year ATO NOAs, company tax returns, and BAS figures, apply standardised policy add-backs (depreciation, one-off expenses, 80% shading) with full audit logging, and map ≥25% UBO trust trees.',
    solutionTier: 'Strategic Differentiator',
    deliveryPhase: 'Phase 3 (M9–12)',
    effort: 'High',
    targetKpi: '50% faster self-employed review · 100% consistent add-backs',
    technicalEnablers: ['AI Financial Parser', 'Add-Back Policy Matrix', 'UBO Tree Mapper'],
    mappedCapabilities: ['A.15', 'AV.3', 'CO.12', 'CO.9'],
    mappedBianDomains: ['Document Services', 'Credit Risk Models', 'Regulatory Compliance'],
    mappedBpmnNodes: ['task-ai-ocr', 'task-ocr-review', 'task-decision-engine'],
    prototypeNav: 'policy',
    prototypeLabel: 'Policy Controls',
  },
  {
    id: 'PP-17',
    segment: 'Banker & Credit',
    stage: 'Application & Verification',
    severity: 'High',
    title: 'HEM vs. Granular Living Expense Reconciliation Friction',
    marketEvidence: 'RG 209 & APRA APG 223 require Higher-of HEM vs. verified actual living expenses',
    operationalImpact: '35–55 min line-by-line bank statement scrubbing per file + customer variance loops',
    rootCause: 'Unstructured PDF bank statements hide recurring BNPL/Afterpay, private school fees, and discretionary spend variances.',
    painDescription:
      'Bankers and credit assessors manually comb through 90 days of transaction PDFs to reconcile customer-declared expenses against actual spend and HEM benchmarks — triggering awkward customer follow-ups and late borrowing-power drops.',
    solutionTitle: 'Automated CDR Expense Categoriser & HEM Variance Highlighter',
    solutionSummary:
      'Auto-classify 90-day CDR or OCR transactions into APRA/HEM expense categories, flag unlisted BNPL/credit commitments automatically, and surface exact variance explanations before credit sign-off.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '65% faster expense verification · zero missed BNPL liabilities',
    technicalEnablers: ['CDR Categorisation Engine', 'HEM Benchmark Matrix', 'BNPL Detector'],
    mappedCapabilities: ['A.17', 'AV.3', 'AV.4'],
    mappedBianDomains: ['Credit Risk Models', 'Document Services', 'Credit Management'],
    mappedBpmnNodes: ['task-ai-ocr', 'task-decision-engine'],
    prototypeNav: 'borrowing',
    prototypeLabel: 'Calculators · Borrowing Power',
  },
  {
    id: 'PP-18',
    segment: 'Banker & Credit',
    stage: 'Credit Assessment',
    severity: 'High',
    title: 'Opaque Policy Exception & DLA Escalation Bottlenecks',
    marketEvidence: '12–18% of prime deals require a minor policy waiver (short ABN, LVR edge, DTI 6–7x)',
    operationalImpact: '3–5 business days lost in unstructured email escalations to senior credit',
    rootCause: 'Policy exceptions are emailed as free-text Word/PDF notes without structured mitigant checklists or DLA routing.',
    painDescription:
      'Frontline bankers and credit assessors clash over "common-sense" exceptions because escalations to DLA Tier 2–4 lack standard risk-mitigant evidence, clear turnaround SLAs, and auditability for Credit Committee.',
    solutionTitle: 'Structured Policy Waiver Workflow & DLA Tier 1–4 Routing',
    solutionSummary:
      'Capture policy exceptions in-workbench with mandatory mitigant checklists (e.g., strong net surplus, low LVR, verified savings), auto-route to the exact Credit DLA Tier (1–4) with 24h SLA timers, and log every decision in WORM audit storage.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '3–5 days → <24h waiver SLA · 100% DLA audit trail',
    technicalEnablers: ['DLA Tier Matrix', 'Structured Mitigant Form', 'WORM Audit Log'],
    mappedCapabilities: ['CO.3', 'CO.9', 'CO.11'],
    mappedBianDomains: ['Credit Management', 'Regulatory Compliance'],
    mappedBpmnNodes: ['task-credit-signoff'],
    prototypeNav: 'tom',
    prototypeLabel: 'Operating Model & Governance',
  },
  {
    id: 'PP-19',
    segment: 'Banker & Credit',
    stage: 'Credit Assessment',
    severity: 'High',
    title: 'Real-Time APRA DTI ≥6x Speed-Limit & Group Exposure Blind Spots',
    marketEvidence: 'APRA 20% DTI ≥6x portfolio cap (eff. Feb 2026) + Small Biz <$5M aggregate threshold',
    operationalImpact: 'Risk of sudden month-end credit freezes or APRA ARS 223 reporting breaches',
    rootCause: 'Origination queues lack live visibility of funded + pipeline DTI ≥6x share and related-entity group debt.',
    painDescription:
      'Credit leaders and bankers operate blind to real-time portfolio DTI ≥6x utilisation and aggregate family/trust borrowing until lagging month-end reports arrive — risking abrupt credit tightening or missed Small Biz <$5M BCOP protections.',
    solutionTitle: 'Live Portfolio DTI ≥6x Speed-Limit Guardrail & Group Exposure View',
    solutionSummary:
      'Track funded and pipeline DTI ≥6x share in real time against the 20% APRA cap (excluding new builds & bridging), alert Credit Risk at 17% amber warning, and auto-aggregate related entity debt for Small Biz <$5M checks.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: '100% real-time APRA DTI cap compliance · zero surprise freezes',
    technicalEnablers: ['Live Portfolio Dashboard', 'ARS 223 Pipeline Feed', 'Entity Aggregation'],
    mappedCapabilities: ['AV.4', 'CO.11', 'C.2'],
    mappedBianDomains: ['Credit Management', 'Regulatory Compliance', 'Financial Accounting'],
    mappedBpmnNodes: ['task-decision-engine', 'task-credit-signoff'],
    prototypeNav: 'portfolio',
    prototypeLabel: 'Portfolio & DTI Cap',
  },

  /* ==========================================================================
     SETTLEMENT & SERVICING (6 ITEMS: PP-12, PP-20 TO PP-24)
     ========================================================================== */
  {
    id: 'PP-12',
    segment: 'Settlement & Servicing',
    stage: 'Offer & Settlement',
    severity: 'High',
    title: 'Contract Re-Issues, Print-and-Sign Defects & Lost Vulnerability Flags',
    marketEvidence: '21-day paper return errors (WA/NT/TAS) & Banking Code 2025 vulnerability duty',
    operationalImpact: '15–22% paper pack error rate · 3–5 day re-issue delay · BCOP compliance risk',
    rootCause: 'Static PDF contract packs break on late rate/split changes, wet-ink witnessing fails, and DFV/vulnerability notes drop at settlement handover.',
    painDescription:
      'Last-minute rate tweaks or unsigned pages in Print & Sign states force full contract re-issue, while customer vulnerability or DFV Safe Mode flags captured during origination fail to carry into post-settlement servicing.',
    solutionTitle: 'Dynamic e-Sign & Wet-Sign Pack (SIGN-01..10 / OB-12), Wet-Ink QC & Persistent DFV Flag',
    solutionSummary:
      'Capture customer e-Sign vs. $0 Wet-Sign preference upfront (A.10 / FEE-08), auto-generate NCCP s.17 Offer Packs (SIGN-01..10) & OB-12 Express Post witnessing guides, enforce a 4-point Wet-Ink Witness QC & defect re-issue loop (S.1 / CO.4), and persist encrypted vulnerability/DFV flags across core servicing.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Medium',
    targetKpi: '70% less contract rework · 100% Wet-Ink QC & vulnerability/DFV flag retention',
    technicalEnablers: ['Dynamic Offer Engine', 'ETA 1999 e-Sign & OB-12 Wet-Sign QC', 'Encrypted DFV Safe Mode'],
    mappedCapabilities: ['E.1', 'A.9', 'A.10', 'S.1', 'S.4', 'CO.11'],
    mappedBianDomains: ['Party Reference Data Directory', 'Document Services', 'Regulatory Compliance'],
    mappedBpmnNodes: ['gw-sign-method', 'task-offer-esign', 'task-wet-sign-dispatch', 'task-wet-sign-qc', 'task-pexa-ws'],
    prototypeNav: 'documents',
    prototypeLabel: 'Documents & Sign Pack',
  },
  {
    id: 'PP-20',
    segment: 'Settlement & Servicing',
    stage: 'Offer & Settlement',
    severity: 'Critical',
    title: 'PEXA Workspace Stalling & Multi-Party Lock-Out Delays',
    marketEvidence: 'Peak Friday & month-end PEXA workspaces stall when any 1 of 5 parties lags',
    operationalImpact: 'Failed settlements trigger daily contract default interest & moving-day chaos',
    rootCause: 'Settlement officers manage PEXA readiness, conveyancer invitations, and title checks across disconnected email chains.',
    painDescription:
      'Settlement teams discover at 11:00 AM on settlement day that a conveyancer hasn’t accepted the PEXA workspace invite, a mortgage hasn’t been signed, or SRO stamp duty isn’t verified — causing stressful last-minute extensions.',
    solutionTitle: 'Settlement Control Tower & T−5 Day Automated PEXA Readiness Gates',
    solutionSummary:
      'Orchestrate automated T−10, T−5, and T−2 day readiness checklists across PEXA Workspace, Panel Solicitor VOI, Title Verification, and SRO Stamp Duty — alerting settlement officers immediately if any counterparty lags.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'High',
    targetKpi: '≥97% on-time first-attempt settlement · <1% late extensions',
    technicalEnablers: ['PEXA Status Webhooks', 'T−5 Readiness Engine', 'Conveyancer Portal'],
    mappedCapabilities: ['S.4', 'S.6', 'S.11'],
    mappedBianDomains: ['Payment Execution', 'Collateral Asset Administration', 'Mortgage Loan'],
    mappedBpmnNodes: ['task-pexa-ws', 'task-rtgs-disburse'],
    prototypeNav: 'dataspec',
    prototypeLabel: 'Data & Integration Spec',
  },
  {
    id: 'PP-21',
    segment: 'Settlement & Servicing',
    stage: 'Offer & Settlement',
    severity: 'Critical',
    title: 'Conveyancer Email-Interception Scams & CoP Verification Gaps',
    marketEvidence: 'SPF Act 2025 & PEXA highlight property settlements as #1 BEC payment-redirection target',
    operationalImpact: 'Single diverted deposit or payout risks $100k–$1.5M customer loss & SPF liability',
    rootCause: 'Legacy disbursement desks process emailed BSB/account changes without automated Confirmation of Payee (CoP) checks.',
    painDescription:
      'Cybercriminals intercept conveyancer or broker email threads and substitute fraudulent trust-account BSB details right before settlement; legacy bank payout workflows lack automated name-matching and hold protocols.',
    solutionTitle: 'Mandatory Confirmation of Payee (CoP) & SPF Act 2025 Scam Hold Gate',
    solutionSummary:
      'Run automated Confirmation of Payee (CoP) name-match checks on every non-PEXA settlement and redraw transfer; any No-Match automatically pauses RTGS release, fires OB-09 Scam Risk Hold alert, and enforces independent phone callback.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '100% CoP screening pre-disbursement · zero unverified BEC payouts',
    technicalEnablers: ['Confirmation of Payee API', 'SPF Scam Hold Engine', 'OB-09 Alert'],
    mappedCapabilities: ['S.6', 'AV.13', 'CO.7', 'CO.11'],
    mappedBianDomains: ['Fraud Evaluation', 'Payment Execution', 'Regulatory Compliance'],
    mappedBpmnNodes: ['task-rtgs-disburse'],
    prototypeNav: 'compliance',
    prototypeLabel: 'Compliance & Legal',
  },
  {
    id: 'PP-22',
    segment: 'Settlement & Servicing',
    stage: 'Offer & Settlement',
    severity: 'High',
    title: 'Settlement-Day Shortfall & Daily Payout Figure Drift',
    marketEvidence: 'Accruing daily outgoing interest & bank daily transfer caps derail settlement morning',
    operationalImpact: 'Last-minute $500–$15k funds-to-complete gaps stall PEXA financial settlement',
    rootCause: 'Outgoing payout figures drift daily while borrower shortfall funds sit in external accounts subject to Osko/transfer limits.',
    painDescription:
      'On settlement morning, final council rate adjustments and accrued outgoing lender interest create a small funds shortfall, but borrowers cannot move extra cash into the shortfall account fast enough due to external daily transfer caps.',
    solutionTitle: 'T−3 Day Shortfall Lock, Buffer Sweep & Authority to Complete (SIGN-09)',
    solutionSummary:
      'Lock indicative Sources & Uses Funding Tables at T−3 days with a clear +1% adjustment buffer, pre-verify cleared funds in the nominated shortfall account via SIGN-09, and alert borrowers/brokers automatically if balance drops below required funds.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Low',
    targetKpi: '≥85% drop in settlement-day shortfall failures',
    technicalEnablers: ['T−3 Shortfall Balance Check', 'SIGN-09 Sweep Authority', 'SMS Low-Funds Alert'],
    mappedCapabilities: ['S.3', 'S.6', 'CO.7'],
    mappedBianDomains: ['Current Account', 'Payment Execution', 'Mortgage Loan'],
    mappedBpmnNodes: ['task-offer-esign', 'task-rtgs-disburse'],
    prototypeNav: 'documents',
    prototypeLabel: 'Documents & Sign Pack',
  },
  {
    id: 'PP-23',
    segment: 'Settlement & Servicing',
    stage: 'Offer & Settlement',
    severity: 'High',
    title: 'Missing Building Insurance CoC & Unlinked Offset Accounts (REP 837)',
    marketEvidence: 'ASIC REP 837 fined AU lenders for unlinked offset accounts costing borrowers millions',
    operationalImpact: 'Wrong mortgagee wording stalls settlement; unlinked offsets trigger systemic remediation',
    rootCause: 'Manual insurance verification happens too late and core systems allow loan funding without verifying active offset linkage.',
    painDescription:
      'Settlement officers chase corrected Certificates of Currency on settlement morning (wrong property address or missing mortgagee clause), while legacy core setups occasionally settle variable loans with broken or unlinked offset accounts.',
    solutionTitle: 'Automated Insurance CoC OCR Gate & Hard Pre-Funding REP 837 Offset Check',
    solutionSummary:
      'Use AI OCR to validate Building Insurance CoC (sum insured, flood/bushfire cover, Eric Home noted as Interested Party) at T−5 days, and enforce a hard automated pre-drawdown gate verifying every eligible Everyday Offset account is actively offsetting 100% of interest.',
    solutionTier: 'Quick Win',
    deliveryPhase: 'Phase 1 (M1–4)',
    effort: 'Medium',
    targetKpi: '100% pre-drawdown REP 837 offset verification · zero CoC surprises',
    technicalEnablers: ['Insurance CoC OCR Validator', 'Hard REP 837 Funding Gate', 'Core Offset Check'],
    mappedCapabilities: ['S.3', 'S.4', 'CO.1', 'CO.11'],
    mappedBianDomains: ['Current Account', 'Mortgage Loan', 'Regulatory Compliance'],
    mappedBpmnNodes: ['task-core-provision', 'task-rtgs-disburse'],
    prototypeNav: 'compliance',
    prototypeLabel: 'Compliance & Legal',
  },
  {
    id: 'PP-24',
    segment: 'Settlement & Servicing',
    stage: 'Post-Settlement & Retention',
    severity: 'High',
    title: 'Outgoing Discharge SLA Breaches & 5-Stage Construction Drawdown Delays',
    marketEvidence: 'ABA 10-business-day discharge benchmark + HIA/MBA 5-stage builder payment timelines',
    operationalImpact: 'Late builder progress draws incur penalty interest; slow discharges drive AFCA complaints',
    rootCause: 'Manual discharge queues and paper-based builder invoice / progress-inspection handoffs lack workflow SLAs.',
    painDescription:
      'Settlement and servicing teams juggle slow manual mortgage discharges (risking >10-day SLA breaches and AFCA complaints) alongside paper-heavy construction progress draws (Slab → Frame → Lock-up → Fixing → Completion) that delay builder payments.',
    solutionTitle: '10-Day Digital Discharge Desk & Automated 5-Stage Construction Drawdown Hub',
    solutionSummary:
      'Track every signed Discharge Authority (SIGN-07) on a hard 10-business-day SLA clock with PEXA auto-booking, and digitise 5-stage construction claims with auto-dispatched valuer inspections and 48h progress-payment release.',
    solutionTier: 'Core Platform',
    deliveryPhase: 'Phase 2 (M5–8)',
    effort: 'Medium',
    targetKpi: '≤10-day discharge SLA (≥98%) · 48h construction progress draw',
    technicalEnablers: ['10-Day Discharge SLA Tracker', '5-Stage Construction Workflow', 'Valuer API'],
    mappedCapabilities: ['S.9', 'S.11', 'C.1', 'CO.7'],
    mappedBianDomains: ['Mortgage Loan', 'Collateral Asset Administration', 'Payment Execution'],
    mappedBpmnNodes: ['task-close-request', 'task-discharge-title', 'task-pexa-ws'],
    prototypeNav: 'productspec',
    prototypeLabel: 'Product & Credit Spec',
  },
];

export const SOLUTION_INITIATIVES: SolutionInitiative[] = [
  {
    id: 'SOL-01',
    tier: 'Quick Win',
    phase: 'Phase 1 (M1–4)',
    title: 'Clear Upfront Numbers & Live Policy Guardrails',
    objective: 'Remove affordability, 8-state stamp duty, valuation, and APRA DTI ≥6x surprises before formal credit enquiry.',
    addressesIds: ['PP-01', 'PP-05', 'PP-06', 'PP-16', 'PP-19'],
    keyEnablers: ['Serviceability Sandbox', '8-State Duty Table', 'AVM Pre-Check', 'Live DTI ≥6x Headroom'],
    expectedOutcome: '25–35% fewer early drop-offs & policy declines · 100% real-time APRA cap compliance.',
  },
  {
    id: 'SOL-02',
    tier: 'Quick Win',
    phase: 'Phase 1 (M1–4)',
    title: 'Live Broker Status, Consolidated MIR & BID Pack',
    objective: 'Eliminate black-box broker chase calls, piecemeal MIR ping-pong, and manual RG 273 compliance assembly.',
    addressesIds: ['PP-08', 'PP-13'],
    keyEnablers: ['Status Webhooks', 'Consolidated 1-Day MIR Queue', 'Auto BID Comparison Pack (DOC-23)'],
    expectedOutcome: '≥50% fewer BDM status calls · 60% faster BID file preparation.',
  },
  {
    id: 'SOL-03',
    tier: 'Quick Win',
    phase: 'Phase 1 (M1–4)',
    title: 'CBA-Grade e-Sign Offer Pack, Shortfall Lock & REP 837 Gate',
    objective: 'Eliminate contract rework, settlement-morning shortfalls, insurance errors, and unlinked offset accounts.',
    addressesIds: ['PP-12', 'PP-22', 'PP-23'],
    keyEnablers: ['Dynamic SIGN-01..10 Offer Pack', 'T−3 Shortfall Check', 'Hard REP 837 Offset Gate', 'DFV Safe Mode'],
    expectedOutcome: '70% less contract rework · 100% pre-drawdown offset & vulnerability tracking.',
  },
  {
    id: 'SOL-04',
    tier: 'Core Platform',
    phase: 'Phase 2 (M5–8)',
    title: 'Zero-Rekey LIXI 2.2, Open Banking (CDR) & HEM Expense Engine',
    objective: 'End PDF fatigue, duplicate ApplyOnline re-keying, and manual 90-day living expense scrubbing.',
    addressesIds: ['PP-02', 'PP-07', 'PP-17'],
    keyEnablers: ['LIXI 2.2 Ingestion API', 'CDR 90-Day Feed (Auto-Purge)', 'HEM Variance & BNPL Detector'],
    expectedOutcome: '≥90% zero re-key broker deals · <15 min CDR income & expense verification.',
  },
  {
    id: 'SOL-05',
    tier: 'Core Platform',
    phase: 'Phase 2 (M5–8)',
    title: 'Multi-Split Core Provisioning, Pricing Parity & Broker Retention API',
    objective: 'Configure complex splits cleanly, eliminate loyalty tax & unpaid broker repricing admin, and enforce fair clawbacks.',
    addressesIds: ['PP-03', 'PP-10', 'PP-14', 'PP-15'],
    keyEnablers: ['Multi-Split & Collateral Graph', '1-Click Broker Repricing API', '18m Tapered Clawback Rules'],
    expectedOutcome: '≥80% less core setup rework · 15–20% lower churn · +55 Broker NPS.',
  },
  {
    id: 'SOL-06',
    tier: 'Core Platform',
    phase: 'Phase 2 (M5–8)',
    title: 'Settlement Control Tower, CoP Scam Shield & 10-Day Discharge Hub',
    objective: 'Prevent PEXA lock-outs and BEC conveyancer scams while hitting ≤10-day discharges and 48h construction draws.',
    addressesIds: ['PP-04', 'PP-20', 'PP-21', 'PP-24'],
    keyEnablers: ['T−5 PEXA Readiness Tower', 'Confirmation of Payee (SPF Act)', 'FASTRefi & 5-Stage Construction Hub'],
    expectedOutcome: '≥97% on-time settlement · 100% CoP scam screening · ≤10-day discharge SLA.',
  },
  {
    id: 'SOL-07',
    tier: 'Core Platform',
    phase: 'Phase 2 (M5–8)',
    title: 'Structured Policy Waiver & Credit DLA Tier 1–4 Workbench',
    objective: 'Replace unstructured email escalations with auditable mitigant workflows and 24-hour DLA routing.',
    addressesIds: ['PP-18'],
    keyEnablers: ['DLA Tier 1–4 Matrix', 'Structured Mitigant Checklist', 'WORM Audit Storage'],
    expectedOutcome: '3–5 day escalations cut to <24h · 100% Credit Committee audit trail.',
  },
  {
    id: 'SOL-08',
    tier: 'Strategic Differentiator',
    phase: 'Phase 3 (M9–12)',
    title: 'Parallel Automated Checks, AI Credit Copilot & Self-Employed Parser',
    objective: 'Achieve consistent 24–48h approvals across PAYG and complex self-employed/trust deals without linear headcount growth.',
    addressesIds: ['PP-09', 'PP-11'],
    keyEnablers: ['Parallel BPMN Checks', 'AU-Hosted AI Credit Copilot', 'Tax/BAS/UBO Financial Parser'],
    expectedOutcome: '40–60% faster credit memos · 50% faster self-employed & trust reviews.',
  },
];

export function generatePainPointsMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — AU Home Loan Pain Points & Solutions',
    '',
    `> Comprehensive Australian home loan market research catalogue (**${PAIN_POINTS_SOLUTIONS.length} pain points** across Borrower, Broker, Banker & Credit, and Settlement & Servicing) mapped to **Eric Home** target solutions, capabilities, BIAN v9.0 domains, and BPMN 2.0 steps. Snapshot: **${PAIN_POINTS_AS_OF}**.`,
    '',
    '## Executive Summary',
    '',
    `- **${PAIN_POINTS_SOLUTIONS.length} researched AU pain points** — balanced with **18 operational pain points** focused directly on **Broker (6)**, **Banker & Credit (6)**, and **Settlement & Servicing (6)** plus **Borrower (6)**.`,
    `- **${PAIN_POINTS_SOLUTIONS.filter((p) => p.severity === 'Critical').length} critical blockers:** ${PAIN_POINTS_SOLUTIONS.filter((p) => p.severity === 'Critical').map((p) => `${p.title} (${p.id})`).join(', ')}.`,
    `- **${SOLUTION_INITIATIVES.length} solution bundles:** Quick Wins (M1–4) → Core Platform (M5–8) → Strategic Differentiators (M9–12).`,
    '',
    '## Solution Bundles',
    '',
    '| ID | Tier | Phase | Focus | Fixes | Target Outcome |',
    '| :--- | :--- | :---: | :--- | :--- | :--- |',
  ];

  for (const s of SOLUTION_INITIATIVES) {
    lines.push(
      `| ${s.id} | ${s.tier} | ${s.phase} | **${s.title}** — ${s.objective} | ${s.addressesIds.join(', ')} | ${s.expectedOutcome} |`
    );
  }

  lines.push('', '## Detailed Pain Points & Solutions by Stakeholder Group', '');
  const segments: PainSegment[] = [
    'Broker',
    'Banker & Credit',
    'Settlement & Servicing',
    'Borrower',
  ];

  for (const seg of segments) {
    const items = PAIN_POINTS_SOLUTIONS.filter((p) => p.segment === seg);
    lines.push(`### ${seg} (${items.length})`, '');
    lines.push(
      '| ID | Stage | Pain Point & Operational Impact | Severity | Proposed Solution | Phase | Target KPI | Caps / BIAN / BPMN |'
    );
    lines.push('| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |');
    for (const p of items) {
      lines.push(
        `| ${p.id} | ${p.stage} | **${p.title}** — ${p.painDescription} *Evidence: ${p.marketEvidence} · Impact: ${p.operationalImpact}.* | ${p.severity} | **${p.solutionTitle}:** ${p.solutionSummary} | ${p.deliveryPhase} | ${p.targetKpi} | ${p.mappedCapabilities.join(', ')} · ${p.mappedBianDomains.join(', ')} · ${p.mappedBpmnNodes.join(', ')} |`
      );
    }
    lines.push('');
  }

  lines.push(formatRevisionMarkdown('painpoints'));
  return lines.join('\n');
}
