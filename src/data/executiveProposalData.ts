import { NavSection } from '../types/loan';
import { formatRevisionMarkdown } from './revisionHistory';

export interface ProposalDocumentControl {
  proposalRef: string;
  classification: string;
  version: string;
  preparedFor: string;
  preparedBy: string;
  benchmarkStandard: string;
  fundingAskAud: string;
  horizon: string;
  regulatoryJurisdiction: string;
}

export interface ScqaBlock {
  step: '01' | '02' | '03' | '04';
  label: 'Situation' | 'Complication' | 'Strategic Question' | 'Resolution';
  headline: string;
  narrative: string;
  evidenceMetric: string;
  linkedDoc: NavSection;
  linkedDocLabel: string;
}

export interface ValueMapLever {
  id: string;
  pillar: 'Revenue Growth' | 'Operating Margin' | 'Capital & Asset Efficiency' | 'Risk, ESG & Resilience';
  lever: string;
  baseline: string;
  target: string;
  threeYearValueAudM: string;
  ownerFar: string;
  verificationSource: string;
  linkedDoc: NavSection;
}

export interface DeloitteBenchmarkDimension {
  id: string;
  dimension: string;
  deloitteStandard: string;
  ericHomeBaseline: string;
  internationalUpgrade: string;
  maturityStatus: 'Exceeds Standard' | 'Aligned — International' | 'Upgraded v2.0';
  artifactRefs: string;
  linkedDoc: NavSection;
}

export interface InternationalStandardItem {
  id: string;
  standard: string;
  domain: 'Architecture' | 'Messaging & Data' | 'Security & Privacy' | 'AI & ESG' | 'Capital & Delivery';
  scopeInEricHome: string;
  complianceLevel: 'Adopted' | 'Designed — Phase 1–2' | 'Roadmap — Phase 2–3';
  auditEvidence: string;
  linkedDoc: NavSection;
}

export interface StageGateRelease {
  gate: string;
  phase: string;
  timing: string;
  trancheAudM: number;
  cumulativeAudM: number;
  approvalAuthority: string;
  mandatoryExitCriteria: string;
}

export interface CommercialEvaluationCriterion {
  id: string;
  category: string;
  weightPct: number;
  evaluationFocus: string;
  contractGuardrail: string;
}

export interface ScopeBoundaryRow {
  domain: string;
  inScope: string;
  outOfScope: string;
  rationale: string;
}

export interface EsgPillarItem {
  id: string;
  pillar: 'Environmental (Green Lending)' | 'Social (Inclusion & Fairness)' | 'Governance (Responsible AI & FAR)';
  initiative: string;
  globalFramework: string;
  measurableTarget: string;
  implementationHook: string;
}

export interface BoardSignOffRole {
  id: string;
  role: string;
  accountabilityArea: string;
  decisionScope: string;
  farReference: string;
}

export interface ProposalVolumeItem {
  volume: 'Volume I — Strategy & Commercial' | 'Volume II — Architecture & Engineering' | 'Volume III — Governance, Risk & Delivery';
  docId: NavSection;
  title: string;
  fileName: string;
  roleInProposal: string;
}

export const PROPOSAL_DOC_CONTROL: ProposalDocumentControl = {
  proposalRef: 'EH-PROP-2026-001',
  classification: 'Board & Group Executive Committee · Commercial in Confidence',
  version: 'v2.0 (International Standard · Deloitte EVD Benchmarked)',
  preparedFor: 'Board of Directors, Group Investment Committee & Chief Executive Officer',
  preparedBy: 'Eric (Product Owner, Home Lending) · Retail Transformation Office',
  benchmarkStandard: 'Deloitte Core Banking & Digital Lending Proposal Standard (EVD / EVM)',
  fundingAskAud: '$11.80M AUD (Stage-Gated across 5 Investment Tranches)',
  horizon: '12-Month Delivery (FY27) · 3-Year Value Realization (FY27–FY29)',
  regulatoryJurisdiction: 'Australia (APRA · ASIC · AUSTRAC · ACCC/CDR · OAIC · ARNECC)',
};

export const EXECUTIVE_SCQA: ScqaBlock[] = [
  {
    step: '01',
    label: 'Situation',
    headline: 'A $2.56T Australian mortgage market reshaped by brokers and speed',
    narrative:
      'Australian ADI residential mortgages expanded +31% over five years ($1.95T in 2021 to $2.56T in Sep 2026). Over the same period, mortgage brokers climbed +15.2 pp to an all-time record 81.7% of new loans, while borrowers and brokers now benchmark every lender against 24–48 hour conditional approval SLAs.',
    evidenceMetric: '$2.56T book · 81.7% broker share (Q3 2026)',
    linkedDoc: 'market',
    linkedDocLabel: 'AU Market Research',
  },
  {
    step: '02',
    label: 'Complication',
    headline: 'Legacy origination erodes market share, ROE, and regulatory margin of safety',
    narrative:
      'Over 2021–2026, Big 4 combined share declined −3.4 pp (76.4% → 73.0%) as Macquarie Bank nearly doubled share (3.8% → 7.4%+, capturing ~24% of net new growth) on digital broker SLAs. Legacy manual underwriting costs ~$3,250 per settled loan, drags approvals to 7–12 business days, and faces escalating APRA CPS 230/234, DTI ≥6x 20% cap, FAR, and SPF Act 2025 scam liabilities.',
    evidenceMetric: '−3.4 pp Big 4 erosion · $3,250 legacy cost/loan',
    linkedDoc: 'painpoints',
    linkedDocLabel: 'Pain Points & Solutions',
  },
  {
    step: '03',
    label: 'Strategic Question',
    headline: 'How do we capture broker volume and high-ROE direct margin on one compliant core?',
    narrative:
      'How can Eric Home launch an internationally standardized, AU-sovereign digital lending platform within 12 months that matches Macquarie’s 24–48h broker SLA, grows direct proprietary mix toward 32% for +20–30% ROE uplift, embeds all 30 statutory obligations by design, and protects downside capital through stage-gated investment?',
    evidenceMetric: 'Dual-channel ROE + 30/30 statutory controls',
    linkedDoc: 'businesscase',
    linkedDocLabel: 'Business Case & ROI',
  },
  {
    step: '04',
    label: 'Resolution',
    headline: 'Stage-gated $11.80M build delivering $19.2M NPV, 44% IRR & 19-month payback',
    narrative:
      'Approve a 12-month, 5-gate delivery program built on TOGAF 10, BIAN 9.0, ISO 20022, and AU-sovereign cloud architecture (Sydney primary / Melbourne DR), validated upfront by a live 6-stage interactive prototype. The program cuts cost-to-originate by 47% ($3,250 → $1,720), delivers $28.4M cumulative 3-year net benefit, and enforces mandatory Go/No-Go capital gates before every tranche release.',
    evidenceMetric: '$19.2M NPV · 44% IRR · 19-mo payback',
    linkedDoc: 'roadmap',
    linkedDocLabel: 'Delivery Roadmap',
  },
];

export const ENTERPRISE_VALUE_MAP: ValueMapLever[] = [
  {
    id: 'EVM-01',
    pillar: 'Revenue Growth',
    lever: '24–48h Conditional Approval Pull-Through',
    baseline: '7–12 business days',
    target: '24–48 hours (+18% conversion)',
    threeYearValueAudM: '+$8.4M NII',
    ownerFar: 'FAR-01 (EGM Retail)',
    verificationSource: 'Pipeline SLA & pull-through ledger',
    linkedDoc: 'businesscase',
  },
  {
    id: 'EVM-02',
    pillar: 'Revenue Growth',
    lever: 'Direct Digital Channel Mix Expansion (High ROE)',
    baseline: '18.3% market direct avg',
    target: '32% direct mix by Year 3',
    threeYearValueAudM: '+$6.2M margin',
    ownerFar: 'FAR-01 (EGM Retail)',
    verificationSource: 'Channel commission & ROE report',
    linkedDoc: 'market',
  },
  {
    id: 'EVM-03',
    pillar: 'Revenue Growth',
    lever: 'Proactive Retention & Self-Serve Refix Hub',
    baseline: '18.0% p.a. book runoff',
    target: '14.5% p.a. (−19% churn)',
    threeYearValueAudM: '+$4.9M retained NII',
    ownerFar: 'FAR-01 (EGM Retail)',
    verificationSource: 'Stage 5 Manage hub & discharge tracker',
    linkedDoc: 'productspec',
  },
  {
    id: 'EVM-04',
    pillar: 'Operating Margin',
    lever: 'CDR + AI OCR + Credit Copilot Automation',
    baseline: '$3,250 cost to originate',
    target: '$1,720 (−47% per loan)',
    threeYearValueAudM: '+$6.8M cost out',
    ownerFar: 'FAR-03 (CIO) & Ops',
    verificationSource: 'Unit cost & OCR straight-through audit',
    linkedDoc: 'architecture',
  },
  {
    id: 'EVM-05',
    pillar: 'Operating Margin',
    lever: 'Zero-Defect Documentation (e-Sign + Wet-Sign QC)',
    baseline: '14% contract re-issue rate',
    target: '<2% re-issue via ETA 1999 & OB-12 QC',
    threeYearValueAudM: '+$1.3M ops saving',
    ownerFar: 'FAR-05 (General Counsel)',
    verificationSource: 'Settlement defect & PEXA on-time rate',
    linkedDoc: 'documents',
  },
  {
    id: 'EVM-06',
    pillar: 'Capital & Asset Efficiency',
    lever: 'LVR-Tiered Risk Pricing & APRA APS 112 RWA Discipline',
    baseline: 'Flat pricing / manual DTI tracking',
    target: 'Live 20% DTI ≥6x cap & LVR ≤80% mix',
    threeYearValueAudM: '+$0.8M RWA efficiency',
    ownerFar: 'FAR-02 (CRO)',
    verificationSource: 'ARS 223 & Portfolio DTI dashboard',
    linkedDoc: 'compliance',
  },
  {
    id: 'EVM-07',
    pillar: 'Risk, ESG & Resilience',
    lever: 'Zero-Remediation Regulatory & Scam Architecture',
    baseline: 'Reactive manual checks & audit gaps',
    target: '30/30 AU obligations + SPF CoP + 7-yr WORM',
    threeYearValueAudM: 'Risk avoidance (>$15M exposure)',
    ownerFar: 'FAR-02 / FAR-04 / FAR-05',
    verificationSource: 'Compliance audit & CPS 230/234 attestation',
    linkedDoc: 'compliance',
  },
  {
    id: 'EVM-08',
    pillar: 'Risk, ESG & Resilience',
    lever: 'Green Mortgage & CPG 229 Climate Portfolio Scoring',
    baseline: 'No collateral emissions / EPC tracking',
    target: '100% NatHERS/flood tag + Green Loan tier',
    threeYearValueAudM: 'Strategic ESG & funding benefit',
    ownerFar: 'FAR-01 & FAR-02 (CRO)',
    verificationSource: 'ISSB S2 / APRA CPG 229 disclosure pack',
    linkedDoc: 'productspec',
  },
];

export const DELOITTE_BENCHMARK_MATRIX: DeloitteBenchmarkDimension[] = [
  {
    id: 'DLT-01',
    dimension: 'Executive Narrative & Board Brief (SCQA)',
    deloitteStandard: 'Single C-suite front door using Situation–Complication–Question–Resolution, executive ask, and formal Board resolution charter.',
    ericHomeBaseline: '17 detailed domain docs existed, but Program Docs opened directly into Business Case without a unified Board Brief.',
    internationalUpgrade: 'Added unified Executive Proposal & Board Brief (EH-PROP-2026-001) as the #1 front door with SCQA narrative, print-ready Board Pack, and 6-signatory charter.',
    maturityStatus: 'Upgraded v2.0',
    artifactRefs: 'executive-proposal.md',
    linkedDoc: 'proposal',
  },
  {
    id: 'DLT-02',
    dimension: 'Enterprise Value Map & Benefits Realization',
    deloitteStandard: 'Deloitte EVM linking every technical capability to quantified P&L/capital value levers, named executive owners, and audit metrics.',
    ericHomeBaseline: 'Strong 3-scenario NPV/IRR model ($19.2M NPV) and unit economics, but lacked a formal FAR-owned benefits realization ledger.',
    internationalUpgrade: 'Added 8-lever Enterprise Value Map reconciling every AUD benefit across Revenue, Operating Margin, Capital Efficiency, and Risk/ESG to named FAR officers.',
    maturityStatus: 'Upgraded v2.0',
    artifactRefs: 'executive-proposal.md · business-case.md',
    linkedDoc: 'businesscase',
  },
  {
    id: 'DLT-03',
    dimension: 'International Standards & Interoperability',
    deloitteStandard: 'Explicit alignment with TOGAF 10 ADM, BIAN 9.0, ISO 20022, ISO 27001, ISO 42001 (AI), Basel III, and WCAG 2.1 AA.',
    ericHomeBaseline: 'Adopted BIAN 9.0, LIXI 2.2, WCAG 2.1 AA, and AU regulations; TOGAF 10, ISO 20022, ISO 27001, and ISO 42001 were implicit.',
    internationalUpgrade: 'Published formal 10-standard International Compliance Matrix linking TOGAF 10 ADM phases, ISO 20022 payment/reporting payloads, ISO 27001/SOC 2, and ISO 42001 AI governance.',
    maturityStatus: 'Upgraded v2.0',
    artifactRefs: 'executive-proposal.md · architecture.md · nfr.md',
    linkedDoc: 'architecture',
  },
  {
    id: 'DLT-04',
    dimension: 'Stage-Gate Capital Governance & Scope Control',
    deloitteStandard: 'Deloitte EVD tranche funding (Gate 0–5), strict Go/No-Go exit criteria, and explicit In-Scope vs. Out-of-Scope boundaries.',
    ericHomeBaseline: '3-phase 12-month roadmap and $11.80M CAPEX/OPEX budget defined, without formal Gate 0–5 tranche release or non-goals charter.',
    internationalUpgrade: 'Added 5-gate investment release schedule ($0.60M → $11.80M cumulative), Board/SteerCo release thresholds, and explicit Scope Boundaries table.',
    maturityStatus: 'Upgraded v2.0',
    artifactRefs: 'executive-proposal.md · delivery-roadmap.md',
    linkedDoc: 'roadmap',
  },
  {
    id: 'DLT-05',
    dimension: 'Commercial, Procurement & Vendor RFP Governance',
    deloitteStandard: 'Weighted vendor evaluation rubric, outcome-based milestone contracting, SLA holdbacks, and multi-vendor exit portability.',
    ericHomeBaseline: 'Vendor unit costs ($1.98M/yr base) and CPS 230 fallback queue defined; lacked formal SI/vendor procurement evaluation model.',
    internationalUpgrade: 'Added weighted Vendor & SI Evaluation Rubric (100% scoring weights), 15% milestone holdback clauses, and CPS 230 exit-portability guardrails.',
    maturityStatus: 'Upgraded v2.0',
    artifactRefs: 'executive-proposal.md · business-case.md',
    linkedDoc: 'businesscase',
  },
  {
    id: 'DLT-06',
    dimension: 'Sustainable Finance & ESG Mortgage Pillar',
    deloitteStandard: 'Dedicated ESG section covering Green Mortgages, TCFD / ISSB S2 physical & transition climate risk, social inclusion, and fair AI.',
    ericHomeBaseline: 'APRA CPG 229 climate flag (REG-24) and DFV Safe Mode existed in Compliance, but lacked a board-level ESG strategy pillar.',
    internationalUpgrade: 'Elevated ESG into a dedicated Executive Proposal pillar covering Green Lending incentives (NatHERS ≥7★), ISSB S2 reporting, Social Inclusion, and ISO 42001 AI fairness.',
    maturityStatus: 'Upgraded v2.0',
    artifactRefs: 'executive-proposal.md · compliance-and-legal.md',
    linkedDoc: 'compliance',
  },
  {
    id: 'DLT-07',
    dimension: 'Market Intelligence & Competitive Proof',
    deloitteStandard: 'Multi-year macro, regulatory, and competitive share data substantiating the burning platform and strategic target.',
    ericHomeBaseline: '5-year APRA MADIS & MFAA market share trend (2021–2026), Big 4 + Macquarie FY26 results, FY27 outlook, and 24 pain points.',
    internationalUpgrade: 'Maintained and integrated directly into Executive SCQA and Value Map — exceeds typical consulting static slide decks.',
    maturityStatus: 'Exceeds Standard',
    artifactRefs: 'market-research.md · pain-points-and-solutions.md',
    linkedDoc: 'market',
  },
  {
    id: 'DLT-08',
    dimension: 'Enterprise Architecture, Data Model & BPMN 2.0',
    deloitteStandard: 'Target architecture, canonical data model, integration contracts, NFRs, and executable process workflows.',
    ericHomeBaseline: '4-layer BIAN 9.0 architecture, 14-table PostgreSQL 16 DDL + Firestore mapping, 34 NFRs, and 50-node importable BPMN 2.0 XML (incl. e-Sign/Wet-Sign & Change of Name).',
    internationalUpgrade: 'Mapped cleanly to TOGAF 10 ADM Phases A–H and ISO 20022 in the International Standards Matrix — exceeds typical discovery proposals.',
    maturityStatus: 'Exceeds Standard',
    artifactRefs: 'architecture.md · database-data-model.md · bpmn-process.md',
    linkedDoc: 'dbmodel',
  },
  {
    id: 'DLT-09',
    dimension: 'Regulatory, Privacy, Legal & FAR Assurance',
    deloitteStandard: 'Traceable regulatory obligations matrix, PIA, AI model risk governance, FAR accountability, and legal artifact templates.',
    ericHomeBaseline: '30 AU regulatory obligations across 8 frameworks, 9 historical bank enforcement lessons, OAIC PIA + AI Model Cards, FAR RACI, and 25/12/11 A4 legal documents.',
    internationalUpgrade: 'Linked directly to Board Sign-Off Charter and Residual Risk gates (PRR-01..08) — exceeds standard Tier-1 RFP baseline.',
    maturityStatus: 'Exceeds Standard',
    artifactRefs: 'compliance-and-legal.md · privacy-and-ai-risk.md · operating-model-and-governance.md',
    linkedDoc: 'compliance',
  },
  {
    id: 'DLT-10',
    dimension: 'Interactive Proof-of-Concept Accelerator',
    deloitteStandard: 'Deloitte BankingSuite / digital lending clickable demo validating borrower, broker, and banker personas before full build.',
    ericHomeBaseline: 'Full working 6-stage interactive prototype, live AU math/duty/offset engines, Banker Pipeline, Portfolio DTI dashboard, and A4 PDF Sign Pack.',
    internationalUpgrade: 'Positioned as Gate 0 Discovery Accelerator proof-of-value, de-risking UX, policy calculations, and compliance workflows prior to Gate 1 capital release.',
    maturityStatus: 'Exceeds Standard',
    artifactRefs: 'Live Customer Demo & Banker Desk',
    linkedDoc: 'journey',
  },
];

export const INTERNATIONAL_STANDARDS_MATRIX: InternationalStandardItem[] = [
  {
    id: 'STD-01',
    standard: 'TOGAF® 10 Standard (ADM Phases A–H)',
    domain: 'Architecture',
    scopeInEricHome: 'Governs Architecture Vision (Phase A), Business/Data/App/Tech blueprints (Phases B–D), Migration Planning (Phases E–F), and Architecture Governance (Phase G–H).',
    complianceLevel: 'Adopted',
    auditEvidence: 'Target Architecture + 71 L3 Capabilities + 4-Wave Migration Plan',
    linkedDoc: 'architecture',
  },
  {
    id: 'STD-02',
    standard: 'BIAN 9.0 (Banking Industry Architecture Network)',
    domain: 'Architecture',
    scopeInEricHome: 'Canonical service domains (Consumer Loan, Credit Decision, Collateral Asset Admin, Party Reference Data, Disbursement, Document Services).',
    complianceLevel: 'Adopted',
    auditEvidence: 'BIAN 9.0 Architecture Layers + 6 Bounded Contexts in DB Model',
    linkedDoc: 'dbmodel',
  },
  {
    id: 'STD-03',
    standard: 'ISO 20022 & LIXI 2.2 Financial Messaging',
    domain: 'Messaging & Data',
    scopeInEricHome: 'ISO 20022 structured payment/settlement payloads (NPP / PEXA / Confirmation of Payee) paired with LIXI 2.2 CAL/CNZ broker origination schemas.',
    complianceLevel: 'Designed — Phase 1–2',
    auditEvidence: 'Data & Integration Spec (ENT-01..10, API Contracts & CoP schema)',
    linkedDoc: 'dataspec',
  },
  {
    id: 'STD-04',
    standard: 'OMG BPMN 2.0 (ISO/IEC 19510)',
    domain: 'Architecture',
    scopeInEricHome: 'Standardized, tool-importable 6-lane XML workflow (50 nodes, 61 edges) covering happy path, FastRefi, Decline, Change of Name, and Wet-Sign QC.',
    complianceLevel: 'Adopted',
    auditEvidence: 'docs/eric-home-loan-process.bpmn + interactive BPMN view',
    linkedDoc: 'bpmn',
  },
  {
    id: 'STD-05',
    standard: 'ISO/IEC 27001:2022, SOC 2 Type II & APRA CPS 234',
    domain: 'Security & Privacy',
    scopeInEricHome: 'ISMS controls, AU-sovereign KMS envelope encryption (Sydney/Melbourne), zero-TFN redaction, independent pen-testing, and 72-hour breach SLA.',
    complianceLevel: 'Designed — Phase 1–2',
    auditEvidence: '34 NFRs (NFR-SEC-01..07) + Privacy & CPS 234 Threat Controls',
    linkedDoc: 'nfr',
  },
  {
    id: 'STD-06',
    standard: 'FAPI 2.0 / OAuth 2.1 & AU CDR Open Banking',
    domain: 'Security & Privacy',
    scopeInEricHome: 'mTLS certificate-bound tokens for Accredited Data Recipient feeds, granular consent receipts, instant revoke, and automated 90-day CDR data purge.',
    complianceLevel: 'Designed — Phase 1–2',
    auditEvidence: 'REG-18 controls + Data Integration CDR contract + PIA-02',
    linkedDoc: 'privacyai',
  },
  {
    id: 'STD-07',
    standard: 'ISO/IEC 42001:2023 (AI Management System) & OAIC ADM',
    domain: 'AI & ESG',
    scopeInEricHome: 'Human-in-the-loop mandatory credit officer sign-off for AI OCR & Credit Copilot, bias/drift monitoring, AU-hosted inference, and APP 1.7–1.9 transparency notices.',
    complianceLevel: 'Adopted',
    auditEvidence: 'AI Model Risk Governance Cards (Privacy & AI Risk Doc)',
    linkedDoc: 'privacyai',
  },
  {
    id: 'STD-08',
    standard: 'ISSB IFRS S2 / TCFD & APRA CPG 229 (Climate & ESG)',
    domain: 'AI & ESG',
    scopeInEricHome: 'Collateral climate physical risk (flood/bushfire), NatHERS energy efficiency capture, and Green Home Loan pricing discount governance.',
    complianceLevel: 'Roadmap — Phase 2–3',
    auditEvidence: 'REG-24 CPG 229 controls + ESG Pillar in Executive Proposal',
    linkedDoc: 'compliance',
  },
  {
    id: 'STD-09',
    standard: 'Basel III / APRA APS 112 & APS 220 (Capital & Credit Risk)',
    domain: 'Capital & Delivery',
    scopeInEricHome: 'LVR-tiered risk-weight alignment, 3% APRA serviceability buffer (1.0% streamline refi), live 20% DTI ≥6x speed limit, and automated ARS 223 regulatory extracts.',
    complianceLevel: 'Adopted',
    auditEvidence: 'Product & Credit Spec + Portfolio DTI Dashboard + ARS 223 Spec',
    linkedDoc: 'productspec',
  },
  {
    id: 'STD-10',
    standard: 'WCAG 2.1 Level AA, PRINCE2® / SAFe 6.0 & Deloitte EVD',
    domain: 'Capital & Delivery',
    scopeInEricHome: 'Accessible customer journeys (incl. $0 Wet-Sign opt-out), hybrid Agile-Stage-Gate PMO governance, 500-deal parity testing, and 90-day hypercare SLAs.',
    complianceLevel: 'Adopted',
    auditEvidence: 'NFR-UX-01 + Delivery Roadmap + Go-Live & Change Plan',
    linkedDoc: 'golive',
  },
];

export const STAGE_GATE_RELEASES: StageGateRelease[] = [
  {
    gate: 'Gate 0',
    phase: 'Discovery & Architecture Sign-Off',
    timing: 'Completed (Pre-M1)',
    trancheAudM: 0.6,
    cumulativeAudM: 0.6,
    approvalAuthority: 'Group Investment Committee & CIO/CRO',
    mandatoryExitCriteria: '19-doc Executive Proposal Suite approved; 6-stage clickable prototype validated; FAR Accountable Officers & vendor shortlist ratified.',
  },
  {
    gate: 'Gate 1',
    phase: 'Phase 1 MVP Build (Customer & Banker Core)',
    timing: 'M1 – M4',
    trancheAudM: 2.75,
    cumulativeAudM: 3.35,
    approvalAuthority: 'Home Loan SteerCo (EGM Retail + CFO + CRO)',
    mandatoryExitCriteria: '500-deal calculation parity (0.00% variance); General Counsel TMD/UCT/SIGN-01..11 sign-off; CPS 234 pen-test zero Critical/High; WCAG 2.1 AA pass.',
  },
  {
    gate: 'Gate 2',
    phase: 'Phase 2 Broker Pilot (LIXI 2.2 · CDR · PEXA · AI)',
    timing: 'M5 – M8',
    trancheAudM: 4.3,
    cumulativeAudM: 7.65,
    approvalAuthority: 'SteerCo + Architecture & AI Design Authority',
    mandatoryExitCriteria: 'ACCC ADR/CDR certified; Equifax, CoreLogic AVM, PEXA & e-Sign live in production sandbox; AI OCR & Copilot ISO 42001 model risk clearance.',
  },
  {
    gate: 'Gate 3',
    phase: 'Pilot Exit & National Scale Readiness',
    timing: 'M9 – M11',
    trancheAudM: 3.15,
    cumulativeAudM: 10.8,
    approvalAuthority: 'Board Risk Committee & SteerCo',
    mandatoryExitCriteria: '30-broker / 200-loan pilot completes with ≤48h median conditional SLA, ≥95% on-time PEXA settlement, zero regulatory breaches, and Sydney↔Melbourne DR drill (RTO ≤15m).',
  },
  {
    gate: 'Gate 4',
    phase: 'National Cutover, 90-Day Hypercare & Benefits Audit',
    timing: 'M12 – M15',
    trancheAudM: 1.0,
    cumulativeAudM: 11.8,
    approvalAuthority: 'CFO & Group Executive Committee',
    mandatoryExitCriteria: '8-state rollout live; 5× surge load verified; BAU team handover complete; independent Post-Implementation Review (PIR) validates Gate 4 unit cost & ROE trajectory.',
  },
];

export const COMMERCIAL_EVALUATION_CRITERIA: CommercialEvaluationCriterion[] = [
  {
    id: 'RFP-01',
    category: 'Architecture, BIAN / ISO 20022 & Functional Fit',
    weightPct: 35,
    evaluationFocus: 'Native API-first extensibility, LIXI 2.2 & ISO 20022 readiness, composable microservices, and zero-rekey broker/direct orchestration.',
    contractGuardrail: 'Mandatory Proof-of-Value sandbox integration test prior to contract award.',
  },
  {
    id: 'RFP-02',
    category: 'Regulatory, AU Sovereignty & CPS 230/234 Assurance',
    weightPct: 25,
    evaluationFocus: '100% Australian data residency (Sydney/Melbourne), ISO 27001 / SOC 2 Type II attestation, APRA CPS 230 step-in & audit rights, and zero-TFN compliance.',
    contractGuardrail: 'Contractual right to audit (APRA/bank) + 72-hour cyber breach notification clause.',
  },
  {
    id: 'RFP-03',
    category: 'Commercial Model, TCO & Outcome Alignment',
    weightPct: 25,
    evaluationFocus: 'Transparent 5-year TCO, volume-tiered unit pricing (preventing punitive scale penalties), and fixed-price milestone delivery for SI partners.',
    contractGuardrail: '15% outcome-based fee holdback tied to Gate 2 & Gate 3 SLA/parity acceptance.',
  },
  {
    id: 'RFP-04',
    category: 'Delivery Assurance, Exit Portability & Knowledge Transfer',
    weightPct: 15,
    evaluationFocus: 'Proven AU banking references, named senior SMEs (TOGAF/BIAN/NCCP), structured capability uplift for internal Eric Home squads, and clean data exit.',
    contractGuardrail: 'No proprietary lock-in; full PostgreSQL/API schema IP owned by Eric Home + 12-month exit assistance.',
  },
];

export const SCOPE_BOUNDARIES: ScopeBoundaryRow[] = [
  {
    domain: 'Customer & Product Coverage',
    inScope: 'AU Residential Owner-Occupier, Investor, Refinance (incl. FASTRefi), First Home Buyers (5%/2% Schemes), Guarantors, Construction (5-stage), Small Biz <$5M, Change of Name, e-Sign & Wet-Sign.',
    outOfScope: 'Commercial property lending >$5M, SMSF bare-trust loans, reverse mortgages, and non-resident foreign-income mortgages.',
    rationale: 'Captures >92% of addressable AU residential volume while isolating specialist high-RWA/legal complexity to Year 2+.',
  },
  {
    domain: 'Channels & Distribution',
    inScope: 'Customer Self-Serve Web/Mobile Portal, Direct Banker Origination & Servicing Desk, and Accredited Broker Portal via LIXI 2.2 APIs.',
    outOfScope: 'Legacy physical branch cash-teller hardware replacement and third-party white-label aggregator custom UIs.',
    rationale: 'Balances 81.7% broker market access with high-ROE proprietary digital acquisition on one single core.',
  },
  {
    domain: 'Core & Integration Landscape',
    inScope: 'BIAN 9.0 orchestration layer, AU PostgreSQL 16 ledger/origination store, CDR/Equifax/CoreLogic/PEXA/DVS/CoP APIs, and 4-wave back-book migration.',
    outOfScope: 'Full enterprise general-ledger (ERP) or retail deposits/cards core replacement (interfaces via clean ISO 20022 / BIAN adapters).',
    rationale: 'Follows Deloitte thin-core coexistence pattern — eliminates big-bang core replacement risk.',
  },
  {
    domain: 'AI & Automation Boundaries',
    inScope: 'AU-hosted AI OCR document extraction (income/ID/contracts) and Credit Copilot summary memos with mandatory human credit officer decisioning.',
    outOfScope: 'Fully autonomous black-box AI credit approvals or declines without human review or explainable policy trace.',
    rationale: 'Ensures full compliance with ISO/IEC 42001, APRA Model Risk, and OAIC APP 1.7–1.9 Automated Decision-Making rules.',
  },
];

export const ESG_PILLAR_INITIATIVES: EsgPillarItem[] = [
  {
    id: 'ESG-01',
    pillar: 'Environmental (Green Lending)',
    initiative: 'Green Home Loan Rate Incentive & NatHERS Capture',
    globalFramework: 'ISSB IFRS S2 · Climate Bonds Initiative',
    measurableTarget: '−15 bps variable discount for NatHERS ≥7-star or solar + battery properties; ≥12% green share of new settlements by Year 3.',
    implementationHook: 'Stage 1/2 Property Capture + Policy Pricing Engine (`POL-GREEN`).',
  },
  {
    id: 'ESG-02',
    pillar: 'Environmental (Green Lending)',
    initiative: 'Portfolio Climate Physical & Transition Risk Tagging',
    globalFramework: 'APRA CPG 229 · TCFD',
    measurableTarget: '100% of originated collateral scored for flood, bushfire, and coastal erosion risk at valuation order with quarterly CRO reporting.',
    implementationHook: 'CoreLogic Climate API + Portfolio Dashboard (`REG-24`).',
  },
  {
    id: 'ESG-03',
    pillar: 'Social (Inclusion & Fairness)',
    initiative: 'Accessible & Inclusive Home Ownership Design',
    globalFramework: 'UN PRB · WCAG 2.1 AA · Banking Code',
    measurableTarget: '100% WCAG 2.1 AA compliance, $0 Wet-Sign paper option (`FEE-08`), DFV Safe Mode (`REG-12`), and automated 5%/2% First Home / Single Parent Scheme checks.',
    implementationHook: 'Customer Prototype + Documents Pack (`OB-12`) + DFV Guardrails.',
  },
  {
    id: 'ESG-04',
    pillar: 'Governance (Responsible AI & FAR)',
    initiative: 'Explainable Credit Rules & Accountable Executive Governance',
    globalFramework: 'ISO/IEC 42001 · FAR Act 2023 (`REG-23`)',
    measurableTarget: '100% human credit sign-off on AI-assisted files, quarterly algorithmic bias audits, and named FAR executive accountability for every value lever.',
    implementationHook: 'AI Model Risk Cards (`privacy-and-ai-risk.md`) + FAR RACI (`operating-model-and-governance.md`).',
  },
];

export const BOARD_SIGN_OFF_CHARTER: BoardSignOffRole[] = [
  {
    id: 'SIG-01',
    role: 'Chair, Board Investment Committee',
    accountabilityArea: 'Capital Allocation & Strategic Mandate',
    decisionScope: 'Approves $11.80M stage-gated funding envelope (Gate 0–4) and overall risk appetite.',
    farReference: 'Board Oversight',
  },
  {
    id: 'SIG-02',
    role: 'Chief Executive Officer (CEO)',
    accountabilityArea: 'Enterprise Transformation Sponsorship',
    decisionScope: 'Endorses dual-channel growth strategy (Broker SLA + Direct ROE) and enterprise priority.',
    farReference: 'FAR Accountable',
  },
  {
    id: 'SIG-03',
    role: 'Chief Financial Officer (CFO)',
    accountabilityArea: 'Financial Model, NPV & Benefits Tracking',
    decisionScope: 'Validates $19.2M Base NPV, 10% WACC assumptions, CAPEX/OPEX split, and Gate tranche release.',
    farReference: 'FAR Accountable',
  },
  {
    id: 'SIG-04',
    role: 'Chief Risk Officer (CRO)',
    accountabilityArea: 'Credit Policy, APRA Limits & Model Risk',
    decisionScope: 'Approves 3% buffer, 20% DTI ≥6x cap, APS 112 RWA alignment, CPG 229, and AI Copilot risk card.',
    farReference: 'FAR-02 (REG-23)',
  },
  {
    id: 'SIG-05',
    role: 'Chief Information Officer (CIO) & CISO',
    accountabilityArea: 'TOGAF/BIAN Architecture & CPS 230/234',
    decisionScope: 'Certifies AU-sovereign cloud, 99.95% SLA, RTO ≤15m DR, ISO 27001 security, and vendor architecture.',
    farReference: 'FAR-03 (REG-23)',
  },
  {
    id: 'SIG-06',
    role: 'EGM Retail & Product Owner (Eric)',
    accountabilityArea: 'End-to-End Product Delivery & P&L Outcomes',
    decisionScope: 'Accountable for 12-month execution, broker/customer adoption, DDO TMDs, and Year 1–3 value realization.',
    farReference: 'FAR-01 (REG-23)',
  },
];

export const PROPOSAL_VOLUMES: ProposalVolumeItem[] = [
  { volume: 'Volume I — Strategy & Commercial', docId: 'businesscase', title: 'Business Case & Financial Model', fileName: 'business-case.md', roleInProposal: '$11.80M CAPEX/OPEX, vendor unit costs, 3-scenario NPV/IRR & sensitivity' },
  { volume: 'Volume I — Strategy & Commercial', docId: 'market', title: 'AU Market Research', fileName: 'market-research.md', roleInProposal: '5-year APRA/MFAA market share (2021–2026), Big 4/Macquarie & FY27 outlook' },
  { volume: 'Volume I — Strategy & Commercial', docId: 'productspec', title: 'Product & Credit Policy Spec', fileName: 'product-and-credit-spec.md', roleInProposal: '5 Eric Home products, APRA/HEM/DTI credit matrix, fees & draft TMDs' },
  { volume: 'Volume I — Strategy & Commercial', docId: 'painpoints', title: 'Pain Points & Solutions', fileName: 'pain-points-and-solutions.md', roleInProposal: '24 AU market pain points & 8 solution bundles across all 4 stakeholder groups' },
  { volume: 'Volume I — Strategy & Commercial', docId: 'benchmark', title: 'Platform Benchmark', fileName: 'platform-benchmark.md', roleInProposal: 'Comparison against Big-4 & global mortgage origination platforms' },
  { volume: 'Volume II — Architecture & Engineering', docId: 'capabilities', title: 'Program Capability List', fileName: 'capability-list.md', roleInProposal: '71 unique L3 capabilities across Explore → Close' },
  { volume: 'Volume II — Architecture & Engineering', docId: 'architecture', title: 'Target Architecture', fileName: 'architecture.md', roleInProposal: 'BIAN 9.0 / TOGAF 10 AU-sovereign 4-layer architecture & sequences' },
  { volume: 'Volume II — Architecture & Engineering', docId: 'dataspec', title: 'Data & Integration Spec', fileName: 'data-and-integration-spec.md', roleInProposal: 'Canonical entities, LIXI 2.2 / ISO 20022 APIs, ARS 223 & 4-wave migration' },
  { volume: 'Volume II — Architecture & Engineering', docId: 'dbmodel', title: 'Database & Data Model', fileName: 'database-data-model.md', roleInProposal: 'Conceptual ERD, 14-table PostgreSQL 16 schema, Firestore map & SQL DDL' },
  { volume: 'Volume II — Architecture & Engineering', docId: 'nfr', title: 'Non-Functional Requirements', fileName: 'non-functional-requirements.md', roleInProposal: '34 NFRs across Performance, ISO 27001/CPS 234, DR, WCAG 2.1 AA & AI' },
  { volume: 'Volume II — Architecture & Engineering', docId: 'bpmn', title: 'BPMN 2.0 Loan Process', fileName: 'bpmn-process.md', roleInProposal: '50-node / 61-edge executable BPMN 2.0 XML workflow incl. Wet-Sign & Name Change' },
  { volume: 'Volume II — Architecture & Engineering', docId: 'designsystem', title: 'Design System & Brand Guidelines', fileName: 'design-system.md', roleInProposal: 'Swiss Obsidian & Crimson UI constitution, 7-step chart ramp, A4 letterhead spec & WCAG AA matrix' },
  { volume: 'Volume III — Governance, Risk & Delivery', docId: 'tom', title: 'Operating Model & FAR', fileName: 'operating-model-and-governance.md', roleInProposal: 'SteerCo charter, FAR Accountable Officers, Credit DLA Tiers 1–4 & RACI' },
  { volume: 'Volume III — Governance, Risk & Delivery', docId: 'compliance', title: 'Compliance & Legal Register', fileName: 'compliance-and-legal.md', roleInProposal: '30 AU regulatory obligations across 8 frameworks, enforcement lessons & audit' },
  { volume: 'Volume III — Governance, Risk & Delivery', docId: 'privacyai', title: 'Privacy & AI Risk Assessment', fileName: 'privacy-and-ai-risk.md', roleInProposal: 'OAIC PIA (APP 1–13, CDR 90d purge), CPS 234 threats & ISO 42001 AI cards' },
  { volume: 'Volume III — Governance, Risk & Delivery', docId: 'documents', title: 'Documents & Letters Pack', fileName: 'home-loan-documents.md', roleInProposal: '25 borrower docs, 12 outbound letters & 11 signable A4 legal contracts' },
  { volume: 'Volume III — Governance, Risk & Delivery', docId: 'roadmap', title: 'Delivery Roadmap & Risks', fileName: 'delivery-roadmap.md', roleInProposal: '12-month MVP → Pilot → Scale roadmap, exit gates & risk register' },
  { volume: 'Volume III — Governance, Risk & Delivery', docId: 'golive', title: 'Go-Live & Change Plan', fileName: 'go-live-and-change-plan.md', roleInProposal: '500-deal parity, 30-broker pilot, training, cutover & 90-day hypercare' },
];

export function generateExecutiveProposalMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Executive Project Proposal & Board Brief',
    '',
    `> **Proposal Ref:** \`${PROPOSAL_DOC_CONTROL.proposalRef}\` · **Version:** ${PROPOSAL_DOC_CONTROL.version} · **Classification:** ${PROPOSAL_DOC_CONTROL.classification}`,
    `> **Benchmark Standard:** ${PROPOSAL_DOC_CONTROL.benchmarkStandard}`,
    '',
    '## Document Control',
    '',
    '| Field | Specification |',
    '| :--- | :--- |',
    `| **Prepared For** | ${PROPOSAL_DOC_CONTROL.preparedFor} |`,
    `| **Prepared By** | ${PROPOSAL_DOC_CONTROL.preparedBy} |`,
    `| **Funding Request** | **${PROPOSAL_DOC_CONTROL.fundingAskAud}** |`,
    `| **Program Horizon** | ${PROPOSAL_DOC_CONTROL.horizon} |`,
    `| **Jurisdiction & Standards** | ${PROPOSAL_DOC_CONTROL.regulatoryJurisdiction} · TOGAF 10 · BIAN 9.0 · ISO 20022 · ISO 27001 · ISO 42001 |`,
    '',
    '## 01. Executive Narrative (SCQA)',
    '',
  ];

  for (const b of EXECUTIVE_SCQA) {
    lines.push(`### ${b.step}. ${b.label} — ${b.headline}`);
    lines.push(`${b.narrative} *Evidence:* **${b.evidenceMetric}** (see ${b.linkedDocLabel}).`);
    lines.push('');
  }

  lines.push('## 02. Enterprise Value Map & Benefits Realization Ledger (Deloitte EVM)', '');
  lines.push('| ID | Value Pillar | Lever | Baseline | Target | 3-Yr Value | Accountable Owner (FAR) | Verification Source |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |');
  for (const v of ENTERPRISE_VALUE_MAP) {
    lines.push(`| ${v.id} | ${v.pillar} | **${v.lever}** | ${v.baseline} | ${v.target} | **${v.threeYearValueAudM}** | ${v.ownerFar} | ${v.verificationSource} |`);
  }

  lines.push('', '## 03. Deloitte Tier-1 Proposal Standard Benchmark (10 Dimensions)', '');
  lines.push('| ID | Proposal Dimension | Deloitte Tier-1 Standard | Eric Home International Standard (v2.0) | Status |');
  lines.push('| :--- | :--- | :--- | :--- | :---: |');
  for (const d of DELOITTE_BENCHMARK_MATRIX) {
    lines.push(`| ${d.id} | **${d.dimension}** | ${d.deloitteStandard} | ${d.internationalUpgrade} *(Artifacts: ${d.artifactRefs})* | **${d.maturityStatus}** |`);
  }

  lines.push('', '## 04. International Standards & Architecture Compliance Matrix', '');
  lines.push('| ID | Global Standard | Domain | Implementation in Eric Home | Status | Audit Evidence |');
  lines.push('| :--- | :--- | :--- | :--- | :---: | :--- |');
  for (const s of INTERNATIONAL_STANDARDS_MATRIX) {
    lines.push(`| ${s.id} | **${s.standard}** | ${s.domain} | ${s.scopeInEricHome} | ${s.complianceLevel} | ${s.auditEvidence} |`);
  }

  lines.push('', '## 05. Stage-Gate Capital Governance (Gate 0 – Gate 4)', '');
  lines.push('| Gate | Delivery Phase | Window | Tranche ($M) | Cumulative ($M) | Approval Authority | Mandatory Exit Criteria |');
  lines.push('| :--- | :--- | :---: | :---: | :---: | :--- | :--- |');
  for (const g of STAGE_GATE_RELEASES) {
    lines.push(`| **${g.gate}** | ${g.phase} | ${g.timing} | $${g.trancheAudM.toFixed(2)}M | $${g.cumulativeAudM.toFixed(2)}M | ${g.approvalAuthority} | ${g.mandatoryExitCriteria} |`);
  }

  lines.push('', '## 06. Commercial Contracting & Vendor RFP Evaluation Rubric', '');
  lines.push('| ID | Evaluation Criterion | Weight | Evaluation Focus | Commercial Guardrail |');
  lines.push('| :--- | :--- | :---: | :--- | :--- |');
  for (const c of COMMERCIAL_EVALUATION_CRITERIA) {
    lines.push(`| ${c.id} | **${c.category}** | **${c.weightPct}%** | ${c.evaluationFocus} | ${c.contractGuardrail} |`);
  }

  lines.push('', '## 07. Explicit Scope Boundaries (In-Scope vs. Out-of-Scope)', '');
  lines.push('| Domain | In-Scope (FY27 Release) | Explicitly Out-of-Scope | Strategic Rationale |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const sb of SCOPE_BOUNDARIES) {
    lines.push(`| **${sb.domain}** | ${sb.inScope} | ${sb.outOfScope} | ${sb.rationale} |`);
  }

  lines.push('', '## 08. Sustainable Finance & ESG Mortgage Pillar', '');
  lines.push('| ID | ESG Pillar | Initiative | Global Framework | Target | Platform Hook |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const e of ESG_PILLAR_INITIATIVES) {
    lines.push(`| ${e.id} | ${e.pillar} | **${e.initiative}** | ${e.globalFramework} | ${e.measurableTarget} | ${e.implementationHook} |`);
  }

  lines.push('', '## 09. Supporting Proposal Dossier (18 Technical & Governance Volumes)', '');
  lines.push('| Volume | Document | File | Role in Executive Proposal |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const vol of PROPOSAL_VOLUMES) {
    lines.push(`| ${vol.volume} | **${vol.title}** | [\`${vol.fileName}\`](./${vol.fileName}) | ${vol.roleInProposal} |`);
  }

  lines.push('', '## 10. Board Resolution & Executive Sign-Off Charter', '');
  lines.push('| ID | Signatory Role | Accountability Area | Decision Scope | FAR Reference |');
  lines.push('| :--- | :--- | :--- | :--- | :---: |');
  for (const sig of BOARD_SIGN_OFF_CHARTER) {
    lines.push(`| ${sig.id} | **${sig.role}** | ${sig.accountabilityArea} | ${sig.decisionScope} | ${sig.farReference} |`);
  }

  lines.push(formatRevisionMarkdown('proposal'));
  return lines.join('\n');
}
