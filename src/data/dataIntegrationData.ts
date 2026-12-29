import { formatRevisionMarkdown } from './revisionHistory';

export interface CanonicalEntity {
  id: string;
  entity: string;
  bianDomain: string;
  primaryKey: string;
  keyAttributes: string;
  retentionAndClass: string;
}

export interface LixiBianMappingRow {
  domain: string;
  lixi22Path: string;
  canonicalField: string;
  bianOperation: string;
  coreSystemTarget: string;
}

export interface ExternalApiContract {
  id: string;
  partner: string;
  protocol: string;
  slaAndTimeout: string;
  idempotencyAndFallback: string;
  securityControl: string;
  capabilityRef: string;
}

export interface Ars223FieldRow {
  arsCode: string;
  fieldName: string;
  sourceEntity: string;
  validationRule: string;
  frequency: string;
}

export interface MigrationWave {
  wave: string;
  scope: string;
  strategy: string;
  zeroDisruptionControl: string;
  exitCriteria: string;
}

export const DATA_SPEC_AS_OF = 'Dec 2026 · LIXI 2.2 · BIAN 9.0 · APRA ARS 223';

export const CANONICAL_ENTITIES: CanonicalEntity[] = [
  {
    id: 'ENT-01',
    entity: 'HomeLoanApplication',
    bianDomain: 'Customer Offer',
    primaryKey: 'applicationRef (HL-YYYY-XXXX)',
    keyAttributes: 'channel (Direct/Banker/Broker), status, purpose, lvrPct, dtiRatio, isNewBuildOrBridging, tmdStatus, draftExpiresAt (30d), preApprovalExpiresAt (90d)',
    retentionAndClass: 'Confidential · 7-year WORM archive (NCCP)',
  },
  {
    id: 'ENT-02',
    entity: 'ApplicantParty',
    bianDomain: 'Party Reference Data Directory',
    primaryKey: 'partyId (CIS UUID)',
    keyAttributes: 'fullName, dob, employmentType, grossIncomeAud, uboOwnershipPct (≥25%), vulnerabilityFlag, dfvSafeModeFlag, dvsLivenessRef, consentReceiptId (CNS-*)',
    retentionAndClass: 'Restricted PII · AES-256 KMS · Zero TFN stored',
  },
  {
    id: 'ENT-03',
    entity: 'LoanFacilitySplit',
    bianDomain: 'Mortgage Loan / Current Account',
    primaryKey: 'facilitySplitId (BSB + Account)',
    keyAttributes: 'productId (PRD-01..05), splitType (Variable/Fixed/Construction), limitAud, ratePct, comparisonRatePct, offsetAccountId, offsetLinkVerified (REP 837), rateLockExpiryDate',
    retentionAndClass: 'Confidential · Core Ledger System of Record',
  },
  {
    id: 'ENT-04',
    entity: 'SecurityCollateral',
    bianDomain: 'Collateral Asset Administration',
    primaryKey: 'collateralId (Title Ref)',
    keyAttributes: 'address, state (8 AU), postcode, propertyType, avmValueAud, avmConfidence, panelValAud, cpg229ClimateRiskTier, insuranceCoiExpiry, guarantorIlaVerified',
    retentionAndClass: 'Confidential · Linked to PEXA Workspace',
  },
  {
    id: 'ENT-05',
    entity: 'DocumentArtifact',
    bianDomain: 'Document Services / Document Library',
    primaryKey: 'documentId (SHA-256 hash)',
    keyAttributes: 'docCode (DOC-01..25, OB-01..12, SIGN-01..11), docDeliveryMethod (eSign/WetSign), ocrConfidencePct, humanReviewedBy, tfnRedactedFlag, eSignEnvelopeId, auspostTrackingNo, wetInkQcStatus, wormRetentionUntil',
    retentionAndClass: 'Restricted · AU KMS Bucket · 7-year WORM',
  },
  {
    id: 'ENT-06',
    entity: 'ComplianceAuditEvent',
    bianDomain: 'Regulatory Compliance',
    primaryKey: 'eventId (Monotonic ULID)',
    keyAttributes: 'timestampUtc, actorRole, actionCode (CO.11), regIds (REG-01..30), payloadHash, cdrPurgeScheduledAt (90d), smrQuarantinePartition',
    retentionAndClass: 'Immutable Append-Only · 7-year WORM · FinCrime isolated',
  },
];

export const LIXI_BIAN_MAPPINGS: LixiBianMappingRow[] = [
  {
    domain: 'Application Header',
    lixi22Path: 'Package/Content/Application/@UniqueID',
    canonicalField: 'HomeLoanApplication.applicationRef',
    bianOperation: 'POST /customer-offer/v9/.../initiate',
    coreSystemTarget: 'Origination Workflow Case ID (HL-2026-XXXX)',
  },
  {
    domain: 'Applicant & Income',
    lixi22Path: 'Package/Content/Application/PersonApplicant/Employment/PAYG',
    canonicalField: 'ApplicantParty.grossIncomeAud + employmentType',
    bianOperation: 'POST /party-reference-data-directory/v9/.../update',
    coreSystemTarget: 'CIS Party Profile + Credit Engine Income Payload',
  },
  {
    domain: 'Liabilities & Cards',
    lixi22Path: 'Package/Content/Application/Liability[@Type="CreditCard"]/CreditLimit',
    canonicalField: 'ApplicantParty.creditCardLimitsAud',
    bianOperation: 'POST /credit-management/v9/.../evaluate',
    coreSystemTarget: 'APRA Serviceability Engine (3.8% limit shading)',
  },
  {
    domain: 'Loan Splits & Product',
    lixi22Path: 'Package/Content/Application/LoanDetails/LoanTerm + InterestRate',
    canonicalField: 'LoanFacilitySplit[] (up to 5 splits)',
    bianOperation: 'POST /mortgage-loan/v9/.../initiate',
    coreSystemTarget: 'Core Banking Multi-Split & 100% Offset Provisioning API',
  },
  {
    domain: 'Security Property',
    lixi22Path: 'Package/Content/Application/RealEstateAsset/Title + EstimatedValue',
    canonicalField: 'SecurityCollateral.titleRef + avmValueAud',
    bianOperation: 'POST /collateral-asset-administration/v9/.../request',
    coreSystemTarget: 'CoreLogic AVM / ValEx + PEXA Collateral Allocation',
  },
  {
    domain: 'Broker BID Evidence',
    lixi22Path: 'Package/Content/Application/SalesChannel/Broker/AccreditationNumber',
    canonicalField: 'HomeLoanApplication.brokerAcl + bidProposalDocId',
    bianOperation: 'POST /financial-gateway/v9/.../initiate',
    coreSystemTarget: 'RG 273 BID Verification & Commission Ledger (S.10)',
  },
];

export const EXTERNAL_API_CONTRACTS: ExternalApiContract[] = [
  {
    id: 'API-01',
    partner: 'CDR Open Banking (Accredited Data Holders)',
    protocol: 'REST JSON · FAPI 1.0 · mTLS OAuth2',
    slaAndTimeout: '≤ 10s sync fetch · 3 retries',
    idempotencyAndFallback: 'Consent token keyed; fallback to manual PDF upload + AI OCR (CO.1).',
    securityControl: '90-day raw feed auto-purge (REG-18) + instant customer revoke.',
    capabilityRef: 'A.17',
  },
  {
    id: 'API-02',
    partner: 'DVS Biometric ID & PEP/Sanctions Gateway',
    protocol: 'REST JSON · mTLS · TLS 1.3',
    slaAndTimeout: '≤ 5s STP · 10s hard timeout',
    idempotencyAndFallback: 'Request UUID; mismatch routes to banker manual VOI / ARNECC check.',
    securityControl: 'Zero biometric template storage post-liveness score; AU-only endpoint.',
    capabilityRef: 'AV.13, AV.1',
  },
  {
    id: 'API-03',
    partner: 'Equifax Australia (CCR Credit Bureau)',
    protocol: 'REST / XML · mTLS',
    slaAndTimeout: '≤ 3s p95 · 8s timeout',
    idempotencyAndFallback: 'Idempotent per applicant+applicationRef; timeout enters deferred retry queue.',
    securityControl: 'Requires valid CNS-* consent receipt (REG-17); FHI protection (REG-28).',
    capabilityRef: 'AV.4',
  },
  {
    id: 'API-04',
    partner: 'CoreLogic AVM & ValEx Panel Hub',
    protocol: 'REST JSON · OAuth2 Client Creds',
    slaAndTimeout: 'AVM ≤ 4s · Panel async webhook (2–5d)',
    idempotencyAndFallback: 'Low confidence or LVR >80% auto-cascades to ValEx Desktop/Full valuation.',
    securityControl: 'Signed webhook HMAC validation; CPG 229 climate overlay included.',
    capabilityRef: 'AV.14',
  },
  {
    id: 'API-05',
    partner: 'PEXA Workspace, FASTRefi & AP+ CoP',
    protocol: 'REST JSON + Webhooks · mTLS',
    slaAndTimeout: '≤ 3s API ACK · CoP ≤ 1.5s pre-payout',
    idempotencyAndFallback: 'Idempotency key per disbursement; outage falls back to manual RTGS desk (REG-04).',
    securityControl: 'CoP name-match + SPF scam-hold gate before RTGS release (REG-29, REG-30).',
    capabilityRef: 'S.9, S.11',
  },
  {
    id: 'API-06',
    partner: 'AU AI OCR & Credit Copilot Inference',
    protocol: 'Private VPC REST · Sydney (ap-southeast-2)',
    slaAndTimeout: 'OCR ≤ 8s p95 · Copilot memo ≤ 4s',
    idempotencyAndFallback: 'Fields <90% confidence route to human keying queue; zero auto-decline.',
    securityControl: 'Pre-OCR TFN regex redaction; zero external model training; APP 1.7–1.9 notice.',
    capabilityRef: 'A.18, CO.12',
  },
];

export const ARS_223_SCHEMA: Ars223FieldRow[] = [
  { arsCode: 'ARS223-01', fieldName: 'New Residential Lending Funded ($)', sourceEntity: 'LoanFacilitySplit', validationRule: 'Sum of settled tranches in reporting quarter; reconciles 100% to GL.', frequency: 'Quarterly' },
  { arsCode: 'ARS223-02', fieldName: 'DTI ≥ 6.0x Share (OO vs. Investor)', sourceEntity: 'HomeLoanApplication', validationRule: 'Exclude verified new-build & bridging exemptions; alert at 17% warning / 20% hard cap.', frequency: 'Daily monitor / Quarterly file' },
  { arsCode: 'ARS223-03', fieldName: 'LVR Buckets (≤60, 60–80, 80–90, >90%)', sourceEntity: 'SecurityCollateral + LoanFacilitySplit', validationRule: 'Calculated on approved security value net of LMI capitalisation flags.', frequency: 'Quarterly' },
  { arsCode: 'ARS223-04', fieldName: 'Serviceability Buffer & Floor Applied', sourceEntity: 'HomeLoanApplication', validationRule: 'Records exact buffer (3.0% standard vs. 1.0% streamline refi) and floor rate (5.75%).', frequency: 'Quarterly' },
  { arsCode: 'ARS223-05', fieldName: 'Interest-Only & 90+ DPD Arrears / Hardship', sourceEntity: 'LoanFacilitySplit + ComplianceAuditEvent', validationRule: 'Separates IO expiry pipeline, NCC s.72 hardship flags, and FHI-protected accounts.', frequency: 'Monthly / Quarterly' },
];

export const MIGRATION_WAVES: MigrationWave[] = [
  {
    wave: 'Wave 0 · Greenfield Core & Shadow Sync (M3–M4)',
    scope: 'New direct & banker originations only (zero legacy migration risk).',
    strategy: 'Stand up new BIAN-aligned origination store in Sydney (ap-southeast-2) writing directly to Core Banking APIs.',
    zeroDisruptionControl: 'Idempotent account creation keys + daily GL reconciliation.',
    exitCriteria: '500-deal parity test passes with $0.00 variance vs. credit risk reference sheet.',
  },
  {
    wave: 'Wave 1 · 30-Broker Pilot & Coexistence (M5–M8)',
    scope: '30 accredited pilot brokers via LIXI 2.2 + 200 live settled loans.',
    strategy: 'Dual-channel routing: pilot brokers submit to Eric Home; non-pilot brokers continue on legacy portal.',
    zeroDisruptionControl: 'Broker ACL routing table allows instant fallback to legacy queue if needed.',
    exitCriteria: '200 pilot loans settled (>98% on-time), OCR ≥92%, CDR purge audit passed.',
  },
  {
    wave: 'Wave 2 · In-Flight Pipeline Cutover (M9–M10)',
    scope: 'Open conditional approvals (<90d) & pre-settlement deals.',
    strategy: 'Drain-out approach: existing in-flight deals settle in legacy while all new applications open exclusively on Eric Home.',
    zeroDisruptionControl: 'Zero mid-flight deal re-keying; shared read-only status lookup during 90-day drain.',
    exitCriteria: '100% of new AU originations live across all 8 states; legacy new intake closed.',
  },
  {
    wave: 'Wave 3 · Back-Book Servicing Onboarding & Sunset (M11–M12)',
    scope: 'Existing active home loan book for Stage 5 Self-Serve Hub (Redraw, Refix, Discharge).',
    strategy: 'Read-through Core Banking API adapter exposes existing loans in Stage 5 Hub without risky bulk core balance migration.',
    zeroDisruptionControl: '90-day parallel run + automated balance/offset linkage verification (ASIC REP 837).',
    exitCriteria: 'CPS 230 DR drill passed (RTO ≤15m / RPO ≤5m); SteerCo approves legacy origination sunset.',
  },
];

export function generateDataIntegrationMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Data, Integration & Migration Specification',
    '',
    `> Canonical lending data entities, LIXI 2.2 ↔ BIAN 9.0 field mapping, external AU API contracts, APRA ARS 223 reporting schema, and 4-wave migration plan. Snapshot: **${DATA_SPEC_AS_OF}**. Cross-references: [\`docs/database-data-model.md\`](./database-data-model.md) (Conceptual ERD, 14-table PostgreSQL 16 schema & Firestore mapping) · [\`docs/architecture.md\`](./architecture.md) · [\`docs/non-functional-requirements.md\`](./non-functional-requirements.md) · [\`docs/go-live-and-change-plan.md\`](./go-live-and-change-plan.md).`,
    '',
    '## Canonical Lending Data Entities (6)',
    '',
    '| ID | Entity | BIAN 9.0 Domain | Primary Key | Key Attributes | Classification & Retention |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const e of CANONICAL_ENTITIES) {
    lines.push(`| ${e.id} | **${e.entity}** | ${e.bianDomain} | ${e.primaryKey} | ${e.keyAttributes} | ${e.retentionAndClass} |`);
  }

  lines.push('', '## LIXI 2.2 ↔ BIAN 9.0 ↔ Core Mapping', '');
  lines.push('| Domain | LIXI 2.2 Source Path | Canonical Field | BIAN 9.0 Operation | Core / Engine Target |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const m of LIXI_BIAN_MAPPINGS) {
    lines.push(`| **${m.domain}** | \`${m.lixi22Path}\` | \`${m.canonicalField}\` | \`${m.bianOperation}\` | ${m.coreSystemTarget} |`);
  }

  lines.push('', '## External Australian API Contracts', '');
  lines.push('| ID | Integration Partner | Protocol | SLA / Timeout | Idempotency & Fallback | Security Control | Caps |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :---: |');
  for (const a of EXTERNAL_API_CONTRACTS) {
    lines.push(`| ${a.id} | **${a.partner}** | ${a.protocol} | ${a.slaAndTimeout} | ${a.idempotencyAndFallback} | ${a.securityControl} | ${a.capabilityRef} |`);
  }

  lines.push('', '## APRA ARS 223 Regulatory Reporting Schema', '');
  lines.push('| Code | Reporting Field | Source Entity | Validation & Threshold Rule | Frequency |');
  lines.push('| :--- | :--- | :--- | :--- | :---: |');
  for (const f of ARS_223_SCHEMA) {
    lines.push(`| ${f.arsCode} | **${f.fieldName}** | ${f.sourceEntity} | ${f.validationRule} | ${f.frequency} |`);
  }

  lines.push('', '## 4-Wave Migration & Coexistence Strategy', '');
  lines.push('| Wave | Scope | Strategy | Zero-Disruption Control | Exit Criteria |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const w of MIGRATION_WAVES) {
    lines.push(`| **${w.wave}** | ${w.scope} | ${w.strategy} | ${w.zeroDisruptionControl} | ${w.exitCriteria} |`);
  }

  lines.push(formatRevisionMarkdown('dataspec'));
  return lines.join('\n');
}
