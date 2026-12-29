# Eric Home — Data, Integration & Migration Specification

> Canonical lending data entities, LIXI 2.2 ↔ BIAN 9.0 field mapping, external AU API contracts, APRA ARS 223 reporting schema, and 4-wave migration plan. Snapshot: **Dec 2026 · LIXI 2.2 · BIAN 9.0 · APRA ARS 223**. Cross-references: [`docs/database-data-model.md`](./database-data-model.md) (Conceptual ERD, 14-table PostgreSQL 16 schema & Firestore mapping) · [`docs/architecture.md`](./architecture.md) · [`docs/non-functional-requirements.md`](./non-functional-requirements.md) · [`docs/go-live-and-change-plan.md`](./go-live-and-change-plan.md).

## Canonical Lending Data Entities (6)

| ID | Entity | BIAN 9.0 Domain | Primary Key | Key Attributes | Classification & Retention |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ENT-01 | **HomeLoanApplication** | Customer Offer | applicationRef (HL-YYYY-XXXX) | channel (Direct/Banker/Broker), status, purpose, lvrPct, dtiRatio, isNewBuildOrBridging, tmdStatus, draftExpiresAt (30d), preApprovalExpiresAt (90d) | Confidential · 7-year WORM archive (NCCP) |
| ENT-02 | **ApplicantParty** | Party Reference Data Directory | partyId (CIS UUID) | fullName, dob, employmentType, grossIncomeAud, uboOwnershipPct (≥25%), vulnerabilityFlag, dfvSafeModeFlag, dvsLivenessRef, consentReceiptId (CNS-*) | Restricted PII · AES-256 KMS · Zero TFN stored |
| ENT-03 | **LoanFacilitySplit** | Mortgage Loan / Current Account | facilitySplitId (BSB + Account) | productId (PRD-01..05), splitType (Variable/Fixed/Construction), limitAud, ratePct, comparisonRatePct, offsetAccountId, offsetLinkVerified (REP 837), rateLockExpiryDate | Confidential · Core Ledger System of Record |
| ENT-04 | **SecurityCollateral** | Collateral Asset Administration | collateralId (Title Ref) | address, state (8 AU), postcode, propertyType, avmValueAud, avmConfidence, panelValAud, cpg229ClimateRiskTier, insuranceCoiExpiry, guarantorIlaVerified | Confidential · Linked to PEXA Workspace |
| ENT-05 | **DocumentArtifact** | Document Services / Document Library | documentId (SHA-256 hash) | docCode (DOC-01..25, OB-01..12, SIGN-01..11), docDeliveryMethod (eSign/WetSign), ocrConfidencePct, humanReviewedBy, tfnRedactedFlag, eSignEnvelopeId, auspostTrackingNo, wetInkQcStatus, wormRetentionUntil | Restricted · AU KMS Bucket · 7-year WORM |
| ENT-06 | **ComplianceAuditEvent** | Regulatory Compliance | eventId (Monotonic ULID) | timestampUtc, actorRole, actionCode (CO.11), regIds (REG-01..30), payloadHash, cdrPurgeScheduledAt (90d), smrQuarantinePartition | Immutable Append-Only · 7-year WORM · FinCrime isolated |

## LIXI 2.2 ↔ BIAN 9.0 ↔ Core Mapping

| Domain | LIXI 2.2 Source Path | Canonical Field | BIAN 9.0 Operation | Core / Engine Target |
| :--- | :--- | :--- | :--- | :--- |
| **Application Header** | `Package/Content/Application/@UniqueID` | `HomeLoanApplication.applicationRef` | `POST /customer-offer/v9/.../initiate` | Origination Workflow Case ID (HL-2026-XXXX) |
| **Applicant & Income** | `Package/Content/Application/PersonApplicant/Employment/PAYG` | `ApplicantParty.grossIncomeAud + employmentType` | `POST /party-reference-data-directory/v9/.../update` | CIS Party Profile + Credit Engine Income Payload |
| **Liabilities & Cards** | `Package/Content/Application/Liability[@Type="CreditCard"]/CreditLimit` | `ApplicantParty.creditCardLimitsAud` | `POST /credit-management/v9/.../evaluate` | APRA Serviceability Engine (3.8% limit shading) |
| **Loan Splits & Product** | `Package/Content/Application/LoanDetails/LoanTerm + InterestRate` | `LoanFacilitySplit[] (up to 5 splits)` | `POST /mortgage-loan/v9/.../initiate` | Core Banking Multi-Split & 100% Offset Provisioning API |
| **Security Property** | `Package/Content/Application/RealEstateAsset/Title + EstimatedValue` | `SecurityCollateral.titleRef + avmValueAud` | `POST /collateral-asset-administration/v9/.../request` | CoreLogic AVM / ValEx + PEXA Collateral Allocation |
| **Broker BID Evidence** | `Package/Content/Application/SalesChannel/Broker/AccreditationNumber` | `HomeLoanApplication.brokerAcl + bidProposalDocId` | `POST /financial-gateway/v9/.../initiate` | RG 273 BID Verification & Commission Ledger (S.10) |

## External Australian API Contracts

| ID | Integration Partner | Protocol | SLA / Timeout | Idempotency & Fallback | Security Control | Caps |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| API-01 | **CDR Open Banking (Accredited Data Holders)** | REST JSON · FAPI 1.0 · mTLS OAuth2 | ≤ 10s sync fetch · 3 retries | Consent token keyed; fallback to manual PDF upload + AI OCR (CO.1). | 90-day raw feed auto-purge (REG-18) + instant customer revoke. | A.17 |
| API-02 | **DVS Biometric ID & PEP/Sanctions Gateway** | REST JSON · mTLS · TLS 1.3 | ≤ 5s STP · 10s hard timeout | Request UUID; mismatch routes to banker manual VOI / ARNECC check. | Zero biometric template storage post-liveness score; AU-only endpoint. | AV.13, AV.1 |
| API-03 | **Equifax Australia (CCR Credit Bureau)** | REST / XML · mTLS | ≤ 3s p95 · 8s timeout | Idempotent per applicant+applicationRef; timeout enters deferred retry queue. | Requires valid CNS-* consent receipt (REG-17); FHI protection (REG-28). | AV.4 |
| API-04 | **CoreLogic AVM & ValEx Panel Hub** | REST JSON · OAuth2 Client Creds | AVM ≤ 4s · Panel async webhook (2–5d) | Low confidence or LVR >80% auto-cascades to ValEx Desktop/Full valuation. | Signed webhook HMAC validation; CPG 229 climate overlay included. | AV.14 |
| API-05 | **PEXA Workspace, FASTRefi & AP+ CoP** | REST JSON + Webhooks · mTLS | ≤ 3s API ACK · CoP ≤ 1.5s pre-payout | Idempotency key per disbursement; outage falls back to manual RTGS desk (REG-04). | CoP name-match + SPF scam-hold gate before RTGS release (REG-29, REG-30). | S.9, S.11 |
| API-06 | **AU AI OCR & Credit Copilot Inference** | Private VPC REST · Sydney (ap-southeast-2) | OCR ≤ 8s p95 · Copilot memo ≤ 4s | Fields <90% confidence route to human keying queue; zero auto-decline. | Pre-OCR TFN regex redaction; zero external model training; APP 1.7–1.9 notice. | A.18, CO.12 |

## APRA ARS 223 Regulatory Reporting Schema

| Code | Reporting Field | Source Entity | Validation & Threshold Rule | Frequency |
| :--- | :--- | :--- | :--- | :---: |
| ARS223-01 | **New Residential Lending Funded ($)** | LoanFacilitySplit | Sum of settled tranches in reporting quarter; reconciles 100% to GL. | Quarterly |
| ARS223-02 | **DTI ≥ 6.0x Share (OO vs. Investor)** | HomeLoanApplication | Exclude verified new-build & bridging exemptions; alert at 17% warning / 20% hard cap. | Daily monitor / Quarterly file |
| ARS223-03 | **LVR Buckets (≤60, 60–80, 80–90, >90%)** | SecurityCollateral + LoanFacilitySplit | Calculated on approved security value net of LMI capitalisation flags. | Quarterly |
| ARS223-04 | **Serviceability Buffer & Floor Applied** | HomeLoanApplication | Records exact buffer (3.0% standard vs. 1.0% streamline refi) and floor rate (5.75%). | Quarterly |
| ARS223-05 | **Interest-Only & 90+ DPD Arrears / Hardship** | LoanFacilitySplit + ComplianceAuditEvent | Separates IO expiry pipeline, NCC s.72 hardship flags, and FHI-protected accounts. | Monthly / Quarterly |

## 4-Wave Migration & Coexistence Strategy

| Wave | Scope | Strategy | Zero-Disruption Control | Exit Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **Wave 0 · Greenfield Core & Shadow Sync (M3–M4)** | New direct & banker originations only (zero legacy migration risk). | Stand up new BIAN-aligned origination store in Sydney (ap-southeast-2) writing directly to Core Banking APIs. | Idempotent account creation keys + daily GL reconciliation. | 500-deal parity test passes with $0.00 variance vs. credit risk reference sheet. |
| **Wave 1 · 30-Broker Pilot & Coexistence (M5–M8)** | 30 accredited pilot brokers via LIXI 2.2 + 200 live settled loans. | Dual-channel routing: pilot brokers submit to Eric Home; non-pilot brokers continue on legacy portal. | Broker ACL routing table allows instant fallback to legacy queue if needed. | 200 pilot loans settled (>98% on-time), OCR ≥92%, CDR purge audit passed. |
| **Wave 2 · In-Flight Pipeline Cutover (M9–M10)** | Open conditional approvals (<90d) & pre-settlement deals. | Drain-out approach: existing in-flight deals settle in legacy while all new applications open exclusively on Eric Home. | Zero mid-flight deal re-keying; shared read-only status lookup during 90-day drain. | 100% of new AU originations live across all 8 states; legacy new intake closed. |
| **Wave 3 · Back-Book Servicing Onboarding & Sunset (M11–M12)** | Existing active home loan book for Stage 5 Self-Serve Hub (Redraw, Refix, Discharge). | Read-through Core Banking API adapter exposes existing loans in Stage 5 Hub without risky bulk core balance migration. | 90-day parallel run + automated balance/offset linkage verification (ASIC REP 837). | CPS 230 DR drill passed (RTO ≤15m / RPO ≤5m); SteerCo approves legacy origination sunset. |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.2** | 29 Dec 2026 · 07:15 | Eric | Synced DocumentArtifact entity (ENT-05) document codes to DOC-01..25, OB-01..11, and SIGN-01..11 for AU Change of Name. | Current |
| **v1.1** | 29 Dec 2026 · 00:55 | Eric | Cross-linked dedicated Database Conceptual & Data Model spec (database-data-model.md) for conceptual ERD, 14-table PostgreSQL 16 schema, Firestore evolution mapping, and SQL DDL. | Updated |
| **v1.0** | 28 Dec 2026 · 06:50 | Eric | Initial Data & Integration Specification: canonical lending entities, LIXI 2.2 ↔ BIAN 9.0 ↔ Core field mapping, external AU API contracts, APRA ARS 223 reporting schema, and 4-wave in-flight/back-book migration strategy. | Baseline |