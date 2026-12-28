# Eric Home — BPMN 2.0 Loan Process

> 6-lane end-to-end home loan workflow aligned with **BIAN 9.0**. Importable XML: [`eric-home-loan-process.bpmn`](./eric-home-loan-process.bpmn).

## Lanes (6)

| # | Role / System | Focus |
| :---: | :--- | :--- |
| 1 | **Customer / Broker** | Direct & ApplyOnline |
| 2 | **Banker / Specialist** | Assisted Portal |
| 3 | **Workflow & AI Services** | OCR & Credit Copilot |
| 4 | **Collateral & FinCrime** | DVS · AML · AVM |
| 5 | **Credit Engine & Assessor** | APRA · CCR · Sign-off |
| 6 | **Settlements & Core** | PEXA · FASTRefi · RTGS |

## Steps by Stage

| Stage | Step | Lane | Path | BIAN 9.0 | SLA |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Capture | **Home Loan Enquiry Received** (`ev-start`) | Customer / Broker | All paths | eBranch Operations / Financial Gateway | Instant trigger |
| Capture | **Submit Application & CDR Consent** (`task-broker-submit`) | Customer / Broker | All paths | Party Authentication / Document Services | < 10 min customer action |
| Capture | **CIS Lookup, Splits & Securities** (`task-cis-capture`) | Banker / Specialist | All paths | Party Reference Data Directory / Product Directory | < 4 min banker intake |
| Capture | **AI OCR Extraction & Tamper Screen** (`task-ai-ocr`) | Workflow & AI Services | All paths | Document Services / Fraud Evaluation | < 8s per document |
| Capture | **Human Review & Accept OCR Fields** (`task-ocr-review`) | Banker / Specialist | All paths | Document Services / Customer Offer | < 5 min review |
| Origination | **Fork Parallel Verification** (`gw-parallel-fork`) | Workflow & AI Services | All paths | Customer Offer | Orchestration < 100ms |
| Origination | **DVS Identity, AML/CTF & UBO** (`task-dvs-aml`) | Collateral & FinCrime | All paths | Party Lifecycle Management | < 5s STP (manual if mismatch) |
| Origination | **Order AVM & Title Search** (`task-avm-order`) | Collateral & FinCrime | All paths | Collateral Asset Administration | AVM < 4s |
| Origination | **LVR <= 80% & High Confidence?** (`gw-val-check`) | Collateral & FinCrime | All paths | Collateral Asset Administration | Rule eval < 50ms |
| Origination | **Full Panel Valuation & ILA** (`task-panel-val`) | Collateral & FinCrime | All paths | Collateral Asset Administration | 2–5 business days |
| Origination | **Equifax CCR & Liability Check** (`task-bureau`) | Credit Engine & Assessor | All paths | Customer Credit Rating | < 3s bureau SLA |
| Origination | **APRA Serviceability & DTI Engine** (`task-decision-engine`) | Credit Engine & Assessor | All paths | Credit Management | < 250ms decision eval |
| Origination | **Credit Copilot Memo Synthesis** (`task-copilot-memo`) | Workflow & AI Services | All paths | Credit Risk Models | < 4s memo draft |
| Origination | **Delegated Credit Assessment** (`task-credit-signoff`) | Credit Engine & Assessor | All paths | Credit Management / Regulatory Compliance | < 24 hrs conditional approval (90-day expiry) |
| Origination | **Credit Decision?** (`gw-decision`) | Credit Engine & Assessor | All paths | Credit Management | Immediate routing |
| Origination | **Request Ad-hoc Doc & Notify** (`task-adhoc-request`) | Banker / Specialist | Ad-hoc Doc | Correspondence / Document Services | Instant SMS / email |
| Origination | **Customer Upload Ad-hoc Doc** (`task-adhoc-upload`) | Customer / Broker | Ad-hoc Doc | Document Services / Document Library | < 48 hrs customer upload |
| Origination | **Issue Decline & IDR/AFCA Notice** (`task-decline-notice`) | Credit Engine & Assessor | Declined | Correspondence / Regulatory Compliance | Within 24 hrs |
| Origination | **Declined (Closed & Archived)** (`ev-decline`) | Credit Engine & Assessor | Declined | Regulatory Compliance | Closed within 24 hrs |
| Fulfillment | **Generate Offer & Execute e-Sign** (`task-offer-esign`) | Customer / Broker | Happy Path, Fast Refinance | Document Services / Correspondence / Document Library | < 24 hr offer-to-signed |
| Fulfillment | **Provision Splits & 100% Offset** (`task-core-provision`) | Settlements & Core | Happy Path, Fast Refinance | Mortgage Loan / Current Account | < 5 min post-signing |
| Fulfillment | **Fast Refinance Eligible?** (`gw-fulfill-type`) | Settlements & Core | Happy Path, Fast Refinance | Collateral Allocation Management | Rule eval < 50ms |
| Fulfillment | **FASTRefi Payout & Title Insurance** (`task-fast-refi`) | Collateral & FinCrime | Fast Refinance | Collateral Asset Administration / Correspondence | 5–10 business days |
| Fulfillment | **PEXA Workspace, LMI & Insurance** (`task-pexa-ws`) | Settlements & Core | Happy Path | Collateral Allocation Management / Financial Gateway | > 98% on-time settlement |
| Fulfillment | **RTGS Disbursement & ARS 223 Log** (`task-rtgs-disburse`) | Settlements & Core | Happy Path, Fast Refinance, Rate Lock, Modify Loan, Close Loan | Payment Execution / Regulatory Compliance | Zero settlement variance |
| Fulfillment | **Fixed Rate Lock Requested?** (`gw-rate-lock`) | Banker / Specialist | Happy Path, Fast Refinance, Rate Lock, Modify Loan, Close Loan | Mortgage Loan / Product Directory | Rule eval < 50ms |
| Fulfillment | **Apply 90-Day Rate Lock & Fee** (`task-rate-lock`) | Banker / Specialist | Rate Lock | Mortgage Loan / Correspondence | < 5 min instant lock |
| Fulfillment | **Rate Lock Valid at Settlement?** (`gw-lock-expiry`) | Banker / Specialist | Rate Lock | Mortgage Loan | Checked T-14 days |
| Fulfillment | **Expiry Alert & Re-Lock Decision** (`task-rate-lock-renew`) | Workflow & AI Services | Rate Lock | Correspondence / Mortgage Loan | Alert at Day 76 |
| Fulfillment | **Post-Settlement Action?** (`gw-lifecycle`) | Settlements & Core | Happy Path, Fast Refinance, Modify Loan, Close Loan | Mortgage Loan | Lifecycle trigger |
| Fulfillment | **Loan Settled & Active Servicing** (`ev-end`) | Settlements & Core | Happy Path, Fast Refinance | Mortgage Loan | E2E < 3 bus. days unconditional |
| Servicing | **Request Home Loan Modification** (`task-modify-request`) | Customer / Broker | Modify Loan | Mortgage Loan / Correspondence | < 5 min portal submit |
| Servicing | **Credit Change / Top-up?** (`gw-modify-type`) | Banker / Specialist | Modify Loan | Credit Management / Mortgage Loan | Rule eval < 100ms |
| Servicing | **Credit & LVR Reassessment** (`task-modify-assess`) | Workflow & AI Services | Modify Loan | Credit Management / Collateral Asset Administration | < 24 hrs reassessment |
| Servicing | **Variation Offer & e-Sign** (`task-modify-esign`) | Customer / Broker | Modify Loan | Document Services / Correspondence | ≤ 48 hr co-borrower consent |
| Servicing | **Apply Core Changes & Notify** (`task-modify-apply`) | Banker / Specialist | Modify Loan | Mortgage Loan / Correspondence | < 5 min effective update |
| Servicing | **Loan Modified & Active** (`ev-modified`) | Banker / Specialist | Modify Loan | Mortgage Loan | Live & confirmed |
| Servicing | **Payout & Discharge Request** (`task-close-request`) | Settlements & Core | Close Loan | Mortgage Loan / Correspondence | < 1 bus. day ack |
| Servicing | **Calculate Payout & Break Fee** (`task-payout-quote`) | Credit Engine & Assessor | Close Loan | Mortgage Loan / Document Services | < 2 bus. days quote |
| Servicing | **Payout Funds Cleared?** (`gw-close-clear`) | Settlements & Core | Close Loan | Payment Execution | Same-day reconciliation |
| Servicing | **Mortgage Discharge & Title Release** (`task-discharge-title`) | Collateral & FinCrime | Close Loan | Collateral Allocation Management / Correspondence | ≤ 10 bus. days |
| Servicing | **Close Loan, Offset & Archive** (`task-close-accounts`) | Settlements & Core | Close Loan | Mortgage Loan / Regulatory Compliance | Same day post-discharge |
| Servicing | **Loan Closed & Discharged** (`ev-closed`) | Settlements & Core | Close Loan | Mortgage Loan / Regulatory Compliance | 7-yr archive locked |

## Edge Cases Covered

- **Declined (`gw-decision` → `task-decline-notice` → `ev-decline`):** Issues compliant adverse-action letter (`A.9`) with IDR and free AFCA dispute rights via SMS/email (`CO.7`), locked in 7-year audit log (`CO.11`). Zero AML/SMR tipping-off.
- **Request Ad-hoc Document (`gw-decision` → `task-adhoc-request` → `task-adhoc-upload` → `task-copilot-memo`):** Sends targeted missing-doc request (`CO.4`) and customer/broker alert (`CO.7`), collects upload (`CO.1`), re-indexes to SRE (`A.18`), and loops back into Credit Copilot review.
- **Fast Refinance (`gw-fulfill-type` → `task-fast-refi` → `task-rtgs-disburse`):** Uses title insurance and payout undertaking to bypass purchase contract and stamp duty wait (`S.6`, `S.9`, `CO.7`, 5–10 bus. days) while outgoing bank discharge completes in parallel.
- **Rate Lock (`gw-rate-lock` → `task-rate-lock` → `gw-lock-expiry` → `task-rtgs-disburse`):** Locks fixed interest rates for 90 days under Eric Home canonical policy (`FEE-03` / `SIGN-06` / `OB-05`: non-refundable 0.15% of fixed split rounded to nearest $10 deducted at drawdown, lower-of locked vs. settlement-day fixed rate, signed Contract of Sale required; optional flat-fee benchmark toggle in prototype) (`A.7`, `A.9`, `CO.7`, `CO.11`). Delays beyond Day 90 trigger an alert and re-lock / prevailing-rate choice (`task-rate-lock-renew`).
- **Modify Home Loan (`gw-lifecycle` → `task-modify-request` → `gw-modify-type` → `task-modify-esign` → `task-modify-apply` → `ev-modified`):** Simple rate/offset switches, 1–5 yr refixes, and self-serve splits (≤ 2 borrowers; $50 switch fee benchmark on digital-only loans) go straight to variation e-Sign & **48-hour joint co-borrower digital consent** (`A.9`, `S.1`, `CO.7`, auto-expires if not approved by all owners within 48h); top-ups, IO switches, > 2 borrowers, or security changes route through `task-modify-assess` (`AV.10`, `AV.14`, `CO.4`, `CO.9`) first. NCC s.72 hardship variations (`REG-25`, `REG-28`) carry a 21-day SLA and FHI protection.
- **Close Home Loan (`gw-lifecycle` → `task-close-request` → `task-payout-quote` → `gw-close-clear` → `task-discharge-title` → `task-close-accounts` → `ev-closed`):** Calculates payout, $350 standard mortgage discharge fee / OFI buffer, & fixed break costs / ERA (above $10,000/yr extra repayments, `A.7`, `A.9`), loops back on shortfalls/expired quotes, lodges mortgage discharge (`S.6`, `S.9`, `REG-26`, ≤10 bus. days), closes offsets/direct debits (`S.7`), sends final confirmation (`CO.7`), and seals the 7-year archive (`CO.11`).

## Key Rules

- **Parallel checks (`gw-parallel-fork`):** Runs KYC/AML, Equifax CCR, and AVM + CPG 229 climate screening (`REG-24`) together.
- **Valuation check (`gw-val-check`):** Sends >80% LVR or low-confidence deals to panel valuation.
- **Human-in-the-loop AI & ADM (`REG-22`, `REG-27`):** AI OCR and Credit Copilot always pass human review, with APP 1.7–1.9 automated-decision disclosure.
- **Pre-settlement insurance & scam protection (`REG-24`, `REG-29`, `REG-30`):** Missing Certificate of Insurance in `task-pexa-ws` triggers a `CO.4` ad-hoc doc request + `CO.7` alert; `task-rtgs-disburse` enforces Confirmation of Payee (CoP) and SPF scam-hold checks prior to funds release and supports 5-stage Construction Progress Payments (`S.2`).

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.7** | 28 Dec 2026 · 07:40 | Eric | Cross-document alignment: neutralized external bank names in task-rate-lock & markdown summary to canonical Eric Home 0.15% rounded $10 lower-of Rate Lock policy (FEE-03 / SIGN-06 / OB-05) and added REG-21 tag. | Current |
| **v1.6** | 28 Dec 2026 · 06:38 | Eric | Replaced all 16 legacy CAP-xx codes with dot capability codes, mapped all 30 REG-xx obligations (REG-14, REG-23..30), and added 48h co-borrower digital consent & construction progress payment notes. | Updated |
| **v1.5** | 23 Dec 2026 · 05:29 | Eric | Added revision history tracking to BPMN view and Markdown export. | Updated |
| **v1.4** | 23 Dec 2026 · 05:24 | Eric | Added CBA public rules: $750 flat Rate Lock with signed Contract of Sale gate, $10k/yr fixed ERA cap, and $50 digital switch fee benchmark. | Updated |
| **v1.3** | 23 Dec 2026 · 05:10 | Eric | Updated NAB rules: biometric liveness ID, 90-day pre-approval expiry, lower-of-rate $10-rounded Rate Lock, ≤2-borrower self-serve split, and $350 discharge fee. | Updated |
| **v1.2** | 22 Dec 2026 · 16:40 | Eric | Added Rate Lock, Modify Home Loan, and Close Home Loan end-to-end servicing flows (43 nodes, 50 edges). | Updated |
| **v1.1** | 22 Dec 2026 · 15:10 | Eric | Added Declined (IDR/AFCA), Fast Refinance, and Request Ad-hoc Document (CO.4) edge cases. | Updated |
| **v1.0** | 10 Dec 2026 · 10:30 | Eric | Initial end-to-end BPMN 2.0 happy-path diagram across Capture, Origination, and Fulfillment. | Baseline |