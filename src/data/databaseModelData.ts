import { formatRevisionMarkdown } from './revisionHistory';

export type BoundedContextId =
  | 'party'
  | 'origination'
  | 'facility'
  | 'collateral'
  | 'documents'
  | 'governance';

export type DataClassification =
  | 'Internal'
  | 'Confidential'
  | 'Restricted PII'
  | 'Regulated WORM';

export interface ConceptualDomain {
  id: BoundedContextId;
  name: string;
  bianServiceDomain: string;
  canonicalEntities: string;
  owner: string;
  summary: string;
  accentHex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

export interface ConceptualEntityNode {
  id: string;
  name: string;
  domainId: BoundedContextId;
  canonicalRef: string;
  physicalTables: string[];
  description: string;
  keyAttributes: string[];
  /** SVG layout coordinates inside 1080 x 560 canvas */
  x: number;
  y: number;
}

export interface ConceptualRelationship {
  id: string;
  from: string;
  to: string;
  cardinality: '1:N' | '1:1' | 'M:N' | 'N:1';
  label: string;
  businessRule: string;
}

export interface TableColumnSpec {
  name: string;
  pgType: string;
  key: 'PK' | 'FK' | 'PK, FK' | 'UK' | '';
  nullable: boolean;
  classification: DataClassification;
  fkTarget?: string;
  description: string;
}

export interface PhysicalTableSpec {
  id: string;
  tableName: string;
  displayName: string;
  domainId: BoundedContextId;
  canonicalRef: string;
  bianDomain: string;
  tableKind: 'Core Entity' | 'Bridge (M:N)' | 'Append-Only Ledger' | 'Reference Config';
  estimatedVolume: string;
  partitioning: string;
  retention: string;
  rlsPolicy: string;
  regRefs: string[];
  indexes: string[];
  summary: string;
  columns: TableColumnSpec[];
}

export interface FirestoreMappingItem {
  id: string;
  firestorePath: string;
  schemaName: string;
  prototypeRole: string;
  targetTables: string[];
  targetStorageTier: string;
  evolutionNotes: string;
  securityInvariants: string;
}

export interface StorageGovernanceRule {
  id: string;
  category: 'Residency & DR' | 'Encryption & PII' | 'Retention & Purge' | 'Access & Isolation' | 'Performance & Indexing';
  controlName: string;
  specification: string;
  nfrOrRegRef: string;
  enforcementLayer: string;
}

export const CONCEPTUAL_DOMAINS: ConceptualDomain[] = [
  {
    id: 'party',
    name: 'Party & Financial Identity',
    bianServiceDomain: 'Party Reference Data · Customer Agreement',
    canonicalEntities: 'ENT-01',
    owner: 'Digital Identity & Open Banking Squad',
    summary:
      'Individual, joint, guarantor, and trust/company parties, ARNECC VOI / biometric liveness proofs, DFV Safe Mode flags, and 90-day TTL CDR bank feed snapshots.',
    accentHex: '#2563EB',
    bgClass: 'bg-blue-50/70',
    borderClass: 'border-blue-200',
    textClass: 'text-blue-800',
  },
  {
    id: 'origination',
    name: 'Origination & Credit Decisioning',
    bianServiceDomain: 'Consumer Loan Origination · Credit Assessment',
    canonicalEntities: 'ENT-02',
    owner: 'Credit Decisioning & Origination Squad',
    summary:
      'End-to-end loan application header (Explore → Close), 30-day draft resume, 90-day pre-approval expiry, and immutable APRA APS 220 / NCCP s.130 serviceability snapshots.',
    accentHex: '#C80000',
    bgClass: 'bg-red-50/70',
    borderClass: 'border-red-200',
    textClass: 'text-red-800',
  },
  {
    id: 'facility',
    name: 'Product, Splits & Offset Accounts',
    bianServiceDomain: 'Mortgage Loan · Current Account',
    canonicalEntities: 'ENT-03',
    owner: 'Core Lending & Pricing Squad',
    summary:
      'Up to 4 variable/fixed loan splits per application (PRD-01..05), LVR pricing tiers, Rate Lock (0.15% rounded $10 lower-of), $10k/yr fixed ERA cap, and ASIC REP 837 linked offsets.',
    accentHex: '#0F766E',
    bgClass: 'bg-teal-50/70',
    borderClass: 'border-teal-200',
    textClass: 'text-teal-800',
  },
  {
    id: 'collateral',
    name: 'Collateral & eConveyancing',
    bianServiceDomain: 'Collateral Asset Admin · Loan Fulfillment',
    canonicalEntities: 'ENT-04',
    owner: 'Property & Settlement Squad',
    summary:
      'Torrens Title residential securities (supporting M:N cross-collateralisation), CoreLogic AVM/full valuations, CPG 229 climate/NatHERS risk, PEXA workspaces, CoP & SPF scam holds.',
    accentHex: '#B45309',
    bgClass: 'bg-amber-50/70',
    borderClass: 'border-amber-200',
    textClass: 'text-amber-800',
  },
  {
    id: 'documents',
    name: 'Documents, e-Sign & Notices',
    bianServiceDomain: 'Document Services · Customer Notification',
    canonicalEntities: 'ENT-05',
    owner: 'Fulfillment & Customer Comms Squad',
    summary:
      'Borrower uploads (DOC-01..25), outbound A4 letters (OB-01..12 incl. Wet-Sign OB-12), signable contracts (SIGN-01..11) with SHA-256 WORM digests, Wet-Ink Witness QC tracking, 48h co-borrower consent, and multi-channel notices.',
    accentHex: '#7C3AED',
    bgClass: 'bg-violet-50/70',
    borderClass: 'border-violet-200',
    textClass: 'text-violet-800',
  },
  {
    id: 'governance',
    name: 'Policy, Audit & Regulatory Ledger',
    bianServiceDomain: 'Regulatory Compliance · Internal Audit',
    canonicalEntities: 'ENT-06',
    owner: 'Risk, Compliance & SRE Platform',
    summary:
      'Append-only 7-year WORM audit ledger, versioned credit/pricing policy rulebook, NCC s.72 hardship / FHI markers, RG 271 complaints, and isolated FinCrime SMR schema.',
    accentHex: '#334155',
    bgClass: 'bg-slate-100/80',
    borderClass: 'border-slate-300',
    textClass: 'text-slate-800',
  },
];

export const CONCEPTUAL_ENTITIES: ConceptualEntityNode[] = [
  // Row 1 — Party & Governance Left/Right, Origination Center
  {
    id: 'ApplicantParty',
    name: 'Applicant / Party',
    domainId: 'party',
    canonicalRef: 'ENT-01',
    physicalTables: ['applicant_parties', 'application_applicants'],
    description:
      'Primary borrower, co-borrower, guarantor, or trust/company director with ARNECC VOI / DVS status, PEP/Sanctions result, and DFV Safe Mode flag. TFN is strictly never persisted.',
    keyAttributes: ['party_id (UUID)', 'party_type', 'voi_status', 'dfv_safe_mode', 'kyc_aml_risk'],
    x: 40,
    y: 42,
  },
  {
    id: 'FinancialProfile',
    name: 'Financial Profile (CDR)',
    domainId: 'party',
    canonicalRef: 'ENT-01',
    physicalTables: ['financial_profiles'],
    description:
      'Point-in-time verified PAYG/ABN income, HEM vs. declared living expenses, Equifax CCR liabilities, and Open Banking CDR consent metadata (raw CDR payloads auto-purged at 90 days).',
    keyAttributes: ['profile_id (UUID)', 'cdr_consent_id', 'verified_income_aud', 'hem_floor_aud', 'cdr_purge_due_at'],
    x: 40,
    y: 222,
  },
  {
    id: 'LoanApplication',
    name: 'Loan Application',
    domainId: 'origination',
    canonicalRef: 'ENT-02',
    physicalTables: ['loan_applications'],
    description:
      'Aggregate root tracking lifecycle from Draft/Scenario through Conditional, Formal, Unconditional, Settled, Active Servicing, and Discharged across Direct, Broker (LIXI 2.2), and Banker channels.',
    keyAttributes: ['application_id (UUID)', 'reference_number', 'stage_status', 'channel_code', 'preapproval_expires_at'],
    x: 390,
    y: 42,
  },
  {
    id: 'CreditAssessment',
    name: 'Credit Assessment',
    domainId: 'origination',
    canonicalRef: 'ENT-02',
    physicalTables: ['credit_assessments'],
    description:
      'Immutable APRA APS 220 & NCCP s.130 assessment snapshot recording serviceability rate, DTI ratio (with ≥6x 20% portfolio cap & new-build flag), LVR, DLA tier approval, and APP 1.7–1.9 ADM reasons.',
    keyAttributes: ['assessment_id (UUID)', 'assessment_rate_pct', 'dti_ratio', 'lvr_pct', 'dla_tier', 'decision_outcome'],
    x: 390,
    y: 222,
  },
  {
    id: 'LoanFacilitySplit',
    name: 'Loan Facility Split',
    domainId: 'facility',
    canonicalRef: 'ENT-03',
    physicalTables: ['loan_facility_splits'],
    description:
      'Individual variable or fixed sub-account (up to 4 splits per application) storing PRD-01..05 code, LVR pricing tier, Rate Lock fee/expiry, fixed ERA $10k/yr cap, and LMI/Deposit Scheme flags.',
    keyAttributes: ['facility_id (UUID)', 'product_code', 'split_amount_aud', 'interest_rate_pct', 'rate_lock_expiry'],
    x: 740,
    y: 42,
  },
  {
    id: 'OffsetAccount',
    name: 'Offset Account',
    domainId: 'facility',
    canonicalRef: 'ENT-03',
    physicalTables: ['offset_accounts'],
    description:
      '100% transaction offset sub-account (up to 10 per eligible variable facility) with BSB/Account number and ASIC REP 837 active linkage attestation.',
    keyAttributes: ['offset_account_id', 'bsb_number', 'account_number_hash', 'rep837_verified_at', 'balance_aud'],
    x: 740,
    y: 222,
  },
  // Row 2 — Collateral, Documents, Governance
  {
    id: 'SecurityCollateral',
    name: 'Security Property',
    domainId: 'collateral',
    canonicalRef: 'ENT-04',
    physicalTables: ['security_collaterals', 'collateral_linkages'],
    description:
      'AU residential real property (Torrens volume/folio, state, CoreLogic AVM / desktop / full valuation, CPG 229 climate/NatHERS risk rating, construction progress flag).',
    keyAttributes: ['collateral_id (UUID)', 'title_reference', 'au_state', 'valuation_aud', 'cpg229_climate_band'],
    x: 40,
    y: 402,
  },
  {
    id: 'SettlementInstruction',
    name: 'Settlement & Discharge',
    domainId: 'collateral',
    canonicalRef: 'ENT-04',
    physicalTables: ['settlement_instructions'],
    description:
      'PEXA eConveyancing workspace, Confirmation of Payee (CoP) & SPF Act 2025 scam hold check, FASTRefi buffer, and 10-business-day discharge SLA tracking ($350 standard fee).',
    keyAttributes: ['settlement_id (UUID)', 'pexa_workspace_id', 'cop_match_status', 'spf_hold_flag', 'discharge_due_at'],
    x: 310,
    y: 402,
  },
  {
    id: 'DocumentArtifact',
    name: 'Document & e-Sign Pack',
    domainId: 'documents',
    canonicalRef: 'ENT-05',
    physicalTables: ['document_artifacts', 'customer_notifications'],
    description:
      'Inbound borrower proofs (DOC-01..25 incl. official BDM name-link certs), outbound bank letters (OB-01..11), signable A4 contracts (SIGN-01..11), SHA-256 WORM hash, AI OCR confidence, and 48h co-borrower consent.',
    keyAttributes: ['document_id (UUID)', 'doc_code', 'worm_sha256', 'esign_status', 'consent_expires_at'],
    x: 580,
    y: 402,
  },
  {
    id: 'ComplianceLedger',
    name: 'Audit & Policy Ledger',
    domainId: 'governance',
    canonicalRef: 'ENT-06',
    physicalTables: ['compliance_audit_events', 'policy_config_versions'],
    description:
      'Immutable 7-year WORM regulatory ledger (NCCP, TMD, Hardship s.72, IDR RG 271) and versioned credit policy rulebook. FinCrime SMR records sit in a segregated zero-tipping-off schema.',
    keyAttributes: ['event_id (UUID)', 'policy_version_id', 'reg_obligation_id', 'actor_role', 'worm_locked_until'],
    x: 840,
    y: 402,
  },
];

export const CONCEPTUAL_RELATIONSHIPS: ConceptualRelationship[] = [
  {
    id: 'REL-01',
    from: 'ApplicantParty',
    to: 'LoanApplication',
    cardinality: 'M:N',
    label: 'applies / guarantees',
    businessRule:
      'Resolved via application_applicants bridge table. Supports 1–2 individual borrowers (self-serve split cap ≤2), trust/company borrowers, and family equity guarantors (mandatory ILA gate REG-13).',
  },
  {
    id: 'REL-02',
    from: 'ApplicantParty',
    to: 'FinancialProfile',
    cardinality: '1:N',
    label: 'declares & verifies',
    businessRule:
      'Each applicant may have multiple timestamped financial snapshots across pre-approval and formal refresh. Raw CDR payloads purge automatically 90 days post-decision (REG-18).',
  },
  {
    id: 'REL-03',
    from: 'LoanApplication',
    to: 'CreditAssessment',
    cardinality: '1:N',
    label: 'evaluated by',
    businessRule:
      'Every recalculation, conditional approval, formal approval, or DLA override creates a new immutable credit_assessments row rather than mutating historical decisions (NCCP s.130).',
  },
  {
    id: 'REL-04',
    from: 'LoanApplication',
    to: 'LoanFacilitySplit',
    cardinality: '1:N',
    label: 'structured into (1..4)',
    businessRule:
      'One application funds 1 to 4 loan facility splits (e.g. 50% Fixed 2-Yr + 50% Offset Variable). Sum of split_amount_aud must equal approved total_loan_amount_aud.',
  },
  {
    id: 'REL-05',
    from: 'LoanFacilitySplit',
    to: 'OffsetAccount',
    cardinality: '1:N',
    label: 'offset by (0..10)',
    businessRule:
      'Eligible variable splits (PRD-02 / PRD-03) may link up to 10 transaction offset accounts. Active interest-offset linkage must pass ASIC REP 837 verification before settlement.',
  },
  {
    id: 'REL-06',
    from: 'LoanApplication',
    to: 'SecurityCollateral',
    cardinality: 'M:N',
    label: 'secured against',
    businessRule:
      'Resolved via collateral_linkages bridge table to support single-security purchases, bridging loans, and cross-collateralised multi-property investor portfolios.',
  },
  {
    id: 'REL-07',
    from: 'LoanApplication',
    to: 'SettlementInstruction',
    cardinality: '1:N',
    label: 'settles / discharges via',
    businessRule:
      'Tracks initial PEXA settlement, construction progress drawdowns (5 stages), FASTRefi refinance payout, and eventual mortgage discharge (10-business-day SLA REG-26).',
  },
  {
    id: 'REL-08',
    from: 'SecurityCollateral',
    to: 'SettlementInstruction',
    cardinality: '1:N',
    label: 'title lodged in',
    businessRule:
      'Each PEXA settlement or discharge instruction binds to the specific Torrens Title collateral record and verifies payee BSB/account via Confirmation of Payee (CoP).',
  },
  {
    id: 'REL-09',
    from: 'LoanApplication',
    to: 'DocumentArtifact',
    cardinality: '1:N',
    label: 'evidenced by',
    businessRule:
      'Links inbound borrower proofs (DOC-01..25), outbound bank notices (OB-01..12), and ETA 1999 e-signed or wet-ink witnessed contracts (SIGN-01..11) with SHA-256 WORM integrity hashes.',
  },
  {
    id: 'REL-10',
    from: 'LoanApplication',
    to: 'ComplianceLedger',
    cardinality: '1:N',
    label: 'audited in',
    businessRule:
      'Every state transition, TMD gate check, ADM explanation, hardship notice, and outbound letter appends a tamper-evident row retained for 7 years post-closure (NFR-OBS-02).',
  },
  {
    id: 'REL-11',
    from: 'ComplianceLedger',
    to: 'CreditAssessment',
    cardinality: '1:N',
    label: 'policy version governs',
    businessRule:
      'Every CreditAssessment references an immutable policy_config_versions row so historical APRA buffer (3.00% / 1.00% refi), floor rate (5.75%), and HEM tables are 100% reproducible.',
  },
  {
    id: 'REL-12',
    from: 'FinancialProfile',
    to: 'CreditAssessment',
    cardinality: '1:N',
    label: 'inputs serviceability',
    businessRule:
      'Serviceability engine consumes verified income, 80%-shaded secondary income, MAX(declared, HEM) expenses, and 3.8% credit card limits from the active FinancialProfile.',
  },
];

export const PHYSICAL_TABLES: PhysicalTableSpec[] = [
  {
    id: 'tbl-loan-applications',
    tableName: 'loan_applications',
    displayName: 'Loan Applications (Aggregate Root)',
    domainId: 'origination',
    canonicalRef: 'ENT-02',
    bianDomain: 'Consumer Loan Origination',
    tableKind: 'Core Entity',
    estimatedVolume: '~60,000 rows / yr (national scale)',
    partitioning: 'None (indexed by status & created_at)',
    retention: '7 years post-discharge (NCCP s.133 / AML-CTF)',
    rlsPolicy: 'Borrower owns via application_applicants; Broker scoped by aggregator_broker_id; Credit/Admin full read; DFV Safe Mode hides co-borrower updates.',
    regRefs: ['REG-01', 'REG-06', 'REG-07', 'REG-08', 'REG-12'],
    indexes: [
      'PK: (application_id)',
      'UK: (reference_number)',
      'IDX: (stage_status, assigned_banker_id, updated_at DESC)',
      'IDX: (broker_accreditation_id, created_at DESC) WHERE broker_accreditation_id IS NOT NULL',
      'IDX: (draft_expires_at) WHERE stage_status = \'DRAFT\'',
    ],
    summary:
      'Primary origination header linking applicants, credit assessments, facility splits, collateral, documents, and settlement workspaces.',
    columns: [
      { name: 'application_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Immutable UUIDv7 primary key for time-ordered B-tree locality.' },
      { name: 'reference_number', pgType: 'VARCHAR(20)', key: 'UK', nullable: false, classification: 'Internal', description: 'Human-readable reference (e.g. HL-2026-8841).' },
      { name: 'lixi_transaction_id', pgType: 'VARCHAR(64)', key: 'UK', nullable: true, classification: 'Internal', description: 'LIXI 2.2 CAL message correlation ID for broker aggregator lodgements.' },
      { name: 'channel_code', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'DIRECT_WEB | MOBILE | BROKER_LIXI | BANKER_DESK.' },
      { name: 'loan_purpose', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'OWNER_OCCUPIER | INVESTOR | REFINANCE | CONSTRUCTION.' },
      { name: 'stage_status', pgType: 'VARCHAR(32)', key: '', nullable: false, classification: 'Internal', description: 'DRAFT | SUBMITTED | CONDITIONAL | FORMAL | UNCONDITIONAL | SETTLED | ACTIVE | DISCHARGED | DECLINED.' },
      { name: 'total_loan_amount_aud', pgType: 'NUMERIC(14,2)', key: '', nullable: false, classification: 'Confidential', description: 'Total requested or approved loan principal across all splits (CHECK > 0).' },
      { name: 'is_new_build_or_bridging', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Internal', description: 'Tracks APRA DTI ≥6x 20% portfolio cap exemption eligibility (REG-02).' },
      { name: 'tmd_eligibility_status', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Regulated WORM', description: 'IN_TARGET | KNOCKOUT_BLOCKED per ASIC DDO TMD rules (REG-08).' },
      { name: 'broker_bid_attested', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Regulated WORM', description: 'Mandatory RG 273 Best Interests Duty declaration for broker deals (REG-07).' },
      { name: 'dfv_safe_mode_active', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Restricted PII', description: 'Suppresses joint notifications & triggers specialist support workflow (REG-12).' },
      { name: 'doc_delivery_method', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'ESIGN_DIGITAL | WET_SIGN_EXPRESS_POST | WET_SIGN_SELF_PRINT | WET_SIGN_BRANCH (ETA 1999 preference · A.10 / FEE-08).' },
      { name: 'wet_sign_postal_address_enc', pgType: 'BYTEA', key: '', nullable: true, classification: 'Restricted PII', description: 'KMS-encrypted safe AU postal address for OB-12 Wet-Sign Express Post packs; never uses shared address when dfv_safe_mode_active = TRUE (REG-12).' },
      { name: 'draft_expires_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Internal', description: '30-day self-serve draft save/resume expiry timestamp.' },
      { name: 'preapproval_expires_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Internal', description: '90-day conditional pre-approval validity cutoff.' },
      { name: 'formal_offer_expires_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Internal', description: '21-calendar-day formal Loan Contract acceptance window (SIGN-01 / OB-04).' },
      { name: 'created_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'UTC creation timestamp (displayed in AEST/AEDT).' },
      { name: 'updated_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'Last state mutation timestamp.' },
    ],
  },
  {
    id: 'tbl-applicant-parties',
    tableName: 'applicant_parties',
    displayName: 'Applicant & Guarantor Parties',
    domainId: 'party',
    canonicalRef: 'ENT-01',
    bianDomain: 'Party Reference Data',
    tableKind: 'Core Entity',
    estimatedVolume: '~95,000 rows / yr',
    partitioning: 'None (high-selectivity PK & identity hash lookups)',
    retention: '7 years post-relationship closure (AML/CTF Act)',
    rlsPolicy: 'Strict KMS column-level encryption on PII; TFN strictly prohibited at DB constraint & app layers (REG-17).',
    regRefs: ['REG-12', 'REG-15', 'REG-17', 'REG-19'],
    indexes: [
      'PK: (party_id)',
      'UK: (auth_subject_uid) WHERE auth_subject_uid IS NOT NULL',
      'IDX: (email_blind_index)',
      'IDX: (kyc_aml_status, pep_sanctions_status)',
    ],
    summary:
      'Master party profile for individual borrowers, co-borrowers, guarantors, and trust/company entities. Never stores Australian Tax File Numbers (TFN).',
    columns: [
      { name: 'party_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique party UUIDv7.' },
      { name: 'auth_subject_uid', pgType: 'VARCHAR(128)', key: 'UK', nullable: true, classification: 'Confidential', description: 'OIDC / Firebase Auth subject UID for customer self-serve portal.' },
      { name: 'party_type', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'INDIVIDUAL | COMPANY | TRUSTEE.' },
      { name: 'legal_full_name_enc', pgType: 'BYTEA', key: '', nullable: false, classification: 'Restricted PII', description: 'AES-256-GCM KMS-encrypted current legal full name (updated under APP 13 via DOC-25 / SIGN-11).' },
      { name: 'previous_legal_names_enc', pgType: 'BYTEA', key: '', nullable: true, classification: 'Restricted PII', description: 'KMS-encrypted JSON array of verified former legal names (maiden/married/prior) + BDM cert DVS refs for AML/CTF & Land Title linking.' },
      { name: 'dob_enc', pgType: 'BYTEA', key: '', nullable: false, classification: 'Restricted PII', description: 'AES-256-GCM KMS-encrypted date of birth.' },
      { name: 'email_enc', pgType: 'BYTEA', key: '', nullable: false, classification: 'Restricted PII', description: 'Encrypted email address (searchable via HMAC email_blind_index).' },
      { name: 'email_blind_index', pgType: 'CHAR(64)', key: '', nullable: false, classification: 'Confidential', description: 'HMAC-SHA256 keyed lookup token preventing plaintext PII scans.' },
      { name: 'mobile_e164_enc', pgType: 'BYTEA', key: '', nullable: false, classification: 'Restricted PII', description: 'Encrypted AU mobile (+614...) for SMS OTP & 48h e-Sign consent.' },
      { name: 'residency_status', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Confidential', description: 'AU_CITIZEN | PERMANENT_RESIDENT | TEMP_VISA.' },
      { name: 'employment_type', pgType: 'VARCHAR(32)', key: '', nullable: false, classification: 'Confidential', description: 'PAYG_FT | PAYG_PT | SELF_EMPLOYED_ABN | TRUST_COMPANY.' },
      { name: 'voi_method_status', pgType: 'VARCHAR(32)', key: '', nullable: false, classification: 'Regulated WORM', description: 'ARNECC_BIOMETRIC_PASS | DVS_PASS | PENDING | FAILED (REG-19).' },
      { name: 'kyc_aml_risk_tier', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Regulated WORM', description: 'LOW | MEDIUM | HIGH | EDD_REQUIRED (AML/CTF Tranche 2 REG-15).' },
      { name: 'source_of_funds_verified', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Regulated WORM', description: 'Deposit & ≥25% UBO source-of-funds attestation flag.' },
      { name: 'is_first_home_buyer', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Internal', description: 'Determines 5% First Home Guarantee / state stamp duty concession.' },
      { name: 'created_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'UTC record creation timestamp.' },
    ],
  },
  {
    id: 'tbl-application-applicants',
    tableName: 'application_applicants',
    displayName: 'Application ↔ Party Roles (M:N)',
    domainId: 'party',
    canonicalRef: 'ENT-01',
    bianDomain: 'Customer Agreement',
    tableKind: 'Bridge (M:N)',
    estimatedVolume: '~105,000 rows / yr',
    partitioning: 'None',
    retention: '7 years post-discharge',
    rlsPolicy: 'Drives row-level visibility for co-borrower self-serve access & DFV separation.',
    regRefs: ['REG-12', 'REG-13', 'REG-17'],
    indexes: [
      'PK: (application_id, party_id)',
      'IDX: (party_id, applicant_role)',
    ],
    summary:
      'Resolves many-to-many relationships between applications and parties, capturing primary borrower, co-borrower, guarantor ILA sign-off, and 48h digital consent status.',
    columns: [
      { name: 'application_id', pgType: 'UUID', key: 'PK, FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Parent loan application.' },
      { name: 'party_id', pgType: 'UUID', key: 'PK, FK', nullable: false, classification: 'Internal', fkTarget: 'applicant_parties(party_id)', description: 'Linked borrower or guarantor party.' },
      { name: 'applicant_role', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'PRIMARY | CO_BORROWER | GUARANTOR | DIRECTOR.' },
      { name: 'ownership_share_pct', pgType: 'NUMERIC(5,2)', key: '', nullable: false, classification: 'Confidential', description: 'Borrower ownership or UBO share (CHECK 0..100).' },
      { name: 'privacy_consent_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Regulated WORM', description: 'Timestamp of signed Privacy & Credit Reporting consent (SIGN-02 / REG-17).' },
      { name: 'guarantor_ila_verified', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Regulated WORM', description: 'Mandatory Independent Legal Advice certificate check for guarantors (REG-13).' },
      { name: 'co_borrower_consent_48h', pgType: 'VARCHAR(16)', key: '', nullable: true, classification: 'Regulated WORM', description: 'PENDING | APPROVED | EXPIRED for post-settlement variation SMS consent.' },
    ],
  },
  {
    id: 'tbl-financial-profiles',
    tableName: 'financial_profiles',
    displayName: 'Verified Financial Profiles & CDR',
    domainId: 'party',
    canonicalRef: 'ENT-01',
    bianDomain: 'Customer Financial Profile',
    tableKind: 'Core Entity',
    estimatedVolume: '~110,000 rows / yr',
    partitioning: 'None (TTL purge job runs daily on cdr_raw_payload_enc)',
    retention: 'Summary metrics 7 years; raw CDR payload strictly ≤ 90 days (REG-18)',
    rlsPolicy: 'Restricted to owning borrower & assigned credit analyst; raw CDR blob wiped on consent revoke or 90-day expiry.',
    regRefs: ['REG-01', 'REG-18', 'REG-28'],
    indexes: [
      'PK: (profile_id)',
      'IDX: (application_id, captured_at DESC)',
      'IDX: (cdr_purge_due_at) WHERE cdr_raw_purged_at IS NULL',
    ],
    summary:
      'Stores verified borrower income, shaded secondary income, HEM vs. declared expenses, Equifax CCR credit commitments, and CDR Open Banking consent/purge tracking.',
    columns: [
      { name: 'profile_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique financial snapshot UUIDv7.' },
      { name: 'application_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Associated loan application.' },
      { name: 'party_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'applicant_parties(party_id)', description: 'Applicant whose finances are captured.' },
      { name: 'gross_base_income_aud', pgType: 'NUMERIC(12,2)', key: '', nullable: false, classification: 'Confidential', description: 'Verified annual gross PAYG or ABN base income.' },
      { name: 'other_income_raw_aud', pgType: 'NUMERIC(12,2)', key: '', nullable: false, classification: 'Confidential', description: 'Bonus, overtime, rental, or dividend income prior to 80% shading.' },
      { name: 'declared_expenses_mo_aud', pgType: 'NUMERIC(10,2)', key: '', nullable: false, classification: 'Confidential', description: 'Applicant-declared monthly household living expenses.' },
      { name: 'hem_benchmark_mo_aud', pgType: 'NUMERIC(10,2)', key: '', nullable: false, classification: 'Internal', description: 'Melbourne Institute HEM benchmark floor for household size & state.' },
      { name: 'credit_card_limits_aud', pgType: 'NUMERIC(12,2)', key: '', nullable: false, classification: 'Confidential', description: 'Total Equifax CCR verified revolving limits (assessed at 3.8%/mo).' },
      { name: 'other_debt_mo_aud', pgType: 'NUMERIC(10,2)', key: '', nullable: false, classification: 'Confidential', description: 'Verified monthly personal loan, car finance, BNPL, and HECS/HELP outgoings.' },
      { name: 'ccr_rhi_12m_clean', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Confidential', description: '12-month clean Equifax Repayment History Information (required for 1.00% refi buffer).' },
      { name: 'cdr_consent_id', pgType: 'VARCHAR(80)', key: '', nullable: true, classification: 'Regulated WORM', description: 'ACCC CDR ADR consent receipt ID (REG-18).' },
      { name: 'cdr_purge_due_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Regulated WORM', description: 'Hard 90-day TTL deadline for automated raw Open Banking data deletion.' },
      { name: 'cdr_raw_purged_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Regulated WORM', description: 'Timestamp confirming raw CDR payload deletion or customer revocation.' },
      { name: 'captured_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'Timestamp of verification snapshot.' },
    ],
  },
  {
    id: 'tbl-policy-config-versions',
    tableName: 'policy_config_versions',
    displayName: 'Credit & Pricing Policy Versions',
    domainId: 'governance',
    canonicalRef: 'ENT-06',
    bianDomain: 'Credit Risk Policy',
    tableKind: 'Reference Config',
    estimatedVolume: '~50 versions / yr (append-only)',
    partitioning: 'None',
    retention: 'Permanent (required to reproduce historical NCCP assessments)',
    rlsPolicy: 'Read-only for services & bankers; write restricted to Chief Risk Officer / Credit Policy Admin with dual approval.',
    regRefs: ['REG-02', 'REG-21', 'REG-23'],
    indexes: [
      'PK: (policy_version_id)',
      'UK: (version_tag)',
      'IDX: (effective_from DESC) WHERE is_active = TRUE',
    ],
    summary:
      'Immutable versioned credit policy & pricing parameters (APRA 3.00% buffer, 5.75% floor, 1.00% streamline refi buffer, DTI ≥6x 20% cap, $350 discharge fee, 0.15% Rate Lock).',
    columns: [
      { name: 'policy_version_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Immutable policy version key referenced by credit_assessments.' },
      { name: 'version_tag', pgType: 'VARCHAR(32)', key: 'UK', nullable: false, classification: 'Internal', description: 'Semantic tag (e.g. POL-2026.12-RBA-HOLD).' },
      { name: 'apra_buffer_rate_pct', pgType: 'NUMERIC(5,3)', key: '', nullable: false, classification: 'Internal', description: 'Standard APRA APS 220 serviceability buffer (default 3.000%).' },
      { name: 'floor_rate_pct', pgType: 'NUMERIC(5,3)', key: '', nullable: false, classification: 'Internal', description: 'Minimum assessment floor rate (default 5.750%).' },
      { name: 'refi_buffer_rate_pct', pgType: 'NUMERIC(5,3)', key: '', nullable: false, classification: 'Internal', description: 'Streamlined like-for-like refinance buffer (default 1.000%).' },
      { name: 'dti_portfolio_cap_pct', pgType: 'NUMERIC(5,2)', key: '', nullable: false, classification: 'Internal', description: 'APRA DTI ≥6x portfolio speed limit (20.00% separate OO & Investor).' },
      { name: 'dti_hard_ceiling', pgType: 'NUMERIC(4,2)', key: '', nullable: false, classification: 'Internal', description: 'Hard DTI policy decline threshold (8.00x standard).' },
      { name: 'rate_lock_fee_pct', pgType: 'NUMERIC(5,3)', key: '', nullable: false, classification: 'Internal', description: 'Canonical Eric Home Rate Lock fee (0.150%, rounded to nearest $10).' },
      { name: 'discharge_fee_aud', pgType: 'NUMERIC(8,2)', key: '', nullable: false, classification: 'Internal', description: 'Standard mortgage discharge fee ($350.00).' },
      { name: 'effective_from', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Regulated WORM', description: 'Policy effective activation timestamp.' },
      { name: 'approved_by_far_officer', pgType: 'VARCHAR(64)', key: '', nullable: false, classification: 'Regulated WORM', description: 'FAR Accountable Executive sign-off ID (REG-23).' },
      { name: 'is_active', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Internal', description: 'Indicates current active production rulebook.' },
    ],
  },
  {
    id: 'tbl-credit-assessments',
    tableName: 'credit_assessments',
    displayName: 'Immutable Credit Assessments',
    domainId: 'origination',
    canonicalRef: 'ENT-02',
    bianDomain: 'Credit Assessment',
    tableKind: 'Append-Only Ledger',
    estimatedVolume: '~180,000 rows / yr',
    partitioning: 'None (or annual range on assessed_at at >5M rows)',
    retention: '7 years post-discharge (NCCP s.130/133)',
    rlsPolicy: 'Append-only (UPDATE/DELETE revoked); APP 1.7–1.9 ADM explanation payload readable by borrower upon request.',
    regRefs: ['REG-01', 'REG-02', 'REG-23', 'REG-27'],
    indexes: [
      'PK: (assessment_id)',
      'IDX: (application_id, assessed_at DESC)',
      'IDX: (dti_ge_6x_flag, assessed_at DESC) WHERE decision_outcome = \'APPROVED\'',
    ],
    summary:
      'Append-only record of every automated or credit-officer serviceability decision, capturing exact APRA DTI/LVR metrics, DLA approval tier, and Privacy ADM explanation JSON.',
    columns: [
      { name: 'assessment_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Immutable assessment UUIDv7.' },
      { name: 'application_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Target loan application.' },
      { name: 'policy_version_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'policy_config_versions(policy_version_id)', description: 'Exact policy version applied.' },
      { name: 'assessment_rate_pct', pgType: 'NUMERIC(5,3)', key: '', nullable: false, classification: 'Internal', description: 'MAX(product_rate + buffer, floor_rate).' },
      { name: 'max_borrowing_power_aud', pgType: 'NUMERIC(14,2)', key: '', nullable: false, classification: 'Confidential', description: 'Calculated maximum serviceable principal.' },
      { name: 'net_monthly_surplus_aud', pgType: 'NUMERIC(12,2)', key: '', nullable: false, classification: 'Confidential', description: 'Post-stress monthly uncommitted income (NDI).' },
      { name: 'lvr_pct', pgType: 'NUMERIC(5,2)', key: '', nullable: false, classification: 'Confidential', description: 'Loan-to-Value Ratio including capitalised LMI (CHECK <= 95.00).' },
      { name: 'dti_ratio', pgType: 'NUMERIC(5,2)', key: '', nullable: false, classification: 'Confidential', description: 'Total debt-to-gross-income multiple.' },
      { name: 'dti_ge_6x_flag', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Regulated WORM', description: 'Feeds real-time APRA DTI ≥6x 20% portfolio cap telemetry (REG-02).' },
      { name: 'decision_outcome', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Regulated WORM', description: 'AUTO_APPROVE | REFER_CREDIT | APPROVED | DECLINED.' },
      { name: 'dla_tier_approved', pgType: 'VARCHAR(16)', key: '', nullable: true, classification: 'Regulated WORM', description: 'AUTO | TIER_1 | TIER_2 | TIER_3 | TIER_4_CC.' },
      { name: 'adm_explanation_json', pgType: 'JSONB', key: '', nullable: false, classification: 'Regulated WORM', description: 'Human-readable Automated Decision Making factors per Privacy Act APP 1.7–1.9 (REG-27).' },
      { name: 'assessed_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'Immutable decision timestamp.' },
    ],
  },
  {
    id: 'tbl-loan-facility-splits',
    tableName: 'loan_facility_splits',
    displayName: 'Loan Facility Splits & Pricing',
    domainId: 'facility',
    canonicalRef: 'ENT-03',
    bianDomain: 'Mortgage Loan',
    tableKind: 'Core Entity',
    estimatedVolume: '~95,000 rows / yr (~1.6 splits/loan)',
    partitioning: 'None',
    retention: '7 years post-discharge',
    rlsPolicy: 'Scoped to owning borrower, assigned banker/broker, and Core Lending ledger sync service.',
    regRefs: ['REG-08', 'REG-21', 'REG-25'],
    indexes: [
      'PK: (facility_id)',
      'IDX: (application_id, split_sequence)',
      'IDX: (fixed_expiry_date) WHERE rate_type = \'FIXED\'',
      'IDX: (rate_lock_expires_at) WHERE rate_lock_active = TRUE',
    ],
    summary:
      'Represents each variable or fixed loan sub-account (1..4 splits per application), storing PRD-01..05 product code, LVR pricing, Rate Lock lock-in, and fixed-rate rollover dates.',
    columns: [
      { name: 'facility_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique facility split UUIDv7.' },
      { name: 'application_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Parent loan application.' },
      { name: 'core_account_id', pgType: 'VARCHAR(40)', key: 'UK', nullable: true, classification: 'Confidential', description: 'Core banking ledger account ID provisioned at Stage 4 Setup.' },
      { name: 'split_sequence', pgType: 'SMALLINT', key: '', nullable: false, classification: 'Internal', description: 'Split index 1..4 (CHECK split_sequence BETWEEN 1 AND 4).' },
      { name: 'product_code', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'PRD-01..PRD-05 canonical Eric Home product identifier.' },
      { name: 'rate_type', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'VARIABLE | FIXED_1Y | FIXED_2Y | FIXED_3Y | FIXED_5Y.' },
      { name: 'repayment_type', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'PRINCIPAL_INTEREST | INTEREST_ONLY (max 5 yrs OO / 10 yrs Inv).' },
      { name: 'split_amount_aud', pgType: 'NUMERIC(14,2)', key: '', nullable: false, classification: 'Confidential', description: 'Principal balance allocated to this split.' },
      { name: 'interest_rate_pct', pgType: 'NUMERIC(5,3)', key: '', nullable: false, classification: 'Confidential', description: 'Effective customer annual interest rate after LVR/package discount.' },
      { name: 'comparison_rate_pct', pgType: 'NUMERIC(5,3)', key: '', nullable: false, classification: 'Internal', description: 'Statutory NCCP Reg 99 comparison rate ($150k / 25-year basis).' },
      { name: 'fixed_era_cap_aud', pgType: 'NUMERIC(10,2)', key: '', nullable: false, classification: 'Internal', description: 'Annual fee-free extra repayment cap ($10,000/yr on fixed splits; unlimited variable).' },
      { name: 'rate_lock_active', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Internal', description: 'True when 90-day lower-of Rate Lock elected (0.15% rounded $10; Contract of Sale gated).' },
      { name: 'rate_lock_expires_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Internal', description: '90-day Rate Lock expiry timestamp.' },
      { name: 'lmi_scheme_code', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'NONE | LMI_PAID | LMI_CAPITALISED | FHB_5PCT_GUARANTEE | SINGLE_PARENT_2PCT.' },
      { name: 'fixed_expiry_date', pgType: 'DATE', key: '', nullable: true, classification: 'Internal', description: 'Triggers 60-day pre-expiry refix/rollover customer notification.' },
    ],
  },
  {
    id: 'tbl-offset-accounts',
    tableName: 'offset_accounts',
    displayName: '100% Offset Accounts (REP 837)',
    domainId: 'facility',
    canonicalRef: 'ENT-03',
    bianDomain: 'Current Account',
    tableKind: 'Core Entity',
    estimatedVolume: '~85,000 active rows',
    partitioning: 'None',
    retention: '7 years post-closure',
    rlsPolicy: 'Borrower self-serve read; ASIC REP 837 nightly reconciliation job verifies linkage integrity.',
    regRefs: ['REG-21', 'REG-22'],
    indexes: [
      'PK: (offset_account_id)',
      'IDX: (facility_id, linkage_status)',
      'IDX: (rep837_last_verified_at) WHERE linkage_status = \'ACTIVE\'',
    ],
    summary:
      'Tracks up to 10 linked 100% transaction offset accounts per eligible variable facility, enforcing automated ASIC REP 837 interest-linkage verification.',
    columns: [
      { name: 'offset_account_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique offset link UUIDv7.' },
      { name: 'facility_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'loan_facility_splits(facility_id)', description: 'Eligible variable facility split (PRD-02 / PRD-03).' },
      { name: 'bsb_number', pgType: 'CHAR(6)', key: '', nullable: false, classification: 'Confidential', description: '6-digit Australian BSB.' },
      { name: 'account_number_enc', pgType: 'BYTEA', key: '', nullable: false, classification: 'Restricted PII', description: 'KMS-encrypted transaction account number.' },
      { name: 'linkage_status', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Regulated WORM', description: 'ACTIVE | PENDING_VERIFY | UNLINKED | REMEDIATION_ALERT.' },
      { name: 'rep837_last_verified_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Regulated WORM', description: 'Automated nightly check confirming 100% interest offset is active (ASIC REP 837).' },
      { name: 'cached_balance_aud', pgType: 'NUMERIC(14,2)', key: '', nullable: false, classification: 'Confidential', description: 'Near-real-time balance synced from Core Banking event stream.' },
    ],
  },
  {
    id: 'tbl-security-collaterals',
    tableName: 'security_collaterals',
    displayName: 'Residential Security Properties',
    domainId: 'collateral',
    canonicalRef: 'ENT-04',
    bianDomain: 'Collateral Asset Admin',
    tableKind: 'Core Entity',
    estimatedVolume: '~65,000 rows / yr',
    partitioning: 'None',
    retention: '7 years post-mortgage discharge',
    rlsPolicy: 'Scoped to linked applications; valuation PDFs stored in AU WORM object store.',
    regRefs: ['REG-19', 'REG-24'],
    indexes: [
      'PK: (collateral_id)',
      'IDX: (au_state, postcode)',
      'UK: (torrens_title_ref, au_state) WHERE torrens_title_ref IS NOT NULL',
    ],
    summary:
      'Australian residential property securities capturing Torrens Title references, CoreLogic AVM/desktop/full valuations, CPG 229 climate/NatHERS risk scores, and construction status.',
    columns: [
      { name: 'collateral_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique security asset UUIDv7.' },
      { name: 'torrens_title_ref', pgType: 'VARCHAR(64)', key: '', nullable: true, classification: 'Confidential', description: 'State Land Registry Volume/Folio or Lot/Plan identifier.' },
      { name: 'property_address_enc', pgType: 'BYTEA', key: '', nullable: false, classification: 'Restricted PII', description: 'Encrypted full street address (GNAF-validated).' },
      { name: 'suburb', pgType: 'VARCHAR(80)', key: '', nullable: false, classification: 'Internal', description: 'Suburb name for geographic concentration reporting (ARS 223).' },
      { name: 'au_state', pgType: 'CHAR(3)', key: '', nullable: false, classification: 'Internal', description: 'NSW | VIC | QLD | WA | SA | TAS | ACT | NT.' },
      { name: 'postcode', pgType: 'CHAR(4)', key: '', nullable: false, classification: 'Internal', description: '4-digit AU postcode (drives APRA postcode concentration & flood zones).' },
      { name: 'property_type', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'HOUSE | TOWNHOUSE | APARTMENT | LAND_BUILD.' },
      { name: 'valuation_method', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'CORELOGIC_AVM | DESKTOP | KERBSIDE | FULL_PHYSICAL | CONTRACT_PRICE.' },
      { name: 'valuation_amount_aud', pgType: 'NUMERIC(14,2)', key: '', nullable: false, classification: 'Confidential', description: 'Adopted bank security value for LVR computation.' },
      { name: 'avm_confidence_band', pgType: 'VARCHAR(16)', key: '', nullable: true, classification: 'Internal', description: 'HIGH | MEDIUM | LOW (Low escalates automatically to Full Valuation).' },
      { name: 'cpg229_climate_risk', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Regulated WORM', description: 'LOW | MODERATE | ELEVATED | HIGH (APRA CPG 229 flood/bushfire REG-24).' },
      { name: 'nathers_star_rating', pgType: 'NUMERIC(3,1)', key: '', nullable: true, classification: 'Internal', description: 'NatHERS energy efficiency score (≥7.0 stars eligible for Green Home discount).' },
      { name: 'valued_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'Valuation date (valid 90 days for settlement).' },
    ],
  },
  {
    id: 'tbl-collateral-linkages',
    tableName: 'collateral_linkages',
    displayName: 'Application ↔ Collateral Links (M:N)',
    domainId: 'collateral',
    canonicalRef: 'ENT-04',
    bianDomain: 'Collateral Asset Admin',
    tableKind: 'Bridge (M:N)',
    estimatedVolume: '~70,000 rows / yr',
    partitioning: 'None',
    retention: '7 years post-discharge',
    rlsPolicy: 'Inherits access scope from parent loan_applications row.',
    regRefs: ['REG-02', 'REG-19'],
    indexes: [
      'PK: (application_id, collateral_id)',
      'IDX: (collateral_id)',
    ],
    summary:
      'Enables cross-collateralisation, bridging loans, and family equity guarantee securities across multiple properties.',
    columns: [
      { name: 'application_id', pgType: 'UUID', key: 'PK, FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Secured loan application.' },
      { name: 'collateral_id', pgType: 'UUID', key: 'PK, FK', nullable: false, classification: 'Internal', fkTarget: 'security_collaterals(collateral_id)', description: 'Pledged property security.' },
      { name: 'mortgage_priority', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'FIRST_REGISTERED | SECOND_REGISTERED | GUARANTOR_SECURITY.' },
      { name: 'allocated_security_pct', pgType: 'NUMERIC(5,2)', key: '', nullable: false, classification: 'Confidential', description: 'Security apportionment percentage (CHECK 0..100).' },
    ],
  },
  {
    id: 'tbl-settlement-instructions',
    tableName: 'settlement_instructions',
    displayName: 'PEXA Settlement, CoP & Discharge',
    domainId: 'collateral',
    canonicalRef: 'ENT-04',
    bianDomain: 'Loan Fulfillment',
    tableKind: 'Core Entity',
    estimatedVolume: '~75,000 rows / yr',
    partitioning: 'None',
    retention: '7 years post-settlement/discharge',
    rlsPolicy: 'Settlement ops, conveyancer portal token, and Fraud/SPF analysts only.',
    regRefs: ['REG-19', 'REG-26', 'REG-29', 'REG-30'],
    indexes: [
      'PK: (settlement_id)',
      'UK: (pexa_workspace_id) WHERE pexa_workspace_id IS NOT NULL',
      'IDX: (scheduled_date, settlement_status)',
      'IDX: (discharge_sla_due_at) WHERE instruction_type = \'DISCHARGE\'',
    ],
    summary:
      'Coordinates PEXA eConveyancing settlement, 5-stage construction drawdowns, FASTRefi payout, optional Change of Name on Title dealings (Consent of Mortgagee), Confirmation of Payee (CoP), SPF Act 2025 scam holds, and 10-business-day discharge SLAs.',
    columns: [
      { name: 'settlement_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique settlement or discharge instruction UUIDv7.' },
      { name: 'application_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Parent loan application.' },
      { name: 'collateral_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'security_collaterals(collateral_id)', description: 'Property title being mortgaged, updated, or discharged.' },
      { name: 'instruction_type', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'PURCHASE | FAST_REFI | CONSTRUCTION_DRAW | TITLE_NAME_CHANGE | DISCHARGE.' },
      { name: 'pexa_workspace_id', pgType: 'VARCHAR(40)', key: 'UK', nullable: true, classification: 'Confidential', description: 'PEXA eConveyancing workspace reference (REG-19).' },
      { name: 'settlement_status', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Internal', description: 'BOOKED | SHORTFALL_ALERT | READY_TO_SETTLE | SPF_HOLD | SETTLED | DISCHARGED.' },
      { name: 'shortfall_amount_aud', pgType: 'NUMERIC(12,2)', key: '', nullable: false, classification: 'Confidential', description: 'Live calculated funds-to-complete gap (prevents PP-20 settlement drift).' },
      { name: 'cop_match_status', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Regulated WORM', description: 'EXACT_MATCH | CLOSE_MATCH | NO_MATCH | UNVERIFIED (Confirmation of Payee REG-30).' },
      { name: 'spf_scam_hold_active', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Regulated WORM', description: 'Scams Prevention Framework Act 2025 cooling-off hold flag (REG-29).' },
      { name: 'scheduled_date', pgType: 'DATE', key: '', nullable: false, classification: 'Internal', description: 'Scheduled settlement or drawdown date.' },
      { name: 'discharge_sla_due_at', pgType: 'TIMESTAMPTZ', key: '', nullable: true, classification: 'Regulated WORM', description: 'Statutory 10-business-day discharge completion deadline (REG-26).' },
    ],
  },
  {
    id: 'tbl-document-artifacts',
    tableName: 'document_artifacts',
    displayName: 'Documents, AI OCR & e-Sign Vault',
    domainId: 'documents',
    canonicalRef: 'ENT-05',
    bianDomain: 'Document Services',
    tableKind: 'Core Entity',
    estimatedVolume: '~750,000 rows / yr (~12 docs/deal)',
    partitioning: 'Range by created_at (annual)',
    retention: '7 years WORM Object Lock (S3/GCS Sydney)',
    rlsPolicy: 'Pre-signed short-lived URLs (≤5 min TTL); TFN redaction verified prior to persistence (zero TFN rule).',
    regRefs: ['REG-17', 'REG-19', 'REG-21'],
    indexes: [
      'PK: (document_id)',
      'IDX: (application_id, doc_direction, doc_code)',
      'IDX: (esign_envelope_id) WHERE esign_envelope_id IS NOT NULL',
    ],
    summary:
      'Metadata index for all inbound proofs (DOC-01..25), outbound A4 letters (OB-01..12), and signable legal packs (SIGN-01..11) supporting both ETA 1999 e-Sign and Wet-Sign Express Post / Witness QC in AU-sovereign WORM object storage.',
    columns: [
      { name: 'document_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique artifact UUIDv7.' },
      { name: 'application_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Parent loan application.' },
      { name: 'party_id', pgType: 'UUID', key: 'FK', nullable: true, classification: 'Internal', fkTarget: 'applicant_parties(party_id)', description: 'Specific applicant/guarantor when document is party-scoped.' },
      { name: 'doc_direction', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'INBOUND_PROOF | OUTBOUND_LETTER | SIGNABLE_PACK.' },
      { name: 'doc_code', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'Canonical code: DOC-01..25, OB-01..12, or SIGN-01..11.' },
      { name: 'storage_object_uri', pgType: 'TEXT', key: '', nullable: false, classification: 'Confidential', description: 'AU-sovereign GCS/S3 WORM URI (ap-southeast-2).' },
      { name: 'sha256_digest', pgType: 'CHAR(64)', key: '', nullable: false, classification: 'Regulated WORM', description: 'Tamper-evident cryptographic hash verified on read.' },
      { name: 'tfn_redaction_verified', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Regulated WORM', description: 'Must be TRUE before upload commits; rejects/masks 9-digit AU TFNs (REG-17).' },
      { name: 'ocr_extraction_json', pgType: 'JSONB', key: '', nullable: true, classification: 'Confidential', description: 'AI OCR structured fields + confidence score (≤8s p95 SLA; human review if <0.92).' },
      { name: 'execution_method', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Regulated WORM', description: 'ETA_1999_ESIGN | WET_INK_POST | WET_INK_SELF_PRINT | WET_INK_SOLICITOR.' },
      { name: 'esign_envelope_id', pgType: 'VARCHAR(80)', key: '', nullable: true, classification: 'Regulated WORM', description: 'ETA 1999 e-Sign envelope ID for digital SIGN-01..11 packs.' },
      { name: 'auspost_tracking_no', pgType: 'VARCHAR(32)', key: '', nullable: true, classification: 'Internal', description: 'Australia Post Express Post tracking reference for OB-12 physical Wet-Sign packs.' },
      { name: 'wet_ink_qc_status', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Regulated WORM', description: 'NOT_APPLICABLE | DISPATCHED | RETURNED | QC_PASSED | DEFECT_REISSUE (S.1 / PP-19).' },
      { name: 'esign_status', pgType: 'VARCHAR(24)', key: '', nullable: false, classification: 'Regulated WORM', description: 'NOT_REQUIRED | SENT | PARTIALLY_SIGNED | EXECUTED | EXPIRED.' },
      { name: 'created_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'Upload or generation timestamp.' },
    ],
  },
  {
    id: 'tbl-customer-notifications',
    tableName: 'customer_notifications',
    displayName: 'Customer & Broker Notifications (CO.7)',
    domainId: 'documents',
    canonicalRef: 'ENT-05',
    bianDomain: 'Customer Notification',
    tableKind: 'Append-Only Ledger',
    estimatedVolume: '~900,000 rows / yr',
    partitioning: 'Range by dispatched_at (quarterly)',
    retention: '7 years (proves statutory offer, hardship & discharge comms)',
    rlsPolicy: 'Enforces DFV Safe Mode channel suppression before dispatch (never alerts suspected perpetrator).',
    regRefs: ['REG-11', 'REG-12', 'REG-25', 'REG-26'],
    indexes: [
      'PK: (notification_id)',
      'IDX: (application_id, dispatched_at DESC)',
      'IDX: (party_id, delivery_status)',
    ],
    summary:
      'Event-driven notification ledger covering Email, SMS, In-App, Express Post tracking, and Broker Portal alerts (OB-01..12) with delivery receipts and DFV Safe Mode guardrails.',
    columns: [
      { name: 'notification_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Internal', description: 'Unique notification UUIDv7.' },
      { name: 'application_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Related loan application.' },
      { name: 'party_id', pgType: 'UUID', key: 'FK', nullable: false, classification: 'Internal', fkTarget: 'applicant_parties(party_id)', description: 'Intended recipient party.' },
      { name: 'template_code', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'OB-01..OB-12 or SMS_48H_CONSENT / HARDSHIP_ACK.' },
      { name: 'channel', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'EMAIL | SMS | IN_APP | BROKER_WEBHOOK.' },
      { name: 'dfv_suppressed', pgType: 'BOOLEAN', key: '', nullable: false, classification: 'Restricted PII', description: 'TRUE when message held/rerouted under DFV Safe Mode (REG-12).' },
      { name: 'delivery_status', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Internal', description: 'QUEUED | SENT | DELIVERED | BOUNCED | SUPPRESSED.' },
      { name: 'dispatched_at', pgType: 'TIMESTAMPTZ', key: '', nullable: false, classification: 'Internal', description: 'Dispatch timestamp.' },
    ],
  },
  {
    id: 'tbl-compliance-audit-events',
    tableName: 'compliance_audit_events',
    displayName: 'Immutable WORM Audit Ledger (CO.11)',
    domainId: 'governance',
    canonicalRef: 'ENT-06',
    bianDomain: 'Regulatory Compliance · Internal Audit',
    tableKind: 'Append-Only Ledger',
    estimatedVolume: '~2,400,000 rows / yr',
    partitioning: 'Range by occurred_at (monthly partitions + cold WORM export)',
    retention: '7 years immutable WORM (NFR-OBS-02); FinCrime SMR in isolated schema',
    rlsPolicy: 'INSERT-only DB role for app services; UPDATE & DELETE revoked at PostgreSQL privilege level; FinCrime SMR isolated in fincrime_restricted.smr_cases (zero tipping-off REG-15/16).',
    regRefs: ['REG-05', 'REG-11', 'REG-15', 'REG-16', 'REG-25', 'REG-28'],
    indexes: [
      'PK: (event_id, occurred_at)',
      'IDX: (application_id, occurred_at DESC)',
      'IDX: (reg_obligation_id, occurred_at DESC)',
      'IDX: (event_category, occurred_at DESC)',
    ],
    summary:
      'Tamper-evident, monthly-partitioned audit trail recording every origination, servicing, legal name change, NCC s.72 hardship, FHI marker, RG 271 complaint, and security access event.',
    columns: [
      { name: 'event_id', pgType: 'UUID', key: 'PK', nullable: false, classification: 'Regulated WORM', description: 'Unique audit event UUIDv7.' },
      { name: 'occurred_at', pgType: 'TIMESTAMPTZ', key: 'PK', nullable: false, classification: 'Regulated WORM', description: 'Partition key (monthly partitions).' },
      { name: 'application_id', pgType: 'UUID', key: 'FK', nullable: true, classification: 'Internal', fkTarget: 'loan_applications(application_id)', description: 'Related application (nullable for policy/system events).' },
      { name: 'event_category', pgType: 'VARCHAR(32)', key: '', nullable: false, classification: 'Regulated WORM', description: 'ORIGINATION | CREDIT_DECISION | NAME_CHANGE_KYC | HARDSHIP_S72 | FHI_MARKER | IDR_RG271 | SECURITY_ACCESS.' },
      { name: 'reg_obligation_id', pgType: 'VARCHAR(16)', key: '', nullable: false, classification: 'Regulated WORM', description: 'Canonical compliance ID (REG-01..REG-30).' },
      { name: 'actor_uid', pgType: 'VARCHAR(128)', key: '', nullable: false, classification: 'Confidential', description: 'Authenticated user or service account ID.' },
      { name: 'actor_role', pgType: 'VARCHAR(32)', key: '', nullable: false, classification: 'Internal', description: 'CUSTOMER | BROKER | BANKER | CREDIT_OFFICER | SYSTEM_ENGINE.' },
      { name: 'payload_summary_json', pgType: 'JSONB', key: '', nullable: false, classification: 'Regulated WORM', description: 'Structured before/after state diff (strictly PII-redacted / zero TFN).' },
      { name: 'prev_event_hash', pgType: 'CHAR(64)', key: '', nullable: false, classification: 'Regulated WORM', description: 'Chained SHA-256 hash linking to prior event for tamper detection.' },
      { name: 'worm_locked_until', pgType: 'DATE', key: '', nullable: false, classification: 'Regulated WORM', description: 'Minimum 7-year retention floor (occurred_at + 7 years).' },
    ],
  },
];

export const FIRESTORE_TO_TARGET_MAPPING: FirestoreMappingItem[] = [
  {
    id: 'MAP-01',
    firestorePath: '/users/{userId}',
    schemaName: 'UserProfile',
    prototypeRole: 'Authenticated user display profile, email, and RBAC role (customer | banker | credit_officer | admin).',
    targetTables: ['applicant_parties', 'IAM / OIDC Directory'],
    targetStorageTier: 'Identity Provider (Auth0 / Entra ID) + PostgreSQL 16',
    evolutionNotes: 'Split customer party master data into applicant_parties while delegating authentication and staff RBAC claims to enterprise OIDC with MFA.',
    securityInvariants: 'Owner read/update non-privileged fields; admin role escalation blocked client-side.',
  },
  {
    id: 'MAP-02',
    firestorePath: '/users/{userId}/private/info',
    schemaName: 'UserPrivateInfo',
    prototypeRole: 'Isolated sensitive borrower PII (phone, employment type, employer) separated from public user profile.',
    targetTables: ['applicant_parties (KMS *_enc columns)'],
    targetStorageTier: 'PostgreSQL 16 + Cloud KMS Envelope Encryption',
    evolutionNotes: 'Replaces Firestore subcollection isolation with PostgreSQL AES-256-GCM column-level encryption, HMAC blind indexes, and row-level security.',
    securityInvariants: 'Strictly owner or privileged staff only; zero TFN permitted.',
  },
  {
    id: 'MAP-03',
    firestorePath: '/admins/{userId}',
    schemaName: 'AdminMarker',
    prototypeRole: 'Privilege marker granting admin / FAR governance controls in prototype Firestore security rules.',
    targetTables: ['IAM RBAC + FAR DLA Registry'],
    targetStorageTier: 'Enterprise IAM + Privileged Access Management (PAM)',
    evolutionNotes: 'Replaced by signed JWT claims bound to FAR Accountable Officer & Credit DLA Tier 1–4 directory with JIT elevation.',
    securityInvariants: 'Never writable by client SDK; audited on every privileged action.',
  },
  {
    id: 'MAP-04',
    firestorePath: '/loanApplications/{appId}',
    schemaName: 'LoanApplication',
    prototypeRole: 'Denormalised prototype document holding borrower summary, property value, LVR, DTI, product, CDR/VOI flags, and lifecycle status.',
    targetTables: [
      'loan_applications',
      'application_applicants',
      'financial_profiles',
      'credit_assessments',
      'loan_facility_splits',
      'offset_accounts',
      'security_collaterals',
      'settlement_instructions',
    ],
    targetStorageTier: 'PostgreSQL 16 (Cloud SQL Sydney primary / Melbourne DR)',
    evolutionNotes: 'Decomposed into 3NF relational tables to guarantee ACID multi-split totals, M:N co-borrower/guarantor & cross-collateralisation support, and immutable credit assessment snapshots.',
    securityInvariants: 'Owner reads own deals; banker/credit/admin scoped via RBAC & DFV Safe Mode RLS.',
  },
  {
    id: 'MAP-05',
    firestorePath: '/loanApplications/{appId}/auditEvents/{eventId}',
    schemaName: 'AuditEvent',
    prototypeRole: 'Immutable CO.11 compliance audit trail attached to each prototype application.',
    targetTables: ['compliance_audit_events', 'AU WORM Object Store'],
    targetStorageTier: 'Monthly-partitioned PostgreSQL 16 + S3/GCS Object Lock (7-yr WORM)',
    evolutionNotes: 'Promoted to top-level monthly-partitioned append-only ledger with chained SHA-256 hashes and nightly cold archival to AU WORM storage; FinCrime SMR isolated in dedicated schema.',
    securityInvariants: 'Create-only; UPDATE & DELETE permanently revoked (NFR-OBS-02).',
  },
  {
    id: 'MAP-06',
    firestorePath: '/loanApplications/{appId}/notifications/{notifId}',
    schemaName: 'CustomerNotification',
    prototypeRole: 'Customer-facing CO.7 notices (pre-approval, formal offer, settlement, hardship) per application.',
    targetTables: ['customer_notifications'],
    targetStorageTier: 'PostgreSQL 16 + Pub/Sub / EventBridge Notification Bus',
    evolutionNotes: 'Decoupled via async event bus supporting SMS/Email/Broker webhooks with mandatory DFV Safe Mode channel suppression gate.',
    securityInvariants: 'Customer can mark readAt; content immutable once dispatched.',
  },
  {
    id: 'MAP-07',
    firestorePath: '/savedScenarios/{scenarioId}',
    schemaName: 'SavedScenario',
    prototypeRole: 'Saved borrowing power, stamp duty, and product split comparisons from Calculators workspace.',
    targetTables: ['loan_applications (stage_status = DRAFT)'],
    targetStorageTier: 'PostgreSQL 16 (with 30-day draft_expires_at TTL)',
    evolutionNotes: 'Unified with 30-day draft save/resume flow so customers convert any saved scenario directly into a formal application without re-keying.',
    securityInvariants: 'Strictly scoped to ownerUid; auto-purged after 30 days if unconverted.',
  },
  {
    id: 'MAP-08',
    firestorePath: '/policyConfigs/{configId}',
    schemaName: 'PolicyConfigDoc',
    prototypeRole: 'Live organisation credit policy parameters (RBA delta, APRA buffer, floor rate, refi buffer, DTI cap, discharge & Rate Lock fees).',
    targetTables: ['policy_config_versions'],
    targetStorageTier: 'PostgreSQL 16 (append-only versioned rulebook + Redis read cache)',
    evolutionNotes: 'Upgraded from overwrite-in-place doc to append-only immutable version rows referenced by FK from every credit_assessments record for 100% audit reproducibility.',
    securityInvariants: 'Read by authenticated services; new version requires Credit Officer / FAR Officer approval.',
  },
];

export const STORAGE_GOVERNANCE_RULES: StorageGovernanceRule[] = [
  {
    id: 'GOV-01',
    category: 'Residency & DR',
    controlName: 'AU-Sovereign Dual-Region Topology',
    specification: 'Primary PostgreSQL 16 cluster in Sydney (ap-southeast-2) with synchronous Multi-AZ HA; warm standby replica in Melbourne (ap-southeast-4) meeting RTO ≤ 15 min & RPO ≤ 5 min.',
    nfrOrRegRef: 'NFR-REL-01 · NFR-REL-02 · REG-04',
    enforcementLayer: 'Cloud SQL / Terraform IaC + Org Policy location restriction',
  },
  {
    id: 'GOV-02',
    category: 'Encryption & PII',
    controlName: 'Envelope Encryption & Zero TFN Storage',
    specification: 'TLS 1.3 in transit, AES-256 disk encryption, plus Cloud KMS column-level encryption on PII (*_enc columns) with HMAC-SHA256 blind indexes. Australian TFNs are redacted pre-ingest and never persisted.',
    nfrOrRegRef: 'NFR-SEC-01 · NFR-SEC-02 · REG-05 · REG-17',
    enforcementLayer: 'API Gateway Redaction Filter + PostgreSQL KMS + CHECK constraints',
  },
  {
    id: 'GOV-03',
    category: 'Retention & Purge',
    controlName: '7-Year WORM vs. 90-Day CDR TTL Purge',
    specification: 'Originating contracts, assessments, and audit events locked for 7 years post-discharge in WORM storage. Raw Open Banking (CDR) payloads auto-purged within 90 days or immediately on consent revocation.',
    nfrOrRegRef: 'NFR-OBS-02 · REG-18 · REG-21',
    enforcementLayer: 'S3/GCS Object Lock + Scheduled Purge Worker + Audit Receipt',
  },
  {
    id: 'GOV-04',
    category: 'Access & Isolation',
    controlName: 'DFV Safe Mode RLS & FinCrime SMR Isolation',
    specification: 'PostgreSQL Row-Level Security enforces borrower/broker isolation and suppresses joint disclosures when dfv_safe_mode_active = TRUE. AUSTRAC SMR cases live in a segregated fincrime_restricted schema preventing tipping-off.',
    nfrOrRegRef: 'NFR-SEC-03 · REG-12 · REG-15 · REG-16',
    enforcementLayer: 'PostgreSQL RLS Policies + Dedicated FinCrime DB Role & Schema',
  },
  {
    id: 'GOV-05',
    category: 'Performance & Indexing',
    controlName: 'UUIDv7 Clustering & Partial Pipeline Indexes',
    specification: 'Time-ordered UUIDv7 primary keys eliminate B-tree page splits. Composite partial indexes on active origination queues, fixed-expiry cohorts, and DTI ≥6x flags sustain p95 API latency ≤ 250ms at 5× RBA rate-cut surge.',
    nfrOrRegRef: 'NFR-PERF-01 · NFR-PERF-03 · REG-02',
    enforcementLayer: 'PostgreSQL 16 B-Tree / Partial Indexes + Monthly Range Partitioning',
  },
  {
    id: 'GOV-06',
    category: 'Performance & Indexing',
    controlName: 'Read/Write Separation & ARS 223 Reporting Replica',
    specification: 'OLTP origination writes hit Primary; APRA ARS 223 regulatory extracts, DTI ≥6x portfolio dashboards, and BI analytics query an isolated Read Replica to protect interactive SLA.',
    nfrOrRegRef: 'NFR-PERF-01 · REG-02',
    enforcementLayer: 'Read-Only Analytics Replica + Nightly dbt / BigQuery Export',
  },
];

export const POSTGRES_DDL_EXCERPT = `-- Eric Home — Target AU-Sovereign PostgreSQL 16 Schema (Excerpt)
-- Region: ap-southeast-2 (Sydney Primary) / ap-southeast-4 (Melbourne DR)
-- Compliance: APRA APS 220 · CPS 230/234 · NCCP Act · Privacy Act (APP 1.7-1.9) · CDR Rules

CREATE SCHEMA IF NOT EXISTS lending;
CREATE SCHEMA IF NOT EXISTS fincrime_restricted; -- Isolated zero-tipping-off SMR schema (REG-15/16)

CREATE TABLE lending.policy_config_versions (
  policy_version_id       UUID PRIMARY KEY,
  version_tag             VARCHAR(32)  NOT NULL UNIQUE,
  apra_buffer_rate_pct    NUMERIC(5,3) NOT NULL CHECK (apra_buffer_rate_pct >= 1.000),
  floor_rate_pct          NUMERIC(5,3) NOT NULL CHECK (floor_rate_pct >= 5.000),
  refi_buffer_rate_pct    NUMERIC(5,3) NOT NULL DEFAULT 1.000,
  dti_portfolio_cap_pct   NUMERIC(5,2) NOT NULL DEFAULT 20.00,
  dti_hard_ceiling        NUMERIC(4,2) NOT NULL DEFAULT 8.00,
  rate_lock_fee_pct       NUMERIC(5,3) NOT NULL DEFAULT 0.150,
  discharge_fee_aud       NUMERIC(8,2) NOT NULL DEFAULT 350.00,
  effective_from          TIMESTAMPTZ  NOT NULL,
  approved_by_far_officer VARCHAR(64)  NOT NULL,
  is_active               BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE TABLE lending.loan_applications (
  application_id          UUID PRIMARY KEY,
  reference_number        VARCHAR(20)  NOT NULL UNIQUE,
  lixi_transaction_id     VARCHAR(64)  UNIQUE,
  channel_code            VARCHAR(16)  NOT NULL CHECK (channel_code IN ('DIRECT_WEB','MOBILE','BROKER_LIXI','BANKER_DESK')),
  loan_purpose            VARCHAR(24)  NOT NULL CHECK (loan_purpose IN ('OWNER_OCCUPIER','INVESTOR','REFINANCE','CONSTRUCTION')),
  stage_status            VARCHAR(32)  NOT NULL,
  total_loan_amount_aud   NUMERIC(14,2) NOT NULL CHECK (total_loan_amount_aud > 0),
  is_new_build_or_bridging BOOLEAN     NOT NULL DEFAULT FALSE,
  tmd_eligibility_status  VARCHAR(16)  NOT NULL CHECK (tmd_eligibility_status IN ('IN_TARGET','KNOCKOUT_BLOCKED')),
  broker_bid_attested     BOOLEAN      NOT NULL DEFAULT FALSE,
  dfv_safe_mode_active    BOOLEAN      NOT NULL DEFAULT FALSE,
  doc_delivery_method     VARCHAR(24)  NOT NULL DEFAULT 'ESIGN_DIGITAL' CHECK (doc_delivery_method IN ('ESIGN_DIGITAL','WET_SIGN_EXPRESS_POST','WET_SIGN_SELF_PRINT','WET_SIGN_BRANCH')),
  wet_sign_postal_address_enc BYTEA,
  draft_expires_at        TIMESTAMPTZ,
  preapproval_expires_at  TIMESTAMPTZ,
  formal_offer_expires_at TIMESTAMPTZ,
  created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_apps_pipeline_queue
  ON lending.loan_applications (stage_status, updated_at DESC);

CREATE TABLE lending.credit_assessments (
  assessment_id           UUID PRIMARY KEY,
  application_id          UUID         NOT NULL REFERENCES lending.loan_applications(application_id),
  policy_version_id       UUID         NOT NULL REFERENCES lending.policy_config_versions(policy_version_id),
  assessment_rate_pct     NUMERIC(5,3) NOT NULL,
  max_borrowing_power_aud NUMERIC(14,2) NOT NULL,
  net_monthly_surplus_aud NUMERIC(12,2) NOT NULL,
  lvr_pct                 NUMERIC(5,2) NOT NULL CHECK (lvr_pct > 0 AND lvr_pct <= 95.00),
  dti_ratio               NUMERIC(5,2) NOT NULL CHECK (dti_ratio >= 0),
  dti_ge_6x_flag          BOOLEAN      NOT NULL GENERATED ALWAYS AS (dti_ratio >= 6.00) STORED,
  decision_outcome        VARCHAR(24)  NOT NULL CHECK (decision_outcome IN ('AUTO_APPROVE','REFER_CREDIT','APPROVED','DECLINED')),
  dla_tier_approved       VARCHAR(16),
  adm_explanation_json    JSONB        NOT NULL,
  assessed_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_assessments_dti_cap
  ON lending.credit_assessments (dti_ge_6x_flag, assessed_at DESC)
  WHERE decision_outcome = 'APPROVED';

-- Monthly-partitioned 7-year WORM Compliance Audit Ledger (NFR-OBS-02)
CREATE TABLE lending.compliance_audit_events (
  event_id                UUID         NOT NULL,
  occurred_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  application_id          UUID         REFERENCES lending.loan_applications(application_id),
  event_category          VARCHAR(32)  NOT NULL,
  reg_obligation_id       VARCHAR(16)  NOT NULL,
  actor_uid               VARCHAR(128) NOT NULL,
  actor_role              VARCHAR(32)  NOT NULL,
  payload_summary_json    JSONB        NOT NULL,
  prev_event_hash         CHAR(64)     NOT NULL,
  worm_locked_until       DATE         NOT NULL,
  PRIMARY KEY (event_id, occurred_at)
) PARTITION BY RANGE (occurred_at);

-- Enforce Append-Only Immutability & DFV Safe Mode Row-Level Security
REVOKE UPDATE, DELETE ON lending.compliance_audit_events FROM app_service_role;
ALTER TABLE lending.loan_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY dfv_safe_mode_isolation ON lending.loan_applications
  FOR SELECT TO customer_portal_role
  USING (
    EXISTS (
      SELECT 1 FROM lending.application_applicants aa
      JOIN lending.applicant_parties ap ON ap.party_id = aa.party_id
      WHERE aa.application_id = loan_applications.application_id
        AND ap.auth_subject_uid = current_setting('app.current_uid', TRUE)
        AND (loan_applications.dfv_safe_mode_active = FALSE OR aa.applicant_role = 'PRIMARY')
    )
  );`;

export function generateDatabaseModelMarkdown(): string {
  const lines: string[] = [
    '# Eric Home — Database Conceptual & Data Model',
    '',
    '> **Scope:** Conceptual Domain Model, Logical & Physical Relational Schema (Target AU-Sovereign PostgreSQL 16 / Cloud SQL in `ap-southeast-2` Sydney with `ap-southeast-4` Melbourne DR), Live Prototype Firestore-to-Target Evolution Mapping (`firebase-blueprint.json`), and Data Governance / SQL DDL.',
    '> **Companion Document:** For LIXI 2.2 ↔ BIAN 9.0 interface payloads, external AU partner API contracts (CoreLogic, Equifax, DVS, CDR, PEXA), APRA ARS 223 reporting extracts, and 4-wave migration waves, see [`data-and-integration-spec.md`](./data-and-integration-spec.md).',
    '',
    '## 1. Architecture Summary',
    '',
    '- **Bounded Contexts:** 6 BIAN 9.0-aligned lending domains (`Party & Financial Identity`, `Origination & Credit Decisioning`, `Product, Splits & Offset Accounts`, `Collateral & eConveyancing`, `Documents, e-Sign & Notices`, `Policy, Audit & Regulatory Ledger`).',
    '- **Target Operational Database:** PostgreSQL 16 (Cloud SQL AU-sovereign Sydney primary / Melbourne warm DR; `RTO ≤ 15m`, `RPO ≤ 5m`, `p95 ≤ 250ms` per `NFR-PERF-01` / `NFR-REL-02`).',
    '- **Normalized Physical Schema:** 14 tables (10 core entities, 2 M:N bridge tables, 2 append-only ledgers / versioned rulebook) with 100% closed foreign-key integrity.',
    '- **Live Prototype Persistence:** 8 Firestore collections (`firebase-blueprint.json`) mapped cleanly to the target relational + AU WORM Object Store architecture.',
    '- **Privacy & Regulatory Controls:** KMS column encryption on Restricted PII, **zero Australian TFN storage** (`REG-17`), automated **90-day CDR payload purge** (`REG-18`), **7-year WORM audit retention** (`NFR-OBS-02`), **DFV Safe Mode RLS** (`REG-12`), and isolated `fincrime_restricted` SMR schema (`REG-15/16`).',
    '',
    '## 2. Conceptual Data Model (Mermaid ERD)',
    '',
    '```mermaid',
    'erDiagram',
    '  APPLICANT_PARTIES ||--o{ APPLICATION_APPLICANTS : "plays role in"',
    '  LOAN_APPLICATIONS ||--o{ APPLICATION_APPLICANTS : "involves (1..N)"',
    '  APPLICANT_PARTIES ||--o{ FINANCIAL_PROFILES : "declares & verifies"',
    '  LOAN_APPLICATIONS ||--o{ FINANCIAL_PROFILES : "snapshots"',
    '  POLICY_CONFIG_VERSIONS ||--o{ CREDIT_ASSESSMENTS : "governs"',
    '  LOAN_APPLICATIONS ||--o{ CREDIT_ASSESSMENTS : "evaluated by"',
    '  LOAN_APPLICATIONS ||--|{ LOAN_FACILITY_SPLITS : "structured into (1..4)"',
    '  LOAN_FACILITY_SPLITS ||--o{ OFFSET_ACCOUNTS : "offset by (0..10)"',
    '  LOAN_APPLICATIONS ||--o{ COLLATERAL_LINKAGES : "secured via"',
    '  SECURITY_COLLATERALS ||--o{ COLLATERAL_LINKAGES : "pledged to"',
    '  LOAN_APPLICATIONS ||--o{ SETTLEMENT_INSTRUCTIONS : "settles / discharges"',
    '  SECURITY_COLLATERALS ||--o{ SETTLEMENT_INSTRUCTIONS : "title lodged in"',
    '  LOAN_APPLICATIONS ||--o{ DOCUMENT_ARTIFACTS : "evidenced by"',
    '  LOAN_APPLICATIONS ||--o{ CUSTOMER_NOTIFICATIONS : "notifies via"',
    '  LOAN_APPLICATIONS ||--o{ COMPLIANCE_AUDIT_EVENTS : "audited in"',
    '```',
    '',
    '### 2.1 Bounded Contexts & Ownership',
    '',
    '| Domain | BIAN 9.0 Service Domain | Canonical Ref | Owning Squad | Scope |',
    '| :--- | :--- | :---: | :--- | :--- |',
  ];

  for (const d of CONCEPTUAL_DOMAINS) {
    lines.push(`| **${d.name}** | ${d.bianServiceDomain} | \`${d.canonicalEntities}\` | ${d.owner} | ${d.summary} |`);
  }

  lines.push(
    '',
    '### 2.2 Conceptual Relationships & Business Rules',
    '',
    '| ID | From Entity | Cardinality | To Entity | Relationship | Business & Regulatory Rule |',
    '| :---: | :--- | :---: | :--- | :--- | :--- |'
  );

  for (const r of CONCEPTUAL_RELATIONSHIPS) {
    lines.push(`| **${r.id}** | ${r.from} | \`${r.cardinality}\` | ${r.to} | ${r.label} | ${r.businessRule} |`);
  }

  lines.push(
    '',
    '## 3. Logical & Physical Relational Model (PostgreSQL 16)',
    '',
    '| Table | Kind | Canonical Ref | Est. Volume | Partitioning | Retention | Reg Refs |',
    '| :--- | :--- | :---: | :--- | :--- | :--- | :--- |'
  );

  for (const t of PHYSICAL_TABLES) {
    lines.push(
      `| \`${t.tableName}\` | ${t.tableKind} | \`${t.canonicalRef}\` | ${t.estimatedVolume} | ${t.partitioning} | ${t.retention} | ${t.regRefs.join(', ')} |`
    );
  }

  for (const t of PHYSICAL_TABLES) {
    lines.push(
      '',
      `### \`${t.tableName}\` — ${t.displayName}`,
      '',
      `- **BIAN Domain:** ${t.bianDomain} · **Canonical Entity:** \`${t.canonicalRef}\` · **RLS / Security:** ${t.rlsPolicy}`,
      `- **Indexes:** ${t.indexes.map((i) => `\`${i}\``).join(' · ')}`,
      '',
      '| Column | Type | Key | Null | Classification | Reference / Description |',
      '| :--- | :--- | :---: | :---: | :--- | :--- |'
    );
    for (const c of t.columns) {
      const refSuffix = c.fkTarget ? ` *(FK → \`${c.fkTarget}\`)*` : '';
      lines.push(
        `| \`${c.name}\` | \`${c.pgType}\` | ${c.key || '—'} | ${c.nullable ? 'YES' : 'NO'} | ${c.classification} | ${c.description}${refSuffix} |`
      );
    }
  }

  lines.push(
    '',
    '## 4. Prototype Firestore ↔ Target Production Database Mapping',
    '',
    '> Maps all 8 live prototype collections defined in `firebase-blueprint.json` to the production AU-sovereign PostgreSQL 16 + WORM Object Store architecture.',
    '',
    '| Map ID | Live Prototype Firestore Path | Schema | Target Production Store / Tables | Evolution & Security Notes |',
    '| :---: | :--- | :--- | :--- | :--- |'
  );

  for (const m of FIRESTORE_TO_TARGET_MAPPING) {
    lines.push(
      `| **${m.id}** | \`${m.firestorePath}\` | \`${m.schemaName}\` | ${m.targetTables.map((x) => `\`${x}\``).join(', ')} *(${m.targetStorageTier})* | ${m.evolutionNotes} Security: ${m.securityInvariants} |`
    );
  }

  lines.push(
    '',
    '## 5. Storage, Indexing, Partitioning & Security Governance',
    '',
    '| Control ID | Category | Control Name | Specification | NFR / Reg Ref | Enforcement Layer |',
    '| :---: | :--- | :--- | :--- | :--- | :--- |'
  );

  for (const g of STORAGE_GOVERNANCE_RULES) {
    lines.push(
      `| **${g.id}** | ${g.category} | **${g.controlName}** | ${g.specification} | \`${g.nfrOrRegRef}\` | ${g.enforcementLayer} |`
    );
  }

  lines.push(
    '',
    '## 6. Target PostgreSQL 16 DDL Excerpt',
    '',
    '```sql',
    POSTGRES_DDL_EXCERPT,
    '```',
    formatRevisionMarkdown('dbmodel')
  );

  return lines.join('\n');
}
