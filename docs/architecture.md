# Eric Home — Target Architecture (BIAN 9.0)

> Short reference architecture aligned to **BIAN Service Landscape 9.0** (`https://bian.org/servicelandscape-9-0/index.html`). Hosted in **Australia** (Sydney primary, Melbourne DR).

## High-Level Flow

```text
Customer Self-Serve Portal / Banker Portal / Broker ApplyOnline (LIXI 2.2)
              ▼
API Gateway & Auth (OIDC · mTLS · WAF)
              ▼
Orchestrator · Decision Rules · Doc Capture · Doc Gen & e-Sign · AI OCR & Copilot
              ▼
CDR/DVS · Equifax CCR · CoreLogic AVM · e-Sign/SMS/Email · PEXA / RTGS
              ▼
Core Splits & Offsets · KMS Doc Vault (WORM) · APRA Audit Lake
```

## BIAN 9.0 Service Domains (20)

| ID | Area | Service Domain | Control Record (Pattern) | Reuse | REST URI Template |
| :--- | :--- | :--- | :--- | :--- | :--- |
| BIAN-01 | Sales and Service | **Customer Offer** | Customer Offer Procedure (Process) | Multi-product Lending | `POST /customer-offer/v9/{sd-id}/customer-offer-procedure/initiate` |
| BIAN-02 | Sales and Service | **Party Lifecycle Management** | Party Relationship State (Process) | Enterprise-wide | `POST /party-lifecycle-management/v9/{sd-id}/party-relationship/evaluate` |
| BIAN-03 | Sales and Service | **eBranch Operations** | eBranch Operating Session (Operate) | Enterprise-wide | `POST /ebranch-operations/v9/{sd-id}/operating-session/initiate` |
| BIAN-04 | Sales and Service | **Financial Gateway** | Financial Gateway Operating Session (Operate) | Enterprise-wide | `POST /financial-gateway/v9/{sd-id}/operating-session/{cr-id}/exchange` |
| BIAN-05 | Sales and Service | **Party Authentication** | Party Authentication Assessment (Evaluate) | Enterprise-wide | `POST /party-authentication/v9/{sd-id}/authentication-assessment/evaluate` |
| BIAN-06 | Sales and Service | **Customer Credit Rating** | Customer Credit Rating State (Assess) | Enterprise-wide | `GET /customer-credit-rating/v9/{sd-id}/rating-state/{cr-id}/retrieve` |
| BIAN-07 | Reference Data | **Party Reference Data Directory** | Party Reference Data Directory Entry (Catalog) | Enterprise-wide | `GET /party-reference-data-directory/v9/{sd-id}/entry/{cr-id}/retrieve` |
| BIAN-08 | Reference Data | **Product Directory** | Product Directory Entry (Catalog) | Enterprise-wide | `GET /product-directory/v9/{sd-id}/entry/{cr-id}/retrieve` |
| BIAN-09 | Operations and Execution | **Mortgage Loan** | Mortgage Loan Arrangement (Fulfill) | Mortgage-specific | `POST /mortgage-loan/v9/{sd-id}/mortgage-loan-arrangement/initiate` |
| BIAN-10 | Operations and Execution | **Current Account** | Current Account Arrangement (Fulfill) | Enterprise-wide | `POST /current-account/v9/{sd-id}/current-account-arrangement/initiate` |
| BIAN-11 | Operations and Execution | **Collateral Asset Administration** | Collateral Asset Administrative Plan (Administer) | Multi-product Lending | `POST /collateral-asset-administration/v9/{sd-id}/plan/{cr-id}/valuation/request` |
| BIAN-12 | Operations and Execution | **Collateral Allocation Management** | Collateral Allocation (Administer) | Multi-product Lending | `POST /collateral-allocation-management/v9/{sd-id}/allocation/{cr-id}/request` |
| BIAN-13 | Operations and Execution | **Document Services** | Document Maintenance (Operate) | Enterprise-wide | `POST /document-services/v9/{sd-id}/document-maintenance/request` |
| BIAN-14 | Operations and Execution | **Payment Execution** | Payment Execution Procedure (Process) | Enterprise-wide | `POST /payment-execution/v9/{sd-id}/payment-execution-procedure/initiate` |
| BIAN-15 | Risk and Compliance | **Credit Management** | Credit Management Plan (Fulfill) | Multi-product Lending | `POST /credit-management/v9/{sd-id}/credit-management-plan/evaluate` |
| BIAN-16 | Risk and Compliance | **Credit Risk Models** | Credit Risk Model Specification (Evaluate) | Multi-product Lending | `POST /credit-risk-models/v9/{sd-id}/specification/{cr-id}/evaluate` |
| BIAN-17 | Risk and Compliance | **Regulatory Compliance** | Regulatory Compliance Assessment (Assess) | Enterprise-wide | `POST /regulatory-compliance/v9/{sd-id}/compliance-assessment/evaluate` |
| BIAN-18 | Risk and Compliance | **Fraud Evaluation** | Fraud Evaluation Assessment (Evaluate) | Enterprise-wide | `POST /fraud-evaluation/v9/{sd-id}/fraud-evaluation-assessment/evaluate` |
| BIAN-19 | Business Support | **Document Library** | Document Library Entry (Catalog) | Enterprise-wide | `PUT /document-library/v9/{sd-id}/entry/{cr-id}/update` |
| BIAN-20 | Operations and Execution | **Correspondence** | Outbound Correspondence (Operate) | Enterprise-wide | `POST /correspondence/v9/{sd-id}/outbound-correspondence/initiate` |

## Action Terms & HTTP Mapping

| Action | HTTP | Role | Example |
| :--- | :--- | :--- | :--- |
| Initiate | `POST` | Command (creates CR) | `initiateMortgageLoanArrangement` |
| Evaluate | `POST` | Command (runs checks) | `evaluateCreditManagementAssessment` |
| Request | `POST` | Command (task/order) | `requestCollateralAssetValuation` |
| Exchange | `POST` | Command (gateway msg) | `exchangeFinancialGatewayMessage` |
| Update | `PUT` | Command (modifies CR) | `registerDocumentLibraryEntry` |
| Control | `PUT` | Command (state change) | `controlCustomerOfferProcedure` |
| Retrieve | `GET` | Query (read-only) | `retrieveCustomerCreditRatingState` |
| Notify | `ASYNC (Webhook/Kafka)` | Event (pub/sub) | `recordRegulatoryComplianceAssessment` |

## BIAN Conformance Check

| Check | Principle | Status | Summary | Reuse Benefit |
| :--- | :--- | :---: | :--- | :--- |
| CHK-01 | **Clear Domain Ownership** | Aligned | One owner per record: Customer Offer runs flow; Mortgage Loan owns splits; Current Account owns offsets; Doc Services captures/generates, Correspondence delivers/notifies, Doc Library archives. | Shared across banker, broker & future direct channels. |
| CHK-02 | **BIAN API Naming & HTTP Verbs** | Aligned | All 20 domains follow BIAN action names and clean POST / PUT / GET / async verbs. | Ready for OpenAPI 3.1 & API gateways. |
| CHK-03 | **Reusable Building Blocks** | Aligned | 14 of 20 domains (70%) are reusable bank-wide (Auth, Party, Credit Rating, Docs, Correspondence, Payments, Fraud, Compliance). | Reuse for Personal Loans, Cards & Business Lending. |
| CHK-04 | **Canonical Payload Mapping** | Action for Prod | Prototype uses AU/LIXI-style models; Phase 1/2 APIs should map to BIAN canonical JSON schemas. | Avoids vendor lock-in across bureau, AVM, PEXA & core. |
| CHK-05 | **Version Path (v9.0 → v12.0+)** | Aligned | Targets BIAN v9.0 today with upgrade notes logged (e.g. Party Lifecycle → Administer in v12). | Smooth future upgrades as BIAN specs evolve. |

## Components by Layer

### Channels

| Component | Purpose | BIAN Domains | SLA / Hosting |
| :--- | :--- | :--- | :--- |
| **Customer Self-Serve Portal & Mobile Web** | Direct digital workspace for borrowers across calculators, 4-step pre-approval with 30-day draft resume, A4 Sign Pack e-sign, and post-settlement self-serve. | Customer Workbench, Party Authentication | 99.95% availability · LCP ≤ 2.5s · INP ≤ 200ms · Sydney (ap-southeast-2) active-active |
| **Banker Origination Portal** | Assisted web workspace for retail bankers, lending specialists, and credit assessors across Capture, Verification, and Fulfillment. | eBranch Operations, Customer Workbench | 99.95% availability · < 2s p95 load · Sydney (ap-southeast-2) active-active |
| **Broker Portal & Aggregator API** | Digital submission gateway for accredited Australian mortgage brokers and aggregator platforms. | Financial Gateway, Party Authentication | 99.9% availability · < 3s submission ACK · Sydney (ap-southeast-2) |

### Edge & API

| Component | Purpose | BIAN Domains | SLA / Hosting |
| :--- | :--- | :--- | :--- |
| **API Gateway & Channel BFF** | Unified edge enforcing authentication, RBAC/ABAC delegated authority, rate limiting, WAF, and request schema validation. | Party Authentication, Transaction Authorization | 99.99% availability · < 150ms gateway overhead · Sydney + Melbourne edge POPs |

### Orchestration & AI

| Component | Purpose | BIAN Domains | SLA / Hosting |
| :--- | :--- | :--- | :--- |
| **Loan Origination Orchestrator** | State-machine engine managing the 6-stage lifecycle (Explore → Apply → Assess & Verify → Setup & Get; Manage/Close out of initial scope), parallel tasks, SLAs, and escalations. | Customer Offer, Party Lifecycle Management | 99.95% availability · Zero lost state transitions · Sydney (ap-southeast-2) |
| **Credit Decision & Pricing Engine** | Versioned deterministic rules engine computing APRA serviceability (+3.0% buffer / +1.0% streamline refi, 5.75% floor), HEM floors, DTI >=6x 20% portfolio cap (excluding new builds & bridging) + hard >8x ceiling, stamp duty, LMI / 5% & 2% deposit schemes, and $10-rounded lower-rate Rate Lock. | Credit Management, Product Directory | 99.99% availability · < 250ms decision eval · Sydney (ap-southeast-2) |
| **Document Capture & Indexing Service** | Unified inbound intake (A.18, CO.1, CO.4) for customer, broker, and banker uploads with malware scanning, classification, metadata tagging, and SRE checklist matching. | Document Services, Document Library | 99.9% availability · < 2s upload & scan ACK · Sydney (ap-southeast-2) · Malware sandbox in AU |
| **Document Generation & e-Sign Orchestrator** | Outbound document assembly engine (A.9, S.1) generating compliant Letter of Offer, Loan Contract, Key Fact Sheet & notices for customer e-signing and executed archive. | Document Services, Correspondence | 99.9% availability · ≤ 2.5s PDF p95 · Sydney (ap-southeast-2) · AU KMS signing keys |
| **AI OCR & Credit Copilot Service** | Server-side document intelligence (CO.12) extracting structured income/contract fields from captured docs and drafting Credit Memos with human-in-the-loop review. | Document Services, Credit Risk Models | 99.5% availability · < 8s per payslip/NOA · AU regional endpoint · Zero model training retention |

### External AU Integrations

| Component | Purpose | BIAN Domains | SLA / Hosting |
| :--- | :--- | :--- | :--- |
| **CDR Open Banking & DVS/KYC Hub** | Accredited Data Recipient gateway for 90-day bank feeds plus government DVS, biometric liveness verification, PEP/sanctions, and Tranche 2 beneficial ownership checks. | Party Reference Data Directory, Party Lifecycle Management | 99.5% vendor SLA · 90-day consent window · Australia only (CDR Data Standards) |
| **Credit Bureau & CCR Gateway** | Integration adapter for Equifax/Illion/Experian bureau pulls, 24-month CCR conduct history, and automated liability reconciliation. | Customer Credit Rating | 99.9% vendor SLA · < 3s response · Australia (Credit Reporting Code) |
| **AVM, Title & Panel Valuation Hub** | Property valuation cascade from CoreLogic AVM to desktop/kerbside/full panel valuer inspections and state land title searches. | Collateral Asset Administration, Collateral Allocation Management | AVM < 4s · Full panel 2–5 business days · Australia |
| **PEXA, LMI & State Revenue Gateway** | Electronic conveyancing workspace integration, LMI insurer submission (Helia/QBE), and state revenue office stamp duty transfers. | Payment Execution, Collateral Allocation Management | 99.95% on settlement day · Australia (ARNECC MPR compliant) |
| **e-Sign & Customer Notification Hub** | External adapter for ETA 1999 digital signing (DocuSign / Adobe Sign) plus event-driven customer & broker alerts across SMS, Email, and In-App Push (CO.4, CO.7). | Correspondence, Document Services | 99.9% availability · < 10s alert & envelope dispatch · Australia (DocuSign AU / SES ap-southeast-2) |

### Core & Data

| Component | Purpose | BIAN Domains | SLA / Hosting |
| :--- | :--- | :--- | :--- |
| **Core Banking & Loan Servicing Platform** | System of record for multi-split home loan facilities, linked 100% offset accounts, interest accrual, direct debits, and GL postings. | Mortgage Loan, Current Account | 99.99% availability · Strong consistency · Sydney primary / Melbourne DR (CPS 230) |
| **Encrypted Document Vault** | WORM-enabled object store holding customer IDs, payslips, signed contracts, valuations, and lender insurance certificates. | Document Library | 99.999999999% durability · Sydney / Melbourne geo-replicated |
| **Immutable Audit & APRA Reporting Store** | Append-only compliance ledger powering NCCP decision replay, ASIC complaints evidence, DTI >=6x cap tracking, and APRA ARS 223/230 returns. | Regulatory Compliance, Financial Compliance | 99.95% · RTO ≤ 15 min · RPO ≤ 5 min · Australia only (APRA CPS 234) |

### Security & Governance

| Component | Purpose | BIAN Domains | SLA / Hosting |
| :--- | :--- | :--- | :--- |
| **Zero-Trust IAM, CPS 234 & Observability** | Cross-cutting security plane managing delegated lending authority, secrets, PII redaction, SIEM alerting, and OpenTelemetry tracing. | Fraud Evaluation, Party Authentication | 99.99% control plane uptime · Australia sovereign SOC |

## Key Sequence Flows

### 01. Capture, CDR Open Banking & AI OCR Flow

Automated income, expense, and ID intake with secure document capture, indexing, and human-checked OCR.

| # | Flow | Action | BIAN Operation | Protocol |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Banker / Broker Portal → API Gateway / BFF | Create draft deal, lookup CIS profile, capture applicants, splits & multi-security collateral | `Customer Offer · initiateCustomerOfferProcedure` | HTTPS REST / JSON |
| 2 | Workflow Orchestrator → CDR / DVS / AML Hub | Request explicit 90-day CDR bank feed consent and run DVS/AML identity check | `Party Lifecycle Management · evaluatePartyLifecycleCheck` | FAPI 1.0 mTLS |
| 3 | Banker / Broker Portal → Doc Capture & Index | Upload payslips, NOA & Contract of Sale (CO.1); virus-scan, classify & index to SRE checklist (A.18) | `Document Services · evaluateDocumentServicesVerification` | REST Multipart / S3 |
| 4 | Doc Capture & Index → AI OCR & Copilot | Extract income, employer & contract fields with confidence scores for human accept/override (CO.12) | `Document Services · evaluateDocumentServicesVerification` | Private REST + Vault KMS |
| 5 | Workflow Orchestrator → e-Sign & Notifications | Notify customer & broker that application is received and checks have started (CO.7) | `Correspondence · initiateOutboundCorrespondence` | Kafka → SES / SMS / Push |
| 6 | Workflow Orchestrator → Audit & APRA Lake | Persist verified intake snapshot, document hashes & officer confirmation timestamps | `Regulatory Compliance · recordRegulatoryComplianceAssessment` | Kafka Event Stream |

### 02. Decision Engine, AVM & Credit Copilot Flow

Parallel bureau pull, valuation cascade, deterministic rules, and human sign-off.

| # | Flow | Action | BIAN Operation | Protocol |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Workflow Orchestrator → Equifax / CCR Gateway | Pull credit score and 24-month CCR conduct history; reconcile undisclosed liabilities | `Customer Credit Rating · retrieveCustomerCreditRatingState` | mTLS SOAP/REST |
| 2 | Workflow Orchestrator → CoreLogic AVM / ValEx | Order AVM for each security; auto-cascade to panel valuer if LVR > 80% or low confidence | `Collateral Asset Administration · requestCollateralAssetValuation` | REST + Webhooks |
| 3 | Workflow Orchestrator → Decision & Pricing Engine | Evaluate APRA >=3% buffer, HEM floor, 3.8% CC shading, LVR caps & DTI >=6x portfolio share | `Credit Management · evaluateCreditManagementAssessment` | gRPC DMN Rules |
| 4 | AI OCR & Copilot → Banker Portal (Credit Officer) | Synthesize draft Credit Assessment Memo highlighting risks, strengths & conditions | `Credit Risk Models · executeCreditRiskModelsEvaluation` | HTTPS Private Endpoint |
| 5 | Workflow Orchestrator → e-Sign & Notifications | Inform customer & broker of decision status — conditional approval, info needed, or decline (CO.7) | `Correspondence · initiateOutboundCorrespondence` | Kafka → SES / SMS / Push |

### 03. Offer Generation, Customer e-Sign & Executed Docs

Compliant outbound contract assembly (A.9), digital signing, ad-hoc requests (CO.4), and immutable archive (S.1).

| # | Flow | Action | BIAN Operation | Protocol |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Workflow Orchestrator → Doc Gen & e-Sign | Assemble locked PDF/A pack: Letter of Offer, Loan Contract, Key Fact Sheet & Mortgage Instrument (A.9) | `Document Services · evaluateDocumentServicesVerification` | REST / JSON |
| 2 | Doc Gen & e-Sign → e-Sign & Notifications | Dispatch e-Sign envelope with signer OTP/IDV & notify borrowers / broker of next steps (CO.7) | `Correspondence · initiateOutboundCorrespondence` | OAuth2 REST + TLS 1.3 |
| 3 | e-Sign & Notifications → Doc Capture & Index | Collect optional ad-hoc docs (e.g. building insurance certificate) via secure upload link (CO.4) | `Document Services · evaluateDocumentServicesVerification` | Webhook + Pre-signed S3 |
| 4 | Doc Gen & e-Sign → Document Vault (KMS) | Retrieve executed contracts & signing certificate (S.1) and store WORM-locked with 7-yr hold | `Document Library · registerDocumentLibraryEntry` | PrivateLink S3 API |

### 04. Account Opening, PEXA Settlement & Drawdown

Multi-split provisioning, electronic conveyancing verification, and RTGS funding.

| # | Flow | Action | BIAN Operation | Protocol |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Workflow Orchestrator → Core Banking / GL | Provision loan BSB/account numbers for every split tranche and link 100% offset accounts | `Mortgage Loan · initiateMortgageLoanArrangement` | REST / ISO 20022 |
| 2 | Workflow Orchestrator → PEXA / LMI / SRO | Create PEXA workspace, invite conveyancer, link executed mortgage & clear LMI policy | `Collateral Allocation Management · allocateCollateralAsset` | PEXA XML/JSON API |
| 3 | PEXA / LMI / SRO → Core Banking / GL | Confirm settlement authority and execute atomic RTGS disbursement across vendor & SRO | `Payment Execution · initiatePaymentExecutionProcedure` | ISO 20022 / RTGS |
| 4 | Core Banking / GL → e-Sign & Notifications | Send settlement confirmation SMS, welcome pack email & repayment schedule (CO.7) | `Correspondence · initiateOutboundCorrespondence` | Kafka → SES / SMS / Push |
| 5 | Core Banking / GL → Audit & APRA Lake | Activate direct debit schedule & log settled loan into APRA ARS 223 feed | `Current Account · initiateCurrentAccountOffsetLink` | Kafka Event Stream |

## Key Architecture NFR Summary

> Full 34-requirement catalogue, environment SLO tiers, and verification tooling: [`docs/non-functional-requirements.md`](./non-functional-requirements.md).

| Pillar | Target | Standard |
| :--- | :--- | :--- |
| **Availability** | 99.95% origination (24×7 multi-AZ) | APRA CPS 230 |
| **API Latency** | p95 ≤ 250ms · p99 ≤ 600ms (OCR ≤ 8s · PDF ≤ 2.5s) | Internal UX SLA |
| **Disaster Recovery** | RTO ≤ 15 min · RPO ≤ 5 min (Sydney ↔ Melbourne) | APRA CPS 230 |
| **Security & Residency** | TLS 1.3 · AES-256-GCM · 100% AU regions · 0 unmasked TFNs | APRA CPS 234 · TFN Rule |
| **Accessibility** | WCAG 2.1 Level AA · LCP ≤ 2.5s · INP ≤ 200ms | DDA 1992 |
| **Audit & Governance** | 7-year immutable WORM trail · 90-day CDR raw purge | NCCP · CDR Rules |


## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.6** | 29 Dec 2026 · 07:15 | Eric | Added Stage 5 Legal Change of Name (BDM/PEXA) self-serve capability and synced Customer Sign Pack references to SIGN-01..11. | Current |
| **v1.5** | 28 Dec 2026 · 06:38 | Eric | Added Customer Self-Serve Portal & Mobile Web channel node (ch-customer) covering 30-day draft resume, A4 Sign Pack, and Stage 5 hub, and updated High-Level Flow diagram. | Updated |
| **v1.4** | 28 Dec 2026 · 06:16 | Eric | Aligned SLA/DR targets with Non-Functional Requirements doc (PDF ≤ 2.5s p95, RTO ≤ 15m / RPO ≤ 5m) and added Key Architecture NFR summary cross-reference. | Updated |
| **v1.3** | 23 Dec 2026 · 05:29 | Eric | Added revision history tracking to Architecture view and exported Markdown. | Updated |
| **v1.2** | 23 Dec 2026 · 05:17 | Eric | Updated Credit Rules Engine (5.75% floor, 1.0% refi buffer, DTI ≥6x cap + new-build exemption, Rate Lock, $350 discharge) and DVS + biometric liveness gateway. | Updated |
| **v1.1** | 22 Dec 2026 · 14:20 | Eric | Added document capture/e-sign generation pipeline and customer notification service (CO.7). | Updated |
| **v1.0** | 10 Dec 2026 · 10:00 | Eric | Initial BIAN-aligned 4-layer target architecture for Australian home loan origination. | Baseline |