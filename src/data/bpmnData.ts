import { formatRevisionMarkdown } from './revisionHistory';

export type BpmnElementType =
  | 'startEvent'
  | 'endEvent'
  | 'userTask'
  | 'serviceTask'
  | 'businessRuleTask'
  | 'exclusiveGateway'
  | 'parallelGateway';

export type BpmnStage = 'Capture' | 'Origination' | 'Fulfillment' | 'Servicing';

export type BpmnScenario =
  | 'happy'
  | 'declined'
  | 'fast_refi'
  | 'adhoc_doc'
  | 'wet_sign'
  | 'rate_lock'
  | 'modify'
  | 'name_change'
  | 'close';

export interface BpmnLane {
  id: string;
  name: string;
  subtitle: string;
  index: number;
}

export interface BpmnNode {
  id: string;
  type: BpmnElementType;
  name: string;
  shortLines: string[];
  laneId: string;
  stage: BpmnStage;
  x: number; // top-left x
  y: number; // top-left y
  width: number;
  height: number;
  description: string;
  bianDomain: string;
  bianApi?: string;
  capabilities: string[];
  compliance: string[];
  slaTarget: string;
  exceptionPath?: string;
  isDeclineEnd?: boolean;
  scenarios?: BpmnScenario[];
  gatewayLabelPos?: { x: number; y: number };
}

export interface BpmnEdge {
  id: string;
  sourceRef: string;
  targetRef: string;
  label?: string;
  points: Array<{ x: number; y: number }>;
  labelPos?: { x: number; y: number };
  isException?: boolean;
  scenarios?: BpmnScenario[];
}

export const BPMN_LANE_HEADER_W = 180;
export const BPMN_LANE_H = 126;
export const BPMN_CANVAS_W = 3800;
export const BPMN_CANVAS_H = BPMN_LANE_H * 6;

export const BPMN_STAGE_BANDS: Array<{
  stage: BpmnStage;
  label: string;
  x: number;
  width: number;
}> = [
  { stage: 'Capture', label: 'Stage 01 · Capture', x: BPMN_LANE_HEADER_W, width: 720 },
  { stage: 'Origination', label: 'Stage 02 · Origination & Decisioning', x: BPMN_LANE_HEADER_W + 720, width: 1070 },
  { stage: 'Fulfillment', label: 'Stage 03 · Fulfillment & Settlement', x: BPMN_LANE_HEADER_W + 1790, width: 830 },
  { stage: 'Servicing', label: 'Stage 04 · Servicing, Modify & Close', x: BPMN_LANE_HEADER_W + 2620, width: 1000 },
];

export const BPMN_LANES: BpmnLane[] = [
  { id: 'lane-customer', name: 'Customer / Broker', subtitle: 'Direct & ApplyOnline', index: 0 },
  { id: 'lane-banker', name: 'Banker / Specialist', subtitle: 'Assisted Portal', index: 1 },
  { id: 'lane-ai', name: 'Workflow & AI Services', subtitle: 'OCR & Credit Copilot', index: 2 },
  { id: 'lane-collateral', name: 'Collateral & FinCrime', subtitle: 'DVS · AML · AVM', index: 3 },
  { id: 'lane-credit', name: 'Credit Engine & Assessor', subtitle: 'APRA · CCR · Sign-off', index: 4 },
  { id: 'lane-settlement', name: 'Settlements & Core', subtitle: 'PEXA · FASTRefi · RTGS', index: 5 },
];

const laneY = (laneIdx: number, h: number) => Math.round(laneIdx * BPMN_LANE_H + (BPMN_LANE_H - h) / 2);

const TASK_W = 128;
const TASK_H = 60;
const GW = 44;
const EV = 34;

export const BPMN_SCENARIO_META: Array<{
  id: 'all' | BpmnScenario;
  label: string;
  summary: string;
}> = [
  { id: 'all', label: 'All flows', summary: 'Full end-to-end lifecycle including edge cases, modifications, and loan closure.' },
  { id: 'happy', label: 'Happy Path', summary: 'Standard purchase or refinance approved and settled via PEXA.' },
  { id: 'declined', label: 'Declined', summary: 'Credit decline with compliant IDR/AFCA notice (zero AML/SMR tipping-off).' },
  { id: 'fast_refi', label: 'Fast Refinance', summary: 'FASTRefi title-insurance payout bypassing purchase contract & stamp duty wait.' },
  { id: 'adhoc_doc', label: 'Ad-hoc Doc', summary: 'Missing evidence triggers CO.4 request, CO.7 alert, customer upload & re-index loop.' },
  { id: 'wet_sign', label: 'Wet-Sign Pack', summary: 'Customer elects Print & Sign / Express Post (or mandatory wet-ink guarantor/state): OB-12 dispatch, witness execution, Wet-Ink QC & defect re-issue loop.' },
  { id: 'rate_lock', label: 'Rate Lock', summary: '90-day fixed-rate lock with 0.15% fee, certificate, expiry check & re-lock option.' },
  { id: 'modify', label: 'Modify Loan', summary: 'Rate/term/split switch or top-up increase with reassessment, variation e-sign & core update.' },
  { id: 'name_change', label: 'Change of Name', summary: 'AU legal name change (Marriage / Divorce / BDM Deed Poll / DFV Safe Mode) with DVS VOI, optional PEXA Title dealing & OB-11 confirmation.' },
  { id: 'close', label: 'Close Loan', summary: 'Payout quote, break-cost calc, funds check, mortgage discharge, offset close & 7-yr archive.' },
];

export const BPMN_NODES: BpmnNode[] = [
  // STAGE 1: CAPTURE
  {
    id: 'ev-start',
    type: 'startEvent',
    name: 'Home Loan Enquiry Received',
    shortLines: ['Enquiry'],
    laneId: 'lane-customer',
    stage: 'Capture',
    x: 205,
    y: laneY(0, EV),
    width: EV,
    height: EV,
    description: 'Customer enquiry via banker desk or accredited broker lodgement via ApplyOnline / LIXI 2.2 package.',
    bianDomain: 'eBranch Operations / Financial Gateway',
    bianApi: 'POST /customer-offer/v9/{sd-id}/customer-offer-procedure/initiate',
    capabilities: ['E.1', 'A.1', 'AV.11'],
    compliance: ['REG-07', 'REG-17'],
    slaTarget: 'Instant trigger',
  },
  {
    id: 'task-broker-submit',
    type: 'userTask',
    name: 'Submit Application & CDR Consent',
    shortLines: ['Submit Deal &', 'CDR Consent'],
    laneId: 'lane-customer',
    stage: 'Capture',
    x: 280,
    y: laneY(0, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Capture privacy collection notice (A.10), explicit 90-day CDR bank feed consent, customer Document Delivery & Signing Method (Digital e-Sign under ETA 1999 vs. Wet-Sign Express Post / Self-Print at $0 fee, FEE-08), and upload payslips, NOA, or Contract of Sale (CO.1).',
    bianDomain: 'Party Authentication / Document Services',
    bianApi: 'POST /party-authentication/v9/{sd-id}/authentication-assessment/evaluate',
    capabilities: ['A.10', 'CO.1', 'A.17'],
    compliance: ['REG-07', 'REG-17', 'REG-18', 'REG-21'],
    slaTarget: '< 10 min customer action',
    exceptionPath: 'If CDR declined or unavailable, fall back to manual PDF statement upload via Document Capture & AI OCR path.',
  },
  {
    id: 'task-cis-capture',
    type: 'userTask',
    name: 'CIS Lookup, Splits & Securities',
    shortLines: ['CIS Lookup, Splits', '& Multi-Security'],
    laneId: 'lane-banker',
    stage: 'Capture',
    x: 448,
    y: laneY(1, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Pre-fill existing customer CIS profile, flag Banking Code 2025 vulnerability or Small Business (<$5M) needs, structure multi-tranche splits, and link collateral properties.',
    bianDomain: 'Party Reference Data Directory / Product Directory',
    bianApi: 'GET /party-reference-data-directory/v9/{sd-id}/entry/{cr-id}/retrieve',
    capabilities: ['E.1', 'E.4', 'A.11', 'A.12', 'A.13', 'CO.8'],
    compliance: ['REG-08', 'REG-09', 'REG-12', 'REG-14', 'REG-20', 'REG-21'],
    slaTarget: '< 4 min banker intake',
  },
  {
    id: 'task-ai-ocr',
    type: 'serviceTask',
    name: 'AI OCR Extraction & Tamper Screen',
    shortLines: ['AI OCR Extract &', 'Tamper Check'],
    laneId: 'lane-ai',
    stage: 'Capture',
    x: 616,
    y: laneY(2, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Scan, classify & index uploaded docs to SRE checklists (A.18), extract income/contract fields with confidence scores (CO.12), disclose automated processing (APP 1.7–1.9), and screen PDFs for tampering.',
    bianDomain: 'Document Services / Fraud Evaluation',
    bianApi: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    capabilities: ['A.18', 'CO.12', 'AV.1'],
    compliance: ['REG-16', 'REG-22', 'REG-27'],
    slaTarget: '< 8s per document',
    exceptionPath: 'Fields < 90% confidence route to human keying queue; tamper alerts isolate to FinCrime.',
  },
  {
    id: 'task-ocr-review',
    type: 'userTask',
    name: 'Human Review & Accept OCR Fields',
    shortLines: ['Human Review &', 'Apply OCR Data'],
    laneId: 'lane-banker',
    stage: 'Capture',
    x: 758,
    y: laneY(1, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Mandatory human-in-the-loop verification: banker reviews, overrides low-confidence values, and applies verified income/contract fields (A.18, CO.12).',
    bianDomain: 'Document Services / Customer Offer',
    bianApi: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    capabilities: ['A.18', 'CO.12'],
    compliance: ['REG-06', 'REG-22'],
    slaTarget: '< 5 min review',
  },

  // STAGE 2: ORIGINATION & DECISIONING
  {
    id: 'gw-parallel-fork',
    type: 'parallelGateway',
    name: 'Fork Parallel Verification',
    shortLines: ['+'],
    laneId: 'lane-ai',
    stage: 'Origination',
    x: 928,
    y: laneY(2, GW),
    width: GW,
    height: GW,
    description: 'Launches KYC/AML, Credit Bureau (CCR), and Collateral Valuation checks in parallel to minimise time-to-decision.',
    bianDomain: 'Customer Offer',
    capabilities: ['AV.13', 'AV.4', 'AV.14'],
    compliance: ['REG-03', 'REG-15'],
    slaTarget: 'Orchestration < 100ms',
  },
  {
    id: 'task-dvs-aml',
    type: 'serviceTask',
    name: 'DVS Identity, AML/CTF & UBO',
    shortLines: ['DVS Identity,', 'AML & UBO Check'],
    laneId: 'lane-collateral',
    stage: 'Origination',
    x: 1018,
    y: laneY(3, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Verify customer identity via DVS + biometric liveness check, screen PEP/sanctions, capture >=25% beneficial ownership for trusts/companies, and check Source of Funds. Where ID and Contract of Sale / Title names differ (e.g. maiden vs. married name), requires official State/Territory BDM Marriage or Change of Name Certificate (DOC-25) before formal approval.',
    bianDomain: 'Party Lifecycle Management',
    bianApi: 'POST /party-lifecycle-management/v9/{sd-id}/party-relationship/evaluate',
    capabilities: ['AV.13', 'AV.1'],
    compliance: ['REG-15', 'REG-16', 'REG-17', 'REG-19'],
    slaTarget: '< 5s STP (manual if mismatch)',
    exceptionPath: 'Suspicious matters route to restricted FinCrime SMR queue with zero customer/broker tipping-off. Name mismatches trigger CO.4 request for official BDM linking certificate (DOC-25).',
  },
  {
    id: 'task-avm-order',
    type: 'serviceTask',
    name: 'Order AVM & Title Search',
    shortLines: ['CoreLogic AVM &', 'Title Check'],
    laneId: 'lane-collateral',
    stage: 'Origination',
    x: 1170,
    y: laneY(3, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Request automated valuation, electronic land title search, and CPG 229 climate/flood/bushfire risk screening per security property, checking postcode/high-density LVR rules.',
    bianDomain: 'Collateral Asset Administration',
    bianApi: 'POST /collateral-asset-administration/v9/{sd-id}/plan/{cr-id}/valuation/request',
    capabilities: ['AV.14', 'A.13'],
    compliance: ['REG-03', 'REG-24'],
    slaTarget: 'AVM < 4s',
  },
  {
    id: 'gw-val-check',
    type: 'exclusiveGateway',
    name: 'LVR <= 80% & High Confidence?',
    shortLines: ['AVM', 'OK?'],
    laneId: 'lane-collateral',
    stage: 'Origination',
    x: 1326,
    y: laneY(3, GW),
    width: GW,
    height: GW,
    description: 'If LVR > 80%, AVM confidence is low, or high-risk postcode applies, escalate to a full panel valuation via ValEx.',
    bianDomain: 'Collateral Asset Administration',
    capabilities: ['AV.14'],
    compliance: ['REG-03'],
    slaTarget: 'Rule eval < 50ms',
  },
  {
    id: 'task-panel-val',
    type: 'userTask',
    name: 'Full Panel Valuation & ILA',
    shortLines: ['Panel Valuation', '& Guarantor ILA'],
    laneId: 'lane-collateral',
    stage: 'Origination',
    x: 1408,
    y: laneY(3, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Coordinate desktop/full kerbside panel valuation inspection and, where applicable, guarantor face-to-face meeting / Independent Legal Advice.',
    bianDomain: 'Collateral Asset Administration',
    capabilities: ['AV.14', 'AV.8'],
    compliance: ['REG-03', 'REG-13'],
    slaTarget: '2–5 business days',
  },
  {
    id: 'task-bureau',
    type: 'serviceTask',
    name: 'Equifax CCR & Liability Check',
    shortLines: ['Equifax CCR &', 'Liability Match'],
    laneId: 'lane-credit',
    stage: 'Origination',
    x: 1018,
    y: laneY(4, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Retrieve credit score and 24-month Comprehensive Credit Reporting conduct history; reconcile undisclosed credit cards or BNPL facilities.',
    bianDomain: 'Customer Credit Rating',
    bianApi: 'GET /customer-credit-rating/v9/{sd-id}/rating-state/{cr-id}/retrieve',
    capabilities: ['AV.4'],
    compliance: ['REG-06', 'REG-17'],
    slaTarget: '< 3s bureau SLA',
    exceptionPath: 'Timeout enters deferred retry queue and notifies credit analyst.',
  },
  {
    id: 'task-decision-engine',
    type: 'businessRuleTask',
    name: 'APRA Serviceability & DTI Engine',
    shortLines: ['APRA Buffer, HEM', '& DTI >=6x Rules'],
    laneId: 'lane-credit',
    stage: 'Origination',
    x: 1170,
    y: laneY(4, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Evaluate FY2025-26 tax, HEM floor, 3.8% CC shading, >=3.0% APRA buffer, LVR caps, rolling 20% portfolio limit on DTI >= 6x lending, and Privacy Act ADM (APP 1.7–1.9) notice.',
    bianDomain: 'Credit Management',
    bianApi: 'POST /credit-management/v9/{sd-id}/credit-management-plan/evaluate',
    capabilities: ['E.8', 'A.19'],
    compliance: ['REG-01', 'REG-02', 'REG-03', 'REG-27'],
    slaTarget: '< 250ms decision eval',
  },
  {
    id: 'task-copilot-memo',
    type: 'serviceTask',
    name: 'Credit Copilot Memo Synthesis',
    shortLines: ['Draft Credit', 'Copilot Memo'],
    laneId: 'lane-ai',
    stage: 'Origination',
    x: 1300,
    y: laneY(2, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Synthesize structured draft Credit Assessment Memo detailing surplus, HEM variance, DTI ratio, exceptions, and suggested approval conditions.',
    bianDomain: 'Credit Risk Models',
    bianApi: 'POST /credit-risk-models/v9/{sd-id}/specification/{cr-id}/evaluate',
    capabilities: ['CO.12', 'AV.10'],
    compliance: ['REG-06', 'REG-22', 'REG-27'],
    slaTarget: '< 4s memo draft',
  },
  {
    id: 'task-credit-signoff',
    type: 'userTask',
    name: 'Delegated Credit Assessment',
    shortLines: ['Credit Officer', 'Review & Sign-off'],
    laneId: 'lane-credit',
    stage: 'Origination',
    x: 1468,
    y: laneY(4, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Review Copilot memo, valuation report, AML status, Small Business (<$5M) protections, and FAR accountable credit governance before making final Approve / Refer / Decline decision.',
    bianDomain: 'Credit Management / Regulatory Compliance',
    capabilities: ['AV.10', 'CO.9', 'CO.11'],
    compliance: ['REG-02', 'REG-06', 'REG-14', 'REG-22', 'REG-23'],
    slaTarget: '< 24 hrs conditional approval (90-day expiry)',
  },
  {
    id: 'gw-decision',
    type: 'exclusiveGateway',
    name: 'Credit Decision?',
    shortLines: ['Decision?'],
    laneId: 'lane-credit',
    stage: 'Origination',
    x: 1628,
    y: laneY(4, GW),
    width: GW,
    height: GW,
    description: 'Exclusive gateway routing approved loans to Fulfillment, missing-evidence deals to the Ad-hoc Document loop, or declined applications to compliant IDR/AFCA adverse-action notice.',
    bianDomain: 'Credit Management',
    capabilities: ['AV.10', 'CO.4'],
    compliance: ['REG-06', 'REG-11'],
    slaTarget: 'Immediate routing',
    gatewayLabelPos: { x: 1612, y: 530 },
  },
  {
    id: 'task-adhoc-request',
    type: 'serviceTask',
    name: 'Request Ad-hoc Doc & Notify',
    shortLines: ['Request Ad-hoc', 'Doc & Alert'],
    laneId: 'lane-banker',
    stage: 'Origination',
    x: 1456,
    y: laneY(1, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Create targeted missing-document request (e.g., latest payslip, bank statement, gift letter, or updated insurance) via CO.4 and send instant SMS, email, and portal alert with secure upload link (CO.7).',
    bianDomain: 'Correspondence / Document Services',
    bianApi: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    capabilities: ['CO.4', 'CO.7', 'CO.10', 'CO.11'],
    compliance: ['REG-06', 'REG-17'],
    slaTarget: 'Instant SMS / email',
    exceptionPath: 'Unanswered requests escalate to banker follow-up after 48 hours and auto-expire after 14 days.',
    scenarios: ['adhoc_doc'],
  },
  {
    id: 'task-adhoc-upload',
    type: 'userTask',
    name: 'Customer Upload Ad-hoc Doc',
    shortLines: ['Upload Ad-hoc', 'Document'],
    laneId: 'lane-customer',
    stage: 'Origination',
    x: 1300,
    y: laneY(0, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Customer or broker uploads requested supporting evidence through secure portal link (CO.1). Document is automatically re-scanned, classified, and indexed to the SRE checklist (A.18) before re-drafting the Credit Copilot memo.',
    bianDomain: 'Document Services / Document Library',
    bianApi: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    capabilities: ['CO.1', 'CO.4', 'A.18', 'CO.12'],
    compliance: ['REG-07', 'REG-17', 'REG-22'],
    slaTarget: '< 48 hrs customer upload',
    exceptionPath: 'Tamper-flagged or unreadable uploads re-trigger request loop and alert specialist.',
    scenarios: ['adhoc_doc'],
  },
  {
    id: 'task-decline-notice',
    type: 'serviceTask',
    name: 'Issue Decline & IDR/AFCA Notice',
    shortLines: ['Decline Notice &', 'IDR / AFCA Rights'],
    laneId: 'lane-credit',
    stage: 'Origination',
    x: 1732,
    y: laneY(4, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Generate compliant adverse-action letter (A.9) stating principal non-AML credit reasons, Internal Dispute Resolution (IDR) contact, and free AFCA escalation rights. Send via SMS/email (CO.7) and record immutable 7-year audit event (CO.11).',
    bianDomain: 'Correspondence / Regulatory Compliance',
    bianApi: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    capabilities: ['A.9', 'CO.7', 'CO.11', 'AV.10'],
    compliance: ['REG-11', 'REG-16'],
    slaTarget: 'Within 24 hrs',
    exceptionPath: 'Zero AML/SMR tipping-off permitted — suspicious matter flags remain strictly quarantined in FinCrime.',
    scenarios: ['declined'],
  },
  {
    id: 'ev-decline',
    type: 'endEvent',
    name: 'Declined (Closed & Archived)',
    shortLines: ['Declined'],
    laneId: 'lane-credit',
    stage: 'Origination',
    x: 1900,
    y: laneY(4, EV),
    width: EV,
    height: EV,
    description: 'Application closed and archived for 7 years with decline notice sent, credit decision evidence locked, and free AFCA dispute pathway disclosed.',
    bianDomain: 'Regulatory Compliance',
    capabilities: ['AV.10', 'CO.11'],
    compliance: ['REG-11', 'REG-16'],
    slaTarget: 'Closed within 24 hrs',
    isDeclineEnd: true,
    scenarios: ['declined'],
  },

  // STAGE 3: FULFILLMENT & SETTLEMENT
  {
    id: 'gw-sign-method',
    type: 'exclusiveGateway',
    name: 'Delivery & Signing Method?',
    shortLines: ['e-Sign /', 'Wet-Sign?'],
    laneId: 'lane-customer',
    stage: 'Fulfillment',
    x: 1896,
    y: laneY(0, GW),
    width: GW,
    height: GW,
    description: 'Routes approved offers based on customer-captured delivery preference (Digital e-Sign under ETA 1999 vs. Wet-Sign Express Post / Self-Print at $0 fee per FEE-08) and mandatory AU wet-ink rules (e.g. Guarantor ILA Deed SIGN-05, Power of Attorney, or residual state paper mortgage instruments).',
    bianDomain: 'Document Services / Correspondence',
    capabilities: ['A.9', 'A.10', 'S.1'],
    compliance: ['REG-12', 'REG-13', 'REG-19', 'REG-21'],
    slaTarget: 'Rule eval < 50ms',
    scenarios: ['happy', 'fast_refi', 'wet_sign'],
    gatewayLabelPos: { x: 1868, y: 102 },
  },
  {
    id: 'task-offer-esign',
    type: 'userTask',
    name: 'Generate Offer & Execute e-Sign',
    shortLines: ['Loan Offer &', 'Customer e-Sign'],
    laneId: 'lane-customer',
    stage: 'Fulfillment',
    x: 2004,
    y: laneY(0, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Generate NCCP-compliant offer pack, Key Facts Sheet & mortgage instrument (A.9), send via ETA 1999 e-Sign & SMS/email alerts (OB-04 · CO.7), collect ad-hoc docs (CO.4), and archive executed PDFs to 7-year WORM storage (S.1).',
    bianDomain: 'Document Services / Correspondence / Document Library',
    bianApi: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    capabilities: ['A.9', 'S.1', 'CO.4', 'CO.7'],
    compliance: ['REG-10', 'REG-21'],
    slaTarget: '< 24 hr offer-to-signed',
    scenarios: ['happy', 'fast_refi'],
  },
  {
    id: 'task-wet-sign-dispatch',
    type: 'userTask',
    name: 'Dispatch Wet-Sign Pack (OB-12)',
    shortLines: ['Dispatch Wet-Sign', 'Pack (OB-12)'],
    laneId: 'lane-customer',
    stage: 'Fulfillment',
    x: 2180,
    y: laneY(0, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Print & dispatch A4 Loan Offer, Mortgage & Witnessing Guide (OB-12) via Australia Post Express Post (with prepaid return satchel), Self-Print PDF, or Branch/Broker pickup ($0 fee · FEE-08). Strictly respects DFV Safe Mode (REG-12 safe PO Box / pickup). Borrowers execute in black/blue wet ink before an independent adult witness within 21 calendar days.',
    bianDomain: 'Correspondence / Document Services',
    bianApi: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    capabilities: ['A.9', 'S.1', 'CO.7'],
    compliance: ['REG-10', 'REG-12', 'REG-13', 'REG-21'],
    slaTarget: 'Same-day dispatch · 3–5d post',
    exceptionPath: 'Borrower may switch to instant ETA 1999 e-Sign at any time before signing; unreturned packs trigger Day-7 & Day-14 reminders.',
    scenarios: ['wet_sign'],
  },
  {
    id: 'task-wet-sign-qc',
    type: 'userTask',
    name: 'Wet-Ink Witness QC & Scan',
    shortLines: ['Wet-Ink Witness', 'QC & WORM Scan'],
    laneId: 'lane-customer',
    stage: 'Fulfillment',
    x: 2356,
    y: laneY(0, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Settlements Operations checks returned physical documents: all pages complete, wet-ink borrower signatures matching ID, independent adult witness full name/address/signature (or Solicitor for Guarantor SIGN-05), zero white-out/uninitialled edits, and dated within 21-day offer window before sealing certified PDF to 7-year WORM storage (S.1 / CO.11).',
    bianDomain: 'Document Services / Regulatory Compliance',
    bianApi: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    capabilities: ['S.1', 'CO.1', 'CO.4', 'CO.11'],
    compliance: ['REG-10', 'REG-13', 'REG-19', 'REG-21'],
    slaTarget: '< 4 business hrs post-receipt',
    exceptionPath: 'Defective witnessing, missing pages, or white-out triggers immediate Defect Re-Issue loop (CO.4 / CO.7) to prevent settlement-day failures (PP-19).',
    scenarios: ['wet_sign'],
  },
  {
    id: 'gw-wet-qc',
    type: 'exclusiveGateway',
    name: 'Wet-Ink QC Passed?',
    shortLines: ['QC OK?'],
    laneId: 'lane-customer',
    stage: 'Fulfillment',
    x: 2524,
    y: laneY(0, GW),
    width: GW,
    height: GW,
    description: 'Verifies wet-signed documents pass AU witnessing & completeness checks. Defective packs loop back to OB-12 replacement/re-issue; clean packs proceed to Core Account Setup & PEXA.',
    bianDomain: 'Document Services',
    capabilities: ['S.1', 'CO.4'],
    compliance: ['REG-10', 'REG-19'],
    slaTarget: 'Immediate routing',
    scenarios: ['wet_sign'],
    gatewayLabelPos: { x: 2516, y: 102 },
  },
  {
    id: 'task-core-provision',
    type: 'serviceTask',
    name: 'Provision Splits & 100% Offset',
    shortLines: ['Core Split &', 'Offset Setup'],
    laneId: 'lane-settlement',
    stage: 'Fulfillment',
    x: 2004,
    y: laneY(5, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Create core banking BSB/account numbers for every split tranche, link 100% offset accounts, and schedule direct debit repayment mandates.',
    bianDomain: 'Mortgage Loan / Current Account',
    bianApi: 'POST /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/initiate',
    capabilities: ['S.3', 'S.7'],
    compliance: ['REG-04'],
    slaTarget: '< 5 min post-signing',
    exceptionPath: 'Idempotency key prevents duplicate loans; failures enter saga retry queue.',
    scenarios: ['happy', 'fast_refi', 'wet_sign'],
  },
  {
    id: 'gw-fulfill-type',
    type: 'exclusiveGateway',
    name: 'Fast Refinance Eligible?',
    shortLines: ['FASTRefi?'],
    laneId: 'lane-settlement',
    stage: 'Fulfillment',
    x: 2178,
    y: laneY(5, GW),
    width: GW,
    height: GW,
    description: 'Routes eligible external refinances onto the FASTRefi shortcut (title insurance + payout undertaking), while purchases and non-eligible refinances proceed through standard PEXA workspace settlement.',
    bianDomain: 'Collateral Allocation Management',
    capabilities: ['S.6', 'S.9'],
    compliance: ['REG-19', 'REG-20'],
    slaTarget: 'Rule eval < 50ms',
    scenarios: ['happy', 'fast_refi', 'wet_sign'],
    gatewayLabelPos: { x: 2200, y: 731 },
  },
  {
    id: 'task-fast-refi',
    type: 'serviceTask',
    name: 'FASTRefi Payout & Title Insurance',
    shortLines: ['FASTRefi Payout &', 'Title Insurance'],
    laneId: 'lane-collateral',
    stage: 'Fulfillment',
    x: 2292,
    y: laneY(3, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Fast-track external refinance using title insurance and payout undertaking (skipping purchase Contract of Sale & stamp duty wait). Notifies customer/broker (CO.7) and runs outgoing bank mortgage discharge in parallel.',
    bianDomain: 'Collateral Asset Administration / Correspondence',
    bianApi: 'POST /collateral-allocation-management/v9/{sd-id}/allocation/{cr-id}/request',
    capabilities: ['S.6', 'S.9', 'S.11', 'CO.7'],
    compliance: ['REG-19', 'REG-20'],
    slaTarget: '5–10 business days',
    exceptionPath: 'If outgoing bank blocks payout or title shows unexpected caveat, fall back to standard PEXA workspace.',
    scenarios: ['fast_refi'],
  },
  {
    id: 'task-pexa-ws',
    type: 'userTask',
    name: 'PEXA Workspace, LMI & Insurance',
    shortLines: ['PEXA Workspace,', 'LMI & Insurance'],
    laneId: 'lane-settlement',
    stage: 'Fulfillment',
    x: 2292,
    y: laneY(5, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Link conveyancer inside PEXA workspace, verify Certificate of Insurance noting lender interest (incl. CPG 229 climate zones), clear LMI / First Home Guarantee, and lock funds-to-complete (or 5-stage construction drawdown schedule S.2).',
    bianDomain: 'Collateral Allocation Management / Financial Gateway',
    bianApi: 'POST /collateral-allocation-management/v9/{sd-id}/allocation/{cr-id}/request',
    capabilities: ['S.2', 'S.4', 'S.5', 'S.9'],
    compliance: ['REG-19', 'REG-20', 'REG-21', 'REG-24', 'REG-29'],
    slaTarget: '> 98% on-time settlement',
    exceptionPath: 'If Certificate of Insurance is missing or payout figures expire, trigger CO.4 ad-hoc document request with instant CO.7 alert before locking settlement.',
    scenarios: ['happy', 'wet_sign'],
  },
  {
    id: 'task-rtgs-disburse',
    type: 'serviceTask',
    name: 'RTGS Disbursement & ARS 223 Log',
    shortLines: ['RTGS Funding &', 'APRA Audit Log'],
    laneId: 'lane-settlement',
    stage: 'Fulfillment',
    x: 2472,
    y: laneY(5, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Run Confirmation of Payee (CoP) & SPF scam-hold checks before executing atomic settlement-day disbursement (or construction progress drawdowns S.2), send settlement SMS/email confirmation (CO.7), and log settled facility into the 7-year immutable APRA ARS 223 ledger.',
    bianDomain: 'Payment Execution / Regulatory Compliance',
    bianApi: 'POST /payment-execution/v9/{sd-id}/payment-execution-procedure/initiate',
    capabilities: ['S.2', 'S.11', 'CO.7', 'CO.11'],
    compliance: ['REG-02', 'REG-04', 'REG-05', 'REG-20', 'REG-29', 'REG-30'],
    slaTarget: 'Zero settlement variance',
    exceptionPath: 'Manual solicitor direction & contingency RTGS settlement desk.',
    scenarios: ['happy', 'fast_refi', 'wet_sign', 'rate_lock', 'modify', 'name_change', 'close'],
  },
  {
    id: 'gw-rate-lock',
    type: 'exclusiveGateway',
    name: 'Fixed Rate Lock Requested?',
    shortLines: ['Rate lock?'],
    laneId: 'lane-banker',
    stage: 'Fulfillment',
    x: 2046,
    y: laneY(1, GW),
    width: GW,
    height: GW,
    description: 'Checks whether the borrower selected an optional 90-day Rate Lock on Fixed 2yr/3yr splits before settlement.',
    bianDomain: 'Mortgage Loan / Product Directory',
    capabilities: ['A.7', 'A.9'],
    compliance: ['REG-04', 'REG-10'],
    slaTarget: 'Rule eval < 50ms',
    scenarios: ['happy', 'fast_refi', 'wet_sign', 'rate_lock', 'modify', 'close'],
    gatewayLabelPos: { x: 2016, y: 158 },
  },
  {
    id: 'task-rate-lock',
    type: 'serviceTask',
    name: 'Apply 90-Day Rate Lock & Fee',
    shortLines: ['90-Day Rate Lock', '& 0.15% Fee'],
    laneId: 'lane-banker',
    stage: 'Fulfillment',
    x: 2170,
    y: laneY(1, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Locks today’s fixed interest rate for 90 days on eligible Fixed 2yr/3yr splits under Eric Home policy (0.15% of fixed split rounded to nearest $10, non-refundable, deducted at drawdown; borrower automatically receives the lower of locked vs. settlement-day fixed rate; signed Contract of Sale required per FEE-03 / SIGN-06; optional flat-fee benchmark toggle in prototype). Excludes mid-term fixed rollovers & pre-approval without Contract of Sale. Issues Rate Lock Certificate OB-05 (A.9), notifies via SMS & email (CO.7), and logs Day-75/Day-90 expiry (CO.11).',
    bianDomain: 'Mortgage Loan / Correspondence',
    bianApi: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    capabilities: ['A.7', 'A.9', 'CO.7', 'CO.11'],
    compliance: ['REG-04', 'REG-10', 'REG-11', 'REG-21'],
    slaTarget: '< 5 min instant lock',
    exceptionPath: 'Non-refundable if cancelled or settled past Day 90; requires signed Contract of Sale (DOC-17) and executed SIGN-06.',
    scenarios: ['rate_lock'],
  },
  {
    id: 'gw-lock-expiry',
    type: 'exclusiveGateway',
    name: 'Rate Lock Valid at Settlement?',
    shortLines: ['≤ 90 days?'],
    laneId: 'lane-banker',
    stage: 'Fulfillment',
    x: 2354,
    y: laneY(1, GW),
    width: GW,
    height: GW,
    description: 'Confirms settlement falls inside the 90-day lock window. Expired locks route to re-lock or prevailing fixed rate before funding.',
    bianDomain: 'Mortgage Loan',
    capabilities: ['A.7', 'CO.7'],
    compliance: ['REG-10', 'REG-11'],
    slaTarget: 'Checked T-14 days',
    scenarios: ['rate_lock'],
    gatewayLabelPos: { x: 2376, y: 158 },
  },
  {
    id: 'task-rate-lock-renew',
    type: 'userTask',
    name: 'Expiry Alert & Re-Lock Decision',
    shortLines: ['Re-Lock or', 'Prevailing Rate'],
    laneId: 'lane-ai',
    stage: 'Fulfillment',
    x: 2312,
    y: laneY(2, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Sends 14-day pre-expiry reminder (CO.7) when settlement delays near Day 90. Customer chooses to extend with a new 90-day lock (re-priced rate & fee) or settle at prevailing fixed rate.',
    bianDomain: 'Correspondence / Mortgage Loan',
    capabilities: ['A.7', 'A.9', 'CO.7', 'CO.11'],
    compliance: ['REG-10', 'REG-11'],
    slaTarget: 'Alert at Day 76',
    scenarios: ['rate_lock'],
  },
  {
    id: 'gw-lifecycle',
    type: 'exclusiveGateway',
    name: 'Post-Settlement Action?',
    shortLines: ['Servicing?'],
    laneId: 'lane-settlement',
    stage: 'Fulfillment',
    x: 2642,
    y: laneY(5, GW),
    width: GW,
    height: GW,
    description: 'Settled loans enter active servicing; customers may later stay active, request a home loan modification (rate/split/top-up/change of name), or close & discharge the loan.',
    bianDomain: 'Mortgage Loan',
    capabilities: ['S.7', 'CO.7'],
    compliance: ['REG-11', 'REG-13'],
    slaTarget: 'Lifecycle trigger',
    scenarios: ['happy', 'fast_refi', 'modify', 'name_change', 'close'],
    gatewayLabelPos: { x: 2624, y: 731 },
  },
  {
    id: 'ev-end',
    type: 'endEvent',
    name: 'Loan Settled & Active Servicing',
    shortLines: ['Settled'],
    laneId: 'lane-settlement',
    stage: 'Fulfillment',
    x: 2738,
    y: laneY(5, EV),
    width: EV,
    height: EV,
    description: 'Loan active on core banking with welcome pack sent (CO.7), broker commission scheduled (S.10), construction progress payment portal active if applicable (S.2), and ongoing NCC s.72 hardship (21-day SLA) & FHI protection enabled.',
    bianDomain: 'Mortgage Loan',
    capabilities: ['S.2', 'S.7', 'S.10', 'CO.7'],
    compliance: ['REG-11', 'REG-13', 'REG-25', 'REG-28'],
    slaTarget: 'E2E < 3 bus. days unconditional',
    scenarios: ['happy', 'fast_refi'],
  },

  // STAGE 4: SERVICING, MODIFY & CLOSE HOME LOAN
  {
    id: 'task-modify-request',
    type: 'userTask',
    name: 'Request Home Loan Modification',
    shortLines: ['Modify Loan', 'Request'],
    laneId: 'lane-customer',
    stage: 'Servicing',
    x: 2840,
    y: laneY(0, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Customer or broker submits a home loan variation request: rate/product switch, refix (1–5 yr), P&I ↔ IO change, term/split adjustment, 100% offset link, redraw, top-up increase, security swap, legal Change of Name (Marriage / Divorce / BDM Deed Poll / DFV Safe Mode via DOC-25 & SIGN-11), or NCC s.72 hardship variation. Sends instant acknowledgement & 48-hour co-borrower digital consent SMS where joint variations apply (not required for individual legal name changes; suppressed in DFV Safe Mode CO.7).',
    bianDomain: 'Mortgage Loan / Correspondence',
    bianApi: 'POST /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/{cr-id}/update',
    capabilities: ['A.8', 'CO.1', 'CO.7', 'CO.11'],
    compliance: ['REG-07', 'REG-12', 'REG-17', 'REG-25', 'REG-28'],
    slaTarget: '< 5 min portal submit',
    scenarios: ['modify', 'name_change'],
  },
  {
    id: 'gw-modify-type',
    type: 'exclusiveGateway',
    name: 'Variation / Name Change?',
    shortLines: ['Variation?'],
    laneId: 'lane-banker',
    stage: 'Servicing',
    x: 3042,
    y: laneY(1, GW),
    width: GW,
    height: GW,
    description: 'Routes simple non-credit variations (rate switch, self-serve split for ≤ 2 borrowers, offset) to variation e-Sign; material credit changes (top-up, IO, security swap) to Credit & LVR reassessment; and AU legal Change of Name requests to BDM Certificate & DVS/ARNECC VOI verification.',
    bianDomain: 'Credit Management / Mortgage Loan',
    capabilities: ['AV.10', 'AV.12', 'S.7'],
    compliance: ['REG-01', 'REG-06', 'REG-15', 'REG-17'],
    slaTarget: 'Rule eval < 100ms',
    scenarios: ['modify', 'name_change'],
    gatewayLabelPos: { x: 3064, y: 158 },
  },
  {
    id: 'task-modify-assess',
    type: 'businessRuleTask',
    name: 'Credit & LVR Reassessment',
    shortLines: ['Top-up Credit &', 'LVR Reassess'],
    laneId: 'lane-ai',
    stage: 'Servicing',
    x: 3000,
    y: laneY(2, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Re-run APRA serviceability buffer, HEM benchmark, and updated property valuation/LVR checks for top-ups, IO switches, or security changes. Escalates exceptions to Credit Officer and triggers CO.4 ad-hoc doc request if evidence is stale.',
    bianDomain: 'Credit Management / Collateral Asset Administration',
    bianApi: 'POST /credit-management/v9/{sd-id}/credit-management-plan/evaluate',
    capabilities: ['AV.10', 'AV.14', 'CO.4', 'CO.9'],
    compliance: ['REG-01', 'REG-02', 'REG-03', 'REG-06'],
    slaTarget: '< 24 hrs reassessment',
    exceptionPath: 'Declined top-ups issue a compliant IDR/AFCA notice (CO.7) while keeping the existing home loan unchanged.',
    scenarios: ['modify'],
  },
  {
    id: 'task-modify-esign',
    type: 'userTask',
    name: 'Variation Offer & e-Sign',
    shortLines: ['Variation Offer', '& e-Sign'],
    laneId: 'lane-customer',
    stage: 'Servicing',
    x: 3206,
    y: laneY(0, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Generate NCCP-compliant loan variation contract & updated repayment schedule (A.9), deliver via e-Sign / 48-hour joint co-borrower digital consent SMS (CO.7; auto-expires if unsigned after 48h), and archive signed variation PDF (S.1).',
    bianDomain: 'Document Services / Correspondence',
    bianApi: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    capabilities: ['A.9', 'S.1', 'CO.7'],
    compliance: ['REG-10', 'REG-21'],
    slaTarget: '≤ 48 hr co-borrower consent',
    scenarios: ['modify'],
  },
  {
    id: 'task-modify-apply',
    type: 'serviceTask',
    name: 'Apply Core Changes & Notify',
    shortLines: ['Update Terms &', 'Notify Customer'],
    laneId: 'lane-banker',
    stage: 'Servicing',
    x: 3392,
    y: laneY(1, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Apply updated rate, repayment type, term, splits, offset linkage, top-up limit, or verified legal Change of Name across Core Banking, 100% offset, Direct Debit, and Equifax CCR (S.7 / AV.12). Issue confirmation letter (OB-11 for name change, $0 bank admin fee; respects DFV Safe Mode REG-12) and record immutable 7-year audit trail (CO.11).',
    bianDomain: 'Mortgage Loan / Correspondence',
    bianApi: 'PUT /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/{cr-id}/update',
    capabilities: ['S.7', 'AV.12', 'CO.7', 'CO.11'],
    compliance: ['REG-04', 'REG-11', 'REG-12', 'REG-17', 'REG-28'],
    slaTarget: '< 5 min effective update (1–2 bus. days name sync)',
    scenarios: ['modify', 'name_change'],
  },
  {
    id: 'ev-modified',
    type: 'endEvent',
    name: 'Loan Modified & Active',
    shortLines: ['Modified'],
    laneId: 'lane-banker',
    stage: 'Servicing',
    x: 3600,
    y: laneY(1, EV),
    width: EV,
    height: EV,
    description: 'Updated loan terms or verified legal name are live on core banking, signed authority archived (SIGN-08 / SIGN-11), and customer/broker notified (OB-11 where applicable).',
    bianDomain: 'Mortgage Loan',
    capabilities: ['S.7', 'CO.7', 'CO.11'],
    compliance: ['REG-11', 'REG-13', 'REG-17'],
    slaTarget: 'Live & confirmed',
    scenarios: ['modify', 'name_change'],
  },
  {
    id: 'task-name-voi',
    type: 'serviceTask',
    name: 'Verify BDM Cert & DVS / ARNECC VOI',
    shortLines: ['BDM Cert &', 'DVS / ARNECC VOI'],
    laneId: 'lane-collateral',
    stage: 'Servicing',
    x: 2840,
    y: laneY(3, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Verify official Australian State/Territory BDM Marriage, Divorce Order, or Change of Name Certificate (DOC-25; rejects ceremonial church/celebrant certificates) via DVS + biometric liveness VOI (ARNECC / AML/CTF ongoing CDD) and executed SIGN-11. Individual update requires zero co-borrower approval and enforces DFV Safe Mode (REG-12).',
    bianDomain: 'Party Lifecycle Management / Regulatory Compliance',
    bianApi: 'POST /party-lifecycle-management/v9/{sd-id}/party-relationship/update',
    capabilities: ['AV.1', 'AV.12', 'AV.13', 'CO.1', 'CO.12'],
    compliance: ['REG-12', 'REG-15', 'REG-17', 'REG-19'],
    slaTarget: '1–2 bus. days (STP DVS < 5s)',
    exceptionPath: 'Ceremonial/unreadable certs or overseas docs without apostille/NAATI translation trigger CO.4 ad-hoc doc request.',
    scenarios: ['name_change'],
  },
  {
    id: 'gw-name-title',
    type: 'exclusiveGateway',
    name: 'Update Land Registry Title?',
    shortLines: ['Title update?'],
    laneId: 'lane-collateral',
    stage: 'Servicing',
    x: 3016,
    y: laneY(3, GW),
    width: GW,
    height: GW,
    description: 'Checks whether the borrower elected an immediate PEXA Change of Name on Certificate of Title (optional; $0 bank admin fee + state Land Registry statutory pass-through) or Bank Profile / Loan / Offset / CCR update only (Title linked later at sale, refinance, or discharge).',
    bianDomain: 'Collateral Asset Administration',
    capabilities: ['S.6', 'AV.12'],
    compliance: ['REG-17', 'REG-19'],
    slaTarget: 'Customer election',
    scenarios: ['name_change'],
    gatewayLabelPos: { x: 3038, y: 478 },
  },
  {
    id: 'task-name-title-pexa',
    type: 'serviceTask',
    name: 'PEXA Title Name Dealing & Consent',
    shortLines: ['PEXA Title &', 'Mortgagee Consent'],
    laneId: 'lane-collateral',
    stage: 'Servicing',
    x: 3112,
    y: laneY(3, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Issue electronic Consent of Mortgagee (CoRD) and lodge Change of Name on Title dealing via PEXA with the relevant State Land Registry (NSW LRS, Land Use VIC, Titles QLD, Landgate WA, etc.) under ARNECC VOI Safe Harbour. $0 Eric Home admin fee (FEE-07); state statutory lodgement fee passed through at cost.',
    bianDomain: 'Collateral Allocation Management',
    bianApi: 'PUT /collateral-allocation-management/v9/{sd-id}/allocation/{cr-id}/update',
    capabilities: ['S.6', 'S.9', 'CO.11'],
    compliance: ['REG-19', 'REG-20'],
    slaTarget: '5–10 bus. days',
    exceptionPath: 'Cross-collateralised or trust-owned titles route to Panel Solicitor for manual verification.',
    scenarios: ['name_change'],
  },
  {
    id: 'task-close-request',
    type: 'userTask',
    name: 'Payout & Discharge Request',
    shortLines: ['Payout & Discharge', 'Request'],
    laneId: 'lane-settlement',
    stage: 'Servicing',
    x: 2840,
    y: laneY(5, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Customer, conveyancer, or refinancing lender submits a loan closure/discharge authority. Verifies borrower ID, checks linked offset/redraw accounts, and sends instant acknowledgement (CO.7).',
    bianDomain: 'Mortgage Loan / Correspondence',
    bianApi: 'POST /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/{cr-id}/terminate',
    capabilities: ['CO.1', 'CO.7', 'CO.11'],
    compliance: ['REG-11', 'REG-17'],
    slaTarget: '< 1 bus. day ack',
    scenarios: ['close'],
  },
  {
    id: 'task-payout-quote',
    type: 'serviceTask',
    name: 'Calculate Payout & Break Fee',
    shortLines: ['Payout Quote &', 'Break Cost Calc'],
    laneId: 'lane-credit',
    stage: 'Servicing',
    x: 3000,
    y: laneY(4, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Calculate exact principal balance, daily accrued interest, $350 standard mortgage discharge fee / OFI buffer, and any fixed-rate break costs / Early Repayment Adjustment (ERA above $10,000/yr extra repayments, A.7). Generate payout statement (A.9) valid 7–14 days and notify borrower/solicitor (CO.7).',
    bianDomain: 'Mortgage Loan / Document Services',
    bianApi: 'GET /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/{cr-id}/retrieve',
    capabilities: ['A.7', 'A.9', 'CO.7'],
    compliance: ['REG-04', 'REG-11'],
    slaTarget: '< 2 bus. days quote',
    scenarios: ['close'],
  },
  {
    id: 'gw-close-clear',
    type: 'exclusiveGateway',
    name: 'Payout Funds Cleared?',
    shortLines: ['Paid in full?'],
    laneId: 'lane-settlement',
    stage: 'Servicing',
    x: 3174,
    y: laneY(5, GW),
    width: GW,
    height: GW,
    description: 'Verifies final cleared funds match the valid payout quote. Shortfalls or expired quotes loop back to refresh the payout figure and notify the customer/solicitor.',
    bianDomain: 'Payment Execution',
    capabilities: ['S.11', 'CO.7'],
    compliance: ['REG-04', 'REG-11'],
    slaTarget: 'Same-day reconciliation',
    scenarios: ['close'],
    gatewayLabelPos: { x: 3196, y: 731 },
  },
  {
    id: 'task-discharge-title',
    type: 'serviceTask',
    name: 'Mortgage Discharge & Title Release',
    shortLines: ['Mortgage Discharge', '& Title Release'],
    laneId: 'lane-collateral',
    stage: 'Servicing',
    x: 3292,
    y: laneY(3, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Lodge electronic Discharge of Mortgage via PEXA / Land Registry, release collateral security linkage (S.6), cancel lender-noted insurance interest, and notify customer & conveyancer (CO.7).',
    bianDomain: 'Collateral Allocation Management / Correspondence',
    bianApi: 'DELETE /collateral-allocation-management/v9/{sd-id}/allocation/{cr-id}/release',
    capabilities: ['S.6', 'S.9', 'CO.7'],
    compliance: ['REG-19', 'REG-20', 'REG-26'],
    slaTarget: '≤ 10 bus. days',
    scenarios: ['close'],
  },
  {
    id: 'task-close-accounts',
    type: 'serviceTask',
    name: 'Close Loan, Offset & Archive',
    shortLines: ['Close Account,', 'Offset & Archive'],
    laneId: 'lane-settlement',
    stage: 'Servicing',
    x: 3452,
    y: laneY(5, TASK_H),
    width: TASK_W,
    height: TASK_H,
    description: 'Zero loan balance, cancel direct debits, close or unlink 100% offset accounts (S.7), issue final Closure Confirmation Letter (CO.7), and seal immutable 7-year APRA/NCCP records (CO.11).',
    bianDomain: 'Mortgage Loan / Regulatory Compliance',
    bianApi: 'POST /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/{cr-id}/close',
    capabilities: ['S.7', 'CO.7', 'CO.11'],
    compliance: ['REG-04', 'REG-05', 'REG-11'],
    slaTarget: 'Same day post-discharge',
    scenarios: ['close'],
  },
  {
    id: 'ev-closed',
    type: 'endEvent',
    name: 'Loan Closed & Discharged',
    shortLines: ['Closed'],
    laneId: 'lane-settlement',
    stage: 'Servicing',
    x: 3656,
    y: laneY(5, EV),
    width: EV,
    height: EV,
    description: 'Home loan fully paid off, mortgage discharged on title, offset/direct debits closed, and 7-year compliance archive locked.',
    bianDomain: 'Mortgage Loan / Regulatory Compliance',
    capabilities: ['S.7', 'CO.7', 'CO.11'],
    compliance: ['REG-05', 'REG-11'],
    slaTarget: '7-yr archive locked',
    scenarios: ['close'],
  },
];

export const BPMN_EDGES: BpmnEdge[] = [
  {
    id: 'flow-1',
    sourceRef: 'ev-start',
    targetRef: 'task-broker-submit',
    points: [
      { x: 239, y: 63 },
      { x: 280, y: 63 },
    ],
  },
  {
    id: 'flow-2',
    sourceRef: 'task-broker-submit',
    targetRef: 'task-cis-capture',
    points: [
      { x: 408, y: 63 },
      { x: 428, y: 63 },
      { x: 428, y: 189 },
      { x: 448, y: 189 },
    ],
  },
  {
    id: 'flow-3',
    sourceRef: 'task-cis-capture',
    targetRef: 'task-ai-ocr',
    points: [
      { x: 576, y: 189 },
      { x: 596, y: 189 },
      { x: 596, y: 315 },
      { x: 616, y: 315 },
    ],
  },
  {
    id: 'flow-4',
    sourceRef: 'task-ai-ocr',
    targetRef: 'task-ocr-review',
    points: [
      { x: 744, y: 315 },
      { x: 750, y: 315 },
      { x: 750, y: 189 },
      { x: 758, y: 189 },
    ],
  },
  {
    id: 'flow-5',
    sourceRef: 'task-ocr-review',
    targetRef: 'gw-parallel-fork',
    points: [
      { x: 886, y: 189 },
      { x: 950, y: 189 },
      { x: 950, y: 293 },
    ],
  },
  {
    id: 'flow-6',
    sourceRef: 'gw-parallel-fork',
    targetRef: 'task-dvs-aml',
    label: 'KYC / AML',
    labelPos: { x: 960, y: 428 },
    points: [
      { x: 950, y: 337 },
      { x: 950, y: 441 },
      { x: 1018, y: 441 },
    ],
  },
  {
    id: 'flow-7',
    sourceRef: 'gw-parallel-fork',
    targetRef: 'task-bureau',
    label: 'Bureau',
    labelPos: { x: 960, y: 554 },
    points: [
      { x: 950, y: 337 },
      { x: 950, y: 567 },
      { x: 1018, y: 567 },
    ],
  },
  {
    id: 'flow-8',
    sourceRef: 'task-dvs-aml',
    targetRef: 'task-avm-order',
    points: [
      { x: 1146, y: 441 },
      { x: 1170, y: 441 },
    ],
  },
  {
    id: 'flow-9',
    sourceRef: 'task-avm-order',
    targetRef: 'gw-val-check',
    points: [
      { x: 1298, y: 441 },
      { x: 1326, y: 441 },
    ],
  },
  {
    id: 'flow-10',
    sourceRef: 'gw-val-check',
    targetRef: 'task-panel-val',
    label: 'No / >80%',
    labelPos: { x: 1368, y: 406 },
    points: [
      { x: 1370, y: 441 },
      { x: 1408, y: 441 },
    ],
  },
  {
    id: 'flow-11',
    sourceRef: 'gw-val-check',
    targetRef: 'task-copilot-memo',
    label: 'Yes',
    labelPos: { x: 1336, y: 382 },
    points: [
      { x: 1348, y: 419 },
      { x: 1348, y: 345 },
    ],
  },
  {
    id: 'flow-12',
    sourceRef: 'task-panel-val',
    targetRef: 'task-copilot-memo',
    points: [
      { x: 1472, y: 411 },
      { x: 1472, y: 315 },
      { x: 1428, y: 315 },
    ],
  },
  {
    id: 'flow-13',
    sourceRef: 'task-bureau',
    targetRef: 'task-decision-engine',
    points: [
      { x: 1146, y: 567 },
      { x: 1170, y: 567 },
    ],
  },
  {
    id: 'flow-14',
    sourceRef: 'task-decision-engine',
    targetRef: 'task-copilot-memo',
    points: [
      { x: 1298, y: 567 },
      { x: 1312, y: 567 },
      { x: 1312, y: 345 },
    ],
  },
  {
    id: 'flow-15',
    sourceRef: 'task-copilot-memo',
    targetRef: 'task-credit-signoff',
    points: [
      { x: 1428, y: 300 },
      { x: 1554, y: 300 },
      { x: 1554, y: 537 },
    ],
  },
  {
    id: 'flow-16',
    sourceRef: 'task-credit-signoff',
    targetRef: 'gw-decision',
    points: [
      { x: 1596, y: 567 },
      { x: 1628, y: 567 },
    ],
  },
  {
    id: 'flow-adhoc-1',
    sourceRef: 'gw-decision',
    targetRef: 'task-adhoc-request',
    label: 'Info needed',
    labelPos: { x: 1658, y: 392 },
    isException: true,
    scenarios: ['adhoc_doc'],
    points: [
      { x: 1650, y: 545 },
      { x: 1650, y: 189 },
      { x: 1584, y: 189 },
    ],
  },
  {
    id: 'flow-adhoc-2',
    sourceRef: 'task-adhoc-request',
    targetRef: 'task-adhoc-upload',
    isException: true,
    scenarios: ['adhoc_doc'],
    points: [
      { x: 1456, y: 189 },
      { x: 1442, y: 189 },
      { x: 1442, y: 63 },
      { x: 1428, y: 63 },
    ],
  },
  {
    id: 'flow-adhoc-3',
    sourceRef: 'task-adhoc-upload',
    targetRef: 'task-copilot-memo',
    label: 'Re-index & review',
    labelPos: { x: 1266, y: 194 },
    isException: true,
    scenarios: ['adhoc_doc'],
    points: [
      { x: 1364, y: 93 },
      { x: 1364, y: 285 },
    ],
  },
  {
    id: 'flow-17',
    sourceRef: 'gw-decision',
    targetRef: 'task-decline-notice',
    label: 'Decline',
    labelPos: { x: 1680, y: 557 },
    isException: true,
    scenarios: ['declined'],
    points: [
      { x: 1672, y: 567 },
      { x: 1732, y: 567 },
    ],
  },
  {
    id: 'flow-17b',
    sourceRef: 'task-decline-notice',
    targetRef: 'ev-decline',
    isException: true,
    scenarios: ['declined'],
    points: [
      { x: 1860, y: 567 },
      { x: 1900, y: 567 },
    ],
  },
  {
    id: 'flow-18',
    sourceRef: 'gw-decision',
    targetRef: 'gw-sign-method',
    label: 'Approved',
    labelPos: { x: 1662, y: 610 },
    scenarios: ['happy', 'fast_refi', 'wet_sign'],
    points: [
      { x: 1650, y: 589 },
      { x: 1650, y: 616 },
      { x: 1964, y: 616 },
      { x: 1964, y: 110 },
      { x: 1918, y: 110 },
      { x: 1918, y: 85 },
    ],
  },
  {
    id: 'flow-sign-esign',
    sourceRef: 'gw-sign-method',
    targetRef: 'task-offer-esign',
    label: 'e-Sign',
    labelPos: { x: 1948, y: 53 },
    scenarios: ['happy', 'fast_refi'],
    points: [
      { x: 1940, y: 63 },
      { x: 2004, y: 63 },
    ],
  },
  {
    id: 'flow-sign-wet',
    sourceRef: 'gw-sign-method',
    targetRef: 'task-wet-sign-dispatch',
    label: 'Wet-Sign / Post',
    labelPos: { x: 2042, y: 12 },
    isException: true,
    scenarios: ['wet_sign'],
    points: [
      { x: 1918, y: 41 },
      { x: 1918, y: 16 },
      { x: 2244, y: 16 },
      { x: 2244, y: 33 },
    ],
  },
  {
    id: 'flow-wet-1',
    sourceRef: 'task-wet-sign-dispatch',
    targetRef: 'task-wet-sign-qc',
    label: 'Returned',
    labelPos: { x: 2310, y: 53 },
    isException: true,
    scenarios: ['wet_sign'],
    points: [
      { x: 2308, y: 63 },
      { x: 2356, y: 63 },
    ],
  },
  {
    id: 'flow-wet-2',
    sourceRef: 'task-wet-sign-qc',
    targetRef: 'gw-wet-qc',
    isException: true,
    scenarios: ['wet_sign'],
    points: [
      { x: 2484, y: 63 },
      { x: 2524, y: 63 },
    ],
  },
  {
    id: 'flow-wet-defect',
    sourceRef: 'gw-wet-qc',
    targetRef: 'task-wet-sign-dispatch',
    label: 'Defect / Re-Issue',
    labelPos: { x: 2368, y: 12 },
    isException: true,
    scenarios: ['wet_sign'],
    points: [
      { x: 2546, y: 41 },
      { x: 2546, y: 16 },
      { x: 2272, y: 16 },
      { x: 2272, y: 33 },
    ],
  },
  {
    id: 'flow-wet-pass',
    sourceRef: 'gw-wet-qc',
    targetRef: 'gw-rate-lock',
    label: 'QC Passed · S.1',
    labelPos: { x: 2290, y: 128 },
    isException: true,
    scenarios: ['wet_sign'],
    points: [
      { x: 2546, y: 85 },
      { x: 2546, y: 134 },
      { x: 2078, y: 134 },
      { x: 2078, y: 173 },
    ],
  },
  {
    id: 'flow-19a',
    sourceRef: 'task-offer-esign',
    targetRef: 'gw-rate-lock',
    label: 'e-Signed · CO.7',
    labelPos: { x: 2076, y: 132 },
    scenarios: ['happy', 'fast_refi', 'rate_lock', 'modify', 'close'],
    points: [
      { x: 2068, y: 93 },
      { x: 2068, y: 167 },
    ],
  },
  {
    id: 'flow-19b',
    sourceRef: 'gw-rate-lock',
    targetRef: 'task-core-provision',
    label: 'No / Variable',
    labelPos: { x: 2076, y: 322 },
    scenarios: ['happy', 'fast_refi', 'wet_sign', 'modify', 'close'],
    points: [
      { x: 2068, y: 211 },
      { x: 2068, y: 663 },
    ],
  },
  {
    id: 'flow-lock-1',
    sourceRef: 'gw-rate-lock',
    targetRef: 'task-rate-lock',
    label: 'Fixed + Lock',
    labelPos: { x: 2096, y: 178 },
    isException: true,
    scenarios: ['rate_lock'],
    points: [
      { x: 2090, y: 189 },
      { x: 2170, y: 189 },
    ],
  },
  {
    id: 'flow-lock-2',
    sourceRef: 'task-rate-lock',
    targetRef: 'gw-lock-expiry',
    isException: true,
    scenarios: ['rate_lock'],
    points: [
      { x: 2298, y: 189 },
      { x: 2354, y: 189 },
    ],
  },
  {
    id: 'flow-lock-3',
    sourceRef: 'gw-lock-expiry',
    targetRef: 'task-rtgs-disburse',
    label: 'Valid (≤90d)',
    labelPos: { x: 2436, y: 178 },
    isException: true,
    scenarios: ['rate_lock'],
    points: [
      { x: 2398, y: 189 },
      { x: 2566, y: 189 },
      { x: 2566, y: 663 },
    ],
  },
  {
    id: 'flow-lock-exp',
    sourceRef: 'gw-lock-expiry',
    targetRef: 'task-rate-lock-renew',
    label: 'Expired',
    labelPos: { x: 2384, y: 252 },
    isException: true,
    scenarios: ['rate_lock'],
    points: [
      { x: 2376, y: 211 },
      { x: 2376, y: 285 },
    ],
  },
  {
    id: 'flow-lock-renew',
    sourceRef: 'task-rate-lock-renew',
    targetRef: 'task-rate-lock',
    label: 'Re-lock',
    labelPos: { x: 2242, y: 304 },
    isException: true,
    scenarios: ['rate_lock'],
    points: [
      { x: 2312, y: 315 },
      { x: 2234, y: 315 },
      { x: 2234, y: 219 },
    ],
  },
  {
    id: 'flow-20',
    sourceRef: 'task-core-provision',
    targetRef: 'gw-fulfill-type',
    scenarios: ['happy', 'fast_refi', 'wet_sign'],
    points: [
      { x: 2132, y: 693 },
      { x: 2178, y: 693 },
    ],
  },
  {
    id: 'flow-refi-1',
    sourceRef: 'gw-fulfill-type',
    targetRef: 'task-fast-refi',
    label: 'Fast Refi',
    labelPos: { x: 2208, y: 515 },
    isException: true,
    scenarios: ['fast_refi'],
    points: [
      { x: 2200, y: 671 },
      { x: 2200, y: 441 },
      { x: 2292, y: 441 },
    ],
  },
  {
    id: 'flow-refi-2',
    sourceRef: 'task-fast-refi',
    targetRef: 'task-rtgs-disburse',
    label: 'Payout & title OK',
    labelPos: { x: 2436, y: 432 },
    isException: true,
    scenarios: ['fast_refi'],
    points: [
      { x: 2420, y: 441 },
      { x: 2536, y: 441 },
      { x: 2536, y: 663 },
    ],
  },
  {
    id: 'flow-20b',
    sourceRef: 'gw-fulfill-type',
    targetRef: 'task-pexa-ws',
    label: 'Standard',
    labelPos: { x: 2232, y: 682 },
    scenarios: ['happy', 'wet_sign'],
    points: [
      { x: 2222, y: 693 },
      { x: 2292, y: 693 },
    ],
  },
  {
    id: 'flow-21',
    sourceRef: 'task-pexa-ws',
    targetRef: 'task-rtgs-disburse',
    scenarios: ['happy', 'wet_sign'],
    points: [
      { x: 2420, y: 693 },
      { x: 2472, y: 693 },
    ],
  },
  {
    id: 'flow-22',
    sourceRef: 'task-rtgs-disburse',
    targetRef: 'gw-lifecycle',
    scenarios: ['happy', 'fast_refi', 'wet_sign', 'modify', 'close'],
    points: [
      { x: 2600, y: 693 },
      { x: 2642, y: 693 },
    ],
  },
  {
    id: 'flow-23',
    sourceRef: 'gw-lifecycle',
    targetRef: 'ev-end',
    label: 'Active',
    labelPos: { x: 2694, y: 682 },
    scenarios: ['happy', 'fast_refi'],
    points: [
      { x: 2686, y: 693 },
      { x: 2738, y: 693 },
    ],
  },
  // MODIFY HOME LOAN FLOWS
  {
    id: 'flow-mod-1',
    sourceRef: 'gw-lifecycle',
    targetRef: 'task-modify-request',
    label: 'Modify / Name',
    labelPos: { x: 2672, y: 120 },
    scenarios: ['modify', 'name_change'],
    points: [
      { x: 2664, y: 671 },
      { x: 2664, y: 63 },
      { x: 2840, y: 63 },
    ],
  },
  {
    id: 'flow-mod-2',
    sourceRef: 'task-modify-request',
    targetRef: 'gw-modify-type',
    scenarios: ['modify', 'name_change'],
    points: [
      { x: 2968, y: 63 },
      { x: 3005, y: 63 },
      { x: 3005, y: 189 },
      { x: 3042, y: 189 },
    ],
  },
  {
    id: 'flow-mod-3a',
    sourceRef: 'gw-modify-type',
    targetRef: 'task-modify-esign',
    label: 'No (rate / split)',
    labelPos: { x: 3090, y: 178 },
    scenarios: ['modify'],
    points: [
      { x: 3086, y: 189 },
      { x: 3168, y: 189 },
      { x: 3168, y: 63 },
      { x: 3206, y: 63 },
    ],
  },
  {
    id: 'flow-mod-3b',
    sourceRef: 'gw-modify-type',
    targetRef: 'task-modify-assess',
    label: 'Yes (top-up)',
    labelPos: { x: 3072, y: 252 },
    isException: true,
    scenarios: ['modify'],
    points: [
      { x: 3064, y: 211 },
      { x: 3064, y: 285 },
    ],
  },
  {
    id: 'flow-mod-4',
    sourceRef: 'task-modify-assess',
    targetRef: 'task-modify-esign',
    label: 'Approved',
    labelPos: { x: 3180, y: 305 },
    isException: true,
    scenarios: ['modify'],
    points: [
      { x: 3128, y: 315 },
      { x: 3270, y: 315 },
      { x: 3270, y: 93 },
    ],
  },
  {
    id: 'flow-mod-5',
    sourceRef: 'task-modify-esign',
    targetRef: 'task-modify-apply',
    scenarios: ['modify'],
    points: [
      { x: 3334, y: 63 },
      { x: 3364, y: 63 },
      { x: 3364, y: 189 },
      { x: 3392, y: 189 },
    ],
  },
  {
    id: 'flow-mod-6',
    sourceRef: 'task-modify-apply',
    targetRef: 'ev-modified',
    scenarios: ['modify', 'name_change'],
    points: [
      { x: 3520, y: 189 },
      { x: 3600, y: 189 },
    ],
  },
  // CHANGE OF NAME FLOWS (AU BDM / DVS VOI / OPTIONAL PEXA LAND TITLE)
  {
    id: 'flow-name-1',
    sourceRef: 'gw-modify-type',
    targetRef: 'task-name-voi',
    label: 'Change of Name',
    labelPos: { x: 2912, y: 224 },
    scenarios: ['name_change'],
    points: [
      { x: 3064, y: 211 },
      { x: 3064, y: 232 },
      { x: 2904, y: 232 },
      { x: 2904, y: 411 },
    ],
  },
  {
    id: 'flow-name-2',
    sourceRef: 'task-name-voi',
    targetRef: 'gw-name-title',
    scenarios: ['name_change'],
    points: [
      { x: 2968, y: 441 },
      { x: 3016, y: 441 },
    ],
  },
  {
    id: 'flow-name-3a',
    sourceRef: 'gw-name-title',
    targetRef: 'task-name-title-pexa',
    label: 'Yes (PEXA)',
    labelPos: { x: 3064, y: 432 },
    scenarios: ['name_change'],
    points: [
      { x: 3060, y: 441 },
      { x: 3112, y: 441 },
    ],
  },
  {
    id: 'flow-name-3b',
    sourceRef: 'gw-name-title',
    targetRef: 'task-modify-apply',
    label: 'No (Bank Only)',
    labelPos: { x: 3044, y: 368 },
    scenarios: ['name_change'],
    points: [
      { x: 3038, y: 419 },
      { x: 3038, y: 376 },
      { x: 3456, y: 376 },
      { x: 3456, y: 219 },
    ],
  },
  {
    id: 'flow-name-4',
    sourceRef: 'task-name-title-pexa',
    targetRef: 'task-modify-apply',
    label: 'Title lodged',
    labelPos: { x: 3200, y: 368 },
    scenarios: ['name_change'],
    points: [
      { x: 3176, y: 411 },
      { x: 3176, y: 376 },
      { x: 3456, y: 376 },
      { x: 3456, y: 219 },
    ],
  },
  // CLOSE HOME LOAN FLOWS
  {
    id: 'flow-close-1',
    sourceRef: 'gw-lifecycle',
    targetRef: 'task-close-request',
    label: 'Close / Payout',
    labelPos: { x: 2690, y: 734 },
    scenarios: ['close'],
    points: [
      { x: 2664, y: 715 },
      { x: 2664, y: 740 },
      { x: 2816, y: 740 },
      { x: 2816, y: 693 },
      { x: 2840, y: 693 },
    ],
  },
  {
    id: 'flow-close-2',
    sourceRef: 'task-close-request',
    targetRef: 'task-payout-quote',
    scenarios: ['close'],
    points: [
      { x: 2968, y: 693 },
      { x: 2984, y: 693 },
      { x: 2984, y: 567 },
      { x: 3000, y: 567 },
    ],
  },
  {
    id: 'flow-close-3',
    sourceRef: 'task-payout-quote',
    targetRef: 'gw-close-clear',
    scenarios: ['close'],
    points: [
      { x: 3128, y: 567 },
      { x: 3152, y: 567 },
      { x: 3152, y: 693 },
      { x: 3174, y: 693 },
    ],
  },
  {
    id: 'flow-close-requote',
    sourceRef: 'gw-close-clear',
    targetRef: 'task-payout-quote',
    label: 'Shortfall / Re-quote',
    labelPos: { x: 3140, y: 556 },
    isException: true,
    scenarios: ['close'],
    points: [
      { x: 3196, y: 671 },
      { x: 3196, y: 567 },
      { x: 3128, y: 567 },
    ],
  },
  {
    id: 'flow-close-4',
    sourceRef: 'gw-close-clear',
    targetRef: 'task-discharge-title',
    label: 'Cleared',
    labelPos: { x: 3220, y: 682 },
    scenarios: ['close'],
    points: [
      { x: 3218, y: 693 },
      { x: 3260, y: 693 },
      { x: 3260, y: 441 },
      { x: 3292, y: 441 },
    ],
  },
  {
    id: 'flow-close-5',
    sourceRef: 'task-discharge-title',
    targetRef: 'task-close-accounts',
    label: 'Title released',
    labelPos: { x: 3428, y: 432 },
    scenarios: ['close'],
    points: [
      { x: 3420, y: 441 },
      { x: 3516, y: 441 },
      { x: 3516, y: 663 },
    ],
  },
  {
    id: 'flow-close-6',
    sourceRef: 'task-close-accounts',
    targetRef: 'ev-closed',
    scenarios: ['close'],
    points: [
      { x: 3580, y: 693 },
      { x: 3656, y: 693 },
    ],
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBpmnXmlTag(type: BpmnElementType): string {
  if (type === 'startEvent') return 'bpmn:startEvent';
  if (type === 'endEvent') return 'bpmn:endEvent';
  if (type === 'userTask') return 'bpmn:userTask';
  if (type === 'serviceTask') return 'bpmn:serviceTask';
  if (type === 'businessRuleTask') return 'bpmn:businessRuleTask';
  if (type === 'exclusiveGateway') return 'bpmn:exclusiveGateway';
  return 'bpmn:parallelGateway';
}

/**
 * Generates standards-compliant BPMN 2.0 XML with BPMN-DI diagram layout coordinates
 * compatible with Camunda Modeler, Signavio, Bizagi, and draw.io.
 */
export function generateBpmnXml(): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"',
    '                  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"',
    '                  xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"',
    '                  xmlns:di="http://www.omg.org/spec/DD/20100524/DI"',
    '                  id="Definitions_EricHomeLoan"',
    '                  targetNamespace="https://erictruong1511.github.io/Home-Loan-v2/bpmn">',
    '  <bpmn:collaboration id="Collaboration_EricHome">',
    '    <bpmn:participant id="Participant_EricHome" name="Eric Home — Australian Home Loan Origination (BIAN 9.0 Aligned)" processRef="Process_HomeLoanOrigination" />',
    '  </bpmn:collaboration>',
    '  <bpmn:process id="Process_HomeLoanOrigination" name="AU Home Loan Origination &amp; Fulfillment" isExecutable="false">',
    '    <bpmn:laneSet id="LaneSet_Main">',
  ];

  for (const lane of BPMN_LANES) {
    lines.push(`      <bpmn:lane id="${lane.id}" name="${escapeXml(lane.name)}">`);
    for (const node of BPMN_NODES.filter((n) => n.laneId === lane.id)) {
      lines.push(`        <bpmn:flowNodeRef>${node.id}</bpmn:flowNodeRef>`);
    }
    lines.push('      </bpmn:lane>');
  }

  lines.push('    </bpmn:laneSet>');

  for (const node of BPMN_NODES) {
    const tag = getBpmnXmlTag(node.type);
    const incoming = BPMN_EDGES.filter((e) => e.targetRef === node.id).map((e) => e.id);
    const outgoing = BPMN_EDGES.filter((e) => e.sourceRef === node.id).map((e) => e.id);
    const doc = `${node.description} | BIAN 9.0: ${node.bianDomain} | Caps: ${node.capabilities.join(', ')} | Compliance: ${node.compliance.join(', ')} | SLA: ${node.slaTarget}`;

    lines.push(`    <${tag} id="${node.id}" name="${escapeXml(node.name)}">`);
    lines.push(`      <bpmn:documentation>${escapeXml(doc)}</bpmn:documentation>`);
    for (const inc of incoming) lines.push(`      <bpmn:incoming>${inc}</bpmn:incoming>`);
    for (const out of outgoing) lines.push(`      <bpmn:outgoing>${out}</bpmn:outgoing>`);
    lines.push(`    </${tag}>`);
  }

  for (const edge of BPMN_EDGES) {
    const nameAttr = edge.label ? ` name="${escapeXml(edge.label)}"` : '';
    lines.push(
      `    <bpmn:sequenceFlow id="${edge.id}"${nameAttr} sourceRef="${edge.sourceRef}" targetRef="${edge.targetRef}" />`
    );
  }

  lines.push('  </bpmn:process>');
  lines.push('  <bpmndi:BPMNDiagram id="BPMNDiagram_EricHome">');
  lines.push('    <bpmndi:BPMNPlane id="BPMNPlane_EricHome" bpmnElement="Collaboration_EricHome">');
  lines.push('      <bpmndi:BPMNShape id="Participant_EricHome_di" bpmnElement="Participant_EricHome" isHorizontal="true">');
  lines.push(`        <dc:Bounds x="0" y="0" width="${BPMN_CANVAS_W}" height="${BPMN_CANVAS_H}" />`);
  lines.push('      </bpmndi:BPMNShape>');

  for (const lane of BPMN_LANES) {
    lines.push(`      <bpmndi:BPMNShape id="${lane.id}_di" bpmnElement="${lane.id}" isHorizontal="true">`);
    lines.push(
      `        <dc:Bounds x="30" y="${lane.index * BPMN_LANE_H}" width="${BPMN_CANVAS_W - 30}" height="${BPMN_LANE_H}" />`
    );
    lines.push('      </bpmndi:BPMNShape>');
  }

  for (const node of BPMN_NODES) {
    lines.push(`      <bpmndi:BPMNShape id="${node.id}_di" bpmnElement="${node.id}">`);
    lines.push(
      `        <dc:Bounds x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" />`
    );
    lines.push('      </bpmndi:BPMNShape>');
  }

  for (const edge of BPMN_EDGES) {
    lines.push(`      <bpmndi:BPMNEdge id="${edge.id}_di" bpmnElement="${edge.id}">`);
    for (const pt of edge.points) {
      lines.push(`        <di:waypoint x="${pt.x}" y="${pt.y}" />`);
    }
    lines.push('      </bpmndi:BPMNEdge>');
  }

  lines.push('    </bpmndi:BPMNPlane>');
  lines.push('  </bpmndi:BPMNDiagram>');
  lines.push('</bpmn:definitions>');

  return lines.join('\n');
}

export function generateBpmnMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — BPMN 2.0 Loan Process',
    '',
    '> 6-lane end-to-end home loan workflow aligned with **BIAN 9.0**. Importable XML: [`eric-home-loan-process.bpmn`](./eric-home-loan-process.bpmn).',
    '',
    '## Lanes (6)',
    '',
    '| # | Role / System | Focus |',
    '| :---: | :--- | :--- |',
  ];

  for (const lane of BPMN_LANES) {
    lines.push(`| ${lane.index + 1} | **${lane.name}** | ${lane.subtitle} |`);
  }

  lines.push('', '## Steps by Stage', '');
  lines.push('| Stage | Step | Lane | Path | BIAN 9.0 | SLA |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');

  for (const node of BPMN_NODES) {
    const laneName = BPMN_LANES.find((l) => l.id === node.laneId)?.name ?? node.laneId;
    const pathLabel = node.scenarios
      ? node.scenarios
          .map((s) => BPMN_SCENARIO_META.find((m) => m.id === s)?.label ?? s)
          .join(', ')
      : 'All paths';
    lines.push(`| ${node.stage} | **${node.name}** (\`${node.id}\`) | ${laneName} | ${pathLabel} | ${node.bianDomain} | ${node.slaTarget} |`);
  }

  lines.push('', '## Edge Cases Covered', '');
  lines.push('- **Declined (`gw-decision` → `task-decline-notice` → `ev-decline`):** Issues compliant adverse-action letter (`A.9`) with IDR and free AFCA dispute rights via SMS/email (`CO.7`), locked in 7-year audit log (`CO.11`). Zero AML/SMR tipping-off.');
  lines.push('- **Request Ad-hoc Document (`gw-decision` → `task-adhoc-request` → `task-adhoc-upload` → `task-copilot-memo`):** Sends targeted missing-doc request (`CO.4`) and customer/broker alert (`CO.7`), collects upload (`CO.1`), re-indexes to SRE (`A.18`), and loops back into Credit Copilot review.');
  lines.push('- **Wet-Sign / Print & Sign Delivery (`gw-sign-method` → `task-wet-sign-dispatch` → `task-wet-sign-qc` → `gw-wet-qc` → `gw-rate-lock`):** Captures customer document delivery preference at application (`A.10`: Digital e-Sign under ETA 1999 vs. Wet-Sign Express Post / Self-Print / Branch pickup at `$0` bank fee per `FEE-08`, plus mandatory AU wet-ink rules for Guarantor ILA Deed `SIGN-05` / POA / residual state paper mortgages). Dispatches A4 pack & Witnessing Guide (`OB-12`, strictly honouring DFV Safe Mode `REG-12` safe postal addresses), validates wet-ink borrower & independent adult witness signatures (`S.1`), loops defective packs back via `CO.4 / CO.7` re-issue (`PP-19`), and seals certified scans to 7-year WORM storage.');
  lines.push('- **Fast Refinance (`gw-fulfill-type` → `task-fast-refi` → `task-rtgs-disburse`):** Uses title insurance and payout undertaking to bypass purchase contract and stamp duty wait (`S.6`, `S.9`, `CO.7`, 5–10 bus. days) while outgoing bank discharge completes in parallel.');
  lines.push('- **Rate Lock (`gw-rate-lock` → `task-rate-lock` → `gw-lock-expiry` → `task-rtgs-disburse`):** Locks fixed interest rates for 90 days under Eric Home canonical policy (`FEE-03` / `SIGN-06` / `OB-05`: non-refundable 0.15% of fixed split rounded to nearest $10 deducted at drawdown, lower-of locked vs. settlement-day fixed rate, signed Contract of Sale required; optional flat-fee benchmark toggle in prototype) (`A.7`, `A.9`, `CO.7`, `CO.11`). Delays beyond Day 90 trigger an alert and re-lock / prevailing-rate choice (`task-rate-lock-renew`).');
  lines.push('- **Modify Home Loan (`gw-lifecycle` → `task-modify-request` → `gw-modify-type` → `task-modify-esign` → `task-modify-apply` → `ev-modified`):** Simple rate/offset switches, 1–5 yr refixes, and self-serve splits (≤ 2 borrowers; $50 switch fee benchmark on digital-only loans) go straight to variation e-Sign & **48-hour joint co-borrower digital consent** (`A.9`, `S.1`, `CO.7`, auto-expires if not approved by all owners within 48h); top-ups, IO switches, > 2 borrowers, or security changes route through `task-modify-assess` (`AV.10`, `AV.14`, `CO.4`, `CO.9`) first. NCC s.72 hardship variations (`REG-25`, `REG-28`) carry a 21-day SLA and FHI protection.');
  lines.push('- **Change of Name (`gw-lifecycle` → `task-modify-request` → `gw-modify-type` → `task-name-voi` → `gw-name-title` → [`task-name-title-pexa`] → `task-modify-apply` → `ev-modified`):** Supports standard Australian borrower legal name changes (Marriage, Divorce / Birth Name, Registered BDM Change of Name, or DFV / Safety). Verifies official State/Territory BDM Certificate (`DOC-25`; ceremonial church/celebrant certs rejected) + DVS & ARNECC biometric VOI (`AV.1`, `AV.12`, `AV.13`, `SIGN-11`). Individual updates require zero co-borrower approval and strictly honour DFV Safe Mode (`REG-12`). Optional PEXA *Change of Name on Title* dealing + Consent of Mortgagee (`S.6`, `S.9`, `REG-19`) carries $0 bank admin fee (`FEE-07`) plus statutory state Land Registry pass-through; bank/loan/offset/CCR updates complete in 1–2 bus. days and issue confirmation letter `OB-11` (Privacy Act APP 13). Pre-settlement name mismatches (e.g. maiden vs. married name on Contract of Sale vs. ID) are also handled in `task-dvs-aml` via `DOC-25`.');
  lines.push('- **Close Home Loan (`gw-lifecycle` → `task-close-request` → `task-payout-quote` → `gw-close-clear` → `task-discharge-title` → `task-close-accounts` → `ev-closed`):** Calculates payout, $350 standard mortgage discharge fee / OFI buffer, & fixed break costs / ERA (above $10,000/yr extra repayments, `A.7`, `A.9`), loops back on shortfalls/expired quotes, lodges mortgage discharge (`S.6`, `S.9`, `REG-26`, ≤10 bus. days), closes offsets/direct debits (`S.7`), sends final confirmation (`CO.7`), and seals the 7-year archive (`CO.11`).');

  lines.push('', '## Key Rules', '');
  lines.push('- **Parallel checks (`gw-parallel-fork`):** Runs KYC/AML, Equifax CCR, and AVM + CPG 229 climate screening (`REG-24`) together.');
  lines.push('- **Valuation check (`gw-val-check`):** Sends >80% LVR or low-confidence deals to panel valuation.');
  lines.push('- **Human-in-the-loop AI & ADM (`REG-22`, `REG-27`):** AI OCR and Credit Copilot always pass human review, with APP 1.7–1.9 automated-decision disclosure.');
  lines.push('- **Pre-settlement insurance & scam protection (`REG-24`, `REG-29`, `REG-30`):** Missing Certificate of Insurance in `task-pexa-ws` triggers a `CO.4` ad-hoc doc request + `CO.7` alert; `task-rtgs-disburse` enforces Confirmation of Payee (CoP) and SPF scam-hold checks prior to funds release and supports 5-stage Construction Progress Payments (`S.2`).');

  lines.push(formatRevisionMarkdown('bpmn'));
  return lines.join('\n');
}
