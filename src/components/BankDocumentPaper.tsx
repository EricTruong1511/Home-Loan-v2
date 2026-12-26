import { useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck, Smartphone } from 'lucide-react';
import {
  OutboundBankTemplate,
  OutboundTemplateContext,
  SignableDocumentItem,
} from '../data/documentsData';

interface BankSignPaperProps {
  doc: SignableDocumentItem;
  ctx: OutboundTemplateContext;
  isSigned: boolean;
  onToggleSign: (typedName?: string) => void;
}

interface ScheduleRow {
  label: string;
  value: string;
  highlight?: boolean;
}

function getSignScheduleRows(id: string, ctx: OutboundTemplateContext): ScheduleRow[] {
  switch (id) {
    case 'SIGN-01':
      return [
        { label: 'Lender', value: 'Eric Home Loans Pty Ltd (ACL 000000)' },
        { label: 'Borrower(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Security Property', value: ctx.propertyAddress },
        { label: 'Total Amount of Credit', value: ctx.loanAmountAud, highlight: true },
        { label: 'Loan-to-Value Ratio (LVR)', value: `${ctx.lvrPct}%` },
        { label: 'Product Name', value: ctx.productName },
        { label: 'Annual Interest Rate', value: `${ctx.interestRatePct}% p.a.`, highlight: true },
        { label: 'Comparison Rate*', value: `${ctx.comparisonRatePct}% p.a.` },
        { label: 'Indicative Monthly Repayment', value: ctx.monthlyRepaymentAud },
        { label: 'Early Exit Fee (post-Jul 2011)', value: '$0.00 (Banned under AU Law)' },
        { label: 'Standard Discharge Fee', value: ctx.dischargeFeeAud },
      ];
    case 'SIGN-02':
      return [
        { label: 'Applicant(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Application Reference', value: ctx.referenceNumber },
        { label: 'Credit Bureaus Authorised', value: 'Equifax, Illion & Experian (CCR / RHI / FHI)' },
        { label: 'Identity Checks', value: 'Government DVS + PEP / Sanctions Screening' },
        { label: 'CDR Raw Feed Retention', value: 'Auto-purged after 90 days (Australia-hosted)' },
        { label: 'ADM Review Right', value: 'Human credit review available (APP 1.7–1.9)' },
      ];
    case 'SIGN-03':
      return [
        { label: 'Jurisdiction', value: `${ctx.state} Land Registry / PEXA` },
        { label: 'Mortgagor(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Mortgagee', value: 'Eric Home Loans Pty Ltd' },
        { label: 'Security Property', value: ctx.propertyAddress },
        { label: 'Secured Facility Amount', value: ctx.loanAmountAud, highlight: true },
        { label: 'Mortgage Ranking', value: 'First-Ranking Registered Mortgage' },
        { label: 'Execution Pathway', value: 'ARNECC VOI Safe Harbour & Client Authorisation' },
      ];
    case 'SIGN-04':
      return [
        { label: 'Debit User', value: 'Eric Home Loans Pty Ltd (ID 000000)' },
        { label: 'Account Holder(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Nominated BSB / Account', value: '062-000  ·  •••• 4821 (Verified)' },
        { label: 'Indicative Debit Amount', value: `${ctx.monthlyRepaymentAud} / month`, highlight: true },
        { label: 'Frequency Options', value: 'Weekly / Fortnightly / Monthly' },
        { label: 'Notice Period for Changes', value: 'Minimum 14 calendar days written notice' },
      ];
    case 'SIGN-05':
      return [
        { label: 'Primary Borrower(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Underlying Loan Facility', value: ctx.loanAmountAud, highlight: true },
        { label: 'Guarantee Type', value: 'Limited Guarantee & Indemnity (BCOP 2025)' },
        { label: 'Independent Legal Advice (ILA)', value: 'Mandatory solicitor certificate required' },
        { label: 'Minimum Review Window', value: '3 business days prior to signing' },
        { label: 'Coercion / DFV Screening', value: 'Private meeting held without borrower present' },
      ];
    case 'SIGN-06':
      return [
        { label: 'Applicant(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Fixed Rate Locked', value: `${ctx.interestRatePct}% p.a.`, highlight: true },
        { label: 'Rate Lock Fee', value: `${ctx.rateLockFeeAud} (non-refundable)`, highlight: true },
        { label: 'Valid Window', value: `90 calendar days (Expires ${ctx.expiryDate90d})` },
        { label: 'NAB Preset Protection', value: 'Lower of locked vs. settlement-day fixed rate' },
        { label: 'CBA Preset Requirement', value: '$750 flat per account + Signed Contract of Sale' },
      ];
    case 'SIGN-07':
      return [
        { label: 'Property to Release', value: ctx.propertyAddress },
        { label: 'Registered Owner(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Standard Discharge Fee', value: ctx.dischargeFeeAud, highlight: true },
        { label: 'Target Release SLA', value: '10 business days from valid signed authority' },
        { label: 'Settlement Channel', value: 'PEXA Electronic Workspace' },
        { label: 'Fixed Break Costs', value: 'Daily wholesale-rate quote (if fixed split)' },
      ];
    default:
      return [
        { label: 'Account Owner(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
        { label: 'Loan Reference', value: ctx.referenceNumber },
        { label: 'Current Balance / Rate', value: `${ctx.loanAmountAud} @ ${ctx.interestRatePct}% p.a.` },
        { label: 'Eligible Self-Serve Changes', value: 'Split (≤2 borrowers), Refix 1–5yr, Variable Switch' },
        { label: 'Consent Expiry Rule', value: 'All owners must approve in-app within 48 hours', highlight: true },
      ];
  }
}

function getWarningBanner(id: string): { title: string; text: string; tone: 'red' | 'amber' | 'slate' } {
  if (id === 'SIGN-05') {
    return {
      tone: 'red',
      title: 'IMPORTANT WARNING — STOP AND READ BEFORE SIGNING',
      text: 'If the borrower does not repay this loan, Eric Home may require the Guarantor to pay up to the guaranteed limit — and could sell the Guarantor’s property to recover the debt. Obtain independent legal and financial advice before executing this deed.',
    };
  }
  if (id === 'SIGN-01') {
    return {
      tone: 'amber',
      title: 'Important Consumer Protection Notice (NCC & REP 837)',
      text: 'Statutory cooling-off periods apply to property purchase contracts, not executed home loan contracts. Every linked offset BSB/account is verified before drawdown. Free dispute escalation is available via AFCA (afca.org.au · 1800 931 678).',
    };
  }
  if (id === 'SIGN-02') {
    return {
      tone: 'amber',
      title: 'Automated Decision-Making Notice (Privacy Act APP 1.7–1.9)',
      text: 'Automated rules, OCR extraction, and AVM checks assist our assessment. No home loan application is automatically declined by AI — you may request a human credit review at any time.',
    };
  }
  if (id === 'SIGN-08') {
    return {
      tone: 'amber',
      title: '48-Hour Joint Digital Consent Rule',
      text: 'All joint borrowers must review and digitally approve this instruction within 48 hours of submission, or the variation request expires automatically and must be resubmitted.',
    };
  }
  return {
    tone: 'slate',
    title: 'Customer Review Reminder',
    text: 'Please review every clause, fee, and settlement date carefully before signing. Keep a copy for your records — Eric Home retains executed loan documents securely for 7 years.',
  };
}

export function BankSignDocumentPaper({
  doc,
  ctx,
  isSigned,
  onToggleSign,
}: BankSignPaperProps) {
  const [typedSignature, setTypedSignature] = useState(ctx.borrowerName);
  const [agreedClauses, setAgreedClauses] = useState(true);
  const rows = getSignScheduleRows(doc.id, ctx);
  const warning = getWarningBanner(doc.id);
  const certHash = `${doc.id}-${ctx.referenceNumber.slice(-4)}-${ctx.todayDate.replace(/\s+/g, '').toUpperCase()}`;

  return (
    <article className="bg-white border border-slate-300 shadow-lg rounded-md overflow-hidden max-w-[820px] mx-auto print:shadow-none print:border-0 print:max-w-none">
      {/* Top Brand Accent Bar */}
      <div className="h-2 bg-[#C80000]" />

      {/* Official Letterhead */}
      <header className="px-7 sm:px-9 pt-6 pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-md bg-[#C80000] text-white flex items-center justify-center font-bold text-sm tracking-tight shrink-0">
            EH
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-slate-900">
              Eric Home Loans
            </p>
            <p className="text-[11px] text-slate-500">
              Australian Credit Licence 000000 · Level 12, 100 Market St, Sydney NSW 2000
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right text-[11px] text-slate-600 space-y-0.5 tabular-nums">
          <p className="font-mono font-semibold text-slate-900">{doc.id} · DRAFT PDF</p>
          <p>Ref: <strong className="font-mono text-slate-800">{ctx.referenceNumber}</strong></p>
          <p>Issued: {ctx.todayDate}</p>
        </div>
      </header>

      <div className="px-7 sm:px-9 py-6 space-y-6 text-slate-800">
        {/* Document Title Block */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#C80000]">
            {doc.stage} · {doc.signingMethod}
          </p>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
            {doc.title}
          </h3>
          <p className="text-xs text-slate-500 font-mono">
            Document file: {doc.fileName} · Signatories: {doc.signatories}
          </p>
        </div>

        {/* Legal / Consumer Warning Box */}
        <div
          className={`rounded-md border px-4 py-3 text-xs leading-relaxed ${
            warning.tone === 'red'
              ? 'bg-red-50 border-red-300 text-red-950'
              : warning.tone === 'amber'
              ? 'bg-amber-50/70 border-amber-300 text-amber-950'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          <p className="font-bold text-[11px] uppercase tracking-wide mb-0.5">
            {warning.title}
          </p>
          <p>{warning.text}</p>
        </div>

        {/* Part A: Structured Financial / Key Details Table */}
        <section className="space-y-2">
          <div className="flex items-center justify-between border-b border-slate-900 pb-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Part A — Key Schedule &amp; Details
            </h4>
            <span className="text-[10px] font-mono text-slate-500">{doc.complianceRef}</span>
          </div>
          <table className="w-full text-xs border-collapse border border-slate-200">
            <tbody className="divide-y divide-slate-200">
              {rows.map((row) => (
                <tr key={row.label} className={row.highlight ? 'bg-slate-50' : 'bg-white'}>
                  <td className="py-2.5 px-3.5 text-slate-600 font-medium w-[44%] border-r border-slate-200">
                    {row.label}
                  </td>
                  <td
                    className={`py-2.5 px-3.5 tabular-nums ${
                      row.highlight
                        ? 'font-bold text-slate-900 font-mono'
                        : 'text-slate-900'
                    }`}
                  >
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Part B: Numbered Key Clauses & Review Acknowledgements */}
        <section className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-900 pb-1">
            Part B — Important Clauses to Review
          </h4>
          <ol className="space-y-2 text-xs text-slate-700">
            {doc.keyClauses.map((clause, idx) => (
              <li key={clause} className="flex items-start gap-2.5 leading-relaxed">
                <span className="font-mono font-bold text-[#C80000] shrink-0 w-5">
                  {idx + 1}.
                </span>
                <span>{clause}</span>
              </li>
            ))}
          </ol>
          <p className="text-[11px] text-slate-500 pt-1">
            <strong>Review / Validity Window:</strong> {doc.reviewWindow}.
          </p>
        </section>

        {/* Part C: Visual Electronic Execution & Signature Block */}
        <section className="space-y-3 pt-1">
          <div className="flex items-center justify-between border-b border-slate-900 pb-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Part C — Electronic Execution &amp; Signatures
            </h4>
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              {doc.signingMethod}
            </span>
          </div>

          <label className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedClauses}
              onChange={(e) => setAgreedClauses(e.target.checked)}
              className="w-3.5 h-3.5 mt-0.5 accent-[#C80000] shrink-0"
            />
            <span>
              I confirm I have read and understood Part A and Part B above, and consent to execute this document electronically under the <em>Electronic Transactions Act 1999</em> (Cth).
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Borrower 1 / Primary Signatory Box */}
            <div
              className={`rounded-md border p-4 space-y-2.5 ${
                isSigned ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-300 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700">Primary Signatory</span>
                {isSigned ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Signed
                  </span>
                ) : (
                  <span className="text-amber-700 font-medium">Awaiting signature</span>
                )}
              </div>

              <div className="min-h-[54px] flex items-end border-b border-slate-400 pb-1">
                {isSigned ? (
                  <span className="font-serif italic text-2xl text-slate-900 tracking-wide">
                    {typedSignature || ctx.borrowerName}
                  </span>
                ) : (
                  <input
                    type="text"
                    value={typedSignature}
                    onChange={(e) => setTypedSignature(e.target.value)}
                    placeholder="Type full legal name to sign"
                    aria-label="Type full legal name to sign"
                    className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none font-serif italic"
                  />
                )}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>{typedSignature || ctx.borrowerName}</span>
                <span className="font-mono">{ctx.todayDate}</span>
              </div>

              <button
                type="button"
                disabled={!agreedClauses && !isSigned}
                onClick={() => onToggleSign(typedSignature || ctx.borrowerName)}
                className={`w-full py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-45 ${
                  isSigned
                    ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                    : 'bg-[#C80000] text-white hover:bg-[#A10000]'
                }`}
              >
                {isSigned ? 'Clear Demo Signature' : 'Apply Electronic Signature'}
              </button>
            </div>

            {/* Co-Borrower / Witness / Solicitor Slot */}
            <div className="rounded-md border border-dashed border-slate-300 bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700">
                  {doc.id === 'SIGN-05'
                    ? 'Independent Solicitor (ILA)'
                    : 'Co-Borrower / Witness'}
                </span>
                <span className="text-slate-500">
                  {doc.id === 'SIGN-05' ? 'Cert required' : 'Optional / Joint'}
                </span>
              </div>

              <div className="min-h-[54px] flex items-end border-b border-slate-300 pb-1">
                {isSigned && doc.id !== 'SIGN-05' && ctx.coBorrowerName ? (
                  <span className="font-serif italic text-xl text-slate-600">
                    {ctx.coBorrowerName}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">
                    {doc.id === 'SIGN-05'
                      ? 'Solicitor signature & Law Society number'
                      : 'Sign in-app within 48h window'}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>
                  {doc.id === 'SIGN-05'
                    ? 'Australian Legal Practitioner'
                    : ctx.coBorrowerName || 'Secondary Borrower'}
                </span>
                <span className="font-mono">{isSigned ? ctx.todayDate : 'Pending'}</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-snug pt-0.5">
                Audit Ref: <span className="font-mono">{certHash}</span>
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Authentic PDF Footer */}
      <footer className="px-7 sm:px-9 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
        <span>
          Eric Home Loans Pty Ltd · ABN 00 000 000 000 · AFCA Member 00000 (1800 931 678)
        </span>
        <span className="font-mono">Page 1 of 1 · Indicative Draft Layout</span>
      </footer>
    </article>
  );
}

interface BankLetterPaperProps {
  template: OutboundBankTemplate;
  ctx: OutboundTemplateContext;
}

export function BankLetterPaper({ template, ctx }: BankLetterPaperProps) {
  const isSmsOnly = template.channel === 'SMS / In-App Push';
  const rawBody = template.body(ctx);
  const paragraphs = rawBody.split('\n\n').filter(Boolean);

  if (isSmsOnly) {
    return (
      <div className="max-w-sm mx-auto bg-slate-900 rounded-[28px] p-3.5 shadow-xl">
        <div className="bg-white rounded-[20px] p-4 space-y-3">
          <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-100 pb-2">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
              <Smartphone className="w-3.5 h-3.5 text-[#C80000]" />
              Eric Home Alerts
            </span>
            <span>Just now</span>
          </div>
          <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-3.5 py-3 text-xs text-slate-800 leading-relaxed">
            {rawBody}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="flex-1 text-center py-1.5 rounded-lg bg-[#C80000] text-white text-[11px] font-semibold">
              Review &amp; Approve (48h)
            </span>
            <span className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-[11px] font-medium">
              Decline
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="bg-white border border-slate-300 shadow-lg rounded-md overflow-hidden max-w-[820px] mx-auto print:shadow-none print:border-0">
      <div className="h-1.5 bg-[#C80000]" />
      <header className="px-7 sm:px-9 pt-5 pb-4 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#C80000] text-white flex items-center justify-center font-bold text-xs shrink-0">
            EH
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Eric Home Loans</p>
            <p className="text-[11px] text-slate-500">
              {template.channel} · {template.stage}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right text-[11px] text-slate-500 tabular-nums">
          <p className="font-mono font-semibold text-slate-800 inline-flex items-center gap-1">
            <FileText className="w-3 h-3" /> {template.code}
          </p>
          <p>{ctx.todayDate}</p>
        </div>
      </header>

      <div className="px-7 sm:px-9 py-6 space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-xs space-y-1">
          <p>
            <span className="text-slate-500">To:</span>{' '}
            <strong className="text-slate-900">
              {ctx.borrowerName}
              {ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}
            </strong>
          </p>
          <p>
            <span className="text-slate-500">Subject:</span>{' '}
            <strong className="text-slate-900">{template.subject(ctx)}</strong>
          </p>
        </div>

        <div className="space-y-3 text-xs sm:text-[13px] text-slate-800 leading-relaxed">
          {paragraphs.map((para, idx) => {
            const lines = para.split('\n');
            const isBullets = lines.every((l) => l.trim().startsWith('•') || l.trim().match(/^\d+\./));
            if (isBullets) {
              return (
                <ul key={idx} className="space-y-1.5 pl-4 bg-slate-50/60 border-l-2 border-[#C80000]/50 py-2.5 pr-3 rounded-r-md">
                  {lines.map((l, i) => (
                    <li key={i} className="text-slate-700">
                      {l.replace(/^[•]\s*/, '')}
                    </li>
                  ))}
                </ul>
              );
            }
            const firstLine = lines[0];
            const rest = lines.slice(1);
            if (
              rest.length > 0 &&
              (firstLine.startsWith('ERIC HOME LOANS') || firstLine.endsWith('Summary') || firstLine.endsWith('Next') || firstLine.endsWith('Notices') || firstLine.endsWith('Support') || firstLine.endsWith('Protections') || firstLine.endsWith('Guarantee') || firstLine.endsWith('Works') || firstLine.endsWith('Reminder') || firstLine.endsWith('This') || firstLine.endsWith('Do') || firstLine.endsWith('Approval'))
            ) {
              return (
                <div key={idx} className="space-y-1">
                  <p className="font-bold text-slate-900 text-xs uppercase tracking-wide pt-1">
                    {firstLine}
                  </p>
                  {rest.map((r, i) => (
                    <p key={i} className="text-slate-700">
                      {r.replace(/^[•]\s*/, '• ')}
                    </p>
                  ))}
                </div>
              );
            }
            return (
              <p key={idx} className="whitespace-pre-line">
                {para}
              </p>
            );
          })}
        </div>
      </div>

      <footer className="px-7 sm:px-9 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
        <span>Eric Home Loans Pty Ltd · ACL 000000 · AFCA Member 00000</span>
        <span>Security tip: We never ask for PINs or passwords by email/SMS.</span>
      </footer>
    </article>
  );
}
