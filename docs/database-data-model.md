# Eric Home — Database Conceptual & Data Model

> **Scope:** Conceptual Domain Model, Logical & Physical Relational Schema (Target AU-Sovereign PostgreSQL 16 / Cloud SQL in `ap-southeast-2` Sydney with `ap-southeast-4` Melbourne DR), Live Prototype Firestore-to-Target Evolution Mapping (`firebase-blueprint.json`), and Data Governance / SQL DDL.
> **Companion Document:** For LIXI 2.2 ↔ BIAN 9.0 interface payloads, external AU partner API contracts (CoreLogic, Equifax, DVS, CDR, PEXA), APRA ARS 223 reporting extracts, and 4-wave migration waves, see [`data-and-integration-spec.md`](./data-and-integration-spec.md).

## 1. Architecture Summary

- **Bounded Contexts:** 6 BIAN 9.0-aligned lending domains (`Party & Financial Identity`, `Origination & Credit Decisioning`, `Product, Splits & Offset Accounts`, `Collateral & eConveyancing`, `Documents, e-Sign & Notices`, `Policy, Audit & Regulatory Ledger`).
- **Target Operational Database:** PostgreSQL 16 (Cloud SQL AU-sovereign Sydney primary / Melbourne warm DR; `RTO ≤ 15m`, `RPO ≤ 5m`, `p95 ≤ 250ms` per `NFR-PERF-01` / `NFR-REL-02`).
- **Normalized Physical Schema:** 14 tables (10 core entities, 2 M:N bridge tables, 2 append-only ledgers / versioned rulebook) with 100% closed foreign-key integrity.
- **Live Prototype Persistence:** 8 Firestore collections (`firebase-blueprint.json`) mapped cleanly to the target relational + AU WORM Object Store architecture.
- **Privacy & Regulatory Controls:** KMS column encryption on Restricted PII, **zero Australian TFN storage** (`REG-17`), automated **90-day CDR payload purge** (`REG-18`), **7-year WORM audit retention** (`NFR-OBS-02`), **DFV Safe Mode RLS** (`REG-12`), and isolated `fincrime_restricted` SMR schema (`REG-15/16`).

## 2. Conceptual Data Model (Mermaid ERD)

```mermaid
erDiagram
  APPLICANT_PARTIES ||--o{ APPLICATION_APPLICANTS : "plays role in"
  LOAN_APPLICATIONS ||--o{ APPLICATION_APPLICANTS : "involves (1..N)"
  APPLICANT_PARTIES ||--o{ FINANCIAL_PROFILES : "declares & verifies"
  LOAN_APPLICATIONS ||--o{ FINANCIAL_PROFILES : "snapshots"
  POLICY_CONFIG_VERSIONS ||--o{ CREDIT_ASSESSMENTS : "governs"
  LOAN_APPLICATIONS ||--o{ CREDIT_ASSESSMENTS : "evaluated by"
  LOAN_APPLICATIONS ||--|{ LOAN_FACILITY_SPLITS : "structured into (1..4)"
  LOAN_FACILITY_SPLITS ||--o{ OFFSET_ACCOUNTS : "offset by (0..10)"
  LOAN_APPLICATIONS ||--o{ COLLATERAL_LINKAGES : "secured via"
  SECURITY_COLLATERALS ||--o{ COLLATERAL_LINKAGES : "pledged to"
  LOAN_APPLICATIONS ||--o{ SETTLEMENT_INSTRUCTIONS : "settles / discharges"
  SECURITY_COLLATERALS ||--o{ SETTLEMENT_INSTRUCTIONS : "title lodged in"
  LOAN_APPLICATIONS ||--o{ DOCUMENT_ARTIFACTS : "evidenced by"
  LOAN_APPLICATIONS ||--o{ CUSTOMER_NOTIFICATIONS : "notifies via"
  LOAN_APPLICATIONS ||--o{ COMPLIANCE_AUDIT_EVENTS : "audited in"
```

### 2.1 Bounded Contexts & Ownership

| Domain | BIAN 9.0 Service Domain | Canonical Ref | Owning Squad | Scope |
| :--- | :--- | :---: | :--- | :--- |
| **Party & Financial Identity** | Party Reference Data · Customer Agreement | `ENT-01` | Digital Identity & Open Banking Squad | Individual, joint, guarantor, and trust/company parties, ARNECC VOI / biometric liveness proofs, DFV Safe Mode flags, and 90-day TTL CDR bank feed snapshots. |
| **Origination & Credit Decisioning** | Consumer Loan Origination · Credit Assessment | `ENT-02` | Credit Decisioning & Origination Squad | End-to-end loan application header (Explore → Close), 30-day draft resume, 90-day pre-approval expiry, and immutable APRA APS 220 / NCCP s.130 serviceability snapshots. |
| **Product, Splits & Offset Accounts** | Mortgage Loan · Current Account | `ENT-03` | Core Lending & Pricing Squad | Up to 4 variable/fixed loan splits per application (PRD-01..05), LVR pricing tiers, Rate Lock (0.15% rounded $10 lower-of), $10k/yr fixed ERA cap, and ASIC REP 837 linked offsets. |
| **Collateral & eConveyancing** | Collateral Asset Admin · Loan Fulfillment | `ENT-04` | Property & Settlement Squad | Torrens Title residential securities (supporting M:N cross-collateralisation), CoreLogic AVM/full valuations, CPG 229 climate/NatHERS risk, PEXA workspaces, CoP & SPF scam holds. |
| **Documents, e-Sign & Notices** | Document Services · Customer Notification | `ENT-05` | Fulfillment & Customer Comms Squad | Borrower uploads (DOC-01..25), outbound A4 letters (OB-01..12 incl. Wet-Sign OB-12), signable contracts (SIGN-01..11) with SHA-256 WORM digests, Wet-Ink Witness QC tracking, 48h co-borrower consent, and multi-channel notices. |
| **Policy, Audit & Regulatory Ledger** | Regulatory Compliance · Internal Audit | `ENT-06` | Risk, Compliance & SRE Platform | Append-only 7-year WORM audit ledger, versioned credit/pricing policy rulebook, NCC s.72 hardship / FHI markers, RG 271 complaints, and isolated FinCrime SMR schema. |

### 2.2 Conceptual Relationships & Business Rules

| ID | From Entity | Cardinality | To Entity | Relationship | Business & Regulatory Rule |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **REL-01** | ApplicantParty | `M:N` | LoanApplication | applies / guarantees | Resolved via application_applicants bridge table. Supports 1–2 individual borrowers (self-serve split cap ≤2), trust/company borrowers, and family equity guarantors (mandatory ILA gate REG-13). |
| **REL-02** | ApplicantParty | `1:N` | FinancialProfile | declares & verifies | Each applicant may have multiple timestamped financial snapshots across pre-approval and formal refresh. Raw CDR payloads purge automatically 90 days post-decision (REG-18). |
| **REL-03** | LoanApplication | `1:N` | CreditAssessment | evaluated by | Every recalculation, conditional approval, formal approval, or DLA override creates a new immutable credit_assessments row rather than mutating historical decisions (NCCP s.130). |
| **REL-04** | LoanApplication | `1:N` | LoanFacilitySplit | structured into (1..4) | One application funds 1 to 4 loan facility splits (e.g. 50% Fixed 2-Yr + 50% Offset Variable). Sum of split_amount_aud must equal approved total_loan_amount_aud. |
| **REL-05** | LoanFacilitySplit | `1:N` | OffsetAccount | offset by (0..10) | Eligible variable splits (PRD-02 / PRD-03) may link up to 10 transaction offset accounts. Active interest-offset linkage must pass ASIC REP 837 verification before settlement. |
| **REL-06** | LoanApplication | `M:N` | SecurityCollateral | secured against | Resolved via collateral_linkages bridge table to support single-security purchases, bridging loans, and cross-collateralised multi-property investor portfolios. |
| **REL-07** | LoanApplication | `1:N` | SettlementInstruction | settles / discharges via | Tracks initial PEXA settlement, construction progress drawdowns (5 stages), FASTRefi refinance payout, and eventual mortgage discharge (10-business-day SLA REG-26). |
| **REL-08** | SecurityCollateral | `1:N` | SettlementInstruction | title lodged in | Each PEXA settlement or discharge instruction binds to the specific Torrens Title collateral record and verifies payee BSB/account via Confirmation of Payee (CoP). |
| **REL-09** | LoanApplication | `1:N` | DocumentArtifact | evidenced by | Links inbound borrower proofs (DOC-01..25), outbound bank notices (OB-01..12), and ETA 1999 e-signed or wet-ink witnessed contracts (SIGN-01..11) with SHA-256 WORM integrity hashes. |
| **REL-10** | LoanApplication | `1:N` | ComplianceLedger | audited in | Every state transition, TMD gate check, ADM explanation, hardship notice, and outbound letter appends a tamper-evident row retained for 7 years post-closure (NFR-OBS-02). |
| **REL-11** | ComplianceLedger | `1:N` | CreditAssessment | policy version governs | Every CreditAssessment references an immutable policy_config_versions row so historical APRA buffer (3.00% / 1.00% refi), floor rate (5.75%), and HEM tables are 100% reproducible. |
| **REL-12** | FinancialProfile | `1:N` | CreditAssessment | inputs serviceability | Serviceability engine consumes verified income, 80%-shaded secondary income, MAX(declared, HEM) expenses, and 3.8% credit card limits from the active FinancialProfile. |

## 3. Logical & Physical Relational Model (PostgreSQL 16)

| Table | Kind | Canonical Ref | Est. Volume | Partitioning | Retention | Reg Refs |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `loan_applications` | Core Entity | `ENT-02` | ~60,000 rows / yr (national scale) | None (indexed by status & created_at) | 7 years post-discharge (NCCP s.133 / AML-CTF) | REG-01, REG-06, REG-07, REG-08, REG-12 |
| `applicant_parties` | Core Entity | `ENT-01` | ~95,000 rows / yr | None (high-selectivity PK & identity hash lookups) | 7 years post-relationship closure (AML/CTF Act) | REG-12, REG-15, REG-17, REG-19 |
| `application_applicants` | Bridge (M:N) | `ENT-01` | ~105,000 rows / yr | None | 7 years post-discharge | REG-12, REG-13, REG-17 |
| `financial_profiles` | Core Entity | `ENT-01` | ~110,000 rows / yr | None (TTL purge job runs daily on cdr_raw_payload_enc) | Summary metrics 7 years; raw CDR payload strictly ≤ 90 days (REG-18) | REG-01, REG-18, REG-28 |
| `policy_config_versions` | Reference Config | `ENT-06` | ~50 versions / yr (append-only) | None | Permanent (required to reproduce historical NCCP assessments) | REG-02, REG-21, REG-23 |
| `credit_assessments` | Append-Only Ledger | `ENT-02` | ~180,000 rows / yr | None (or annual range on assessed_at at >5M rows) | 7 years post-discharge (NCCP s.130/133) | REG-01, REG-02, REG-23, REG-27 |
| `loan_facility_splits` | Core Entity | `ENT-03` | ~95,000 rows / yr (~1.6 splits/loan) | None | 7 years post-discharge | REG-08, REG-21, REG-25 |
| `offset_accounts` | Core Entity | `ENT-03` | ~85,000 active rows | None | 7 years post-closure | REG-21, REG-22 |
| `security_collaterals` | Core Entity | `ENT-04` | ~65,000 rows / yr | None | 7 years post-mortgage discharge | REG-19, REG-24 |
| `collateral_linkages` | Bridge (M:N) | `ENT-04` | ~70,000 rows / yr | None | 7 years post-discharge | REG-02, REG-19 |
| `settlement_instructions` | Core Entity | `ENT-04` | ~75,000 rows / yr | None | 7 years post-settlement/discharge | REG-19, REG-26, REG-29, REG-30 |
| `document_artifacts` | Core Entity | `ENT-05` | ~750,000 rows / yr (~12 docs/deal) | Range by created_at (annual) | 7 years WORM Object Lock (S3/GCS Sydney) | REG-17, REG-19, REG-21 |
| `customer_notifications` | Append-Only Ledger | `ENT-05` | ~900,000 rows / yr | Range by dispatched_at (quarterly) | 7 years (proves statutory offer, hardship & discharge comms) | REG-11, REG-12, REG-25, REG-26 |
| `compliance_audit_events` | Append-Only Ledger | `ENT-06` | ~2,400,000 rows / yr | Range by occurred_at (monthly partitions + cold WORM export) | 7 years immutable WORM (NFR-OBS-02); FinCrime SMR in isolated schema | REG-05, REG-11, REG-15, REG-16, REG-25, REG-28 |

### `loan_applications` — Loan Applications (Aggregate Root)

- **BIAN Domain:** Consumer Loan Origination · **Canonical Entity:** `ENT-02` · **RLS / Security:** Borrower owns via application_applicants; Broker scoped by aggregator_broker_id; Credit/Admin full read; DFV Safe Mode hides co-borrower updates.
- **Indexes:** `PK: (application_id)` · `UK: (reference_number)` · `IDX: (stage_status, assigned_banker_id, updated_at DESC)` · `IDX: (broker_accreditation_id, created_at DESC) WHERE broker_accreditation_id IS NOT NULL` · `IDX: (draft_expires_at) WHERE stage_status = 'DRAFT'`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `application_id` | `UUID` | PK | NO | Internal | Immutable UUIDv7 primary key for time-ordered B-tree locality. |
| `reference_number` | `VARCHAR(20)` | UK | NO | Internal | Human-readable reference (e.g. HL-2026-8841). |
| `lixi_transaction_id` | `VARCHAR(64)` | UK | YES | Internal | LIXI 2.2 CAL message correlation ID for broker aggregator lodgements. |
| `channel_code` | `VARCHAR(16)` | — | NO | Internal | DIRECT_WEB | MOBILE | BROKER_LIXI | BANKER_DESK. |
| `loan_purpose` | `VARCHAR(24)` | — | NO | Internal | OWNER_OCCUPIER | INVESTOR | REFINANCE | CONSTRUCTION. |
| `stage_status` | `VARCHAR(32)` | — | NO | Internal | DRAFT | SUBMITTED | CONDITIONAL | FORMAL | UNCONDITIONAL | SETTLED | ACTIVE | DISCHARGED | DECLINED. |
| `total_loan_amount_aud` | `NUMERIC(14,2)` | — | NO | Confidential | Total requested or approved loan principal across all splits (CHECK > 0). |
| `is_new_build_or_bridging` | `BOOLEAN` | — | NO | Internal | Tracks APRA DTI ≥6x 20% portfolio cap exemption eligibility (REG-02). |
| `tmd_eligibility_status` | `VARCHAR(16)` | — | NO | Regulated WORM | IN_TARGET | KNOCKOUT_BLOCKED per ASIC DDO TMD rules (REG-08). |
| `broker_bid_attested` | `BOOLEAN` | — | NO | Regulated WORM | Mandatory RG 273 Best Interests Duty declaration for broker deals (REG-07). |
| `dfv_safe_mode_active` | `BOOLEAN` | — | NO | Restricted PII | Suppresses joint notifications & triggers specialist support workflow (REG-12). |
| `doc_delivery_method` | `VARCHAR(24)` | — | NO | Internal | ESIGN_DIGITAL | WET_SIGN_EXPRESS_POST | WET_SIGN_SELF_PRINT | WET_SIGN_BRANCH (ETA 1999 preference · A.10 / FEE-08). |
| `wet_sign_postal_address_enc` | `BYTEA` | — | YES | Restricted PII | KMS-encrypted safe AU postal address for OB-12 Wet-Sign Express Post packs; never uses shared address when dfv_safe_mode_active = TRUE (REG-12). |
| `draft_expires_at` | `TIMESTAMPTZ` | — | YES | Internal | 30-day self-serve draft save/resume expiry timestamp. |
| `preapproval_expires_at` | `TIMESTAMPTZ` | — | YES | Internal | 90-day conditional pre-approval validity cutoff. |
| `formal_offer_expires_at` | `TIMESTAMPTZ` | — | YES | Internal | 21-calendar-day formal Loan Contract acceptance window (SIGN-01 / OB-04). |
| `created_at` | `TIMESTAMPTZ` | — | NO | Internal | UTC creation timestamp (displayed in AEST/AEDT). |
| `updated_at` | `TIMESTAMPTZ` | — | NO | Internal | Last state mutation timestamp. |

### `applicant_parties` — Applicant & Guarantor Parties

- **BIAN Domain:** Party Reference Data · **Canonical Entity:** `ENT-01` · **RLS / Security:** Strict KMS column-level encryption on PII; TFN strictly prohibited at DB constraint & app layers (REG-17).
- **Indexes:** `PK: (party_id)` · `UK: (auth_subject_uid) WHERE auth_subject_uid IS NOT NULL` · `IDX: (email_blind_index)` · `IDX: (kyc_aml_status, pep_sanctions_status)`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `party_id` | `UUID` | PK | NO | Internal | Unique party UUIDv7. |
| `auth_subject_uid` | `VARCHAR(128)` | UK | YES | Confidential | OIDC / Firebase Auth subject UID for customer self-serve portal. |
| `party_type` | `VARCHAR(24)` | — | NO | Internal | INDIVIDUAL | COMPANY | TRUSTEE. |
| `legal_full_name_enc` | `BYTEA` | — | NO | Restricted PII | AES-256-GCM KMS-encrypted current legal full name (updated under APP 13 via DOC-25 / SIGN-11). |
| `previous_legal_names_enc` | `BYTEA` | — | YES | Restricted PII | KMS-encrypted JSON array of verified former legal names (maiden/married/prior) + BDM cert DVS refs for AML/CTF & Land Title linking. |
| `dob_enc` | `BYTEA` | — | NO | Restricted PII | AES-256-GCM KMS-encrypted date of birth. |
| `email_enc` | `BYTEA` | — | NO | Restricted PII | Encrypted email address (searchable via HMAC email_blind_index). |
| `email_blind_index` | `CHAR(64)` | — | NO | Confidential | HMAC-SHA256 keyed lookup token preventing plaintext PII scans. |
| `mobile_e164_enc` | `BYTEA` | — | NO | Restricted PII | Encrypted AU mobile (+614...) for SMS OTP & 48h e-Sign consent. |
| `residency_status` | `VARCHAR(24)` | — | NO | Confidential | AU_CITIZEN | PERMANENT_RESIDENT | TEMP_VISA. |
| `employment_type` | `VARCHAR(32)` | — | NO | Confidential | PAYG_FT | PAYG_PT | SELF_EMPLOYED_ABN | TRUST_COMPANY. |
| `voi_method_status` | `VARCHAR(32)` | — | NO | Regulated WORM | ARNECC_BIOMETRIC_PASS | DVS_PASS | PENDING | FAILED (REG-19). |
| `kyc_aml_risk_tier` | `VARCHAR(16)` | — | NO | Regulated WORM | LOW | MEDIUM | HIGH | EDD_REQUIRED (AML/CTF Tranche 2 REG-15). |
| `source_of_funds_verified` | `BOOLEAN` | — | NO | Regulated WORM | Deposit & ≥25% UBO source-of-funds attestation flag. |
| `is_first_home_buyer` | `BOOLEAN` | — | NO | Internal | Determines 5% First Home Guarantee / state stamp duty concession. |
| `created_at` | `TIMESTAMPTZ` | — | NO | Internal | UTC record creation timestamp. |

### `application_applicants` — Application ↔ Party Roles (M:N)

- **BIAN Domain:** Customer Agreement · **Canonical Entity:** `ENT-01` · **RLS / Security:** Drives row-level visibility for co-borrower self-serve access & DFV separation.
- **Indexes:** `PK: (application_id, party_id)` · `IDX: (party_id, applicant_role)`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `application_id` | `UUID` | PK, FK | NO | Internal | Parent loan application. *(FK → `loan_applications(application_id)`)* |
| `party_id` | `UUID` | PK, FK | NO | Internal | Linked borrower or guarantor party. *(FK → `applicant_parties(party_id)`)* |
| `applicant_role` | `VARCHAR(24)` | — | NO | Internal | PRIMARY | CO_BORROWER | GUARANTOR | DIRECTOR. |
| `ownership_share_pct` | `NUMERIC(5,2)` | — | NO | Confidential | Borrower ownership or UBO share (CHECK 0..100). |
| `privacy_consent_at` | `TIMESTAMPTZ` | — | YES | Regulated WORM | Timestamp of signed Privacy & Credit Reporting consent (SIGN-02 / REG-17). |
| `guarantor_ila_verified` | `BOOLEAN` | — | NO | Regulated WORM | Mandatory Independent Legal Advice certificate check for guarantors (REG-13). |
| `co_borrower_consent_48h` | `VARCHAR(16)` | — | YES | Regulated WORM | PENDING | APPROVED | EXPIRED for post-settlement variation SMS consent. |

### `financial_profiles` — Verified Financial Profiles & CDR

- **BIAN Domain:** Customer Financial Profile · **Canonical Entity:** `ENT-01` · **RLS / Security:** Restricted to owning borrower & assigned credit analyst; raw CDR blob wiped on consent revoke or 90-day expiry.
- **Indexes:** `PK: (profile_id)` · `IDX: (application_id, captured_at DESC)` · `IDX: (cdr_purge_due_at) WHERE cdr_raw_purged_at IS NULL`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `profile_id` | `UUID` | PK | NO | Internal | Unique financial snapshot UUIDv7. |
| `application_id` | `UUID` | FK | NO | Internal | Associated loan application. *(FK → `loan_applications(application_id)`)* |
| `party_id` | `UUID` | FK | NO | Internal | Applicant whose finances are captured. *(FK → `applicant_parties(party_id)`)* |
| `gross_base_income_aud` | `NUMERIC(12,2)` | — | NO | Confidential | Verified annual gross PAYG or ABN base income. |
| `other_income_raw_aud` | `NUMERIC(12,2)` | — | NO | Confidential | Bonus, overtime, rental, or dividend income prior to 80% shading. |
| `declared_expenses_mo_aud` | `NUMERIC(10,2)` | — | NO | Confidential | Applicant-declared monthly household living expenses. |
| `hem_benchmark_mo_aud` | `NUMERIC(10,2)` | — | NO | Internal | Melbourne Institute HEM benchmark floor for household size & state. |
| `credit_card_limits_aud` | `NUMERIC(12,2)` | — | NO | Confidential | Total Equifax CCR verified revolving limits (assessed at 3.8%/mo). |
| `other_debt_mo_aud` | `NUMERIC(10,2)` | — | NO | Confidential | Verified monthly personal loan, car finance, BNPL, and HECS/HELP outgoings. |
| `ccr_rhi_12m_clean` | `BOOLEAN` | — | NO | Confidential | 12-month clean Equifax Repayment History Information (required for 1.00% refi buffer). |
| `cdr_consent_id` | `VARCHAR(80)` | — | YES | Regulated WORM | ACCC CDR ADR consent receipt ID (REG-18). |
| `cdr_purge_due_at` | `TIMESTAMPTZ` | — | YES | Regulated WORM | Hard 90-day TTL deadline for automated raw Open Banking data deletion. |
| `cdr_raw_purged_at` | `TIMESTAMPTZ` | — | YES | Regulated WORM | Timestamp confirming raw CDR payload deletion or customer revocation. |
| `captured_at` | `TIMESTAMPTZ` | — | NO | Internal | Timestamp of verification snapshot. |

### `policy_config_versions` — Credit & Pricing Policy Versions

- **BIAN Domain:** Credit Risk Policy · **Canonical Entity:** `ENT-06` · **RLS / Security:** Read-only for services & bankers; write restricted to Chief Risk Officer / Credit Policy Admin with dual approval.
- **Indexes:** `PK: (policy_version_id)` · `UK: (version_tag)` · `IDX: (effective_from DESC) WHERE is_active = TRUE`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `policy_version_id` | `UUID` | PK | NO | Internal | Immutable policy version key referenced by credit_assessments. |
| `version_tag` | `VARCHAR(32)` | UK | NO | Internal | Semantic tag (e.g. POL-2026.12-RBA-HOLD). |
| `apra_buffer_rate_pct` | `NUMERIC(5,3)` | — | NO | Internal | Standard APRA APS 220 serviceability buffer (default 3.000%). |
| `floor_rate_pct` | `NUMERIC(5,3)` | — | NO | Internal | Minimum assessment floor rate (default 5.750%). |
| `refi_buffer_rate_pct` | `NUMERIC(5,3)` | — | NO | Internal | Streamlined like-for-like refinance buffer (default 1.000%). |
| `dti_portfolio_cap_pct` | `NUMERIC(5,2)` | — | NO | Internal | APRA DTI ≥6x portfolio speed limit (20.00% separate OO & Investor). |
| `dti_hard_ceiling` | `NUMERIC(4,2)` | — | NO | Internal | Hard DTI policy decline threshold (8.00x standard). |
| `rate_lock_fee_pct` | `NUMERIC(5,3)` | — | NO | Internal | Canonical Eric Home Rate Lock fee (0.150%, rounded to nearest $10). |
| `discharge_fee_aud` | `NUMERIC(8,2)` | — | NO | Internal | Standard mortgage discharge fee ($350.00). |
| `effective_from` | `TIMESTAMPTZ` | — | NO | Regulated WORM | Policy effective activation timestamp. |
| `approved_by_far_officer` | `VARCHAR(64)` | — | NO | Regulated WORM | FAR Accountable Executive sign-off ID (REG-23). |
| `is_active` | `BOOLEAN` | — | NO | Internal | Indicates current active production rulebook. |

### `credit_assessments` — Immutable Credit Assessments

- **BIAN Domain:** Credit Assessment · **Canonical Entity:** `ENT-02` · **RLS / Security:** Append-only (UPDATE/DELETE revoked); APP 1.7–1.9 ADM explanation payload readable by borrower upon request.
- **Indexes:** `PK: (assessment_id)` · `IDX: (application_id, assessed_at DESC)` · `IDX: (dti_ge_6x_flag, assessed_at DESC) WHERE decision_outcome = 'APPROVED'`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `assessment_id` | `UUID` | PK | NO | Internal | Immutable assessment UUIDv7. |
| `application_id` | `UUID` | FK | NO | Internal | Target loan application. *(FK → `loan_applications(application_id)`)* |
| `policy_version_id` | `UUID` | FK | NO | Internal | Exact policy version applied. *(FK → `policy_config_versions(policy_version_id)`)* |
| `assessment_rate_pct` | `NUMERIC(5,3)` | — | NO | Internal | MAX(product_rate + buffer, floor_rate). |
| `max_borrowing_power_aud` | `NUMERIC(14,2)` | — | NO | Confidential | Calculated maximum serviceable principal. |
| `net_monthly_surplus_aud` | `NUMERIC(12,2)` | — | NO | Confidential | Post-stress monthly uncommitted income (NDI). |
| `lvr_pct` | `NUMERIC(5,2)` | — | NO | Confidential | Loan-to-Value Ratio including capitalised LMI (CHECK <= 95.00). |
| `dti_ratio` | `NUMERIC(5,2)` | — | NO | Confidential | Total debt-to-gross-income multiple. |
| `dti_ge_6x_flag` | `BOOLEAN` | — | NO | Regulated WORM | Feeds real-time APRA DTI ≥6x 20% portfolio cap telemetry (REG-02). |
| `decision_outcome` | `VARCHAR(24)` | — | NO | Regulated WORM | AUTO_APPROVE | REFER_CREDIT | APPROVED | DECLINED. |
| `dla_tier_approved` | `VARCHAR(16)` | — | YES | Regulated WORM | AUTO | TIER_1 | TIER_2 | TIER_3 | TIER_4_CC. |
| `adm_explanation_json` | `JSONB` | — | NO | Regulated WORM | Human-readable Automated Decision Making factors per Privacy Act APP 1.7–1.9 (REG-27). |
| `assessed_at` | `TIMESTAMPTZ` | — | NO | Internal | Immutable decision timestamp. |

### `loan_facility_splits` — Loan Facility Splits & Pricing

- **BIAN Domain:** Mortgage Loan · **Canonical Entity:** `ENT-03` · **RLS / Security:** Scoped to owning borrower, assigned banker/broker, and Core Lending ledger sync service.
- **Indexes:** `PK: (facility_id)` · `IDX: (application_id, split_sequence)` · `IDX: (fixed_expiry_date) WHERE rate_type = 'FIXED'` · `IDX: (rate_lock_expires_at) WHERE rate_lock_active = TRUE`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `facility_id` | `UUID` | PK | NO | Internal | Unique facility split UUIDv7. |
| `application_id` | `UUID` | FK | NO | Internal | Parent loan application. *(FK → `loan_applications(application_id)`)* |
| `core_account_id` | `VARCHAR(40)` | UK | YES | Confidential | Core banking ledger account ID provisioned at Stage 4 Setup. |
| `split_sequence` | `SMALLINT` | — | NO | Internal | Split index 1..4 (CHECK split_sequence BETWEEN 1 AND 4). |
| `product_code` | `VARCHAR(16)` | — | NO | Internal | PRD-01..PRD-05 canonical Eric Home product identifier. |
| `rate_type` | `VARCHAR(16)` | — | NO | Internal | VARIABLE | FIXED_1Y | FIXED_2Y | FIXED_3Y | FIXED_5Y. |
| `repayment_type` | `VARCHAR(24)` | — | NO | Internal | PRINCIPAL_INTEREST | INTEREST_ONLY (max 5 yrs OO / 10 yrs Inv). |
| `split_amount_aud` | `NUMERIC(14,2)` | — | NO | Confidential | Principal balance allocated to this split. |
| `interest_rate_pct` | `NUMERIC(5,3)` | — | NO | Confidential | Effective customer annual interest rate after LVR/package discount. |
| `comparison_rate_pct` | `NUMERIC(5,3)` | — | NO | Internal | Statutory NCCP Reg 99 comparison rate ($150k / 25-year basis). |
| `fixed_era_cap_aud` | `NUMERIC(10,2)` | — | NO | Internal | Annual fee-free extra repayment cap ($10,000/yr on fixed splits; unlimited variable). |
| `rate_lock_active` | `BOOLEAN` | — | NO | Internal | True when 90-day lower-of Rate Lock elected (0.15% rounded $10; Contract of Sale gated). |
| `rate_lock_expires_at` | `TIMESTAMPTZ` | — | YES | Internal | 90-day Rate Lock expiry timestamp. |
| `lmi_scheme_code` | `VARCHAR(24)` | — | NO | Internal | NONE | LMI_PAID | LMI_CAPITALISED | FHB_5PCT_GUARANTEE | SINGLE_PARENT_2PCT. |
| `fixed_expiry_date` | `DATE` | — | YES | Internal | Triggers 60-day pre-expiry refix/rollover customer notification. |

### `offset_accounts` — 100% Offset Accounts (REP 837)

- **BIAN Domain:** Current Account · **Canonical Entity:** `ENT-03` · **RLS / Security:** Borrower self-serve read; ASIC REP 837 nightly reconciliation job verifies linkage integrity.
- **Indexes:** `PK: (offset_account_id)` · `IDX: (facility_id, linkage_status)` · `IDX: (rep837_last_verified_at) WHERE linkage_status = 'ACTIVE'`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `offset_account_id` | `UUID` | PK | NO | Internal | Unique offset link UUIDv7. |
| `facility_id` | `UUID` | FK | NO | Internal | Eligible variable facility split (PRD-02 / PRD-03). *(FK → `loan_facility_splits(facility_id)`)* |
| `bsb_number` | `CHAR(6)` | — | NO | Confidential | 6-digit Australian BSB. |
| `account_number_enc` | `BYTEA` | — | NO | Restricted PII | KMS-encrypted transaction account number. |
| `linkage_status` | `VARCHAR(16)` | — | NO | Regulated WORM | ACTIVE | PENDING_VERIFY | UNLINKED | REMEDIATION_ALERT. |
| `rep837_last_verified_at` | `TIMESTAMPTZ` | — | NO | Regulated WORM | Automated nightly check confirming 100% interest offset is active (ASIC REP 837). |
| `cached_balance_aud` | `NUMERIC(14,2)` | — | NO | Confidential | Near-real-time balance synced from Core Banking event stream. |

### `security_collaterals` — Residential Security Properties

- **BIAN Domain:** Collateral Asset Admin · **Canonical Entity:** `ENT-04` · **RLS / Security:** Scoped to linked applications; valuation PDFs stored in AU WORM object store.
- **Indexes:** `PK: (collateral_id)` · `IDX: (au_state, postcode)` · `UK: (torrens_title_ref, au_state) WHERE torrens_title_ref IS NOT NULL`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `collateral_id` | `UUID` | PK | NO | Internal | Unique security asset UUIDv7. |
| `torrens_title_ref` | `VARCHAR(64)` | — | YES | Confidential | State Land Registry Volume/Folio or Lot/Plan identifier. |
| `property_address_enc` | `BYTEA` | — | NO | Restricted PII | Encrypted full street address (GNAF-validated). |
| `suburb` | `VARCHAR(80)` | — | NO | Internal | Suburb name for geographic concentration reporting (ARS 223). |
| `au_state` | `CHAR(3)` | — | NO | Internal | NSW | VIC | QLD | WA | SA | TAS | ACT | NT. |
| `postcode` | `CHAR(4)` | — | NO | Internal | 4-digit AU postcode (drives APRA postcode concentration & flood zones). |
| `property_type` | `VARCHAR(24)` | — | NO | Internal | HOUSE | TOWNHOUSE | APARTMENT | LAND_BUILD. |
| `valuation_method` | `VARCHAR(24)` | — | NO | Internal | CORELOGIC_AVM | DESKTOP | KERBSIDE | FULL_PHYSICAL | CONTRACT_PRICE. |
| `valuation_amount_aud` | `NUMERIC(14,2)` | — | NO | Confidential | Adopted bank security value for LVR computation. |
| `avm_confidence_band` | `VARCHAR(16)` | — | YES | Internal | HIGH | MEDIUM | LOW (Low escalates automatically to Full Valuation). |
| `cpg229_climate_risk` | `VARCHAR(16)` | — | NO | Regulated WORM | LOW | MODERATE | ELEVATED | HIGH (APRA CPG 229 flood/bushfire REG-24). |
| `nathers_star_rating` | `NUMERIC(3,1)` | — | YES | Internal | NatHERS energy efficiency score (≥7.0 stars eligible for Green Home discount). |
| `valued_at` | `TIMESTAMPTZ` | — | NO | Internal | Valuation date (valid 90 days for settlement). |

### `collateral_linkages` — Application ↔ Collateral Links (M:N)

- **BIAN Domain:** Collateral Asset Admin · **Canonical Entity:** `ENT-04` · **RLS / Security:** Inherits access scope from parent loan_applications row.
- **Indexes:** `PK: (application_id, collateral_id)` · `IDX: (collateral_id)`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `application_id` | `UUID` | PK, FK | NO | Internal | Secured loan application. *(FK → `loan_applications(application_id)`)* |
| `collateral_id` | `UUID` | PK, FK | NO | Internal | Pledged property security. *(FK → `security_collaterals(collateral_id)`)* |
| `mortgage_priority` | `VARCHAR(24)` | — | NO | Internal | FIRST_REGISTERED | SECOND_REGISTERED | GUARANTOR_SECURITY. |
| `allocated_security_pct` | `NUMERIC(5,2)` | — | NO | Confidential | Security apportionment percentage (CHECK 0..100). |

### `settlement_instructions` — PEXA Settlement, CoP & Discharge

- **BIAN Domain:** Loan Fulfillment · **Canonical Entity:** `ENT-04` · **RLS / Security:** Settlement ops, conveyancer portal token, and Fraud/SPF analysts only.
- **Indexes:** `PK: (settlement_id)` · `UK: (pexa_workspace_id) WHERE pexa_workspace_id IS NOT NULL` · `IDX: (scheduled_date, settlement_status)` · `IDX: (discharge_sla_due_at) WHERE instruction_type = 'DISCHARGE'`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `settlement_id` | `UUID` | PK | NO | Internal | Unique settlement or discharge instruction UUIDv7. |
| `application_id` | `UUID` | FK | NO | Internal | Parent loan application. *(FK → `loan_applications(application_id)`)* |
| `collateral_id` | `UUID` | FK | NO | Internal | Property title being mortgaged, updated, or discharged. *(FK → `security_collaterals(collateral_id)`)* |
| `instruction_type` | `VARCHAR(24)` | — | NO | Internal | PURCHASE | FAST_REFI | CONSTRUCTION_DRAW | TITLE_NAME_CHANGE | DISCHARGE. |
| `pexa_workspace_id` | `VARCHAR(40)` | UK | YES | Confidential | PEXA eConveyancing workspace reference (REG-19). |
| `settlement_status` | `VARCHAR(24)` | — | NO | Internal | BOOKED | SHORTFALL_ALERT | READY_TO_SETTLE | SPF_HOLD | SETTLED | DISCHARGED. |
| `shortfall_amount_aud` | `NUMERIC(12,2)` | — | NO | Confidential | Live calculated funds-to-complete gap (prevents PP-20 settlement drift). |
| `cop_match_status` | `VARCHAR(24)` | — | NO | Regulated WORM | EXACT_MATCH | CLOSE_MATCH | NO_MATCH | UNVERIFIED (Confirmation of Payee REG-30). |
| `spf_scam_hold_active` | `BOOLEAN` | — | NO | Regulated WORM | Scams Prevention Framework Act 2025 cooling-off hold flag (REG-29). |
| `scheduled_date` | `DATE` | — | NO | Internal | Scheduled settlement or drawdown date. |
| `discharge_sla_due_at` | `TIMESTAMPTZ` | — | YES | Regulated WORM | Statutory 10-business-day discharge completion deadline (REG-26). |

### `document_artifacts` — Documents, AI OCR & e-Sign Vault

- **BIAN Domain:** Document Services · **Canonical Entity:** `ENT-05` · **RLS / Security:** Pre-signed short-lived URLs (≤5 min TTL); TFN redaction verified prior to persistence (zero TFN rule).
- **Indexes:** `PK: (document_id)` · `IDX: (application_id, doc_direction, doc_code)` · `IDX: (esign_envelope_id) WHERE esign_envelope_id IS NOT NULL`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `document_id` | `UUID` | PK | NO | Internal | Unique artifact UUIDv7. |
| `application_id` | `UUID` | FK | NO | Internal | Parent loan application. *(FK → `loan_applications(application_id)`)* |
| `party_id` | `UUID` | FK | YES | Internal | Specific applicant/guarantor when document is party-scoped. *(FK → `applicant_parties(party_id)`)* |
| `doc_direction` | `VARCHAR(16)` | — | NO | Internal | INBOUND_PROOF | OUTBOUND_LETTER | SIGNABLE_PACK. |
| `doc_code` | `VARCHAR(16)` | — | NO | Internal | Canonical code: DOC-01..25, OB-01..12, or SIGN-01..11. |
| `storage_object_uri` | `TEXT` | — | NO | Confidential | AU-sovereign GCS/S3 WORM URI (ap-southeast-2). |
| `sha256_digest` | `CHAR(64)` | — | NO | Regulated WORM | Tamper-evident cryptographic hash verified on read. |
| `tfn_redaction_verified` | `BOOLEAN` | — | NO | Regulated WORM | Must be TRUE before upload commits; rejects/masks 9-digit AU TFNs (REG-17). |
| `ocr_extraction_json` | `JSONB` | — | YES | Confidential | AI OCR structured fields + confidence score (≤8s p95 SLA; human review if <0.92). |
| `execution_method` | `VARCHAR(24)` | — | NO | Regulated WORM | ETA_1999_ESIGN | WET_INK_POST | WET_INK_SELF_PRINT | WET_INK_SOLICITOR. |
| `esign_envelope_id` | `VARCHAR(80)` | — | YES | Regulated WORM | ETA 1999 e-Sign envelope ID for digital SIGN-01..11 packs. |
| `auspost_tracking_no` | `VARCHAR(32)` | — | YES | Internal | Australia Post Express Post tracking reference for OB-12 physical Wet-Sign packs. |
| `wet_ink_qc_status` | `VARCHAR(24)` | — | NO | Regulated WORM | NOT_APPLICABLE | DISPATCHED | RETURNED | QC_PASSED | DEFECT_REISSUE (S.1 / PP-19). |
| `esign_status` | `VARCHAR(24)` | — | NO | Regulated WORM | NOT_REQUIRED | SENT | PARTIALLY_SIGNED | EXECUTED | EXPIRED. |
| `created_at` | `TIMESTAMPTZ` | — | NO | Internal | Upload or generation timestamp. |

### `customer_notifications` — Customer & Broker Notifications (CO.7)

- **BIAN Domain:** Customer Notification · **Canonical Entity:** `ENT-05` · **RLS / Security:** Enforces DFV Safe Mode channel suppression before dispatch (never alerts suspected perpetrator).
- **Indexes:** `PK: (notification_id)` · `IDX: (application_id, dispatched_at DESC)` · `IDX: (party_id, delivery_status)`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `notification_id` | `UUID` | PK | NO | Internal | Unique notification UUIDv7. |
| `application_id` | `UUID` | FK | NO | Internal | Related loan application. *(FK → `loan_applications(application_id)`)* |
| `party_id` | `UUID` | FK | NO | Internal | Intended recipient party. *(FK → `applicant_parties(party_id)`)* |
| `template_code` | `VARCHAR(16)` | — | NO | Internal | OB-01..OB-12 or SMS_48H_CONSENT / HARDSHIP_ACK. |
| `channel` | `VARCHAR(16)` | — | NO | Internal | EMAIL | SMS | IN_APP | BROKER_WEBHOOK. |
| `dfv_suppressed` | `BOOLEAN` | — | NO | Restricted PII | TRUE when message held/rerouted under DFV Safe Mode (REG-12). |
| `delivery_status` | `VARCHAR(16)` | — | NO | Internal | QUEUED | SENT | DELIVERED | BOUNCED | SUPPRESSED. |
| `dispatched_at` | `TIMESTAMPTZ` | — | NO | Internal | Dispatch timestamp. |

### `compliance_audit_events` — Immutable WORM Audit Ledger (CO.11)

- **BIAN Domain:** Regulatory Compliance · Internal Audit · **Canonical Entity:** `ENT-06` · **RLS / Security:** INSERT-only DB role for app services; UPDATE & DELETE revoked at PostgreSQL privilege level; FinCrime SMR isolated in fincrime_restricted.smr_cases (zero tipping-off REG-15/16).
- **Indexes:** `PK: (event_id, occurred_at)` · `IDX: (application_id, occurred_at DESC)` · `IDX: (reg_obligation_id, occurred_at DESC)` · `IDX: (event_category, occurred_at DESC)`

| Column | Type | Key | Null | Classification | Reference / Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `event_id` | `UUID` | PK | NO | Regulated WORM | Unique audit event UUIDv7. |
| `occurred_at` | `TIMESTAMPTZ` | PK | NO | Regulated WORM | Partition key (monthly partitions). |
| `application_id` | `UUID` | FK | YES | Internal | Related application (nullable for policy/system events). *(FK → `loan_applications(application_id)`)* |
| `event_category` | `VARCHAR(32)` | — | NO | Regulated WORM | ORIGINATION | CREDIT_DECISION | NAME_CHANGE_KYC | HARDSHIP_S72 | FHI_MARKER | IDR_RG271 | SECURITY_ACCESS. |
| `reg_obligation_id` | `VARCHAR(16)` | — | NO | Regulated WORM | Canonical compliance ID (REG-01..REG-30). |
| `actor_uid` | `VARCHAR(128)` | — | NO | Confidential | Authenticated user or service account ID. |
| `actor_role` | `VARCHAR(32)` | — | NO | Internal | CUSTOMER | BROKER | BANKER | CREDIT_OFFICER | SYSTEM_ENGINE. |
| `payload_summary_json` | `JSONB` | — | NO | Regulated WORM | Structured before/after state diff (strictly PII-redacted / zero TFN). |
| `prev_event_hash` | `CHAR(64)` | — | NO | Regulated WORM | Chained SHA-256 hash linking to prior event for tamper detection. |
| `worm_locked_until` | `DATE` | — | NO | Regulated WORM | Minimum 7-year retention floor (occurred_at + 7 years). |

## 4. Prototype Firestore ↔ Target Production Database Mapping

> Maps all 8 live prototype collections defined in `firebase-blueprint.json` to the production AU-sovereign PostgreSQL 16 + WORM Object Store architecture.

| Map ID | Live Prototype Firestore Path | Schema | Target Production Store / Tables | Evolution & Security Notes |
| :---: | :--- | :--- | :--- | :--- |
| **MAP-01** | `/users/{userId}` | `UserProfile` | `applicant_parties`, `IAM / OIDC Directory` *(Identity Provider (Auth0 / Entra ID) + PostgreSQL 16)* | Split customer party master data into applicant_parties while delegating authentication and staff RBAC claims to enterprise OIDC with MFA. Security: Owner read/update non-privileged fields; admin role escalation blocked client-side. |
| **MAP-02** | `/users/{userId}/private/info` | `UserPrivateInfo` | `applicant_parties (KMS *_enc columns)` *(PostgreSQL 16 + Cloud KMS Envelope Encryption)* | Replaces Firestore subcollection isolation with PostgreSQL AES-256-GCM column-level encryption, HMAC blind indexes, and row-level security. Security: Strictly owner or privileged staff only; zero TFN permitted. |
| **MAP-03** | `/admins/{userId}` | `AdminMarker` | `IAM RBAC + FAR DLA Registry` *(Enterprise IAM + Privileged Access Management (PAM))* | Replaced by signed JWT claims bound to FAR Accountable Officer & Credit DLA Tier 1–4 directory with JIT elevation. Security: Never writable by client SDK; audited on every privileged action. |
| **MAP-04** | `/loanApplications/{appId}` | `LoanApplication` | `loan_applications`, `application_applicants`, `financial_profiles`, `credit_assessments`, `loan_facility_splits`, `offset_accounts`, `security_collaterals`, `settlement_instructions` *(PostgreSQL 16 (Cloud SQL Sydney primary / Melbourne DR))* | Decomposed into 3NF relational tables to guarantee ACID multi-split totals, M:N co-borrower/guarantor & cross-collateralisation support, and immutable credit assessment snapshots. Security: Owner reads own deals; banker/credit/admin scoped via RBAC & DFV Safe Mode RLS. |
| **MAP-05** | `/loanApplications/{appId}/auditEvents/{eventId}` | `AuditEvent` | `compliance_audit_events`, `AU WORM Object Store` *(Monthly-partitioned PostgreSQL 16 + S3/GCS Object Lock (7-yr WORM))* | Promoted to top-level monthly-partitioned append-only ledger with chained SHA-256 hashes and nightly cold archival to AU WORM storage; FinCrime SMR isolated in dedicated schema. Security: Create-only; UPDATE & DELETE permanently revoked (NFR-OBS-02). |
| **MAP-06** | `/loanApplications/{appId}/notifications/{notifId}` | `CustomerNotification` | `customer_notifications` *(PostgreSQL 16 + Pub/Sub / EventBridge Notification Bus)* | Decoupled via async event bus supporting SMS/Email/Broker webhooks with mandatory DFV Safe Mode channel suppression gate. Security: Customer can mark readAt; content immutable once dispatched. |
| **MAP-07** | `/savedScenarios/{scenarioId}` | `SavedScenario` | `loan_applications (stage_status = DRAFT)` *(PostgreSQL 16 (with 30-day draft_expires_at TTL))* | Unified with 30-day draft save/resume flow so customers convert any saved scenario directly into a formal application without re-keying. Security: Strictly scoped to ownerUid; auto-purged after 30 days if unconverted. |
| **MAP-08** | `/policyConfigs/{configId}` | `PolicyConfigDoc` | `policy_config_versions` *(PostgreSQL 16 (append-only versioned rulebook + Redis read cache))* | Upgraded from overwrite-in-place doc to append-only immutable version rows referenced by FK from every credit_assessments record for 100% audit reproducibility. Security: Read by authenticated services; new version requires Credit Officer / FAR Officer approval. |

## 5. Storage, Indexing, Partitioning & Security Governance

| Control ID | Category | Control Name | Specification | NFR / Reg Ref | Enforcement Layer |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **GOV-01** | Residency & DR | **AU-Sovereign Dual-Region Topology** | Primary PostgreSQL 16 cluster in Sydney (ap-southeast-2) with synchronous Multi-AZ HA; warm standby replica in Melbourne (ap-southeast-4) meeting RTO ≤ 15 min & RPO ≤ 5 min. | `NFR-REL-01 · NFR-REL-02 · REG-04` | Cloud SQL / Terraform IaC + Org Policy location restriction |
| **GOV-02** | Encryption & PII | **Envelope Encryption & Zero TFN Storage** | TLS 1.3 in transit, AES-256 disk encryption, plus Cloud KMS column-level encryption on PII (*_enc columns) with HMAC-SHA256 blind indexes. Australian TFNs are redacted pre-ingest and never persisted. | `NFR-SEC-01 · NFR-SEC-02 · REG-05 · REG-17` | API Gateway Redaction Filter + PostgreSQL KMS + CHECK constraints |
| **GOV-03** | Retention & Purge | **7-Year WORM vs. 90-Day CDR TTL Purge** | Originating contracts, assessments, and audit events locked for 7 years post-discharge in WORM storage. Raw Open Banking (CDR) payloads auto-purged within 90 days or immediately on consent revocation. | `NFR-OBS-02 · REG-18 · REG-21` | S3/GCS Object Lock + Scheduled Purge Worker + Audit Receipt |
| **GOV-04** | Access & Isolation | **DFV Safe Mode RLS & FinCrime SMR Isolation** | PostgreSQL Row-Level Security enforces borrower/broker isolation and suppresses joint disclosures when dfv_safe_mode_active = TRUE. AUSTRAC SMR cases live in a segregated fincrime_restricted schema preventing tipping-off. | `NFR-SEC-03 · REG-12 · REG-15 · REG-16` | PostgreSQL RLS Policies + Dedicated FinCrime DB Role & Schema |
| **GOV-05** | Performance & Indexing | **UUIDv7 Clustering & Partial Pipeline Indexes** | Time-ordered UUIDv7 primary keys eliminate B-tree page splits. Composite partial indexes on active origination queues, fixed-expiry cohorts, and DTI ≥6x flags sustain p95 API latency ≤ 250ms at 5× RBA rate-cut surge. | `NFR-PERF-01 · NFR-PERF-03 · REG-02` | PostgreSQL 16 B-Tree / Partial Indexes + Monthly Range Partitioning |
| **GOV-06** | Performance & Indexing | **Read/Write Separation & ARS 223 Reporting Replica** | OLTP origination writes hit Primary; APRA ARS 223 regulatory extracts, DTI ≥6x portfolio dashboards, and BI analytics query an isolated Read Replica to protect interactive SLA. | `NFR-PERF-01 · REG-02` | Read-Only Analytics Replica + Nightly dbt / BigQuery Export |

## 6. Target PostgreSQL 16 DDL Excerpt

```sql
-- Eric Home — Target AU-Sovereign PostgreSQL 16 Schema (Excerpt)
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
  );
```

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.2** | 29 Dec 2026 · 07:30 | Eric | Added e-Sign vs. Wet-Sign schema fields: doc_delivery_method & wet_sign_postal_address_enc (KMS encrypted, DFV Safe Mode guarded) in loan_applications; execution_method, auspost_tracking_no & wet_ink_qc_status in document_artifacts; synced OB-01..12 across tables & SQL DDL. | Current |
| **v1.1** | 29 Dec 2026 · 07:15 | Eric | Added AU Change of Name schema support: previous_legal_names_enc (BYTEA encrypted alias history) in applicant_parties, TITLE_NAME_CHANGE in settlement_instructions, NAME_CHANGE_KYC in compliance_audit_events, and DOC-01..25 / OB-01..11 / SIGN-01..11 document code ranges. | Updated |
| **v1.0** | 29 Dec 2026 · 00:55 | Eric | Initial Database Conceptual & Data Model: 6 BIAN 9.0 bounded contexts with interactive conceptual ERD, 14 normalized AU-sovereign PostgreSQL 16 tables (Sydney primary / Melbourne DR), 1:1 mapping of all 8 live prototype Firestore collections (firebase-blueprint.json), WORM/CDR/DFV governance controls, and reference SQL DDL. | Baseline |