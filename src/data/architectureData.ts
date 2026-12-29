import { formatRevisionMarkdown } from './revisionHistory';

export type BianBusinessArea =
  | 'Sales and Service'
  | 'Reference Data'
  | 'Operations and Execution'
  | 'Risk and Compliance'
  | 'Business Support';

export type BianFunctionalPattern =
  | 'Fulfill'
  | 'Evaluate'
  | 'Assess'
  | 'Track'
  | 'Operate'
  | 'Direct'
  | 'Register'
  | 'Catalog'
  | 'Administer'
  | 'Process'
  | 'Manage';

export type BianActionTerm =
  | 'Initiate'
  | 'Evaluate'
  | 'Retrieve'
  | 'Update'
  | 'Request'
  | 'Control'
  | 'Exchange'
  | 'Notify';

export interface BianNodeRef {
  businessArea: BianBusinessArea;
  businessDomain: string;
  serviceDomains: string[];
  controlRecord: string;
  functionalPattern: BianFunctionalPattern;
  semanticApi: string;
  restUriTemplate: string;
}

export interface BianServiceDomainMapping {
  id: string;
  businessArea: BianBusinessArea;
  businessDomain: string;
  serviceDomain: string;
  controlRecord: string;
  functionalPattern: BianFunctionalPattern;
  actionTerm: BianActionTerm;
  httpMethod: 'POST' | 'GET' | 'PUT' | 'ASYNC';
  semanticApi: string;
  restUriTemplate: string;
  behaviorQualifiers: string[];
  reuseScope: 'Enterprise-wide' | 'Multi-product Lending' | 'Mortgage-specific';
  mappedComponents: string[];
  mappedCapabilities: string[];
  auAlignment: string;
  roleInEricHome: string;
  versionNote?: string;
}

export interface BianApiActionGuide {
  actionTerm: BianActionTerm;
  category: 'Instantiation' | 'Invocation' | 'Reporting';
  httpMethod: 'POST' | 'GET' | 'PUT' | 'ASYNC (Webhook/Kafka)';
  cqrsRole: string;
  ericHomeExample: string;
}

export interface BianConformanceCheck {
  id: string;
  principle: string;
  status: 'Aligned' | 'Action for Prod';
  assessment: string;
  reusabilityImpact: string;
}

export interface ArchitectureNode {
  id: string;
  layer: 'Channels' | 'Edge & API' | 'Orchestration & AI' | 'External AU Integrations' | 'Core & Data' | 'Security & Governance';
  name: string;
  shortLabel: string;
  summary: string;
  responsibilities: string[];
  protocols: string;
  slaTarget: string;
  residency: string;
  fallback: string;
  connectsTo: string[];
  bianRef: BianNodeRef;
}

export interface SequenceStep {
  step: number;
  actorFrom: string;
  actorTo: string;
  action: string;
  protocol: string;
  complianceNote: string;
  bianOperation: string;
}

export interface SequenceFlow {
  id: 'cdr' | 'credit_avm' | 'doc_esign' | 'pexa';
  title: string;
  subtitle: string;
  steps: SequenceStep[];
}

export const BIAN_BUSINESS_AREAS: BianBusinessArea[] = [
  'Sales and Service',
  'Reference Data',
  'Operations and Execution',
  'Risk and Compliance',
  'Business Support',
];

export const ARCHITECTURE_LAYERS: ArchitectureNode['layer'][] = [
  'Channels',
  'Edge & API',
  'Orchestration & AI',
  'External AU Integrations',
  'Core & Data',
  'Security & Governance',
];

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  // Layer 1: Channels
  {
    id: 'ch-customer',
    layer: 'Channels',
    name: 'Customer Self-Serve Portal & Mobile Web',
    shortLabel: 'Customer Portal',
    summary: 'Direct digital workspace for borrowers across calculators, 4-step pre-approval with 30-day draft resume, A4 Sign Pack e-sign, and post-settlement self-serve.',
    responsibilities: [
      'Borrowing Power, Rates & Splits, and Offset calculators (E.6)',
      'Pre-approval intake, 30-day draft resume, e-Sign vs. Wet-Sign delivery capture (A.10) & A4 Customer Sign Pack (SIGN-01..11)',
      'Stage 5 self-serve hub: Redraw, 1–5yr Refix, Legal Change of Name (BDM/PEXA), 48h Co-Borrower Digital Consent & Construction Progress Payments',
    ],
    protocols: 'HTTPS / TLS 1.3 · Passkey / MFA OIDC · WCAG 2.1 AA',
    slaTarget: '99.95% availability · LCP ≤ 2.5s · INP ≤ 200ms',
    residency: 'Sydney (ap-southeast-2) active-active',
    fallback: 'Multi-AZ edge CDN with encrypted 30-day draft persistence',
    connectsTo: ['edge-gw'],
    bianRef: {
      businessArea: 'Sales and Service',
      businessDomain: 'Channel Specific / Cross Channel',
      serviceDomains: ['Customer Workbench', 'Party Authentication'],
      controlRecord: 'Customer Workbench Operating Session',
      functionalPattern: 'Operate',
      semanticApi: 'initiateCustomerWorkbenchSession',
      restUriTemplate: 'POST /customer-workbench/v9/{sd-id}/customer-workbench-operating-session/initiate',
    },
  },
  {
    id: 'ch-banker',
    layer: 'Channels',
    name: 'Banker Origination Portal',
    shortLabel: 'Banker Portal',
    summary: 'Assisted web workspace for retail bankers, lending specialists, and credit assessors across Capture, Verification, and Fulfillment.',
    responsibilities: [
      'CIS lookup, multi-security & split structuring',
      'Document upload review & Credit Copilot memo editing',
      'Verification queue, exception sign-off & PEXA tracking',
    ],
    protocols: 'HTTPS / TLS 1.3 · OIDC SSO (Entra ID / Okta)',
    slaTarget: '99.95% availability · < 2s p95 load',
    residency: 'Sydney (ap-southeast-2) active-active',
    fallback: 'Multi-AZ failover with read-only draft caching',
    connectsTo: ['edge-gw'],
    bianRef: {
      businessArea: 'Sales and Service',
      businessDomain: 'Channel Specific / Cross Channel',
      serviceDomains: ['eBranch Operations', 'Customer Workbench'],
      controlRecord: 'eBranch Operating Session',
      functionalPattern: 'Operate',
      semanticApi: 'initiateEBranchOperatingSession',
      restUriTemplate: 'POST /ebranch-operations/v9/{sd-id}/ebranch-operating-session/initiate',
    },
  },
  {
    id: 'ch-broker',
    layer: 'Channels',
    name: 'Broker Portal & Aggregator API',
    shortLabel: 'Broker / ApplyOnline',
    summary: 'Digital submission gateway for accredited Australian mortgage brokers and aggregator platforms.',
    responsibilities: [
      'LIXI 2.2 package ingestion and validation',
      'Best Interests Duty (RG 273) evidence checklist',
      'Real-time deal status & valuation webhooks',
    ],
    protocols: 'LIXI 2.2 XML/JSON · mTLS OAuth2 Client Credentials',
    slaTarget: '99.9% availability · < 3s submission ACK',
    residency: 'Sydney (ap-southeast-2)',
    fallback: 'Async dead-letter queue with automatic retry & alert',
    connectsTo: ['edge-gw'],
    bianRef: {
      businessArea: 'Sales and Service',
      businessDomain: 'Channel Specific / Cross Channel',
      serviceDomains: ['Financial Gateway', 'Party Authentication'],
      controlRecord: 'Financial Gateway Operating Session',
      functionalPattern: 'Operate',
      semanticApi: 'initiateFinancialGatewayMessage',
      restUriTemplate: 'POST /financial-gateway/v9/{sd-id}/financial-gateway-operating-session/initiate',
    },
  },

  // Layer 2: Edge & API
  {
    id: 'edge-gw',
    layer: 'Edge & API',
    name: 'API Gateway & Channel BFF',
    shortLabel: 'API Gateway / BFF',
    summary: 'Unified edge enforcing authentication, RBAC/ABAC delegated authority, rate limiting, WAF, and request schema validation.',
    responsibilities: [
      'JWT validation & broker accreditation scoping',
      'Versioned REST/JSON contracts & idempotency keys',
      'Correlation ID injection for APRA audit tracing',
    ],
    protocols: 'REST / JSON · OpenAPI 3.1 · WAF / DDoS Shield',
    slaTarget: '99.99% availability · < 150ms gateway overhead',
    residency: 'Sydney + Melbourne edge POPs',
    fallback: 'Circuit breaker per downstream adapter',
    connectsTo: ['orc-bpm', 'doc-capture', 'doc-gen', 'orc-ai', 'orc-decision'],
    bianRef: {
      businessArea: 'Sales and Service',
      businessDomain: 'Cross Channel',
      serviceDomains: ['Party Authentication', 'Transaction Authorization'],
      controlRecord: 'Party Authentication Assessment',
      functionalPattern: 'Evaluate',
      semanticApi: 'evaluatePartyAuthentication',
      restUriTemplate: 'POST /party-authentication/v9/{sd-id}/party-authentication-assessment/evaluate',
    },
  },

  // Layer 3: Orchestration & AI
  {
    id: 'orc-bpm',
    layer: 'Orchestration & AI',
    name: 'Loan Origination Orchestrator',
    shortLabel: 'Workflow Orchestrator',
    summary: 'State-machine engine managing the 6-stage lifecycle (Explore → Apply → Assess & Verify → Setup & Get; Manage/Close out of initial scope), parallel tasks, SLAs, and escalations.',
    responsibilities: [
      'Task routing across Credit, Valuations, Docs, e-Sign & Settlements',
      'Saga compensation for failed account provisioning or valuations',
      'Event publication to notification & reporting pipelines',
    ],
    protocols: 'Temporal / Camunda BPMN 2.0 · Kafka Event Bus',
    slaTarget: '99.95% availability · Zero lost state transitions',
    residency: 'Sydney (ap-southeast-2)',
    fallback: 'Durable event log replay & manual exception queue',
    connectsTo: ['doc-capture', 'doc-gen', 'ext-cdr', 'ext-val', 'ext-esign', 'ext-pexa', 'core-lms', 'core-audit'],
    bianRef: {
      businessArea: 'Sales and Service',
      businessDomain: 'Sales',
      serviceDomains: ['Customer Offer', 'Party Lifecycle Management'],
      controlRecord: 'Customer Offer Procedure',
      functionalPattern: 'Process',
      semanticApi: 'initiateCustomerOfferProcedure',
      restUriTemplate: 'POST /customer-offer/v9/{sd-id}/customer-offer-procedure/initiate',
    },
  },
  {
    id: 'orc-decision',
    layer: 'Orchestration & AI',
    name: 'Credit Decision & Pricing Engine',
    shortLabel: 'Decision & Pricing',
    summary: 'Versioned deterministic rules engine computing APRA serviceability (+3.0% buffer / +1.0% streamline refi, 5.75% floor), HEM floors, DTI >=6x 20% portfolio cap (excluding new builds & bridging) + hard >8x ceiling, stamp duty, LMI / 5% & 2% deposit schemes, and $10-rounded lower-rate Rate Lock.',
    responsibilities: [
      'APRA >=3% / +1% refi buffer, 5.75% floor & 20% DTI >=6x cap (new-build exempt)',
      'FY2025-26 AU tax, Medicare, HECS & 3.8% CC shading',
      '90-day Rate Lock (0.15% rounded $10, non-refundable, lower-of rate) & $350 discharge fee',
      'Rule versioning for 7-year NCCP decision reproducibility',
    ],
    protocols: 'gRPC / REST · DMN Decision Tables',
    slaTarget: '99.99% availability · < 250ms decision eval',
    residency: 'Sydney (ap-southeast-2)',
    fallback: 'Snapshot policy fallback & manual credit referral',
    connectsTo: ['ext-bureau', 'core-audit'],
    bianRef: {
      businessArea: 'Risk and Compliance',
      businessDomain: 'Credit Risk / Product Management',
      serviceDomains: ['Credit Management', 'Product Directory'],
      controlRecord: 'Credit Management Plan',
      functionalPattern: 'Evaluate',
      semanticApi: 'evaluateCreditManagementAssessment',
      restUriTemplate: 'POST /credit-management/v9/{sd-id}/credit-management-plan/evaluate',
    },
  },
  {
    id: 'doc-capture',
    layer: 'Orchestration & AI',
    name: 'Document Capture & Indexing Service',
    shortLabel: 'Doc Capture & Index',
    summary: 'Unified inbound intake (A.18, CO.1, CO.4) for customer, broker, and banker uploads with malware scanning, classification, metadata tagging, and SRE checklist matching.',
    responsibilities: [
      'Secure upload links for initial intake & ad-hoc requests (CO.4)',
      'Malware scan, PDF integrity check & doc-type indexing (A.18)',
      'Link verified artifacts to SRE dynamic checklists (C.2) & trigger OCR',
    ],
    protocols: 'REST Multipart / Pre-signed S3 · Kafka Events',
    slaTarget: '99.9% availability · < 2s upload & scan ACK',
    residency: 'Sydney (ap-southeast-2) · Malware sandbox in AU',
    fallback: 'Quarantine queue with manual ops review & re-upload prompt',
    connectsTo: ['orc-ai', 'core-docs', 'core-audit'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Custody, Collateral & Documents',
      serviceDomains: ['Document Services', 'Document Library'],
      controlRecord: 'Document Maintenance',
      functionalPattern: 'Operate',
      semanticApi: 'evaluateDocumentServicesVerification',
      restUriTemplate: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    },
  },
  {
    id: 'doc-gen',
    layer: 'Orchestration & AI',
    name: 'Document Generation & e-Sign Orchestrator',
    shortLabel: 'Doc Gen & e-Sign',
    summary: 'Outbound document assembly engine (A.9, S.1) generating compliant Letter of Offer, Loan Contract, Key Fact Sheet & notices for customer e-signing and executed archive.',
    responsibilities: [
      'Merge approved splits, rates & conditions into locked PDF packs (A.9)',
      'Route multi-party e-Sign envelopes & track signer completion status',
      'Retrieve executed contracts & audit certs (S.1) into WORM Vault',
    ],
    protocols: 'REST / JSON · Template Engine (HTML→PDF/A) · Webhooks',
    slaTarget: '99.9% availability · ≤ 2.5s PDF p95',
    residency: 'Sydney (ap-southeast-2) · AU KMS signing keys',
    fallback: 'Wet-ink PDF download pack with manual upload indexing',
    connectsTo: ['ext-esign', 'core-docs', 'core-audit'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Custody, Collateral & Documents',
      serviceDomains: ['Document Services', 'Correspondence'],
      controlRecord: 'Document Maintenance',
      functionalPattern: 'Operate',
      semanticApi: 'evaluateDocumentServicesVerification',
      restUriTemplate: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    },
  },
  {
    id: 'orc-ai',
    layer: 'Orchestration & AI',
    name: 'AI OCR & Credit Copilot Service',
    shortLabel: 'AI OCR & Copilot',
    summary: 'Server-side document intelligence (CO.12) extracting structured income/contract fields from captured docs and drafting Credit Memos with human-in-the-loop review.',
    responsibilities: [
      'Multimodal OCR extraction (e.g., gemini-4-hydrogen) with confidence scores',
      'Policy/rubric consistency checks (e.g., gemini-decision-2)',
      'Zero auto-decline without delegated human credit sign-off',
    ],
    protocols: 'HTTPS Private Endpoint · Async Extraction Queue',
    slaTarget: '99.5% availability · < 8s per payslip/NOA',
    residency: 'AU regional endpoint · Zero model training retention',
    fallback: 'Graceful fallback to manual document indexing queue',
    connectsTo: ['core-docs', 'core-audit'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Custody, Collateral & Documents',
      serviceDomains: ['Document Services', 'Credit Risk Models'],
      controlRecord: 'Document Maintenance',
      functionalPattern: 'Operate',
      semanticApi: 'evaluateDocumentServicesVerification',
      restUriTemplate: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    },
  },

  // Layer 4: External AU Integrations
  {
    id: 'ext-cdr',
    layer: 'External AU Integrations',
    name: 'CDR Open Banking & DVS/KYC Hub',
    shortLabel: 'CDR / DVS / AML',
    summary: 'Accredited Data Recipient gateway for 90-day bank feeds plus government DVS, biometric liveness verification, PEP/sanctions, and Tranche 2 beneficial ownership checks.',
    responsibilities: [
      'Consent lifecycle & instant revocation support',
      'Recurring salary & living expense categorisation (PAYG vs. Self-Employed/Trust doc checklists)',
      'DVS + biometric liveness ID verification & AML/CTF CDD',
    ],
    protocols: 'CDR FAPI 1.0 mTLS · REST / JSON',
    slaTarget: '99.5% vendor SLA · 90-day consent window',
    residency: 'Australia only (CDR Data Standards)',
    fallback: 'Manual payslip/statement upload via AI OCR path',
    connectsTo: ['orc-bpm', 'core-audit'],
    bianRef: {
      businessArea: 'Reference Data',
      businessDomain: 'Party',
      serviceDomains: ['Party Reference Data Directory', 'Party Lifecycle Management'],
      controlRecord: 'Party Reference Data Directory Entry',
      functionalPattern: 'Catalog',
      semanticApi: 'retrievePartyReferenceDataDirectory',
      restUriTemplate: 'GET /party-reference-data-directory/v9/{sd-id}/entry/{cr-id}/retrieve',
    },
  },
  {
    id: 'ext-bureau',
    layer: 'External AU Integrations',
    name: 'Credit Bureau & CCR Gateway',
    shortLabel: 'Equifax / CCR',
    summary: 'Integration adapter for Equifax/Illion/Experian bureau pulls, 24-month CCR conduct history, and automated liability reconciliation.',
    responsibilities: [
      'Hard/soft enquiry management with privacy consent',
      'Undisclosed credit card & BNPL obligation matching',
      'Credit score & adverse default flagging',
    ],
    protocols: 'SOAP/XML & REST · mTLS VPN',
    slaTarget: '99.9% vendor SLA · < 3s response',
    residency: 'Australia (Credit Reporting Code)',
    fallback: 'Deferred retry queue + manual analyst review',
    connectsTo: ['orc-decision'],
    bianRef: {
      businessArea: 'Sales and Service',
      businessDomain: 'Customer Management',
      serviceDomains: ['Customer Credit Rating'],
      controlRecord: 'Customer Credit Rating State',
      functionalPattern: 'Assess',
      semanticApi: 'retrieveCustomerCreditRatingState',
      restUriTemplate: 'GET /customer-credit-rating/v9/{sd-id}/rating-state/{cr-id}/retrieve',
    },
  },
  {
    id: 'ext-val',
    layer: 'External AU Integrations',
    name: 'AVM, Title & Panel Valuation Hub',
    shortLabel: 'CoreLogic AVM / ValEx',
    summary: 'Property valuation cascade from CoreLogic AVM to desktop/kerbside/full panel valuer inspections and state land title searches.',
    responsibilities: [
      'Automated valuation rule routing based on LVR & confidence',
      'High-risk postcode & strata title verification',
      'Valuation report PDF storage & expiry tracking (90 days)',
    ],
    protocols: 'REST / JSON · Webhook Callbacks',
    slaTarget: 'AVM < 4s · Full panel 2–5 business days',
    residency: 'Australia',
    fallback: 'Auto-escalate from AVM timeout to panel valuer order',
    connectsTo: ['orc-bpm', 'core-docs'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Collateral Administration',
      serviceDomains: ['Collateral Asset Administration', 'Collateral Allocation Management'],
      controlRecord: 'Collateral Asset Administrative Plan',
      functionalPattern: 'Administer',
      semanticApi: 'requestCollateralAssetValuation',
      restUriTemplate: 'POST /collateral-asset-administration/v9/{sd-id}/plan/{cr-id}/valuation/request',
    },
  },
  {
    id: 'ext-pexa',
    layer: 'External AU Integrations',
    name: 'PEXA, LMI & State Revenue Gateway',
    shortLabel: 'PEXA / LMI / SRO',
    summary: 'Electronic conveyancing workspace integration, LMI insurer submission (Helia/QBE), and state revenue office stamp duty transfers.',
    responsibilities: [
      'PEXA workspace creation & conveyancer invite',
      'LMI policy clearance & Housing Australia Guarantee claim',
      'Settlement financial statement & RTGS disbursement sync',
    ],
    protocols: 'PEXA API (XML/JSON) · ISO 20022 / RTGS',
    slaTarget: '99.95% on settlement day',
    residency: 'Australia (ARNECC MPR compliant)',
    fallback: 'Manual solicitor direction & contingency desk',
    connectsTo: ['orc-bpm', 'core-lms'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Payments / Collateral Administration',
      serviceDomains: ['Payment Execution', 'Collateral Allocation Management'],
      controlRecord: 'Payment Execution Procedure',
      functionalPattern: 'Process',
      semanticApi: 'initiatePaymentExecutionProcedure',
      restUriTemplate: 'POST /payment-execution/v9/{sd-id}/payment-execution-procedure/initiate',
    },
  },
  {
    id: 'ext-esign',
    layer: 'External AU Integrations',
    name: 'e-Sign & Customer Notification Hub',
    shortLabel: 'e-Sign & Notifications',
    summary: 'External adapter for ETA 1999 digital signing (DocuSign / Adobe Sign) plus event-driven customer & broker alerts across SMS, Email, and In-App Push (CO.4, CO.7).',
    responsibilities: [
      'Deliver e-Sign envelopes with signer IDV/OTP & tamper-evident certificates',
      'Return signed PDFs & completion webhooks to Doc Gen & Vault (S.1)',
      'Auto-notify customers on Submit (A.1), Decision, Offer (A.9), Ad-hoc Doc (CO.4) & Settle (S.11)',
    ],
    protocols: 'OAuth2 REST / Webhooks · TLS 1.3 · SES Email · SMS · Push',
    slaTarget: '99.9% availability · < 10s alert & envelope dispatch',
    residency: 'Australia (DocuSign AU / SES ap-southeast-2)',
    fallback: 'Retry queue with downloadable wet-ink PDF & email fallback',
    connectsTo: ['doc-gen', 'doc-capture', 'core-docs'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Document & Correspondence',
      serviceDomains: ['Correspondence', 'Document Services'],
      controlRecord: 'Outbound Correspondence',
      functionalPattern: 'Operate',
      semanticApi: 'initiateOutboundCorrespondence',
      restUriTemplate: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    },
  },

  // Layer 5: Core & Data
  {
    id: 'core-lms',
    layer: 'Core & Data',
    name: 'Core Banking & Loan Servicing Platform',
    shortLabel: 'Core Banking / GL',
    summary: 'System of record for multi-split home loan facilities, linked 100% offset accounts, interest accrual, direct debits, and GL postings.',
    responsibilities: [
      'Provision BSB/account numbers per split tranche',
      'Daily offset interest calculation & redraw balance ledger',
      'Direct debit mandate & arrears/hardship event feeds',
    ],
    protocols: 'REST / ISO 20022 · Event Streaming',
    slaTarget: '99.99% availability · Strong consistency',
    residency: 'Sydney primary / Melbourne DR (CPS 230)',
    fallback: 'Idempotent provisioning queue & reconciliation job',
    connectsTo: ['core-audit'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Loans and Deposits',
      serviceDomains: ['Mortgage Loan', 'Current Account'],
      controlRecord: 'Mortgage Loan Arrangement',
      functionalPattern: 'Fulfill',
      semanticApi: 'initiateMortgageLoanArrangement',
      restUriTemplate: 'POST /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/initiate',
    },
  },
  {
    id: 'core-docs',
    layer: 'Core & Data',
    name: 'Encrypted Document Vault',
    shortLabel: 'Document Vault (KMS)',
    summary: 'WORM-enabled object store holding customer IDs, payslips, signed contracts, valuations, and lender insurance certificates.',
    responsibilities: [
      'AES-256 encryption with customer-managed KMS keys',
      '7-year statutory retention & automated legal holds',
      'Malware scanning on every uploaded artifact',
    ],
    protocols: 'S3-Compatible Object API · PrivateLink',
    slaTarget: '99.999999999% durability',
    residency: 'Sydney / Melbourne geo-replicated',
    fallback: 'Cross-region replica read-only recovery',
    connectsTo: ['core-audit'],
    bianRef: {
      businessArea: 'Operations and Execution',
      businessDomain: 'Custody, Collateral & Documents',
      serviceDomains: ['Document Library'],
      controlRecord: 'Document Library Entry',
      functionalPattern: 'Catalog',
      semanticApi: 'registerDocumentLibraryEntry',
      restUriTemplate: 'POST /document-library/v9/{sd-id}/document-library-entry/register',
    },
  },
  {
    id: 'core-audit',
    layer: 'Core & Data',
    name: 'Immutable Audit & APRA Reporting Store',
    shortLabel: 'Audit & APRA Lake',
    summary: 'Append-only compliance ledger powering NCCP decision replay, ASIC complaints evidence, DTI >=6x cap tracking, and APRA ARS 223/230 returns.',
    responsibilities: [
      'Capture exact inputs, rule version, AI prompt/output & human override',
      'Real-time portfolio DTI >=6x & LVR >90% dashboard feeds',
      '7-year immutable retention with cryptographic checksums',
    ],
    protocols: 'CDC Stream · Parquet / SQL Warehouse',
    slaTarget: '99.95% · RTO ≤ 15 min · RPO ≤ 5 min',
    residency: 'Australia only (APRA CPS 234)',
    fallback: 'Buffered append log with zero silent drops',
    connectsTo: [],
    bianRef: {
      businessArea: 'Risk and Compliance',
      businessDomain: 'Regulations and Compliance',
      serviceDomains: ['Regulatory Compliance', 'Financial Compliance'],
      controlRecord: 'Regulatory Compliance Assessment',
      functionalPattern: 'Assess',
      semanticApi: 'recordRegulatoryComplianceAssessment',
      restUriTemplate: 'POST /regulatory-compliance/v9/{sd-id}/compliance-assessment/evaluate',
    },
  },

  // Layer 6: Security & Governance
  {
    id: 'sec-iam',
    layer: 'Security & Governance',
    name: 'Zero-Trust IAM, CPS 234 & Observability',
    shortLabel: 'IAM / KMS / SIEM',
    summary: 'Cross-cutting security plane managing delegated lending authority, secrets, PII redaction, SIEM alerting, and OpenTelemetry tracing.',
    responsibilities: [
      'MFA, RBAC/ABAC & Just-in-Time credit override privileges',
      'PII/TFN masking prior to logs, analytics & AI services',
      'CPS 234 72-hr incident notification & OpenTelemetry SLOs',
    ],
    protocols: 'OIDC · mTLS · SIEM / OpenTelemetry',
    slaTarget: '99.99% control plane uptime',
    residency: 'Australia sovereign SOC',
    fallback: 'Fail-closed authorization policy',
    connectsTo: ['edge-gw', 'orc-bpm', 'orc-ai'],
    bianRef: {
      businessArea: 'Risk and Compliance',
      businessDomain: 'Fraud Management / Business Support',
      serviceDomains: ['Fraud Evaluation', 'Party Authentication'],
      controlRecord: 'Fraud Evaluation Assessment',
      functionalPattern: 'Evaluate',
      semanticApi: 'evaluateFraudEvaluationAssessment',
      restUriTemplate: 'POST /fraud-evaluation/v9/{sd-id}/fraud-evaluation-assessment/evaluate',
    },
  },
];

export const SEQUENCE_FLOWS: SequenceFlow[] = [
  {
    id: 'cdr',
    title: '01. Capture, CDR Open Banking & AI OCR Flow',
    subtitle: 'Automated income, expense, and ID intake with secure document capture, indexing, and human-checked OCR.',
    steps: [
      {
        step: 1,
        actorFrom: 'Banker / Broker Portal',
        actorTo: 'API Gateway / BFF',
        action: 'Create draft deal, lookup CIS profile, capture applicants, splits & multi-security collateral',
        protocol: 'HTTPS REST / JSON',
        complianceNote: 'Privacy notice, consent (A.10) & Banking Code vulnerability flag captured',
        bianOperation: 'Customer Offer · initiateCustomerOfferProcedure',
      },
      {
        step: 2,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'CDR / DVS / AML Hub',
        action: 'Request explicit 90-day CDR bank feed consent and run DVS/AML identity check',
        protocol: 'FAPI 1.0 mTLS',
        complianceNote: 'Consent dashboard + instant revocation link issued (CDR Rules)',
        bianOperation: 'Party Lifecycle Management · evaluatePartyLifecycleCheck',
      },
      {
        step: 3,
        actorFrom: 'Banker / Broker Portal',
        actorTo: 'Doc Capture & Index',
        action: 'Upload payslips, NOA & Contract of Sale (CO.1); virus-scan, classify & index to SRE checklist (A.18)',
        protocol: 'REST Multipart / S3',
        complianceNote: 'Malware checked, file hash logged & doc stored in AU Vault KMS',
        bianOperation: 'Document Services · evaluateDocumentServicesVerification',
      },
      {
        step: 4,
        actorFrom: 'Doc Capture & Index',
        actorTo: 'AI OCR & Copilot',
        action: 'Extract income, employer & contract fields with confidence scores for human accept/override (CO.12)',
        protocol: 'Private REST + Vault KMS',
        complianceNote: 'TFN masked; human officer must confirm extracted values before commit',
        bianOperation: 'Document Services · evaluateDocumentServicesVerification',
      },
      {
        step: 5,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'e-Sign & Notifications',
        action: 'Notify customer & broker that application is received and checks have started (CO.7)',
        protocol: 'Kafka → SES / SMS / Push',
        complianceNote: 'Delivery timestamp & message template version logged for audit',
        bianOperation: 'Correspondence · initiateOutboundCorrespondence',
      },
      {
        step: 6,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'Audit & APRA Lake',
        action: 'Persist verified intake snapshot, document hashes & officer confirmation timestamps',
        protocol: 'Kafka Event Stream',
        complianceNote: '7-year NCCP RG 209 verification audit trail initiated',
        bianOperation: 'Regulatory Compliance · recordRegulatoryComplianceAssessment',
      },
    ],
  },
  {
    id: 'credit_avm',
    title: '02. Decision Engine, AVM & Credit Copilot Flow',
    subtitle: 'Parallel bureau pull, valuation cascade, deterministic rules, and human sign-off.',
    steps: [
      {
        step: 1,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'Equifax / CCR Gateway',
        action: 'Pull credit score and 24-month CCR conduct history; reconcile undisclosed liabilities',
        protocol: 'mTLS SOAP/REST',
        complianceNote: 'Credit Reporting Code purpose check & customer consent ID logged',
        bianOperation: 'Customer Credit Rating · retrieveCustomerCreditRatingState',
      },
      {
        step: 2,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'CoreLogic AVM / ValEx',
        action: 'Order AVM for each security; auto-cascade to panel valuer if LVR > 80% or low confidence',
        protocol: 'REST + Webhooks',
        complianceNote: 'Independent valuation satisfies APRA APS 220 & APG 223',
        bianOperation: 'Collateral Asset Administration · requestCollateralAssetValuation',
      },
      {
        step: 3,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'Decision & Pricing Engine',
        action: 'Evaluate APRA >=3% buffer, HEM floor, 3.8% CC shading, LVR caps & DTI >=6x portfolio share',
        protocol: 'gRPC DMN Rules',
        complianceNote: 'Exact policy version & comparison rate snapshot persisted',
        bianOperation: 'Credit Management · evaluateCreditManagementAssessment',
      },
      {
        step: 4,
        actorFrom: 'AI OCR & Copilot',
        actorTo: 'Banker Portal (Credit Officer)',
        action: 'Synthesize draft Credit Assessment Memo highlighting risks, strengths & conditions',
        protocol: 'HTTPS Private Endpoint',
        complianceNote: 'Human-in-the-loop delegated credit officer approves or declines',
        bianOperation: 'Credit Risk Models · executeCreditRiskModelsEvaluation',
      },
      {
        step: 5,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'e-Sign & Notifications',
        action: 'Inform customer & broker of decision status — conditional approval, info needed, or decline (CO.7)',
        protocol: 'Kafka → SES / SMS / Push',
        complianceNote: 'Declines include IDR/AFCA rights; zero AML/SMR tipping-off',
        bianOperation: 'Correspondence · initiateOutboundCorrespondence',
      },
    ],
  },
  {
    id: 'doc_esign',
    title: '03. Offer Generation, Customer e-Sign & Executed Docs',
    subtitle: 'Compliant outbound contract assembly (A.9), digital signing, ad-hoc requests (CO.4), and immutable archive (S.1).',
    steps: [
      {
        step: 1,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'Doc Gen & e-Sign',
        action: 'Assemble locked PDF/A pack: Letter of Offer, Loan Contract, Key Fact Sheet & Mortgage Instrument (A.9)',
        protocol: 'REST / JSON',
        complianceNote: 'NCCP pre-contract disclosure & comparison rate match approved decision',
        bianOperation: 'Document Services · evaluateDocumentServicesVerification',
      },
      {
        step: 2,
        actorFrom: 'Doc Gen & e-Sign',
        actorTo: 'e-Sign & Notifications',
        action: 'Dispatch e-Sign envelope with signer OTP/IDV & notify borrowers / broker of next steps (CO.7)',
        protocol: 'OAuth2 REST + TLS 1.3',
        complianceNote: 'Electronic Transactions Act 1999 consent & delivery timestamp logged',
        bianOperation: 'Correspondence · initiateOutboundCorrespondence',
      },
      {
        step: 3,
        actorFrom: 'e-Sign & Notifications',
        actorTo: 'Doc Capture & Index',
        action: 'Collect optional ad-hoc docs (e.g. building insurance certificate) via secure upload link (CO.4)',
        protocol: 'Webhook + Pre-signed S3',
        complianceNote: 'Malware scan, indexed tag & checklist completion event emitted',
        bianOperation: 'Document Services · evaluateDocumentServicesVerification',
      },
      {
        step: 4,
        actorFrom: 'Doc Gen & e-Sign',
        actorTo: 'Document Vault (KMS)',
        action: 'Retrieve executed contracts & signing certificate (S.1) and store WORM-locked with 7-yr hold',
        protocol: 'PrivateLink S3 API',
        complianceNote: 'SHA-256 hash & signer audit trail retained for NCCP & legal evidence',
        bianOperation: 'Document Library · registerDocumentLibraryEntry',
      },
    ],
  },
  {
    id: 'pexa',
    title: '04. Account Opening, PEXA Settlement & Drawdown',
    subtitle: 'Multi-split provisioning, electronic conveyancing verification, and RTGS funding.',
    steps: [
      {
        step: 1,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'Core Banking / GL',
        action: 'Provision loan BSB/account numbers for every split tranche and link 100% offset accounts',
        protocol: 'REST / ISO 20022',
        complianceNote: 'Idempotency key prevents duplicate facility creation',
        bianOperation: 'Mortgage Loan · initiateMortgageLoanArrangement',
      },
      {
        step: 2,
        actorFrom: 'Workflow Orchestrator',
        actorTo: 'PEXA / LMI / SRO',
        action: 'Create PEXA workspace, invite conveyancer, link executed mortgage & clear LMI policy',
        protocol: 'PEXA XML/JSON API',
        complianceNote: 'ARNECC MPR verification & State Duty funds-to-complete locked',
        bianOperation: 'Collateral Allocation Management · allocateCollateralAsset',
      },
      {
        step: 3,
        actorFrom: 'PEXA / LMI / SRO',
        actorTo: 'Core Banking / GL',
        action: 'Confirm settlement authority and execute atomic RTGS disbursement across vendor & SRO',
        protocol: 'ISO 20022 / RTGS',
        complianceNote: 'Zero-variance reconciliation written to immutable GL ledger',
        bianOperation: 'Payment Execution · initiatePaymentExecutionProcedure',
      },
      {
        step: 4,
        actorFrom: 'Core Banking / GL',
        actorTo: 'e-Sign & Notifications',
        action: 'Send settlement confirmation SMS, welcome pack email & repayment schedule (CO.7)',
        protocol: 'Kafka → SES / SMS / Push',
        complianceNote: 'Banking Code welcome notice & hardship support link included',
        bianOperation: 'Correspondence · initiateOutboundCorrespondence',
      },
      {
        step: 5,
        actorFrom: 'Core Banking / GL',
        actorTo: 'Audit & APRA Lake',
        action: 'Activate direct debit schedule & log settled loan into APRA ARS 223 feed',
        protocol: 'Kafka Event Stream',
        complianceNote: 'Ongoing Banking Code statements & hardship monitoring active',
        bianOperation: 'Current Account · initiateCurrentAccountOffsetLink',
      },
    ],
  },
];

export const BIAN_ALIGNMENTS: BianServiceDomainMapping[] = [
  {
    id: 'BIAN-01',
    businessArea: 'Sales and Service',
    businessDomain: 'Sales',
    serviceDomain: 'Customer Offer',
    controlRecord: 'Customer Offer Procedure',
    functionalPattern: 'Process',
    actionTerm: 'Initiate',
    httpMethod: 'POST',
    semanticApi: 'initiateCustomerOfferProcedure',
    restUriTemplate: 'POST /customer-offer/v9/{sd-id}/customer-offer-procedure/initiate',
    behaviorQualifiers: ['Facility Terms', 'Credit', 'Compliance', 'Underwriting', 'Collateral'],
    reuseScope: 'Multi-product Lending',
    mappedComponents: ['Workflow Orchestrator', 'Banker Portal'],
    mappedCapabilities: ['A.1', 'A.9', 'A.12', 'E.2'],
    auAlignment: 'NCCP RG 209 · RG 273 BID · Multi-split structuring',
    roleInEricHome: 'Orchestrates the 6-stage mortgage lifecycle (Explore → Apply → Assess & Verify → Setup & Get; Manage/Close out of initial scope) from intake through multi-tranche splits and offer generation.',
  },
  {
    id: 'BIAN-02',
    businessArea: 'Sales and Service',
    businessDomain: 'Sales',
    serviceDomain: 'Party Lifecycle Management',
    controlRecord: 'Party Relationship State',
    functionalPattern: 'Process',
    actionTerm: 'Evaluate',
    httpMethod: 'POST',
    semanticApi: 'evaluatePartyLifecycleCheck',
    restUriTemplate: 'POST /party-lifecycle-management/v9/{sd-id}/party-relationship/evaluate',
    behaviorQualifiers: ['Documentation', 'Qualification', 'Precedent', 'Due Diligence'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['CDR / DVS / AML Hub', 'Workflow Orchestrator'],
    mappedCapabilities: ['E.3', 'AV.13', 'AV.8'],
    auAlignment: 'AUSTRAC AML/CTF · Tranche 2 UBO >=25% · Banking Code 2025',
    roleInEricHome: 'Tracks applicant onboarding, electronic DVS verification, PEP/sanctions screening, vulnerability flags, and Source of Funds checks across the relationship lifecycle.',
    versionNote: 'BIAN v9.0 pattern is Process (updated to Administer in v12.0).',
  },
  {
    id: 'BIAN-03',
    businessArea: 'Sales and Service',
    businessDomain: 'Channel Specific',
    serviceDomain: 'eBranch Operations',
    controlRecord: 'eBranch Operating Session',
    functionalPattern: 'Operate',
    actionTerm: 'Initiate',
    httpMethod: 'POST',
    semanticApi: 'initiateEBranchOperatingSession',
    restUriTemplate: 'POST /ebranch-operations/v9/{sd-id}/operating-session/initiate',
    behaviorQualifiers: ['Authentication', 'Session Logging', 'Content Serving'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Banker Portal'],
    mappedCapabilities: ['E.1', 'E.6', 'CO.8'],
    auAlignment: 'APRA CPS 230 · WCAG accessibility',
    roleInEricHome: 'Delivers the assisted banker web origination workspace with SSO sessions, draft recovery, and responsive multi-stage workflows.',
  },
  {
    id: 'BIAN-04',
    businessArea: 'Sales and Service',
    businessDomain: 'Channel Specific',
    serviceDomain: 'Financial Gateway',
    controlRecord: 'Financial Gateway Operating Session',
    functionalPattern: 'Operate',
    actionTerm: 'Exchange',
    httpMethod: 'POST',
    semanticApi: 'exchangeFinancialGatewayMessage',
    restUriTemplate: 'POST /financial-gateway/v9/{sd-id}/operating-session/{cr-id}/exchange',
    behaviorQualifiers: ['Inbound', 'Outbound', 'Ack', 'Format Translation'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Broker / ApplyOnline', 'PEXA / LMI / SRO'],
    mappedCapabilities: ['AV.11', 'S.9'],
    auAlignment: 'LIXI 2.2 · NCCP RG 273 · ARNECC MPR',
    roleInEricHome: 'Standardises external messaging gateways for ApplyOnline/Sympli broker submissions and PEXA eConveyancing status/webhook exchanges.',
  },
  {
    id: 'BIAN-05',
    businessArea: 'Sales and Service',
    businessDomain: 'Cross Channel',
    serviceDomain: 'Party Authentication',
    controlRecord: 'Party Authentication Assessment',
    functionalPattern: 'Evaluate',
    actionTerm: 'Evaluate',
    httpMethod: 'POST',
    semanticApi: 'evaluatePartyAuthentication',
    restUriTemplate: 'POST /party-authentication/v9/{sd-id}/authentication-assessment/evaluate',
    behaviorQualifiers: ['Biometric', 'Token', 'Device', 'Question'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['API Gateway / BFF', 'IAM / KMS / SIEM', 'e-Sign & Notifications'],
    mappedCapabilities: ['A.10', 'AV.8', 'AV.13'],
    auAlignment: 'APRA CPS 234 · CDR FAPI 1.0 mTLS',
    roleInEricHome: 'Enforces OIDC/MFA for bankers, mTLS broker accreditation tokens, e-Sign OTP signer checks, and CDR consent authentication.',
  },
  {
    id: 'BIAN-06',
    businessArea: 'Sales and Service',
    businessDomain: 'Customer Management',
    serviceDomain: 'Customer Credit Rating',
    controlRecord: 'Customer Credit Rating State',
    functionalPattern: 'Assess',
    actionTerm: 'Retrieve',
    httpMethod: 'GET',
    semanticApi: 'retrieveCustomerCreditRatingState',
    restUriTemplate: 'GET /customer-credit-rating/v9/{sd-id}/rating-state/{cr-id}/retrieve',
    behaviorQualifiers: ['Internal', 'External Bureau', 'Alerts'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Equifax / CCR'],
    mappedCapabilities: ['AV.4', 'AV.10'],
    auAlignment: 'Privacy Act · Credit Reporting Code · 24-mo CCR',
    roleInEricHome: 'Retrieves external credit bureau scores, 24-month Comprehensive Credit Reporting repayment histories, and undisclosed credit card/BNPL liabilities.',
  },
  {
    id: 'BIAN-07',
    businessArea: 'Reference Data',
    businessDomain: 'Party',
    serviceDomain: 'Party Reference Data Directory',
    controlRecord: 'Party Reference Data Directory Entry',
    functionalPattern: 'Catalog',
    actionTerm: 'Retrieve',
    httpMethod: 'GET',
    semanticApi: 'retrievePartyReferenceDataDirectory',
    restUriTemplate: 'GET /party-reference-data-directory/v9/{sd-id}/entry/{cr-id}/retrieve',
    behaviorQualifiers: ['Reference', 'Associations', 'Demographics'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Banker Portal', 'CDR / DVS / AML Hub'],
    mappedCapabilities: ['E.1', 'A.8', 'AV.12'],
    auAlignment: 'Privacy Act APPs · CIS golden record',
    roleInEricHome: 'Provides the golden CIS profile lookup for existing bank customers, joint applicants, guarantors, and authorised representatives.',
  },
  {
    id: 'BIAN-08',
    businessArea: 'Reference Data',
    businessDomain: 'Product Management',
    serviceDomain: 'Product Directory',
    controlRecord: 'Product Directory Entry',
    functionalPattern: 'Catalog',
    actionTerm: 'Retrieve',
    httpMethod: 'GET',
    semanticApi: 'retrieveProductDirectoryEntry',
    restUriTemplate: 'GET /product-directory/v9/{sd-id}/entry/{cr-id}/retrieve',
    behaviorQualifiers: ['Sales Support', 'Pricing', 'Eligibility', 'Operations'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Decision & Pricing'],
    mappedCapabilities: ['E.4', 'A.4', 'A.11', 'A.12', 'AV.7'],
    auAlignment: 'DDO / TMD RG 274 · NCCP Comparison Rates',
    roleInEricHome: 'Central catalogue of fixed, variable, offset, and split home loan specifications, LVR-tiered pricing bands, eligibility rules, and statutory comparison rates.',
  },
  {
    id: 'BIAN-09',
    businessArea: 'Operations and Execution',
    businessDomain: 'Loans and Deposits',
    serviceDomain: 'Mortgage Loan',
    controlRecord: 'Mortgage Loan Arrangement',
    functionalPattern: 'Fulfill',
    actionTerm: 'Initiate',
    httpMethod: 'POST',
    semanticApi: 'initiateMortgageLoanArrangement',
    restUriTemplate: 'POST /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/initiate',
    behaviorQualifiers: ['Interest', 'Fees', 'Payments', 'Deposits', 'Withdrawals', 'Lien', 'Sweep', 'Account Balance Statement'],
    reuseScope: 'Mortgage-specific',
    mappedComponents: ['Core Banking / GL'],
    mappedCapabilities: ['S.2', 'S.7', 'S.11', 'A.7'],
    auAlignment: 'APRA CPS 230 · Banking Code 2025 · AFCA',
    roleInEricHome: 'System of record for secured residential loan facilities—handling multi-split setup, interest accrual, P&I/IO repayment schedules, discharge, and restructuring.',
  },
  {
    id: 'BIAN-10',
    businessArea: 'Operations and Execution',
    businessDomain: 'Loans and Deposits',
    serviceDomain: 'Current Account',
    controlRecord: 'Current Account Arrangement',
    functionalPattern: 'Fulfill',
    actionTerm: 'Initiate',
    httpMethod: 'POST',
    semanticApi: 'initiateCurrentAccountOffsetLink',
    restUriTemplate: 'POST /current-account/v9/{sd-id}/current-account-arrangement/initiate',
    behaviorQualifiers: ['Interest', 'Deposits', 'Withdrawals', 'Payments', 'Sweep'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Core Banking / GL'],
    mappedCapabilities: ['S.3'],
    auAlignment: 'Daily offset accrual · Direct debit mandates',
    roleInEricHome: 'Models the 100% offset transaction accounts (up to 10 per variable split) linked for daily interest-reduction calculations without bloating Mortgage Loan.',
  },
  {
    id: 'BIAN-11',
    businessArea: 'Operations and Execution',
    businessDomain: 'Collateral Administration',
    serviceDomain: 'Collateral Asset Administration',
    controlRecord: 'Collateral Asset Administrative Plan',
    functionalPattern: 'Administer',
    actionTerm: 'Request',
    httpMethod: 'POST',
    semanticApi: 'requestCollateralAssetValuation',
    restUriTemplate: 'POST /collateral-asset-administration/v9/{sd-id}/plan/{cr-id}/valuation/request',
    behaviorQualifiers: ['Valuation', 'Maintenance', 'Status Tracking'],
    reuseScope: 'Multi-product Lending',
    mappedComponents: ['CoreLogic AVM / ValEx'],
    mappedCapabilities: ['A.13', 'AV.14', 'S.6'],
    auAlignment: 'APRA APS 220 · APG 223 · Land Title Registry',
    roleInEricHome: 'Records residential security properties, runs the AVM-to-panel-valuer cascade, tracks 90-day valuation validity, and checks postcode/title risk flags.',
  },
  {
    id: 'BIAN-12',
    businessArea: 'Operations and Execution',
    businessDomain: 'Collateral Administration',
    serviceDomain: 'Collateral Allocation Management',
    controlRecord: 'Collateral Allocation',
    functionalPattern: 'Administer',
    actionTerm: 'Request',
    httpMethod: 'POST',
    semanticApi: 'allocateCollateralAsset',
    restUriTemplate: 'POST /collateral-allocation-management/v9/{sd-id}/allocation/{cr-id}/request',
    behaviorQualifiers: ['Allocation', 'Availability', 'Valuation Oversight'],
    reuseScope: 'Multi-product Lending',
    mappedComponents: ['CoreLogic AVM / ValEx', 'PEXA / LMI / SRO'],
    mappedCapabilities: ['A.5', 'S.4', 'S.5', 'S.8'],
    auAlignment: 'Cross-collateralisation · ARNECC MPR',
    roleInEricHome: 'Allocates single or multiple properties to loan splits, manages cross-collateral toggles, computes per-security vs. aggregate LVR, and coordinates mortgage registration.',
  },
  {
    id: 'BIAN-13',
    businessArea: 'Operations and Execution',
    businessDomain: 'Custody, Collateral & Documents',
    serviceDomain: 'Document Services',
    controlRecord: 'Document Maintenance',
    functionalPattern: 'Operate',
    actionTerm: 'Request',
    httpMethod: 'POST',
    semanticApi: 'evaluateDocumentServicesVerification',
    restUriTemplate: 'POST /document-services/v9/{sd-id}/document-maintenance/request',
    behaviorQualifiers: ['Creation', 'Validation', 'Amendment', 'Versioning'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Doc Capture & Index', 'Doc Gen & e-Sign', 'AI OCR & Copilot'],
    mappedCapabilities: ['A.9', 'A.18', 'CO.1', 'CO.4', 'CO.12', 'C.2'],
    auAlignment: 'Electronic Transactions Act 1999 · AI Governance',
    roleInEricHome: 'End-to-end document processing: inbound capture, virus scan & indexing (A.18), SRE checklist matching (C.2), AI OCR extraction (CO.12), and outbound contract generation & e-Sign assembly (A.9).',
  },
  {
    id: 'BIAN-14',
    businessArea: 'Operations and Execution',
    businessDomain: 'Payments',
    serviceDomain: 'Payment Execution',
    controlRecord: 'Payment Execution Procedure',
    functionalPattern: 'Process',
    actionTerm: 'Initiate',
    httpMethod: 'POST',
    semanticApi: 'initiatePaymentExecutionProcedure',
    restUriTemplate: 'POST /payment-execution/v9/{sd-id}/payment-execution-procedure/initiate',
    behaviorQualifiers: ['Internal Transfer', 'External Clearing', 'Settlement'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['PEXA / LMI / SRO', 'Core Banking / GL'],
    mappedCapabilities: ['A.6', 'S.9', 'S.10', 'S.11'],
    auAlignment: 'ISO 20022 / RTGS · State Duties Acts',
    roleInEricHome: 'Executes atomic settlement-day disbursements across vendor payouts, outgoing lender refinances, LMI premiums, broker commission, and state revenue office stamp duty transfers.',
  },
  {
    id: 'BIAN-15',
    businessArea: 'Risk and Compliance',
    businessDomain: 'Credit Risk',
    serviceDomain: 'Credit Management',
    controlRecord: 'Credit Management Plan',
    functionalPattern: 'Fulfill',
    actionTerm: 'Evaluate',
    httpMethod: 'POST',
    semanticApi: 'evaluateCreditManagementAssessment',
    restUriTemplate: 'POST /credit-management/v9/{sd-id}/credit-management-plan/evaluate',
    behaviorQualifiers: ['Credit Policy', 'Pricing Decision', 'Portfolio Appetite'],
    reuseScope: 'Multi-product Lending',
    mappedComponents: ['Decision & Pricing'],
    mappedCapabilities: ['E.8', 'A.19', 'AV.10', 'CO.9'],
    auAlignment: 'APRA >=3% buffer · 20% DTI >=6x cap · HEM floor',
    roleInEricHome: 'Provides bank-wide credit oversight—running deterministic serviceability rules, 3.8% credit card shading, high-DTI portfolio cap checks, and discretionary exception/waiver routing.',
  },
  {
    id: 'BIAN-16',
    businessArea: 'Risk and Compliance',
    businessDomain: 'Credit Risk',
    serviceDomain: 'Credit Risk Models',
    controlRecord: 'Credit Risk Model Specification',
    functionalPattern: 'Evaluate',
    actionTerm: 'Evaluate',
    httpMethod: 'POST',
    semanticApi: 'executeCreditRiskModelsEvaluation',
    restUriTemplate: 'POST /credit-risk-models/v9/{sd-id}/specification/{cr-id}/evaluate',
    behaviorQualifiers: ['Testing', 'Production Execution', 'Drift Monitoring'],
    reuseScope: 'Multi-product Lending',
    mappedComponents: ['AI OCR & Copilot', 'Decision & Pricing'],
    mappedCapabilities: ['AV.3', 'AV.6', 'CO.12'],
    auAlignment: 'AU AI Safety Standard · Human-in-the-loop governance',
    roleInEricHome: 'Separates AI-assisted memo synthesis and scoring/rubric models from policy rules so model versions, confidence thresholds, and human overrides remain auditable.',
  },
  {
    id: 'BIAN-17',
    businessArea: 'Risk and Compliance',
    businessDomain: 'Regulations and Compliance',
    serviceDomain: 'Regulatory Compliance',
    controlRecord: 'Regulatory Compliance Assessment',
    functionalPattern: 'Assess',
    actionTerm: 'Notify',
    httpMethod: 'ASYNC',
    semanticApi: 'recordRegulatoryComplianceAssessment',
    restUriTemplate: 'POST /regulatory-compliance/v9/{sd-id}/compliance-assessment/evaluate',
    behaviorQualifiers: ['Check', 'Interpretation', 'Evidence', 'Reporting'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Audit & APRA Lake'],
    mappedCapabilities: ['CO.11', 'C.4', 'C.5'],
    auAlignment: 'APRA ARS 223 · NCCP 7-yr audit · Banking Code 2025',
    roleInEricHome: 'Administers immutable compliance checks and 7-year audit evidence spanning NCCP unsuitability, TMD eligibility, guarantor advice logs, and APRA statutory reporting.',
  },
  {
    id: 'BIAN-18',
    businessArea: 'Risk and Compliance',
    businessDomain: 'Fraud Management',
    serviceDomain: 'Fraud Evaluation',
    controlRecord: 'Fraud Evaluation Assessment',
    functionalPattern: 'Evaluate',
    actionTerm: 'Evaluate',
    httpMethod: 'POST',
    semanticApi: 'evaluateFraudEvaluationAssessment',
    restUriTemplate: 'POST /fraud-evaluation/v9/{sd-id}/fraud-evaluation-assessment/evaluate',
    behaviorQualifiers: ['Rule Set', 'Anomaly Pattern', 'Escalation'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['AI OCR & Copilot', 'IAM / KMS / SIEM'],
    mappedCapabilities: ['AV.1', 'CO.10'],
    auAlignment: 'AUSTRAC SMR (no tipping-off) · APRA CPS 234',
    roleInEricHome: 'Screens PDF metadata, altered income statements, and anomalous application patterns via restricted FinCrime workflows insulated from customer/broker responses.',
  },
  {
    id: 'BIAN-19',
    businessArea: 'Business Support',
    businessDomain: 'Custody, Collateral & Documents',
    serviceDomain: 'Document Library',
    controlRecord: 'Document Library Entry',
    functionalPattern: 'Catalog',
    actionTerm: 'Update',
    httpMethod: 'PUT',
    semanticApi: 'registerDocumentLibraryEntry',
    restUriTemplate: 'PUT /document-library/v9/{sd-id}/entry/{cr-id}/update',
    behaviorQualifiers: ['Archive', 'Retention', 'Legal Hold', 'Retrieval'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Document Vault (KMS)', 'Doc Capture & Index', 'Doc Gen & e-Sign'],
    mappedCapabilities: ['A.18', 'S.1', 'CO.1', 'CO.11'],
    auAlignment: '7-yr retention · WORM AES-256 KMS · AU residency',
    roleInEricHome: 'Provides immutable, geo-replicated long-term storage and legal-hold archiving for captured IDs, payslips, executed e-Signed mortgages (S.1), valuations, and insurance certificates.',
    versionNote: 'BIAN v9.0 explicitly shifted Document Library functional pattern from Operate to Catalog.',
  },
  {
    id: 'BIAN-20',
    businessArea: 'Operations and Execution',
    businessDomain: 'Document & Correspondence',
    serviceDomain: 'Correspondence',
    controlRecord: 'Outbound Correspondence',
    functionalPattern: 'Operate',
    actionTerm: 'Initiate',
    httpMethod: 'POST',
    semanticApi: 'initiateOutboundCorrespondence',
    restUriTemplate: 'POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate',
    behaviorQualifiers: ['Delivery', 'Templates', 'Tracking', 'Alerts'],
    reuseScope: 'Enterprise-wide',
    mappedComponents: ['Doc Gen & e-Sign', 'e-Sign & Notifications'],
    mappedCapabilities: ['A.9', 'CO.4', 'CO.7'],
    auAlignment: 'Electronic Transactions Act 1999 · Privacy Act',
    roleInEricHome: 'Manages outbound delivery and tracking of e-Sign offer invitations, SMS/email deal milestone updates (CO.7), welcome packs, and ad-hoc document request links (CO.4).',
  },
];

export const BIAN_API_ACTION_MAP: BianApiActionGuide[] = [
  {
    actionTerm: 'Initiate',
    category: 'Instantiation',
    httpMethod: 'POST',
    cqrsRole: 'Command (creates CR)',
    ericHomeExample: 'initiateMortgageLoanArrangement',
  },
  {
    actionTerm: 'Evaluate',
    category: 'Instantiation',
    httpMethod: 'POST',
    cqrsRole: 'Command (runs checks)',
    ericHomeExample: 'evaluateCreditManagementAssessment',
  },
  {
    actionTerm: 'Request',
    category: 'Invocation',
    httpMethod: 'POST',
    cqrsRole: 'Command (task/order)',
    ericHomeExample: 'requestCollateralAssetValuation',
  },
  {
    actionTerm: 'Exchange',
    category: 'Invocation',
    httpMethod: 'POST',
    cqrsRole: 'Command (gateway msg)',
    ericHomeExample: 'exchangeFinancialGatewayMessage',
  },
  {
    actionTerm: 'Update',
    category: 'Invocation',
    httpMethod: 'PUT',
    cqrsRole: 'Command (modifies CR)',
    ericHomeExample: 'registerDocumentLibraryEntry',
  },
  {
    actionTerm: 'Control',
    category: 'Invocation',
    httpMethod: 'PUT',
    cqrsRole: 'Command (state change)',
    ericHomeExample: 'controlCustomerOfferProcedure',
  },
  {
    actionTerm: 'Retrieve',
    category: 'Reporting',
    httpMethod: 'GET',
    cqrsRole: 'Query (read-only)',
    ericHomeExample: 'retrieveCustomerCreditRatingState',
  },
  {
    actionTerm: 'Notify',
    category: 'Reporting',
    httpMethod: 'ASYNC (Webhook/Kafka)',
    cqrsRole: 'Event (pub/sub)',
    ericHomeExample: 'recordRegulatoryComplianceAssessment',
  },
];

export const BIAN_CONFORMANCE_CHECKS: BianConformanceCheck[] = [
  {
    id: 'CHK-01',
    principle: 'Clear Domain Ownership',
    status: 'Aligned',
    assessment: 'One owner per record: Customer Offer runs flow; Mortgage Loan owns splits; Current Account owns offsets; Doc Services captures/generates, Correspondence delivers/notifies, Doc Library archives.',
    reusabilityImpact: 'Shared across banker, broker & future direct channels.',
  },
  {
    id: 'CHK-02',
    principle: 'BIAN API Naming & HTTP Verbs',
    status: 'Aligned',
    assessment: 'All 20 domains follow BIAN action names and clean POST / PUT / GET / async verbs.',
    reusabilityImpact: 'Ready for OpenAPI 3.1 & API gateways.',
  },
  {
    id: 'CHK-03',
    principle: 'Reusable Building Blocks',
    status: 'Aligned',
    assessment: '14 of 20 domains (70%) are reusable bank-wide (Auth, Party, Credit Rating, Docs, Correspondence, Payments, Fraud, Compliance).',
    reusabilityImpact: 'Reuse for Personal Loans, Cards & Business Lending.',
  },
  {
    id: 'CHK-04',
    principle: 'Canonical Payload Mapping',
    status: 'Action for Prod',
    assessment: 'Prototype uses AU/LIXI-style models; Phase 1/2 APIs should map to BIAN canonical JSON schemas.',
    reusabilityImpact: 'Avoids vendor lock-in across bureau, AVM, PEXA & core.',
  },
  {
    id: 'CHK-05',
    principle: 'Version Path (v9.0 → v12.0+)',
    status: 'Aligned',
    assessment: 'Targets BIAN v9.0 today with upgrade notes logged (e.g. Party Lifecycle → Administer in v12).',
    reusabilityImpact: 'Smooth future upgrades as BIAN specs evolve.',
  },
];

export function generateArchitectureMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Target Architecture (BIAN 9.0)',
    '',
    '> Short reference architecture aligned to **BIAN Service Landscape 9.0** (`https://bian.org/servicelandscape-9-0/index.html`). Hosted in **Australia** (Sydney primary, Melbourne DR).',
    '',
    '## High-Level Flow',
    '',
    '```text',
    'Customer Self-Serve Portal / Banker Portal / Broker ApplyOnline (LIXI 2.2)',
    '              ▼',
    'API Gateway & Auth (OIDC · mTLS · WAF)',
    '              ▼',
    'Orchestrator · Decision Rules · Doc Capture · Doc Gen & e-Sign · AI OCR & Copilot',
    '              ▼',
    'CDR/DVS · Equifax CCR · CoreLogic AVM · e-Sign/SMS/Email · PEXA / RTGS',
    '              ▼',
    'Core Splits & Offsets · KMS Doc Vault (WORM) · APRA Audit Lake',
    '```',
    '',
    `## BIAN 9.0 Service Domains (${BIAN_ALIGNMENTS.length})`,
    '',
    '| ID | Area | Service Domain | Control Record (Pattern) | Reuse | REST URI Template |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const m of BIAN_ALIGNMENTS) {
    lines.push(
      `| ${m.id} | ${m.businessArea} | **${m.serviceDomain}** | ${m.controlRecord} (${m.functionalPattern}) | ${m.reuseScope} | \`${m.restUriTemplate}\` |`
    );
  }

  lines.push('', '## Action Terms & HTTP Mapping', '');
  lines.push('| Action | HTTP | Role | Example |');
  lines.push('| :--- | :--- | :--- | :--- |');
  for (const a of BIAN_API_ACTION_MAP) {
    lines.push(`| ${a.actionTerm} | \`${a.httpMethod}\` | ${a.cqrsRole} | \`${a.ericHomeExample}\` |`);
  }

  lines.push('', '## BIAN Conformance Check', '');
  lines.push('| Check | Principle | Status | Summary | Reuse Benefit |');
  lines.push('| :--- | :--- | :---: | :--- | :--- |');
  for (const c of BIAN_CONFORMANCE_CHECKS) {
    lines.push(`| ${c.id} | **${c.principle}** | ${c.status} | ${c.assessment} | ${c.reusabilityImpact} |`);
  }

  lines.push('', '## Components by Layer', '');

  for (const layer of ARCHITECTURE_LAYERS) {
    const nodes = ARCHITECTURE_NODES.filter((n) => n.layer === layer);
    lines.push(`### ${layer}`, '');
    lines.push('| Component | Purpose | BIAN Domains | SLA / Hosting |');
    lines.push('| :--- | :--- | :--- | :--- |');
    for (const n of nodes) {
      lines.push(`| **${n.name}** | ${n.summary} | ${n.bianRef.serviceDomains.join(', ')} | ${n.slaTarget} · ${n.residency} |`);
    }
    lines.push('');
  }

  lines.push('## Key Sequence Flows', '');
  for (const flow of SEQUENCE_FLOWS) {
    lines.push(`### ${flow.title}`, '', flow.subtitle, '');
    lines.push('| # | Flow | Action | BIAN Operation | Protocol |');
    lines.push('| :---: | :--- | :--- | :--- | :--- |');
    for (const s of flow.steps) {
      lines.push(`| ${s.step} | ${s.actorFrom} → ${s.actorTo} | ${s.action} | \`${s.bianOperation}\` | ${s.protocol} |`);
    }
    lines.push('');
  }

  lines.push('## Key Architecture NFR Summary', '');
  lines.push('> Full 34-requirement catalogue, environment SLO tiers, and verification tooling: [`docs/non-functional-requirements.md`](./non-functional-requirements.md).', '');
  lines.push('| Pillar | Target | Standard |');
  lines.push('| :--- | :--- | :--- |');
  lines.push('| **Availability** | 99.95% origination (24×7 multi-AZ) | APRA CPS 230 |');
  lines.push('| **API Latency** | p95 ≤ 250ms · p99 ≤ 600ms (OCR ≤ 8s · PDF ≤ 2.5s) | Internal UX SLA |');
  lines.push('| **Disaster Recovery** | RTO ≤ 15 min · RPO ≤ 5 min (Sydney ↔ Melbourne) | APRA CPS 230 |');
  lines.push('| **Security & Residency** | TLS 1.3 · AES-256-GCM · 100% AU regions · 0 unmasked TFNs | APRA CPS 234 · TFN Rule |');
  lines.push('| **Accessibility** | WCAG 2.1 Level AA · LCP ≤ 2.5s · INP ≤ 200ms | DDA 1992 |');
  lines.push('| **Audit & Governance** | 7-year immutable WORM trail · 90-day CDR raw purge | NCCP · CDR Rules |');
  lines.push('');

  lines.push(formatRevisionMarkdown('architecture'));
  return lines.join('\n');
}
