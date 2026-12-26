# Eric Home — Pain Points & Solutions

> Short, practical guide to AU home loan pain points and how **Eric Home** solves them. Snapshot: **Dec 2026 · AU Market & FY27 Outlook**.

## Quick Summary

- **12 pain points** across 4 groups (Borrower, Broker, Banker & Credit, Settlement).
- **2 critical blockers:** Mortgage Prison (PP-01) and Broker Re-Keying (PP-07).
- **6 solution bundles:** Quick Wins (M1–4) → Core Platform (M5–8) → Differentiators (M9–12).

## Solution Bundles

| ID | Tier | Phase | Focus | Fixes | Target Outcome |
| :--- | :--- | :---: | :--- | :--- | :--- |
| SOL-01 | Quick Win | Phase 1 (M1–4) | **Clear Upfront Numbers** — Remove affordability, stamp duty, and valuation surprises early. | PP-01, PP-05, PP-06 | 25–30% fewer early drop-offs. |
| SOL-02 | Quick Win | Phase 1 (M1–4) | **Live Status & Digital Offers** — Stop broker chase calls and protect vulnerable customers. | PP-08, PP-12 | 50% fewer status calls · zero lost flags. |
| SOL-03 | Core Platform | Phase 2 (M5–8) | **CDR Feeds & LIXI Ingestion** — End PDF fatigue and duplicate broker re-keying. | PP-02, PP-07 | ≥90% zero re-key deals · <15 min CDR checks. |
| SOL-04 | Core Platform | Phase 2 (M5–8) | **Splits, Pricing & Fast Refi** — Build splits cleanly, reduce loyalty tax, and speed up discharges. | PP-03, PP-04, PP-10 | ≤10–14 day refi · 15–20% less churn. |
| SOL-05 | Strategic Differentiator | Phase 3 (M9–12) | **Parallel Checks & Credit Copilot** — Hit 24–48h approvals without adding headcount. | PP-09 | 40–60% faster credit memos. |
| SOL-06 | Strategic Differentiator | Phase 3 (M9–12) | **Smart Self-Employed Checks** — Speed up complex tax, BAS, and rental income reviews. | PP-11 | 50% faster self-employed reviews. |

## Pain Points by Group

### Borrower (6)

| ID | Pain Point | Severity | Proposed Solution | Phase | Target KPI | Caps / BIAN / BPMN |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| PP-01 | **Stuck in "Mortgage Prison"** — Borrowers pay on time yet fail the 3% stress test when trying to switch to a cheaper rate. *(4.85% cash rate + ≥3% buffer = ~9.4%+ test rate)* | Critical | **Clear Serviceability Sandbox:** Show exact stress-test math, card-limit fixes, and refinance options before people apply. | Phase 1 (M1–4) | 25–30% fewer early fall-overs | CAP-09, CAP-12, CAP-14 · Credit Risk Models, Credit Management, Customer Offer · task-cis-capture, task-decision-engine |
| PP-02 | **Endless Document Chasing** — Missing pages and ungrouped expenses trigger frustrating back-and-forth that stalls deals. *(Payslips, NOAs & 90-day statements per person)* | High | **Open Banking (CDR) + Smart OCR:** Pull 90-day bank data directly and use AI OCR to read uploads with quick human sign-off. | Phase 2 (M5–8) | 5–7 days → <15 mins via CDR | CAP-03, CAP-05, CAP-06 · Document Services, Document Library, Party Authentication · task-broker-submit, task-ai-ocr, task-ocr-review |
| PP-03 | **Loyalty Tax & Hidden Pricing** — Loyal borrowers pay more than newcomers unless they threaten to leave. *(~6.4% avg existing rate vs. cheaper new offers)* | High | **Upfront LVR Pricing, Rate Lock & Auto-Retention:** Show comparison rates, 5-year costs, 90-day lower-rate Rate Lock (0.15% rounded $10, non-refundable), 1.0% streamline refi buffer, and ≤2-borrower self-serve splits. | Phase 2 (M5–8) | 15–20% lower avoidable churn | CAP-08, CAP-11, CAP-26 · Product Directory, Customer Offer, Mortgage Loan · task-cis-capture |
| PP-04 | **Slow Refinance & Discharge** — Waiting on outgoing banks leaves borrowers paying extra interest and risking late settlements. *(4–6 weeks typical (10–14 days discharge))* | High | **FASTRefi & Live PEXA Tracking:** Trigger digital discharges at approval, open PEXA early, and track both banks on one screen. | Phase 2 (M5–8) | 4–6 weeks → ≤10–14 business days | CAP-22, CAP-23, CAP-25 · Payment Execution, Mortgage Loan, Collateral Asset Administration · task-pexa-ws, task-rtgs-disburse |
| PP-05 | **Surprise Valuation Shortfalls** — A low valuation pushes loans over 80% LVR, adding unexpected LMI or higher rates. *(28.2% of new loans at LVR ≥80%)* | Medium | **Instant AVM First, Panel Second:** Run AVMs in parallel with credit checks, auto-escalate low-confidence deals, and flag cross-collateral options. | Phase 1 (M1–4) | 65%+ instant AVM · <24h escalation | CAP-18, CAP-19, CAP-20 · Collateral Asset Administration, Collateral Allocation Management · task-avm-order, gw-val-check, task-panel-val |
| PP-06 | **Confusing Stamp Duty & Cash Needed** — Buyers underestimate upfront duty and fees, risking cash shortfalls on auction day. *(8 different state/territory rules & FHB schemes)* | Medium | **8-State Cash-to-Close Calculator:** Show stamp duty, FHB waivers, LMI, and total cash needed across all 8 states in one view. | Phase 1 (M1–4) | Zero upfront cash surprises | CAP-09, CAP-10 · Customer Offer, Product Directory · task-cis-capture |

### Broker (2)

| ID | Pain Point | Severity | Proposed Solution | Phase | Target KPI | Caps / BIAN / BPMN |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| PP-07 | **Re-Typing the Same Deal Twice** — Brokers waste 45–90 minutes re-keying ApplyOnline deals into each lender’s portal. *(81.7% broker share (MFAA Q3 2026))* | Critical | **One-Click LIXI 2.2 Ingestion:** Accept ApplyOnline / LIXI payloads straight into banker review with built-in BID checks. | Phase 2 (M5–8) | ≥90% zero re-key broker deals | CAP-02, CAP-04 · eBranch Operations, Financial Gateway, Party Lifecycle Management · ev-start, task-broker-submit |
| PP-08 | **"Black Box" Deal Status** — Brokers spend hours calling to check valuation, missing items, and approval timing. *(Speed & updates drive Macquarie ~20%+ YoY growth)* | High | **Live Deal Status & Shared Checklist:** Push real-time milestone updates and exact missing-item lists straight to broker CRMs. | Phase 1 (M1–4) | ≥50% fewer status chase calls | CAP-02, CAP-17 · eBranch Operations, Customer Offer, Mortgage Loan · gw-parallel-fork, task-credit-signoff |

### Banker & Credit (3)

| ID | Pain Point | Severity | Proposed Solution | Phase | Target KPI | Caps / BIAN / BPMN |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| PP-09 | **Slow Manual Credit Memos** — Manual memo prep creates backlogs, missed finance clauses, and high cost per loan. *(1–2 week assessment queues at peak times)* | High | **Parallel Checks + Credit Copilot:** Run KYC, CCR, and AVM together, then auto-draft a memo for a human credit officer to sign off. | Phase 3 (M9–12) | 24–48h SLA · 40–60% faster memos | CAP-07, CAP-15, CAP-16, CAP-17 · Credit Management, Customer Credit Rating, Fraud Evaluation, Regulatory Compliance · gw-parallel-fork, task-dvs-aml, task-bureau, task-copilot-memo, task-credit-signoff |
| PP-10 | **Spreadsheet Errors on Split Loans** — Offline spreadsheets cause wrong split ratios, missing offsets, and core setup rework. *(Avg $721k–$847k loans mix fixed, variable & offset)* | Medium | **Built-In Split & Offset Builder:** Configure multi-tranche splits, offsets, and properties in one place with auto core account setup. | Phase 2 (M5–8) | ≥80% less core setup rework | CAP-09, CAP-18, CAP-24 · Mortgage Loan, Current Account, Collateral Allocation Management · task-cis-capture, task-core-provision |
| PP-11 | **Slow Self-Employed & Rental Checks** — Business owners and investors face slower decisions and inconsistent income shading. *(+3–5 extra days for tax/BAS files)* | High | **Smart Financials & Add-Back Tool:** Extract NOA, BAS, and rental figures automatically, apply 80% shading rules, and log overrides. | Phase 3 (M9–12) | 50% faster self-employed review | CAP-05, CAP-13, CAP-15 · Document Services, Credit Risk Models, Regulatory Compliance · task-ai-ocr, task-ocr-review, task-decision-engine |

### Settlement & Servicing (1)

| ID | Pain Point | Severity | Proposed Solution | Phase | Target KPI | Caps / BIAN / BPMN |
| :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| PP-12 | **Offer Rework & Missing Support Flags** — Late rate tweaks force contract re-issues, and missed vulnerability flags create compliance risk. *(Banking Code 2025 vulnerability duty)* | High | **Digital e-Sign Offers & Support Flag:** Generate live e-sign contracts tied to settlement checks, and carry vulnerability flags into servicing. | Phase 1 (M1–4) | 100% flag tracking · 70% less rework | CAP-01, CAP-21, CAP-23, CAP-24 · Party Reference Data Directory, Document Services, Regulatory Compliance, Payment Execution · task-offer-esign, task-pexa-ws, task-rtgs-disburse |


## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.2** | 23 Dec 2026 · 05:29 | Eric | Added revision tracking; linked latest prototype capabilities and Big-4 pricing rules. | Current |
| **v1.1** | 23 Dec 2026 · 05:17 | Eric | Updated PP-03 with 90-day lower-rate Rate Lock, 1.0% streamline refinance buffer, and ≤2-borrower self-serve splits. | Updated |
| **v1.0** | 10 Dec 2026 · 09:15 | Eric | Initial borrower, broker, and banker pain points mapped to target solutions. | Baseline |
