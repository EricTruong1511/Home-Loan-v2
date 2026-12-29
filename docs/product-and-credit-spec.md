# Eric Home — Product & Credit Policy Specification

> Commercial product suite, credit policy parameters, fee schedule, broker commission terms, and draft ASIC DDO Target Market Determinations (TMDs). Snapshot: **Dec 2026 · Credit Policy v3.0 & ASIC DDO Drafts**. Cross-references: [`docs/compliance-and-legal.md`](./compliance-and-legal.md) · [`docs/home-loan-documents.md`](./home-loan-documents.md).

## Home Loan Product Suite (5)

| ID | Product | Purpose | Repayments | Max LVR | Offset / Redraw | Indicative OO Rate | Annual Fee |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| PRD-01 | **Offset Plus Variable (var-offset)** (Variable) | Owner-Occupier, Investor, Refinance | P&I (1–30 yrs) · IO (up to 5 yrs) | 95% (98% Single Parent Scheme) | Multiple 100% Offset accounts + $500 min fee-free online Redraw | **6.04% p.a. (≤80% LVR)** | $295 package fee |
| PRD-02 | **Simply Variable (var-basic)** (Variable) | Owner-Occupier, Investor, Refinance | P&I (1–30 yrs) · IO (up to 5 yrs) | 95% (LMI waived under 5% Deposit Scheme) | Fee-free online Redraw ($500 min); no offset | **5.89% p.a. (≤80% LVR)** | $0 annual fee |
| PRD-03 | **Fixed Certainty 2yr / 3yr (fixed-2yr / fixed-3yr)** (Fixed) | Owner-Occupier, Investor, Refinance | P&I (1–5 yr fixed) · IO (1–5 yr fixed) | 90% (≤95% FHB scheme) | Offset paused during fixed term; $10,000/yr extra repayment cap | **5.79% (2yr) · 5.84% (3yr)** | $0 (or inside $295 package) |
| PRD-04 | **Tailored Split Loan (split-hybrid)** (Split) | Owner-Occupier, Investor, Refinance | Mix of Fixed (1–5 yr) & Variable (P&I / IO) | 95% (LVR-tiered pricing per split) | 100% Offset & Redraw active on variable split(s) | **5.92% p.a. (50/50 split)** | $295 package covers all splits |
| PRD-05 | **Construction Progress Loan (5-Stage)** (Construction) | Owner-Occupier & Investor New Builds (HIA/MBA fixed-price) | IO during 12-month build, auto-converts to P&I | 90% of on-completion value (95% FHB scheme) | Offset available post-completion; 5-stage progress drawdowns | **6.04% p.a. variable during build** | $295 package fee |

## Credit Policy Parameters

| ID | Domain | Parameter | Eric Home Policy Rule | Escalation | Compliance / Caps |
| :--- | :--- | :--- | :--- | :--- | :--- |
| POL-01 | Serviceability | **APRA Serviceability Buffer & Floor Rate** | Higher of (Customer Rate + 3.00% buffer) or 5.75% floor rate; 1.00% streamline refinance buffer for like-for-like dollar-for-dollar refi with 12-month clean conduct. | No sub-policy buffer overrides; streamline refi requires Credit Officer sign-off (DLA Tier 2+). | REG-01 · APRA APG 223 · E.8, A.19 |
| POL-02 | DTI & Concentration | **APRA DTI ≥ 6x Portfolio Cap & Hard Ceiling** | Rolling 20% portfolio cap on new lending with DTI ≥ 6x (tracked separately for OO & Investor). New builds & bridging exempt. Hard ceiling at DTI > 8x. | DTI 6x–8x monitored in Portfolio Dashboard; >8x requires Chief Credit Officer / Credit Committee waiver. | REG-02 · APRA ARS 223 · E.8, AV.10, C.4 |
| POL-03 | Income & Expenses | **HEM Floor, Variable Income & Credit Card Shading** | Greater of declared living expenses or Melbourne Institute HEM benchmark; 80% shading on rental, bonus, overtime & commission; 3.8% monthly commitment on total credit card limits; FY2025-26 ATO tax & HECS/HELP brackets. | Self-employed requires 2 years NOA/tax returns (or 1 year ABN + BAS with DLA Tier 3 review). | REG-03, REG-06 · ASIC RG 209 · A.2, A.15, AV.3, AV.6 |
| POL-04 | LVR & Schemes | **Standard LVR Caps, LMI & Housing Australia Schemes** | ≤80% LVR no LMI; 80.01%–95% LVR requires LMI (capitalised up to 95% incl. LMI) unless 5% First Home Deposit Scheme (≤95% LVR) or 2% Family Home Guarantee (≤98% LVR) applies. | High-density inner-city postcodes capped at 80% LVR; >95% without government guarantee declined. | REG-03, REG-21 · Housing Australia · A.5, S.5 |
| POL-05 | Collateral & Valuations | **AVM-First Cascade, CPG 229 Climate & Guarantor ILA** | CoreLogic AVM accepted up to 80% LVR with High confidence; >80% LVR, low confidence, construction, or flagged postcode escalates to Desktop/Full ValEx panel valuation. CPG 229 flood/bushfire insurance & Guarantor ILA are hard settlement gates. | Valuation variance >10% requires Credit Risk review; zero waiver on Guarantor ILA or building insurance. | REG-03, REG-13, REG-24 · APS 220 / CPG 229 · A.13, AV.14, S.4 |

## Transparent Fee Schedule

| ID | Fee | Amount | When Charged | Legal / Disclosure Note |
| :--- | :--- | :---: | :--- | :--- |
| FEE-01 | **Application / Establishment Fee** | **$0** | N/A (waived across all Eric Home products) | Disclosed in Key Facts Sheet (SIGN-10), Consumer Credit Contract (SIGN-01) & Comparison Rate. |
| FEE-02 | **Annual Package Fee (Offset Plus / Tailored Split)** | **$295 p.a.** | At settlement and each loan anniversary | Covers unlimited splits & linked 100% offset accounts ($0 on Simply Variable & standalone Fixed). |
| FEE-03 | **90-Day Fixed Rate Lock Fee (Optional)** | **0.15% of fixed split (rounded nearest $10)** | Deducted at drawdown (non-refundable) | Lower-of locked vs. settlement-day fixed rate; signed Contract of Sale required (SIGN-06). |
| FEE-04 | **Early Exit / Deferred Establishment Fee** | **$0 (Prohibited)** | Never charged on variable loans | Banned under Australian credit law (NCCP Act). |
| FEE-05 | **Fixed-Rate Break Cost (ERA)** | **Wholesale rate formula (if >$10,000/yr extra)** | Only if exiting or overpaying fixed split early when wholesale rates fell | Exact calculation explained in OB-04 / SIGN-01 and live previewed before variation/close (REG-10). |
| FEE-06 | **Standard Mortgage Discharge Fee** | **$350** | Upon full loan closure / title release | Plus state Land Registry / PEXA statutory pass-through fees; ≤10 business day SLA (REG-26). |
| FEE-07 | **Change of Name (Loan, Offset & Consent of Mortgagee)** | **$0 (Bank Admin Fee)** | N/A for Bank/Loan/Offset/CCR update (1–2 bus. days) | Optional immediate PEXA Change of Name on Land Title passes through state Land Registry statutory lodgement fee at cost (~$110–$230; 5–10 bus. days). Official BDM cert (DOC-25), SIGN-11 & OB-11; respects DFV Safe Mode (REG-12). |
| FEE-08 | **Wet-Sign / Paper Offer Pack & Express Post Delivery** | **$0 (Domestic AU)** | N/A — included free when borrower opts out of e-Sign or mandatory wet-ink applies | Protects borrower right under Electronic Transactions Act 1999 (Cth) to receive paper contracts with prepaid Express Return satchel (OB-12). International courier charged at cost if requested. |

## Broker Commission & Channel Terms

| Component | Rate / Rule | Condition | Governance |
| :--- | :--- | :--- | :--- |
| **Upfront Commission** | **0.65% + GST of net drawn balance** | Calculated net of linked offset funds at settlement (NCCP Best Interests Duty compliant). | REG-07 · NCCP Part 3-5A (RG 273) |
| **Trail Commission** | **0.15% p.a. + GST (monthly in arrears)** | Paid from Month 13 onward on net drawn balance while loan remains in good standing (not >60 DPD). | S.10 Commission Payment |
| **Clawback Schedule** | **100% (0–12 mo) · 50% (13–18 mo) · 0% (18+ mo)** | Applies on full voluntary discharge; waived in genuine hardship or DFV cases (REG-12, REG-25), aligned with PP-15 broker-first retention protocol. | Banking Code 2025 · Broker Agreement |
| **BID & LIXI 2.2 Gate** | **3+ compared products + signed BID Credit Proposal (DOC-23)** | Mandatory before formal credit assessment on all broker-originated applications. | REG-07 · AV.11 |

## Draft ASIC DDO Target Market Determinations (TMDs)

| TMD ID | Product | Target Market | Excluded Segments | Distribution & Review Triggers |
| :--- | :--- | :--- | :--- | :--- |
| TMD-01 | **Offset Plus Variable & Tailored Split** | AU residents (18+) buying, building, or refinancing residential property who want 100% offset flexibility and/or fixed-variable rate certainty. | Commercial-only borrowers, LVR >95% (without scheme), borrowers unable to verify income/serviceability under NCCP. | **Dist:** Sold via Eric Home direct portal, trained bankers, or accredited ACL brokers; live TMD badge (REG-08) enforced before quote acceptance. **Triggers:** Material rate/fee change, >2% quarterly complaints spike, >5% outside-TMD dealings, or ASIC stop-order notice. |
| TMD-02 | **Simply Variable (No-Frills)** | Cost-conscious owner-occupiers, first-home buyers, and refinancers prioritising $0 annual fee and simple redraw over an offset account. | Borrowers requiring an offset account for tax-deductible debt recycling or multi-tranche fixed splits. | **Dist:** Direct digital & broker channels with upfront feature comparison showing offset vs. no-offset trade-off. **Triggers:** Unexpectedly high switch-out rate to offset products within 12 months or RG 271 complaint trends. |
| TMD-03 | **Fixed Rate (1–5 Years)** | Borrowers seeking certainty of fixed repayments for 1–5 years who do not expect to sell, refinance, or repay >$10,000/yr extra during the fixed term. | Borrowers planning to sell/renovate/refinance inside the fixed window or relying on 100% offset during the fixed period. | **Dist:** Mandatory Break-Cost / ERA & offset-pause acknowledgement (OB-04, SIGN-08) prior to locking or fixing. **Triggers:** Spike in early break-cost complaints or wholesale rate volatility >150 bps. |
| TMD-04 | **Construction Progress Loan** | Borrowers building or substantially renovating under a fixed-price HIA/MBA building contract with council DA approval (DOC-19). | Owner-builders without licensed fixed-price contract, speculative multi-unit developers (>4 dwellings). | **Dist:** Specialist banker or accredited broker assisted; mandatory 5-stage progress inspection & builder insurance check. **Triggers:** Builder insolvency rate rise, valuation shortfall trends, or construction completion overrun >6 months. |

## Revision History

| Version | Date & Time | Author | Change Summary | Status |
| :---: | :--- | :--- | :--- | :---: |
| **v1.3** | 29 Dec 2026 · 07:30 | Eric | Added FEE-08 (Wet-Sign / Paper Offer Pack & Express Post Delivery — $0 domestic AU) protecting borrower opt-out rights under Electronic Transactions Act 1999 (Cth) with prepaid Express Return satchel (OB-12). | Current |
| **v1.2** | 29 Dec 2026 · 07:15 | Eric | Added FEE-07 (Change of Name — Loan, Offset & Consent of Mortgagee): $0 Eric Home bank admin fee under Privacy Act APP 13 plus optional State/Territory Land Registry statutory pass-through fee (~$110–$230) when borrower elects immediate PEXA Certificate of Title update. | Updated |
| **v1.1** | 28 Dec 2026 · 07:40 | Eric | Cross-document alignment: cross-linked SIGN-01 (Consumer Credit Contract), SIGN-10 (Key Facts Sheet), and PP-15 (broker-first retention protocol) across fee and broker commission tables. | Updated |
| **v1.0** | 28 Dec 2026 · 06:50 | Eric | Initial commercial product specification: 5 Eric Home loan products, APRA/HEM/DTI/LVR credit policy matrix, full fee schedule ($0 early exit, $350 discharge, 0.15% Rate Lock), broker commission/clawback terms, and draft ASIC DDO TMDs. | Baseline |