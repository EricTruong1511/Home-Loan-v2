# Eric Home — AU Compliance & Legal Register

> **30 key obligations** grouped across **8 Australian frameworks**, updated with 2025–2027 regulatory reforms and Big 4 AU bank public compliance practices.
> *Guide only — General Counsel and CRO sign off final compliance before launch.* Related specs: [`docs/home-loan-documents.md`](./home-loan-documents.md) (`DOC-01..25`, `OB-01..12`, `SIGN-01..11`) · [`docs/non-functional-requirements.md`](./non-functional-requirements.md) (`NFR-SEC-*`, `NFR-REL-*`, `NFR-OBS-*`).

## Summary

| Framework | Total | Demonstrated | Partial | Target Build |
| :--- | :---: | :---: | :---: | :---: |
| APRA | 7 | 7 | 0 | 0 |
| ASIC / NCCP | 8 | 8 | 0 | 0 |
| Banking Code 2025 | 3 | 3 | 0 | 0 |
| AUSTRAC AML/CTF | 2 | 2 | 0 | 0 |
| Privacy & CDR | 4 | 4 | 0 | 0 |
| Scams & Payments | 2 | 2 | 0 | 0 |
| eConveyancing & State Law | 3 | 3 | 0 | 0 |
| AI Governance | 1 | 1 | 0 | 0 |

## Framework Guide (What Each Framework Means)

| Framework | Full Name | Short Description | Why It Matters for Home Loans |
| :--- | :--- | :--- | :--- |
| **APRA** | Australian Prudential Regulation Authority | Safety and financial stability regulator for Australian banks (ADIs). | Sets lending guardrails: ≥3.0% buffer, DTI ≥6x 20% cap, cyber security, climate risk, and executive accountability. |
| **ASIC / NCCP** | Australian Securities & Investments Commission · National Credit Code | Consumer protection and fair-conduct regulator for credit products. | Enforces responsible lending, broker Best Interests Duty, TMDs, comparison rates, hardship SLAs, and fair fees. |
| **Banking Code 2025** | ABA Banking Code of Practice (eff. 28 Feb 2025) | Enforceable industry rulebook overseen by the BCCC. | Sets higher protections for vulnerable customers, family violence, guarantors, and small businesses under $5M debt. |
| **AUSTRAC AML/CTF** | Australian Transaction Reports & Analysis Centre | Financial crime regulator preventing money laundering and terrorism financing. | Requires strict KYC, beneficial-owner checks, source-of-funds proof, and confidential suspicious-matter reports. |
| **Privacy & CDR** | Privacy Act 1988 (OAIC) & Consumer Data Right (ACCC) | Data privacy, credit reporting, and Open Banking consent rules. | Governs credit checks, hardship reporting (FHI), automated-decision disclosures, and deleting consented bank feeds. |
| **Scams & Payments** | Scams Prevention Framework Act 2025 & AP+ Confirmation of Payee | Anti-scam legislation and payment account name-matching standard. | Protects deposit, redraw, and settlement transfers from fraud with pre-payment checks and AFCA dispute pathways. |
| **eConveyancing & State Law** | ARNECC, PEXA, ETA 1999 & 8 State/Territory Duties Acts | Legal rules for digital property settlements, e-signatures, and taxes. | Ensures valid digital mortgages, verified identities, accurate stamp duty, and eligible government deposit schemes. |
| **AI Governance** | Australian AI Safety Standard & Responsible AI Controls | Guardrails for AI and automated tools inside credit workflows. | Ensures human-in-the-loop review, transparent disclosures, override logs, and no black-box auto-declines. |

## Historical AU Bank Non-Compliance & Enforcement Cases

| Case | Bank(s) | Year / Regulator | Issue Summary | Penalty / Outcome | Eric Home Safeguard |
| :--- | :--- | :--- | :--- | :--- | :--- |
| CASE-01 | **CBA (CommBank)** | 2018 · AUSTRAC | **Intelligent Deposit Machine (IDM) & Monitoring Failures** — Rolled out cash deposit machines without proper AML/CTF risk assessments, failed to monitor 700,000+ accounts for 3 years, and submitted late threshold and suspicious matter reports. | $700M civil penalty (+$2.5M legal costs); executive pay cuts and governance overhaul. | Mandatory DVS/biometric KYC, source-of-funds checks, and restricted FinCrime SMR queue built into origination. |
| CASE-02 | **Westpac** | 2020 · AUSTRAC | **23 Million AML/CTF Breaches & Unreported IFTIs** — Failed to report 19.5M+ international transfers ($11B+), omitted source-of-funds data across correspondent banks, and missed high-risk customer due diligence alerts. | $1.3B civil penalty — largest corporate penalty in Australian history; CEO departure. | Automated audit trails, foreign/complex fund flags, and ongoing monitoring before settlement approval. |
| CASE-03 | **NAB** | 2018–2020 · Hayne Royal Commission / ASIC | **Unlicensed Introducer Home Loan Referral Program** — Paid commissions to unlicensed third parties (e.g., gym owners, agents) to refer home loan customers, resulting in weak income/document verification and misconduct risks. | Major remediation programs, credit-control overhaul, and tighter broker/introducer rules. | Only accredited ACL/BID brokers logged with 3+ option comparisons and server-side document verification gates. |
| CASE-04 | **Bank of Queensland (BOQ)** | May 2023 · AUSTRAC & APRA | **AML/CTF & Risk Governance Control Gaps** — Regulator inspections found historical gaps in customer risk assessments, enhanced customer due diligence (ECDD), and broader enterprise risk management. | Dual Enforceable Undertakings with AUSTRAC and APRA plus audited Remedial Action Plan. | Unified compliance register mapped to named FAR-style owners, evidence logs, and prototype control status. |
| CASE-05 | **NAB & AFSH Nominees** | Aug 2025 · ASIC / Federal Court | **Missed Statutory 21-Day Hardship Response Window** — Failed to respond to 345 financial hardship applications within the legally required 21-day timeframe between 2018 and 2023. | $15.5M Federal Court civil penalty for NCC breaches. | Hardship notice workflow (REG-25) with automated 21-day SLA countdowns and single co-borrower routing. |
| CASE-06 | **ANZ** | Dec 2025 · ASIC / Federal Court | **Hardship, Misleading Rate & Deceased Estate Failures** — Systemic failures across hardship notice handling, misleading Online Saver interest representations, and continuing to charge fees on deceased customer accounts. | $115M+ combined penalties ($40M hardship, $40M Online Saver, $35M deceased estates). | Automated rate/fee parity checks, hardship SLA alerts, and account-status guards on discharge/closure. |
| CASE-07 | **Westpac & Subsidiaries** | May 2026 · ASIC / Federal Court | **Online Financial Hardship Notice Breakdowns** — Failed across nearly 6 years (2015–2023) to respond to hundreds of online hardship notices from vulnerable borrowers (incl. St.George, BankSA & Bank of Melbourne). | $26M civil penalty ([2026] FCA 651) for systemic operational negligence. | Omnichannel hardship intake tracking with escalation alerts and AFCA escalation notices on decisions. |
| CASE-08 | **8 Major AU Lenders** | Jul 2026 · ASIC (Report 837) | **Unlinked Mortgage Offset Accounts** — Manual linking errors and IT gaps left mortgage offset accounts unlinked, causing borrowers to overpay interest. Banks failed to proactively detect 77% of cases. | $55M+ customer compensation (Sep 2023–Aug 2025) and industry-wide audit remediation. | Automated offset-linkage verification check at fulfillment/split activation plus live repayment audit trail. |
| CASE-09 | **Industry-Wide (Big 4 & Regionals)** | 2019–2025 · Hayne Royal Commission / ASIC | **Package Fee Discounts Not Applied & Legacy Overcharging** — Customers paid annual wealth/package fees without receiving promised home loan rate discounts, waivers, or advertised services across fragmented legacy systems. | Billions in cumulative industry refunds and permanent simplification of fee structures. | Single pricing engine calculating package fees, offset entitlements, and comparison rates from one source of truth. |

## Key 2024–2027 Australian Regulatory Timeline

| Effective Date | Milestone | Regulator | Status | Key Impact |
| :--- | :--- | :--- | :---: | :--- |
| 15 Mar 2024 | **Financial Accountability Regime (FAR) live for ADIs** | APRA / ASIC | Active | Executive accountability statements and deferred remuneration apply to Big 4 home loan leaders (late-2026 streamlining removed key-function register reporting). |
| 28 Feb 2025 | **Banking Code of Practice 2025 commences** | ABA / BCCC | Active | Small business threshold lifted from $3M to $5M total debt, expanded vulnerability list (incl. DFV & language), and stricter guarantor rules. |
| 1 Feb 2026 | **APRA DTI ≥6x lending limits activated (APS 220 Att. C)** | APRA | Active | Max 20% of new owner-occupier and 20% of new investor loans at DTI ≥6x; new-build dwellings and owner-occupier bridging loans exempt. |
| 31 Mar / 1 Jul 2026 | **AML/CTF Tranche 2 enrolment & live obligations** | AUSTRAC | Active | Real estate agents, lawyers, conveyancers, accountants & TCSPs captured; stricter cascading CDD & source-of-funds checks on property transactions. |
| 1 Sep 2026 | **Scams Prevention Framework (SPF) AFCA membership** | ACCC / ASIC | Active | Designated banks required to join AFCA for scam dispute resolution ahead of full sector code enforcement. |
| 10 Dec 2026 | **Privacy Act ADM transparency (APP 1.7–1.9)** | OAIC | Effective Dec 2026 | Privacy policies must disclose AI, ML, and rule-based systems using personal info to make or substantially influence significant decisions (credit, fraud holds). |
| 1 Jul 2027 | **SPF mandatory banking sector code obligations** | ACCC / AP+ | Upcoming 2027 | Full binding Govern/Prevent/Detect/Disrupt/Report/Respond duties, real-time monitoring, scam payment holds & rapid disruption intelligence sharing. |

## Big 4 AU Bank Public Compliance Matrix

| Compliance Area | CBA (CommBank) | Westpac | NAB | ANZ | Eric Home Design |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Family Violence & Safe Support** *(BCOP 2025 · NCCP)* | Next Chapter — dedicated DFV & financial abuse team, safe comms, joint-account protections. | Priority Assist — specialist safety team, isolated profiles, redraw & coerced-debt support. | Extra Care — trained vulnerability team, confidential correspondence & liability reviews. | Financial Difficulty & safe-support team — account separation, coerced-debt & DFV relief. | Intake vulnerability flag routes to specialist queue, hides alerts from shared portals & supports redraw freeze. |
| **Hardship & Credit Reporting (FHI)** *(NCC s.72 · CR Code)* | Formal hardship intake, 21-day assessment target, single co-borrower requests, FHI non-scoring. | Online/phone hardship requests, temporary pause/IO variations, FHI hidden after 12 months. | NAB Assist hardship team, 21-day statutory SLA, structured variations & FHI reporting. | ANZ Assist hardship assessment, independent co-borrower relief & FHI credit-report protection. | Structured s.72 notice workflow, 21-day SLA timer, co-borrower split handling & FHI tracking. |
| **Target Market Determinations (DDO)** *(Corps Act s.994A–C · RG 274)* | Published product-level TMDs covering standard, fixed, Wealth Package & Digi Home Loan. | Public TMDs across Flexi First, Rocket Repay, fixed & investor lending products. | Public TMDs specifying OO/investor, P&I/IO & distribution triggers for brokers and direct. | Public TMDs for Standard Variable, Simplicity PLUS, Fixed & ANZ Plus Home Loan. | Automated TMD eligibility gate on product selection plus complaint-driven review trigger log. |
| **Discharges, Exit Fees & Break Costs** *(NCC · ASIC RG 220)* | Early exit fees banned (post-Jul 2011); fixed-rate ERA break costs apply; $350–$400 discharge range. | No deferred establishment/exit fees; fixed break costs reflect wholesale rate moves; discharge authority flow. | No early exit fees; fixed economic cost calc; published discharge fee & FASTRefi support. | No early exit fees; fixed break costs disclosed upfront; discharge request checklist & tracking. | Pre-settlement discharge & fixed break-cost estimator, $350 FASTRefi buffer & 10-business-day SLA tracker. |
| **Scams & Confirmation of Payee** *(SPF Act 2025 · AP+ CoP)* | NameCheck / CoP name matching, biometric & payment holds, AFCA SPF member (Sep 2026). | SaferPay & AP+ CoP account verification, scam call checks, SPF readiness for Jul 2027. | Payment prompts & AP+ CoP matching, fraud disruption holds, SPF governance framework. | Confirmation of Payee verification, high-risk transfer delays & AFCA scam dispute pathway. | CoP BSB/account name-match gate before deposit, redraw, or PEXA funds-to-complete transfers. |
| **Automated Decisions (ADM) Privacy** *(Privacy Act APP 1.7–1.9)* | Updated privacy statement detailing automated credit assessment, fraud & scam screening (Dec 2026). | Privacy disclosures covering automated scoring, identity checks & behavioral scam alerts. | Privacy transparency on algorithmic credit assessments, risk checks & review pathways. | Disclosures on automated decision systems in lending, fraud monitoring & customer review rights. | Explicit ADM notice at capture; AI OCR/Copilot never auto-decline—human override & model cards enforced. |
| **Guarantors & Substantial Benefit** *(BCOP 2025 · NCC)* | Guarantor meeting & independent legal advice (ILA) required before security activation. | Face-to-face/verified guarantor discussion, ILA proof & coerced-borrowing screening. | Mandatory guarantor disclosure pack, cooling-off/review period & ILA certificate check. | Guarantor safeguards against duress/lack of direct benefit, ILA & release remedies. | Hard settlement gate blocking guarantor drawdown until meeting log, ILA cert & benefit check pass. |
| **Climate & Physical Collateral Risk** *(APRA CPG 229 · CPS 220)* | Geospatial flood/bushfire risk modeling & green home loan incentives (NatHERS/energy efficiency). | Portfolio climate scenario mapping, insurance checks & eco-upgrade lending offers. | Climate transition & physical hazard assessment integrated into credit & property valuations. | CPG 229 aligned collateral risk monitoring & sustainability-linked residential lending. | Automated flood/bushfire/coastal hazard flag + mandatory Certificate of Insurance check pre-settlement. |

## Prototype Alignment & Gap Tracker

> **Audit Summary:** 30 Aligned · 0 Partial · 0 Gap (out of 30 AU obligations).

| ID | Status | Priority | Effort | Where in Prototype | Current Finding | Suggested Improvement |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| REG-01 | **Aligned** | P2 | Quick Win | auHomeLoanMath.ts · PolicyControlsView | Enforces APRA ≥3.0% serviceability buffer, floor rate, and separate streamline refinance buffer toggle with live impact. | Add an explicit APRA exception-reason capture whenever buffer <3.0% or floor is reduced in policy sandbox. |
| REG-02 | **Aligned** | P2 | Quick Win | PortfolioDashboardView · LoanJourney3StageView | Tracks DTI ≥6x share vs. 20% cap, supports new-build/bridging exemptions, and flags >8x hard ceiling escalation. | Split the DTI cap chart explicitly into Owner-Occupier (≤20%) and Investor (≤20%) buckets plus ARS 223 CSV export. |
| REG-03 | **Aligned** | P2 | Sprint | auHomeLoanMath.ts · CalculatorsView (Borrowing Power) | Applies HEM floor, credit card shading, variable income shading, and desktop AVM estimate checks. | Show the exact valuation cascade trigger (AVM → Desktop → Full Valuation when LVR >80% or high-risk postcode). |
| REG-04 | **Aligned** | P2 | Production | PolicyControlsView (CPS 230) · NfrView (NFR-REL-01..05) | Interactive vendor degradation simulator for PEXA, AVM, CDR & CoP routes failed services to manual RTGS/ops fallback queues; RTO ≤ 15m / RPO ≤ 5m defined in NFR. | Back with real Sydney/Melbourne DR failover drills & vendor SLA scorecards pre-launch (see PRR-06). |
| REG-05 | **Aligned** | P1 | Production | PolicyControlsView · AuthContext · NfrView (NFR-SEC-01..08) | TFN redaction label, RBAC security rules, interactive CPS 234 72-hour APRA incident checklist, and TLS 1.3 / AES-256 / AU residency NFRs. | Complete independent pen-test, AU KMS AES-256 vault & 24×7 SOC monitoring pre-launch (see PRR-02). |
| REG-06 | **Aligned** | P1 | Quick Win | CalculatorsView (Borrowing Power) · PreApprovalFlowView | Captures income/expenses, credit commitments, and verification gates before approval decisions. | Add a "Retiree / Superannuation & Investment Income" option to demonstrate ASIC RG 209 clarity for non-PAYG borrowers. |
| REG-07 | **Aligned** | P1 | Quick Win | LoanJourney3StageView (Stage 2) | Broker Best Interests Duty (RG 273) confirmation logs 3+ compared products & signed credit proposal readiness to audit trail. | Attach PDF credit proposal artifact and broker ACL metadata in production (see PRR-01). |
| REG-08 | **Aligned** | P0 | Quick Win | ProductsComparisonView · ScenariosPipelineView | Live DDO/TMD eligibility badge checks LVR, repayment type & loan purpose per product (flags Outside TMD when exceeded). | Link each product row to its published TMD PDF and wire complaint-driven TMD review triggers in production. |
| REG-09 | **Aligned** | P2 | Quick Win | ProductsComparisonView (line 332) | Displays calculated comparison rates and the mandatory NCCP comparison rate warning disclaimer. | Also show the comparison rate warning next to headline rates inside the 6-Stage Home Loan Prototype cards. |
| REG-10 | **Aligned** | P1 | Sprint | LoanJourney3StageView · DocumentsTemplatesView (SIGN-01..11) · auHomeLoanMath.ts | Shows fixed-rate break-cost preview, interactive ASIC REP 837 Offset Linkage check, and A4 Customer Sign Pack contract drafts. | Pair with General Counsel-signed UCT contract templates before production launch. |
| REG-11 | **Aligned** | P1 | Quick Win | PortfolioDashboardView (IDR) | Dedicated Complaint / IDR intake with category, systemic-issue flag, 30-day RG 271 SLA countdown, AFCA notice & CO.11/CO.7 logs. | Persist IDR cases server-side for automated half-yearly ASIC systemic-issue reporting. |
| REG-12 | **Aligned** | P0 | Quick Win | LoanJourney3StageView (Stage 1 & Stage 5 Name Change) | Vulnerability checkbox reveals Banking Code 2025 DFV Safe Mode toggle (masked shared alerts, safe comms, individual safety Change of Name with zero co-borrower alert, and redraw freeze flag) logged to audit. | In production, back Safe Mode with isolated notification delivery and hard joint-redraw API locks. |
| REG-13 | **Aligned** | P1 | Sprint | LoanJourney3StageView (Stages 1 & 4) | Family Guarantor toggle with meeting log, ILA cert & substantial-benefit check plus Stage 4 PEXA settlement block warning if incomplete. | Require uploaded solicitor-signed ILA PDF verified by Legal prior to live settlement (see PRR-03). |
| REG-14 | **Aligned** | P2 | Sprint | LoanJourney3StageView (Stage 1) | Small Biz / Trust <$5M total group debt flag activates Banking Code 2025 small-business protection banner. | Pull automated group exposure (incl. undrawn facilities) from core banking ledger in production. |
| REG-15 | **Aligned** | P1 | Sprint | LoanJourney3StageView (Stage 1) | Deposit Source of Funds selector (savings, sale, gift stat dec, trust) and ≥25% UBO / Tranche 2 conveyancer KYC check. | Connect live DVS biometric liveness, PEP/sanctions API & Tranche 2 partner verification (see PRR-01 / PRR-07). |
| REG-16 | **Aligned** | P1 | Quick Win | PortfolioDashboardView (Staff Only) | Role-gated FinCrime-Only SMR Flag (s.41/s.123) restricted to staff/admin roles and hidden from customer/broker views with zero tipping-off. | Back with an isolated, separately encrypted FinCrime backend vault pre-launch (see PRR-02). |
| REG-17 | **Aligned** | P1 | Quick Win | LoanJourney3StageView · DocumentsTemplatesView (DOC-25, SIGN-02/11, OB-01..12) · NfrView (NFR-SEC/OBS) | Issues timestamped Privacy & Credit-Pull consent receipt (CNS-YYYYMMDD-XXXX), APP 13 Change of Name self-serve flow ($0 bank fee, DOC-25/SIGN-11/OB-11), OAIC NDB checklist, and 7-year WORM audit NFRs. | Archive receipts inside immutable 7-year WORM storage with automated breach SLA alerts (see PRR-05). |
| REG-18 | **Aligned** | P1 | Quick Win | LoanJourney3StageView (Stage 1 CDR) | Connected CDR feed displays 90-day auto-purge note and a working Revoke CDR Consent button logging purge to audit trail. | Integrate with real FAPI 1.0 mTLS CDR consent dashboard & automated raw-feed deletion job in production. |
| REG-19 | **Aligned** | P1 | Sprint | LoanJourney3StageView (Stage 4 PEXA & Stage 5 Title Name Change) | PEXA checklist explicitly verifies ARNECC Digital VOI Safe Harbour & Client Authorisation alongside Title, Insurance (CO.4), and optional post-settlement PEXA Change of Name on Title & Consent of Mortgagee dealing. | Connect live PEXA Workspace & ARNECC VOI provider status feed pre-launch (see PRR-01). |
| REG-20 | **Aligned** | P2 | Quick Win | auHomeLoanMath.ts · CalculatorsView (Borrowing Power) | Calculates progressive stamp duty and FHB concessions across all 8 Australian states and territories. | Display the effective duty-brackets date/source tag so Product Owners know when state budgets update thresholds. |
| REG-21 | **Aligned** | P2 | Quick Win | LoanJourney3StageView (Stages 2–4) · DocumentsTemplatesView (SIGN-01..11, OB-03..05/11/12) | Demonstrates 5%/2% schemes, 90d pre-approval expiry, Rate Lock cert, $350 discharge disclosure, ETA 1999 e-Sign vs. $0 Wet-Sign Express Post capture (OB-12 / FEE-08), Wet-Ink Witness QC, and property vs. loan cooling-off notice. | Connect live ETA 1999 e-sign provider certificates during Fulfillment launch. |
| REG-22 | **Aligned** | P2 | Quick Win | LoanJourney3StageView (OCR & Copilot) | Shows OCR confidence scores with manual Accept/Override and uses Credit Copilot strictly for drafts—no auto-decline. | Log every human override reason directly into the Audit Trail with model version ID for APRA/ASIC review. |
| REG-23 | **Aligned** | P2 | Production | PolicyControlsView (FAR Table) | Accountable Officers table maps 5 executive roles (Board/CRO, Credit, Ops, Customer Advocacy, CISO) to all 30 obligations. | Lodge signed FAR Accountability Statements with APRA/ASIC ahead of ADI go-live (see PRR-07). |
| REG-24 | **Aligned** | P1 | Quick Win | LoanJourney3StageView (Stage 1) | Interactive CPG 229 Climate Risk toggle (Low / Elevated Flood-Bushfire) triggers insurance/hazard review plus NatHERS ≥7★ green-loan eligibility. | Integrate live geospatial flood, bushfire & coastal erosion APIs at valuation in production (see PRR-08). |
| REG-25 | **Aligned** | P0 | Quick Win | PortfolioDashboardView (Loan Inspector) | Interactive NCC s.72 Hardship Notice form with reason selector, single co-borrower option, 21-day response SLA due date, and CO.11/CO.7 logs. | Persist hardship cases in Firestore with automated reminder alerts at Day 14 and Day 19 prior to the 21-day deadline. |
| REG-26 | **Aligned** | P1 | Quick Win | LoanJourney3StageView (Stage 6 Close) | Shows $350 discharge fee disclosure and live 10-business-day SLA progress tracker (Day X of 10). | Drive elapsed business days dynamically from the signed discharge authority timestamp in production. |
| REG-27 | **Aligned** | P0 | Quick Win | LoanJourney3StageView (Stage 2 Consent) | Explicit Privacy Act APP 1.7–1.9 Automated Decisions Notice displayed beside consent detailing OCR, rules, AVM & human review right. | Add a link to the full public Privacy Policy ADM inventory in production. |
| REG-28 | **Aligned** | P1 | Sprint | PortfolioDashboardView (Hardship & FHI) | Hardship intake & active cards distinguish Temporary vs. Permanent FHI markers, exclude FHI from credit scores, and note 12-month auto-hide. | Build live monthly Equifax/Illion CCR reconciliation feed pre-launch (see PRR-01). |
| REG-29 | **Aligned** | P0 | Sprint | LoanJourney3StageView (Stage 4 PEXA) | CoP No Match pauses payout under SPF Act 2025 with interactive "Escalate SPF Review" workflow, audit log & AFCA dispute rights notice. | Integrate real-time SPF disruption intelligence feeds & 3-hour reversal workflow before 1 Jul 2027 (see PRR-04). |
| REG-30 | **Aligned** | P0 | Quick Win | LoanJourney3StageView (Stage 4 PEXA) | Interactive Confirmation of Payee (CoP) check (Match / Close / No Match) with payout warning, callback prompt & audit logging. | Connect live AP+ Confirmation of Payee API before settlement and redraw disbursements in production. |

## Audit View — Supported vs. Not Supported & Risk Register

### Supported in Prototype (30)

| ID | Obligation | Where Supported | Residual Risk |
| :--- | :--- | :--- | :---: |
| REG-01 | **≥3.0% Serviceability Buffer** | auHomeLoanMath.ts · PolicyControlsView | Low |
| REG-02 | **DTI ≥6x Cap (20% Max) & Hard Ceiling** | PortfolioDashboardView · LoanJourney3StageView | Low |
| REG-03 | **Underwriting, HEM & Valuations** | auHomeLoanMath.ts · CalculatorsView (Borrowing Power) | Low |
| REG-04 | **Operational Resilience & Vendors** | PolicyControlsView (CPS 230) · NfrView (NFR-REL-01..05) | Low |
| REG-05 | **Info Security & 72h Breach Notice** | PolicyControlsView · AuthContext · NfrView (NFR-SEC-01..08) | Low |
| REG-06 | **Responsible Lending (incl. Retiree Income)** | CalculatorsView (Borrowing Power) · PreApprovalFlowView | Low |
| REG-07 | **Broker Best Interests Duty (BID)** | LoanJourney3StageView (Stage 2) | Low |
| REG-08 | **Target Market Determinations (DDO / TMD)** | ProductsComparisonView · ScenariosPipelineView | Low |
| REG-09 | **Comparison Rate Display** | ProductsComparisonView (line 332) | Low |
| REG-10 | **Fair Terms, Early Exit Fee Ban & Break Costs** | LoanJourney3StageView · DocumentsTemplatesView (SIGN-01..11) · auHomeLoanMath.ts | Low |
| REG-11 | **Disputes (IDR) & AFCA Rights** | PortfolioDashboardView (IDR) | Low |
| REG-12 | **Vulnerability, Family Violence & Safe Comms** | LoanJourney3StageView (Stage 1 & Stage 5 Name Change) | Low |
| REG-13 | **Guarantor Meetings, ILA & Substantial Benefit** | LoanJourney3StageView (Stages 1 & 4) | Low |
| REG-14 | **Small Business <$5M & Fair Conduct Duty** | LoanJourney3StageView (Stage 1) | Low |
| REG-15 | **KYC, Tranche 2 Ecosystem & Source of Funds** | LoanJourney3StageView (Stage 1) | Low |
| REG-16 | **SMR Reporting (No Tipping-Off)** | PortfolioDashboardView (Staff Only) | Low |
| REG-17 | **Privacy Notice, Credit Consent, APP 13 Name Correction & NDB** | LoanJourney3StageView · DocumentsTemplatesView (DOC-25, SIGN-02/11, OB-01..12) · NfrView (NFR-SEC/OBS) | Low |
| REG-18 | **Open Banking Consent & Purge** | LoanJourney3StageView (Stage 1 CDR) | Low |
| REG-19 | **PEXA VOI, Digital Title & Change of Name Dealing** | LoanJourney3StageView (Stage 4 PEXA & Stage 5 Title Name Change) | Low |
| REG-20 | **Stamp Duty & FHB Concessions** | auHomeLoanMath.ts · CalculatorsView (Borrowing Power) | Low |
| REG-21 | **5% & 2% Deposit Schemes, Rate Lock & e-Sign / Wet-Sign** | LoanJourney3StageView (Stages 2–4) · DocumentsTemplatesView (SIGN-01..11, OB-03..05/11/12) | Low |
| REG-22 | **Human Review & AI Transparency** | LoanJourney3StageView (OCR & Copilot) | Low |
| REG-23 | **Financial Accountability Regime (FAR)** | PolicyControlsView (FAR Table) | Low |
| REG-24 | **Climate & Physical Collateral Risk** | LoanJourney3StageView (Stage 1) | Low |
| REG-25 | **Hardship Notice & Single Co-Borrower Rights** | PortfolioDashboardView (Loan Inspector) | Low |
| REG-26 | **10-Business-Day Discharge Benchmark** | LoanJourney3StageView (Stage 6 Close) | Low |
| REG-27 | **Automated Decision-Making (ADM) Disclosure** | LoanJourney3StageView (Stage 2 Consent) | Low |
| REG-28 | **Comprehensive Credit Reporting & FHI** | PortfolioDashboardView (Hardship & FHI) | Low |
| REG-29 | **Scams Prevention Framework (SPF) & AFCA** | LoanJourney3StageView (Stage 4 PEXA) | Low |
| REG-30 | **Confirmation of Payee Name-Match Check** | LoanJourney3StageView (Stage 4 PEXA) | Low |

### Not Fully Supported & Risk View (0)

All 30 obligations have interactive workflow support inside the Eric Home prototype. See **Production Residual Risks** below for real-world legal, security, and live-integration items still required prior to launch.

### Production Residual Risks (Pre-Launch Blockers — 8)

| ID | Risk Level | Area | Related Regs | Why Prototype Is Not Enough | Required Before Launch | Owner |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| PRR-01 | **Critical** | **Live External APIs (DVS, CDR, CoP, PEXA, Equifax CCR)** | REG-15, REG-18, REG-19, REG-28, REG-30 | The prototype simulates CoP name-matching, CDR revocation, AVM, VOI, and FHI flags locally in the browser. | Execute ACCC ADR accreditation (FAPI 1.0 mTLS), AP+ CoP API onboarding, DVS biometric liveness vendor, ARNECC PEXA integration, and Equifax/Illion CCR reconciliation. | Head of Tech & Data |
| PRR-02 | **Critical** | **CPS 234 Cyber Security, Pen-Testing & AU KMS Vault** | REG-05, REG-16, REG-17 | Client-side RBAC/TFN masking cannot replace hardened infrastructure, encrypted key management, or 24×7 security monitoring. | Complete independent pen-test (zero High/Critical), AU-only AES-256 KMS, TLS 1.3, SIEM/SOC alerts, and separate AUSTRAC SMR vault isolation. | CISO |
| PRR-03 | **High** | **Legal Sign-Off: TMDs, UCT Contracts & Privacy ADM Policy** | REG-08, REG-10, REG-13, REG-27 | UI eligibility checks and summary banners do not constitute legally binding TMDs, loan contracts, guarantor ILA packs, or OAIC-compliant privacy policies. | General Counsel sign-off on public TMD PDFs, UCT-audited Letter of Offer templates, guarantor packs, and APP 1.7–1.9 ADM policy disclosures (eff. 10 Dec 2026). | General Counsel |
| PRR-04 | **High** | **SPF Act 2025 Real-Time Scam Disruption Engine** | REG-29, REG-30 | Manual "Escalate SPF Review" buttons demonstrate the workflow only; live sector rules require automated real-time intelligence sharing. | Confirm AFCA scam membership (active Sep 2026) and deploy real-time payment disruption engine & 3-hour reversal workflow before 1 Jul 2027 code start. | Fraud & Scams Lead |
| PRR-05 | **High** | **7-Year Immutable WORM Archival & Hard Redraw Locks** | REG-06, REG-12, REG-17, REG-25 | Browser state resets on refresh and Firestore preview logs are not WORM-certified statutory archives or core-banking joint-redraw locks. | Enable immutable 7-year write-once-read-many (WORM) archival, real automated 90-day CDR purge jobs, and hard API-level redraw freezes for DFV Safe Mode. | Core Banking & Ops |
| PRR-06 | **Medium** | **CPS 230 Multi-Region DR & Third-Party Vendor SLAs** | REG-04 | Interactive vendor degradation toggles show fallback routing UX, not real active-active Sydney/Melbourne failover. | Run live Sydney/Melbourne DR failover drill, ratify material vendor SLA scorecards (PEXA, AVM, CDR, CoP), and document Board tolerance limits. | Head of Ops & Tech |
| PRR-07 | **Medium** | **FAR Executive Attestation & AML/CTF Tranche 2 Training** | REG-15, REG-16, REG-23 | Mapping FAR roles in Policy Controls satisfies traceability design, not statutory APRA/ASIC registration or staff accreditation. | Lodge signed FAR Accountability Statements, complete annual DFV/AML/SMR mandatory staff training, and verify Tranche 2 partner enrolment (live Jul 2026). | Board / CRO / AML Officer |
| PRR-08 | **Medium** | **Geospatial Hazard Feeds, State Budgets & Independent Audits** | REG-02, REG-20, REG-24 | Hard-coded state duty tables, DTI percentages, and manual climate toggles drift whenever budgets, APRA rules, or flood maps change. | Connect live flood/bushfire/coastal geospatial APIs, run quarterly ARS 223 reconciliation, verify 8-state duty tables post-budget, and pass external audit. | Credit Risk & Product |

## Obligations by Framework

### APRA

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-01 | **≥3.0% Serviceability Buffer** *(APRA Buffer Guidance)* | Test loans at product rate + at least 3.0% buffer (exceptions tracked separately under APRA prudence guidance). | Engine enforces max(8.25%, rate + buffer ≥3.0%), with separate 1.0% streamline refinance buffer toggle. | CRO / Credit Policy | Demonstrated |
| REG-02 | **DTI ≥6x Cap (20% Max) & Hard Ceiling** *(APS 220 (Att. C) — eff. 1 Feb 2026)* | Active from 1 Feb 2026: cap new Owner-Occupier and Investor loans at DTI ≥6x to 20% each (newly built dwellings & OO bridging loans exempt); escalate or decline above >8x hard ceiling. | Portfolio & DTI Cap dashboard tracks OO/Investor share, exempts new-build/bridging, and flags >8x hard cap. | Credit Risk | Demonstrated |
| REG-03 | **Underwriting, HEM & Valuations** *(APS 220 & APG 223)* | Apply income shading, HEM floors, card limits & independent property valuations appropriate to LVR and risk. | HEM floor, 3.8% card shading, 80% bonus/rent shading & AVM/desktop/full val cascade. | Head of Credit | Demonstrated |
| REG-04 | **Operational Resilience & Vendors** *(CPS 230)* | Set recovery targets and oversee core, PEXA, AVM, CDR & CoP material service providers. | Sydney/Melbourne DR, retries & manual fallback queues. | Head of Ops & Tech | Demonstrated |
| REG-05 | **Info Security & 72h Breach Notice** *(CPS 234)* | Protect customer data, test controls & alert APRA within 72h of material incidents. | TLS 1.3, AES-256 KMS, RBAC, log masking & AU SOC. | CISO | Demonstrated |
| REG-23 | **Financial Accountability Regime (FAR)** *(FAR Act 2023 (ADIs live 15 Mar 2024))* | Assign accountable persons for retail lending, credit risk, IDR & remediation with deferred remuneration (late-2026 streamlining removed key-function register reporting). | Named accountable owner mapped on policy rules, breaches & audit sign-offs. | Board / CRO | Demonstrated |
| REG-24 | **Climate & Physical Collateral Risk** *(APRA CPG 229 & CPS 220)* | Assess physical risks (flood, bushfire, coastal erosion) and transition risks (energy efficiency / NatHERS) across residential collateral portfolios. | Geospatial hazard flag triggers valuation review & mandatory building insurance check pre-settlement. | Credit & Sustainability | Demonstrated |

### ASIC / NCCP

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-06 | **Responsible Lending (incl. Retiree Income)** *(NCCP Act s.47, 128–133 (RG 209))* | Verify income/expenses and confirm the loan is not unsuitable; apply ASIC RG 209 clarity for retirees (superannuation, investment & pension income assessed fairly without unnecessary friction). | Verification gates before account setup; HEM variance & non-PAYG income pathways. | Responsible Manager | Demonstrated |
| REG-07 | **Broker Best Interests Duty (BID)** *(NCCP Part 3-5A (RG 273))* | Brokers must put the borrower’s goals and interests ahead of commissions and conflicts. | Checklist logging 3+ compared options & selection reason. | Broker Lead | Demonstrated |
| REG-08 | **Target Market Determinations (DDO / TMD)** *(Corporations Act s.994A–C (RG 274))* | Publish a public TMD for every home loan product (owner-occupier, investor, fixed, offset, digital) and distribute only to eligible target customers. | TMD eligibility gate on product choice + complaint-triggered review log. | Product Owner | Demonstrated |
| REG-09 | **Comparison Rate Display** *(NCCP Regs Part 7)* | Show $150k/25yr comparison rate & warning whenever quoting home loan interest rates. | Auto-calculated comparison rate + required warning text. | Product Owner | Demonstrated |
| REG-10 | **Fair Terms, Early Exit Fee Ban & Break Costs** *(NCCP s.47(1)(a), UCT & RG 220)* | Remove unfair contract terms; ban early exit/deferred establishment fees on residential loans post-1 Jul 2011; limit fixed-rate break costs strictly to wholesale funding loss. | Legal-approved templates + transparent fixed-rate break-cost estimator. | General Counsel | Demonstrated |
| REG-11 | **Disputes (IDR) & AFCA Rights** *(ASIC RG 271 & AFCA)* | Resolve complaints within strict RG 271 caps (21d hardship / 30d standard), track systemic issues & show AFCA escalation rights. | AFCA notice on contracts/declines + SLA case timers. | Customer Care | Demonstrated |
| REG-25 | **Hardship Notice & Single Co-Borrower Rights** *(National Credit Code s.72)* | Accept verbal or written hardship notices, allow 21d to request info/decide, and enable one co-borrower to request relief independently. | Hardship intake queue with 21d SLA countdown, independent co-borrower case flag & written decision letter. | Hardship & Collections | Demonstrated |
| REG-26 | **10-Business-Day Discharge Benchmark** *(ACCC / Industry Discharge Standard)* | Target completing valid mortgage discharge authorities within 10 business days to prevent refinance/sale settlement delays. | Discharge request tracker with 10-business-day SLA clock & transparent $350 fee disclosure. | Settlements & Retention | Demonstrated |

### Banking Code 2025

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-12 | **Vulnerability, Family Violence & Safe Comms** *(Banking Code (eff. 28 Feb 2025))* | Support vulnerable customers (medical, language, remote, DFV/financial abuse) via trained safe teams, isolated comms channels, safe PO Box / branch Wet-Sign postal delivery (OB-12), individual DFV safety name changes without co-borrower alert (SIGN-11), redraw freezes & coerced-debt reviews. | Vulnerability flag routes deals to specialist support queue, masks alerts on shared portals, blocks shared-address Wet-Sign postage (OB-12), suppresses co-borrower notice on DFV Change of Name (OB-11) & enables redraw freeze. | Retail Banking | Demonstrated |
| REG-13 | **Guarantor Meetings, ILA & Substantial Benefit** *(Banking Code 2025 & NCC)* | Meet guarantors before signing with independent legal advice (ILA) and solicitor-witnessed wet-ink execution of Guarantor Deed (SIGN-05); verify co-borrowers/guarantors receive substantial benefit and are free from coercion. | Block settlement without guarantor meeting log, solicitor-witnessed wet-ink ILA cert (SIGN-05) & substantial-benefit attestation. | Credit & Settlements | Demonstrated |
| REG-14 | **Small Business <$5M & Fair Conduct Duty** *(Banking Code 2025)* | Apply Code protections when total group debt (incl. undrawn & new) is under $5M (up from $3M) and deliver services efficiently, honestly & fairly. | Group exposure rollup flags eligible small-business & property-backed loans. | Credit Risk | Demonstrated |

### AUSTRAC AML/CTF

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-15 | **KYC, Tranche 2 Ecosystem & Source of Funds** *(AML/CTF Amendment Act 2024 & Tranche 2)* | Verify IDs, legal name linking certificates (official BDM Marriage/Divorce/Change of Name DOC-25; ongoing CDD on post-settlement name changes), ≥25% UBOs, PEP/sanctions & deposit sources; align with Tranche 2 obligations live 1 Jul 2026 (real estate agents, conveyancers, lawyers, accountants, TCSPs). | DVS KYC gate, biometric liveness check, official BDM cert verification (rejecting ceremonial certs), PEP/sanctions screening & trust/company ownership tree. | AML/CTF Officer | Demonstrated |
| REG-16 | **SMR Reporting (No Tipping-Off)** *(AML/CTF s.41 & s.123)* | Report fraud/AML suspicions to AUSTRAC promptly; never tip off the customer or external broker. | Lock SMR flags inside FinCrime role — hidden from customer & broker portals. | FinCrime Squad | Demonstrated |

### Privacy & CDR

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-17 | **Privacy Notice, Credit Consent, APP 13 Name Correction & NDB** *(Privacy Act 1988 & NDB)* | Provide privacy notices, capture consent before credit pulls, honour Privacy Act APP 13 prompt correction of personal info (incl. $0-fee legal Change of Name via DOC-25 / SIGN-11 / OB-11), redact TFNs & report eligible data breaches to OAIC. | Timestamped consent gate, Stage 5 Change of Name self-serve (APP 13), PII masking & TFN redaction. | Privacy Officer | Demonstrated |
| REG-27 | **Automated Decision-Making (ADM) Disclosure** *(Privacy Act APP 1.7–1.9 (eff. 10 Dec 2026))* | Mandatory from 10 Dec 2026: disclose in privacy policies any AI, ML, or rule-based program using personal info to make or substantially influence significant decisions (credit, fraud, scam freezes). | Plain-language ADM disclosure banner at intake + audit record of automated vs. human credit steps. | Privacy Officer / Head of AI | Demonstrated |
| REG-28 | **Comprehensive Credit Reporting & FHI** *(Privacy (CR Code) — CCR & FHI)* | Report repayment history (RHI) accurately; tag formal hardship arrangements as FHI (temporary vs. permanent), exclude FHI from credit scores & hide after 12 months. | CRB reporting adapter flags FHI separately from missed payments and sets 12-month purge schedule. | Credit Operations | Demonstrated |
| REG-18 | **Open Banking Consent & Purge** *(CDR Rules)* | Host CDR data in Australia, allow instant revocation & purge raw feeds once no longer required. | FAPI 1.0 mTLS adapter + auto 90-day raw feed purge. | Data & CDR Squad | Demonstrated |

### Scams & Payments

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-29 | **Scams Prevention Framework (SPF) & AFCA** *(SPF Act 2025 (CCA Part IVF))* | Comply with Govern/Prevent/Detect/Disrupt/Report/Respond duties; AFCA membership active from 1 Sep 2026 ahead of mandatory banking sector code obligations starting 1 Jul 2027. | Scam risk hold queue, rapid disruption alert workflow & AFCA dispute routing. | Fraud & Scams Lead | Demonstrated |
| REG-30 | **Confirmation of Payee Name-Match Check** *(AP+ Confirmation of Payee (CoP))* | Verify account name, BSB & number match before executing property deposits, redraws, or settlement payouts to prevent APP & BEC fraud. | CoP match/close-match/no-match gate blocks payout on mismatch pending manual callback verification. | Payments & Settlements | Demonstrated |

### eConveyancing & State Law

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-19 | **PEXA VOI, Digital Title & Change of Name Dealing** *(ARNECC MPR & PEXA)* | Follow electronic VOI safe-harbour, client authorisation, mortgage lodgement & optional PEXA Change of Name on Title dealings (with Consent of Mortgagee / BDM linking cert DOC-25) under ARNECC MOR/Participation Rules. | PEXA checklist for VOI, signed mortgage, title, insurance & optional Change of Name on Title dealing (SIGN-11 / FEE-07). | Settlements Lead | Demonstrated |
| REG-20 | **Stamp Duty & FHB Concessions** *(Duties Acts (8 States/Territories))* | Collect exact duty, reg fees & FHB rebates across all 8 jurisdictions. | State-specific progressive brackets & settlement ledger. | Product & Settlements | Demonstrated |
| REG-21 | **5% & 2% Deposit Schemes, Rate Lock & e-Sign / Wet-Sign** *(Housing Australia & ETA 1999)* | Enforce 5% Deposit Scheme & 2% Single-Parent LMI waiver caps, 90-day pre-approval expiry, 21-day formal offer acceptance window (SIGN-01), clear Rate Lock policy disclosure (0.15% rounded $10 lower-of rule + signed Contract of Sale gate per FEE-03 / SIGN-06; optional flat-fee benchmark toggle in prototype), $350 discharge fee disclosure, valid ETA 1999 e-Sign consent AND $0 borrower opt-out right to Wet-Sign / paper delivery (FEE-08 / OB-12). Note: property purchase contracts carry state cooling-off, not executed loan contracts. | Scheme toggles (≤95% / ≤98% LVR waiver), Rate Lock certificate (OB-05 / SIGN-06), ETA 1999 e-Sign vs. Wet-Sign delivery capture (A.10) & Wet-Ink Witness QC gate (S.1). | Product Owner | Demonstrated |

### AI Governance

| ID | Rule / Obligation | Requirement | System Control | Owner | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| REG-22 | **Human Review & AI Transparency** *(AU AI Safety Standard & APP 1.7–1.9)* | Never auto-decline solely with AI; require human checks, keep audit logs & disclose automated assistance per APP 1.7–1.9. | OCR confidence + manual Accept/Override; Copilot drafts only. | Head of AI | Demonstrated |


## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.12** | 29 Dec 2026 · 07:30 | Eric | Aligned REG-12 (DFV Safe Mode blocks shared-address Wet-Sign postage), REG-13 (mandatory solicitor-witnessed wet-ink Guarantor Deed SIGN-05), and REG-21 (ETA 1999 s.9/s.10 borrower opt-out right to $0 Wet-Sign paper pack FEE-08 / OB-12 + Wet-Ink Witness QC). | Current |
| **v1.11** | 29 Dec 2026 · 07:15 | Eric | Added AU Change of Name compliance controls across REG-12 (DFV Safe Mode individual safety name change with zero co-borrower alert), REG-15 (BDM DOC-25 + DVS re-KYC), REG-17 (Privacy Act APP 13 $0 correction), and REG-19 (optional PEXA Title Name Change & Consent of Mortgagee), synced with DOC-01..25 / OB-01..11 / SIGN-01..11. | Updated |
| **v1.10** | 28 Dec 2026 · 07:40 | Eric | Cross-document alignment: aligned REG-21 to neutral Eric Home canonical Rate Lock policy (0.15% rounded $10 lower-of + Contract of Sale gate per FEE-03 / SIGN-06), added 21-day formal offer acceptance window (SIGN-01), and cross-linked DOC-24 / OB-05 / SIGN-01..10. | Updated |
| **v1.9** | 28 Dec 2026 · 06:38 | Eric | Updated unified CalculatorsView references and cross-linked Outbound Letters / Sign Pack (OB-01..10, SIGN-01..08) and NFR specs (NFR-SEC/REL/OBS). | Updated |
| **v1.8** | 26 Dec 2026 · 08:31 | Eric | Closed remaining 14 prototype gaps to reach 30/30 (100% prototype workflow alignment) and added Production Residual Risks register (PRR-01..PRR-08) in Audit tab and Markdown export. | Updated |
| **v1.7** | 26 Dec 2026 · 08:25 | Eric | Added Audit tab separating Supported Compliance & Legal functions from Partial/Not Supported items with risk levels (Critical / High / Medium / Low), regulatory exposure, owners, and mitigations. | Updated |
| **v1.6** | 26 Dec 2026 · 08:20 | Eric | Implemented P0/P1 compliance controls across live prototype (TMD gate, DFV Safe Mode, CDR revoke/purge, ADM notice, Offset REP 837 check, CoP & SPF scam hold, 10-day discharge SLA, NCC s.72 hardship & FHI notice) and re-scored Prototype Alignment audit. | Updated |
| **v1.5** | 26 Dec 2026 · 08:11 | Eric | Added Prototype Alignment tab auditing the actual Eric Home codebase against all 30 AU obligations (Aligned / Partial / Gap), with P0–P2 priorities, effort estimates, and concrete improvement recommendations. | Updated |
| **v1.4** | 26 Dec 2026 · 08:01 | Eric | Added plain-English descriptions for all 8 regulatory frameworks and a Historical Issues tab with 9 verified AU bank enforcement/remediation cases (2018–2026) mapped to Eric Home safeguards. | Updated |
| **v1.3** | 26 Dec 2026 · 07:53 | Eric | Deep-dive AU & Big 4 update: expanded to 30 obligations across 8 frameworks (added Scams & Payments — SPF Act 2025 & CoP), FAR, CPG 229, NCC s.72 hardship, 10-day discharge, Privacy ADM (APP 1.7–1.9), CCR/FHI, Big 4 bank comparison matrix, and 2024–2027 timeline. | Updated |
| **v1.2** | 23 Dec 2026 · 05:29 | Eric | Added revision history tracking to register and Markdown export. | Updated |
| **v1.1** | 23 Dec 2026 · 05:17 | Eric | Updated REG-02 (DTI ≥6x 20% cap, new-build/bridging exemption & >8x hard ceiling) and REG-21 (5% & 2% deposit schemes, Rate Lock cert, $350 discharge disclosure). | Updated |
| **v1.0** | 10 Dec 2026 · 11:00 | Eric | Initial NCCP, APRA, AML/CTF, Privacy/CDR, and eConveyancing legal obligations register. | Baseline |