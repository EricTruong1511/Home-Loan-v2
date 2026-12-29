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
| Fulfillment | **Delivery & Signing Method?** (`gw-sign-method`) | Customer / Broker | Happy Path, Fast Refinance, Wet-Sign Pack | Document Services / Correspondence | Rule eval < 50ms |
| Fulfillment | **Generate Offer & Execute e-Sign** (`task-offer-esign`) | Customer / Broker | Happy Path, Fast Refinance | Document Services / Correspondence / Document Library | < 24 hr offer-to-signed |
| Fulfillment | **Dispatch Wet-Sign Pack (OB-12)** (`task-wet-sign-dispatch`) | Customer / Broker | Wet-Sign Pack | Correspondence / Document Services | Same-day dispatch · 3–5d post |
| Fulfillment | **Wet-Ink Witness QC & Scan** (`task-wet-sign-qc`) | Customer / Broker | Wet-Sign Pack | Document Services / Regulatory Compliance | < 4 business hrs post-receipt |
| Fulfillment | **Wet-Ink QC Passed?** (`gw-wet-qc`) | Customer / Broker | Wet-Sign Pack | Document Services | Immediate routing |
| Fulfillment | **Provision Splits & 100% Offset** (`task-core-provision`) | Settlements & Core | Happy Path, Fast Refinance, Wet-Sign Pack | Mortgage Loan / Current Account | < 5 min post-signing |
| Fulfillment | **Fast Refinance Eligible?** (`gw-fulfill-type`) | Settlements & Core | Happy Path, Fast Refinance, Wet-Sign Pack | Collateral Allocation Management | Rule eval < 50ms |
| Fulfillment | **FASTRefi Payout & Title Insurance** (`task-fast-refi`) | Collateral & FinCrime | Fast Refinance | Collateral Asset Administration / Correspondence | 5–10 business days |
| Fulfillment | **PEXA Workspace, LMI & Insurance** (`task-pexa-ws`) | Settlements & Core | Happy Path, Wet-Sign Pack | Collateral Allocation Management / Financial Gateway | > 98% on-time settlement |
| Fulfillment | **RTGS Disbursement & ARS 223 Log** (`task-rtgs-disburse`) | Settlements & Core | Happy Path, Fast Refinance, Wet-Sign Pack, Rate Lock, Modify Loan, Change of Name, Close Loan | Payment Execution / Regulatory Compliance | Zero settlement variance |
| Fulfillment | **Fixed Rate Lock Requested?** (`gw-rate-lock`) | Banker / Specialist | Happy Path, Fast Refinance, Wet-Sign Pack, Rate Lock, Modify Loan, Close Loan | Mortgage Loan / Product Directory | Rule eval < 50ms |
| Fulfillment | **Apply 90-Day Rate Lock & Fee** (`task-rate-lock`) | Banker / Specialist | Rate Lock | Mortgage Loan / Correspondence | < 5 min instant lock |
| Fulfillment | **Rate Lock Valid at Settlement?** (`gw-lock-expiry`) | Banker / Specialist | Rate Lock | Mortgage Loan | Checked T-14 days |
| Fulfillment | **Expiry Alert & Re-Lock Decision** (`task-rate-lock-renew`) | Workflow & AI Services | Rate Lock | Correspondence / Mortgage Loan | Alert at Day 76 |
| Fulfillment | **Post-Settlement Action?** (`gw-lifecycle`) | Settlements & Core | Happy Path, Fast Refinance, Modify Loan, Change of Name, Close Loan | Mortgage Loan | Lifecycle trigger |
| Fulfillment | **Loan Settled & Active Servicing** (`ev-end`) | Settlements & Core | Happy Path, Fast Refinance | Mortgage Loan | E2E < 3 bus. days unconditional |
| Servicing | **Request Home Loan Modification** (`task-modify-request`) | Customer / Broker | Modify Loan, Change of Name | Mortgage Loan / Correspondence | < 5 min portal submit |
| Servicing | **Variation / Name Change?** (`gw-modify-type`) | Banker / Specialist | Modify Loan, Change of Name | Credit Management / Mortgage Loan | Rule eval < 100ms |
| Servicing | **Credit & LVR Reassessment** (`task-modify-assess`) | Workflow & AI Services | Modify Loan | Credit Management / Collateral Asset Administration | < 24 hrs reassessment |
| Servicing | **Variation Offer & e-Sign** (`task-modify-esign`) | Customer / Broker | Modify Loan | Document Services / Correspondence | ≤ 48 hr co-borrower consent |
| Servicing | **Apply Core Changes & Notify** (`task-modify-apply`) | Banker / Specialist | Modify Loan, Change of Name | Mortgage Loan / Correspondence | < 5 min effective update (1–2 bus. days name sync) |
| Servicing | **Loan Modified & Active** (`ev-modified`) | Banker / Specialist | Modify Loan, Change of Name | Mortgage Loan | Live & confirmed |
| Servicing | **Verify BDM Cert & DVS / ARNECC VOI** (`task-name-voi`) | Collateral & FinCrime | Change of Name | Party Lifecycle Management / Regulatory Compliance | 1–2 bus. days (STP DVS < 5s) |
| Servicing | **Update Land Registry Title?** (`gw-name-title`) | Collateral & FinCrime | Change of Name | Collateral Asset Administration | Customer election |
| Servicing | **PEXA Title Name Dealing & Consent** (`task-name-title-pexa`) | Collateral & FinCrime | Change of Name | Collateral Allocation Management | 5–10 bus. days |
| Servicing | **Payout & Discharge Request** (`task-close-request`) | Settlements & Core | Close Loan | Mortgage Loan / Correspondence | < 1 bus. day ack |
| Servicing | **Calculate Payout & Break Fee** (`task-payout-quote`) | Credit Engine & Assessor | Close Loan | Mortgage Loan / Document Services | < 2 bus. days quote |
| Servicing | **Payout Funds Cleared?** (`gw-close-clear`) | Settlements & Core | Close Loan | Payment Execution | Same-day reconciliation |
| Servicing | **Mortgage Discharge & Title Release** (`task-discharge-title`) | Collateral & FinCrime | Close Loan | Collateral Allocation Management / Correspondence | ≤ 10 bus. days |
| Servicing | **Close Loan, Offset & Archive** (`task-close-accounts`) | Settlements & Core | Close Loan | Mortgage Loan / Regulatory Compliance | Same day post-discharge |
| Servicing | **Loan Closed & Discharged** (`ev-closed`) | Settlements & Core | Close Loan | Mortgage Loan / Regulatory Compliance | 7-yr archive locked |

## Edge Cases Covered

- **Declined (`gw-decision` → `task-decline-notice` → `ev-decline`):** Issues compliant adverse-action letter (`A.9`) with IDR and free AFCA dispute rights via SMS/email (`CO.7`), locked in 7-year audit log (`CO.11`). Zero AML/SMR tipping-off.
- **Request Ad-hoc Document (`gw-decision` → `task-adhoc-request` → `task-adhoc-upload` → `task-copilot-memo`):** Sends targeted missing-doc request (`CO.4`) and customer/broker alert (`CO.7`), collects upload (`CO.1`), re-indexes to SRE (`A.18`), and loops back into Credit Copilot review.
- **Wet-Sign / Print & Sign Delivery (`gw-sign-method` → `task-wet-sign-dispatch` → `task-wet-sign-qc` → `gw-wet-qc` → `gw-rate-lock`):** Captures customer document delivery preference at application (`A.10`: Digital e-Sign under ETA 1999 vs. Wet-Sign Express Post / Self-Print / Branch pickup at `$0` bank fee per `FEE-08`, plus mandatory AU wet-ink rules for Guarantor ILA Deed `SIGN-05` / POA / residual state paper mortgages). Dispatches A4 pack & Witnessing Guide (`OB-12`, strictly honouring DFV Safe Mode `REG-12` safe postal addresses), validates wet-ink borrower & independent adult witness signatures (`S.1`), loops defective packs back via `CO.4 / CO.7` re-issue (`PP-19`), and seals certified scans to 7-year WORM storage.
- **Fast Refinance (`gw-fulfill-type` → `task-fast-refi` → `task-rtgs-disburse`):** Uses title insurance and payout undertaking to bypass purchase contract and stamp duty wait (`S.6`, `S.9`, `CO.7`, 5–10 bus. days) while outgoing bank discharge completes in parallel.
- **Rate Lock (`gw-rate-lock` → `task-rate-lock` → `gw-lock-expiry` → `task-rtgs-disburse`):** Locks fixed interest rates for 90 days under Eric Home canonical policy (`FEE-03` / `SIGN-06` / `OB-05`: non-refundable 0.15% of fixed split rounded to nearest $10 deducted at drawdown, lower-of locked vs. settlement-day fixed rate, signed Contract of Sale required; optional flat-fee benchmark toggle in prototype) (`A.7`, `A.9`, `CO.7`, `CO.11`). Delays beyond Day 90 trigger an alert and re-lock / prevailing-rate choice (`task-rate-lock-renew`).
- **Modify Home Loan (`gw-lifecycle` → `task-modify-request` → `gw-modify-type` → `task-modify-esign` → `task-modify-apply` → `ev-modified`):** Simple rate/offset switches, 1–5 yr refixes, and self-serve splits (≤ 2 borrowers; $50 switch fee benchmark on digital-only loans) go straight to variation e-Sign & **48-hour joint co-borrower digital consent** (`A.9`, `S.1`, `CO.7`, auto-expires if not approved by all owners within 48h); top-ups, IO switches, > 2 borrowers, or security changes route through `task-modify-assess` (`AV.10`, `AV.14`, `CO.4`, `CO.9`) first. NCC s.72 hardship variations (`REG-25`, `REG-28`) carry a 21-day SLA and FHI protection.
- **Change of Name (`gw-lifecycle` → `task-modify-request` → `gw-modify-type` → `task-name-voi` → `gw-name-title` → [`task-name-title-pexa`] → `task-modify-apply` → `ev-modified`):** Supports standard Australian borrower legal name changes (Marriage, Divorce / Birth Name, Registered BDM Change of Name, or DFV / Safety). Verifies official State/Territory BDM Certificate (`DOC-25`; ceremonial church/celebrant certs rejected) + DVS & ARNECC biometric VOI (`AV.1`, `AV.12`, `AV.13`, `SIGN-11`). Individual updates require zero co-borrower approval and strictly honour DFV Safe Mode (`REG-12`). Optional PEXA *Change of Name on Title* dealing + Consent of Mortgagee (`S.6`, `S.9`, `REG-19`) carries $0 bank admin fee (`FEE-07`) plus statutory state Land Registry pass-through; bank/loan/offset/CCR updates complete in 1–2 bus. days and issue confirmation letter `OB-11` (Privacy Act APP 13). Pre-settlement name mismatches (e.g. maiden vs. married name on Contract of Sale vs. ID) are also handled in `task-dvs-aml` via `DOC-25`.
- **Close Home Loan (`gw-lifecycle` → `task-close-request` → `task-payout-quote` → `gw-close-clear` → `task-discharge-title` → `task-close-accounts` → `ev-closed`):** Calculates payout, $350 standard mortgage discharge fee / OFI buffer, & fixed break costs / ERA (above $10,000/yr extra repayments, `A.7`, `A.9`), loops back on shortfalls/expired quotes, lodges mortgage discharge (`S.6`, `S.9`, `REG-26`, ≤10 bus. days), closes offsets/direct debits (`S.7`), sends final confirmation (`CO.7`), and seals the 7-year archive (`CO.11`).

## Key Rules

- **Parallel checks (`gw-parallel-fork`):** Runs KYC/AML, Equifax CCR, and AVM + CPG 229 climate screening (`REG-24`) together.
- **Valuation check (`gw-val-check`):** Sends >80% LVR or low-confidence deals to panel valuation.
- **Human-in-the-loop AI & ADM (`REG-22`, `REG-27`):** AI OCR and Credit Copilot always pass human review, with APP 1.7–1.9 automated-decision disclosure.
- **Pre-settlement insurance & scam protection (`REG-24`, `REG-29`, `REG-30`):** Missing Certificate of Insurance in `task-pexa-ws` triggers a `CO.4` ad-hoc doc request + `CO.7` alert; `task-rtgs-disburse` enforces Confirmation of Payee (CoP) and SPF scam-hold checks prior to funds release and supports 5-stage Construction Progress Payments (`S.2`).

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.9** | 29 Dec 2026 · 07:30 | Eric | Added dedicated Wet-Sign / Print & Sign scenario (50 nodes, 61 edges): customer delivery choice capture in task-broker-submit, Delivery & Signing Method gateway (gw-sign-method), OB-12 Express Post / Self-Print dispatch (task-wet-sign-dispatch), 4-point Wet-Ink Witness QC (task-wet-sign-qc), and Defect Re-Issue loop (gw-wet-qc). | Current |
| **v1.8** | 29 Dec 2026 · 07:15 | Eric | Added dedicated AU Change of Name scenario (46 nodes, 55 edges): BDM Certificate & ARNECC VOI re-KYC (task-name-voi), Title Update gateway (gw-name-title), optional PEXA Change of Name on Title & Consent of Mortgagee dealing (task-name-title-pexa), DFV Safe Mode alert suppression, and pre-settlement linking cert handling in task-dvs-aml. | Updated |
| **v1.7** | 28 Dec 2026 · 07:40 | Eric | Cross-document alignment: neutralized external bank names in task-rate-lock & markdown summary to canonical Eric Home 0.15% rounded $10 lower-of Rate Lock policy (FEE-03 / SIGN-06 / OB-05) and added REG-21 tag. | Updated |
| **v1.6** | 28 Dec 2026 · 06:38 | Eric | Replaced all 16 legacy CAP-xx codes with dot capability codes, mapped all 30 REG-xx obligations (REG-14, REG-23..30), and added 48h co-borrower digital consent & construction progress payment notes. | Updated |
| **v1.5** | 23 Dec 2026 · 05:29 | Eric | Added revision history tracking to BPMN view and Markdown export. | Updated |
| **v1.4** | 23 Dec 2026 · 05:24 | Eric | Added CBA public rules: $750 flat Rate Lock with signed Contract of Sale gate, $10k/yr fixed ERA cap, and $50 digital switch fee benchmark. | Updated |
| **v1.3** | 23 Dec 2026 · 05:10 | Eric | Updated NAB rules: biometric liveness ID, 90-day pre-approval expiry, lower-of-rate $10-rounded Rate Lock, ≤2-borrower self-serve split, and $350 discharge fee. | Updated |
| **v1.2** | 22 Dec 2026 · 16:40 | Eric | Added Rate Lock, Modify Home Loan, and Close Home Loan end-to-end servicing flows (43 nodes, 50 edges). | Updated |
| **v1.1** | 22 Dec 2026 · 15:10 | Eric | Added Declined (IDR/AFCA), Fast Refinance, and Request Ad-hoc Document (CO.4) edge cases. | Updated |
| **v1.0** | 10 Dec 2026 · 10:30 | Eric | Initial end-to-end BPMN 2.0 happy-path diagram across Capture, Origination, and Fulfillment. | Baseline |