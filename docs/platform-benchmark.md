# Home Loan Platform Benchmark — Eric Home vs. Market Leaders

> Concise comparison against top Australian and global home loan origination systems, showing what was adopted in the **Eric Home** 6-stage prototype.

## Reference Systems Reviewed

| Platform | Market | Focus | Standout Strength | Adopted in Eric Home |
| :--- | :---: | :--- | :--- | :--- |
| **Macquarie Digital Home Loans** | AU | Direct & broker | Up to 10 linked offsets per variable split, fast digital signing & clean tracker. | Multi-offset selector (1–10) & transparent tracker bar |
| **CBA / Unloan / Digi Home Loan** | AU | Direct & refinance | 10-minute digital refinance, Open Banking (CDR) pre-fill & instant AVM. | 1-click CDR pre-fill & instant AVM check in Explore |
| **ANZ Plus** | AU | Mobile-first | End-to-end digital flow, upfront valuation & human-coach handoff. | Upfront AVM check & vulnerability / support flag |
| **Up Home (Bendigo-backed)** | AU | Digital-native | Multiple offset sub-accounts ("Savers") & clear repayment visibility. | Multi-offset accounts & live monthly repayment view |
| **Simpology Loanapp** | AU | Broker lodgement | Policy-first validation before submit, dynamic checklists & fewer rework loops. | Live Policy Readiness % checklist in Apply |
| **nCino Mortgage Suite** | Global | Enterprise banking | AI doc validation, fast time-to-yes, shared tracker & full audit trail. | Time-to-Yes tracker, AI OCR review & CO.11 Audit Log |
| **Blend** | Global | Digital POS | Guided intake with instant income, asset & identity verification. | Guided 6-stage flow & instant verification cues |

## Feature Adoption & Next Steps

| Feature | Inspired By | Code | Where | Status | Impact |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **1-click Open Banking (CDR) pre-fill** | CBA / Unloan, Macquarie, Blend | `A.17` | Explore → Affordability Check | Live in Prototype | Cuts manual income & expense entry time |
| **Instant Property AVM check** | Unloan, ANZ Plus | `AV.14` | Explore → Affordability Check | Live in Prototype | Confirms collateral confidence before apply |
| **Channel switch & Time-to-Yes tracker** | Loanapp, nCino, Macquarie | `AV.11 · CO.2` | Top bar under 6-stage stepper | Live in Prototype | Clear SLA & broker/direct status visibility |
| **Live Policy Readiness checklist (%)** | Loanapp, nCino | `C.2 · A.19` | Apply → Summary sidebar | Live in Prototype | Catches missing items before credit review |
| **Multi-offset accounts (1–10 per split)** | Macquarie, Up Home | `S.3 · A.12` | Apply → Splits & Setup & Get | Live in Prototype | Matches leading AU variable loan structuring |
| **Submission & Funds-to-Complete gates** | Loanapp, nCino | `A.6 · A.10 · CO.9` | Apply, Assess & Verify, Drawdown | Live in Prototype | Blocks incomplete submissions and surfaces shortfalls |
| **Live Activity & Audit History log** | nCino & AU 7-year rules | `CO.11` | Bottom collapsible drawer | Live in Prototype | Tracks consent, OCR, tasks & drawdown events |
| **Real CDR & AVM API proxy** | CBA / Unloan, ANZ Plus | `A.17 · AV.14` | Server-side integration layer | Production Next | Replaces simulated client-side data feeds |
| **Real-time SMS / email milestone push** | Macquarie, nCino | `CO.7` | Outbound Notifications service | Production Next | Cuts "where is my loan?" broker/borrower calls |

## Big-4 Public Policy Comparison — NAB vs. CBA vs. Eric Home

| Policy Area | NAB (Public Docs) | CBA / CommBank (Public Docs) | Eric Home Design |
| :--- | :--- | :--- | :--- |
| **90-Day Rate Lock Fee** | 0.15% rounded to nearest $10 (deducted at drawdown, non-refundable) | $750 flat per fixed-rate loan account (debited on processing, non-refundable) | Configurable toggle in Apply (test both NAB % and CBA $750 flat) |
| **Rate Drop During Lock** | Customer gets the lower of locked vs. settlement-day fixed rate | Locked rate kept even if rates drop (unless broken; fee non-refundable) | Live settlement-day rate slider showing both outcomes |
| **Rate Lock Eligibility** | New fixed splits; excluded on fixed-rate rollovers | Signed Contract of Sale required; Home Seeker pre-approval excluded | Contract of Sale gate enforced when CBA preset is active |
| **Offset Accounts** | Multiple linked 100% offset accounts on eligible packages | Up to 99 Everyday Offsets on Wealth Package ($395/yr) · 1 on Digi Home Loan | Multi-offset split selector (1–10 demo) with package vs. digital note |
| **Fixed Extra Repayments** | $20,000 / year before economic cost | $10,000 / fixed-term year before Early Repayment Adjustment (ERA) | Fixed loan cap set to $10,000/yr conservative benchmark with break-cost preview |
| **Conditional Pre-Approval** | 90-day expiry window | 3 months (90-day) expiry; no Rate Lock on Home Seeker | 90-day expiry badge in Stage 3 & Portfolio ≤14-day alert |
| **Digital Switching & Splits** | Self-serve split supported for ≤ 2 borrowers | In-app switch/fix/split/top-up · $50 switch fee on Digi Home Loan (no splits) | ≤ 2-borrower self-serve split rule + Modify Loan BPMN flow |
| **Discharge / FASTRefi® Fee** | $350 standard mortgage discharge fee + 1.0% streamline refi buffer | FASTRefi® settlement with $350 standard OFI discharge buffer | $350 discharge fee + break-cost preview in Close stage & BPMN |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.2** | 23 Dec 2026 · 05:29 | Eric | Added revision history tracking to Platform Benchmark view and Markdown export. | Current |
| **v1.1** | 23 Dec 2026 · 05:24 | Eric | Added Big-4 Public Policy Matrix comparing NAB vs. CBA (CommBank) vs. Eric Home across 8 core rules. | Updated |
| **v1.0** | 10 Dec 2026 · 12:00 | Eric | Initial comparison against 7 AU and global home loan origination platforms. | Baseline |
