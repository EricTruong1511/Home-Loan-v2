import { useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck, Smartphone } from 'lucide-react';
import {
  FORM_5_STATUTORY_QA,
  OutboundBankTemplate,
  OutboundTemplateContext,
  SignableDocumentItem,
  STATE_MCP_REFS,
  UTC_KEY_CLAUSES,
} from '../data/documentsData';
import { formatAud } from '../lib/auHomeLoanMath';

interface BankSignPaperProps {
  doc: SignableDocumentItem;
  ctx: OutboundTemplateContext;
  isSigned: boolean;
  onToggleSign: (typedName?: string) => void;
}

interface ScheduleRow {
  label: string;
  value: string;
  sublabel?: string;
  highlight?: boolean;
}

function PageShell({
  doc,
  ctx,
  pageNumber,
  totalPages,
  sectionAnchorId,
  children,
}: {
  doc: SignableDocumentItem;
  ctx: OutboundTemplateContext;
  pageNumber: number;
  totalPages: number;
  sectionAnchorId?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      id={sectionAnchorId}
      className={`bg-white border border-slate-300 rounded-md overflow-hidden max-w-[840px] mx-auto print:border-0 print:rounded-none print:max-w-none ${
        pageNumber > 1 ? 'mt-6 print:mt-0 print:break-before-page' : ''
      }`}
    >
      <div className="h-1.5 bg-rail-obsidian" />
      <div className="h-0.5 bg-brand" />

      {/* Page Header */}
      {pageNumber === 1 ? (
        <header className="px-7 sm:px-9 pt-6 pb-5 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-sm bg-rail-obsidian text-white flex items-center justify-center font-bold text-sm tracking-tight shrink-0">
              EH
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-ink">
                Eric Home Loans Pty Ltd
              </p>
              <p className="text-[11px] text-[#667085]">
                ABN 00 000 000 000 · Australian Credit Licence 000000
              </p>
              <p className="text-[11px] text-[#667085]">
                Level 12, 100 Market Street, Sydney NSW 2000 · 1300 000 000
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right text-[11px] text-[#475467] space-y-0.5 tabular-nums">
            <p className="font-mono font-semibold text-[#0B0E11]">
              {doc.id} · {doc.documentCode}
            </p>
            <p>
              Contract Ref:{' '}
              <strong className="font-mono text-[#0B0E11]">{ctx.referenceNumber}</strong>
            </p>
            <p>Disclosure Date: {ctx.todayDate}</p>
            <p className="text-[#667085]">
              Offer Expires: <strong className="text-[#0B0E11]">{ctx.dueDate21d}</strong>
            </p>
          </div>
        </header>
      ) : (
        <header className="px-7 sm:px-9 py-3 border-b border-[#E2E6EC] bg-[#F6F7F9] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475467] tabular-nums">
          <span className="font-semibold text-[#0B0E11]">
            Eric Home Loans · {doc.title}
          </span>
          <span className="font-mono text-[#667085]">
            Ref {ctx.referenceNumber} · {doc.documentCode} · Page {pageNumber} of {totalPages}
          </span>
        </header>
      )}

      <div className="px-7 sm:px-9 py-6 space-y-6 text-[#0B0E11]">{children}</div>

      <footer className="px-7 sm:px-9 py-3 bg-[#F6F7F9] border-t border-[#E2E6EC] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#667085] tabular-nums">
        <span>
          Eric Home Loans Pty Ltd · ACL 000000 · AFCA Member 00000 (1800 931 678)
        </span>
        <span className="font-mono">
          {doc.documentCode} · Page {pageNumber} of {totalPages}
        </span>
      </footer>
    </article>
  );
}

function SectionHeading({
  title,
  meta,
}: {
  title: string;
  meta?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-[1.5px] border-ink pb-1.5">
      <h4 className="text-xs font-bold tracking-tight text-ink">{title}</h4>
      {meta && <span className="text-[10px] font-mono text-[#667085]">{meta}</span>}
    </div>
  );
}

function KeyValueTable({ rows }: { rows: ScheduleRow[] }) {
  return (
    <table className="w-full text-xs border-collapse border border-[#E2E6EC]">
      <tbody className="divide-y divide-[#E2E6EC]">
        {rows.map((row) => (
          <tr key={row.label} className={row.highlight ? 'bg-[#F6F7F9]' : 'bg-white'}>
            <td className="py-2 px-3 text-[#475467] font-medium w-[42%] border-r border-[#E2E6EC] align-top">
              <div>{row.label}</div>
              {row.sublabel && (
                <div className="text-[10px] text-[#667085] font-normal mt-0.5">
                  {row.sublabel}
                </div>
              )}
            </td>
            <td
              className={`py-2 px-3 tabular-nums align-top ${
                row.highlight ? 'font-bold text-[#0B0E11] font-mono' : 'text-[#0B0E11]'
              }`}
            >
              {row.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ExecutionSection({
  doc,
  ctx,
  isSigned,
  onToggleSign,
  acknowledgements,
}: {
  doc: SignableDocumentItem;
  ctx: OutboundTemplateContext;
  isSigned: boolean;
  onToggleSign: (typedName?: string) => void;
  acknowledgements: string[];
}) {
  const [typedBorrower1, setTypedBorrower1] = useState(ctx.borrowerName);
  const [typedBorrower2, setTypedBorrower2] = useState(ctx.coBorrowerName || '');
  const [coSigned, setCoSigned] = useState(false);
  const [checkedAck, setCheckedAck] = useState<Record<number, boolean>>(() => {
    const init: Record<number, boolean> = {};
    acknowledgements.forEach((_, idx) => {
      init[idx] = true;
    });
    return init;
  });

  const allChecked = acknowledgements.every((_, idx) => checkedAck[idx]);
  const certHash = `${doc.documentCode}-${ctx.referenceNumber.slice(-4)}-${ctx.todayDate
    .replace(/\s+/g, '')
    .toUpperCase()}`;

  return (
    <section className="space-y-4">
      <SectionHeading
        title="Electronic Execution & Customer Declarations"
        meta={`${doc.signingMethod} · ETA 1999 (Cth)`}
      />

      {/* Pre-Signing Acknowledgements */}
      <div className="border border-slate-200 rounded-md divide-y divide-slate-100 bg-slate-50/50">
        {acknowledgements.map((item, idx) => (
          <label
            key={item}
            className="flex items-start gap-2.5 px-3.5 py-2.5 text-[11px] text-slate-700 leading-relaxed cursor-pointer"
          >
            <input
              type="checkbox"
              checked={Boolean(checkedAck[idx])}
              onChange={(e) =>
                setCheckedAck((prev) => ({ ...prev, [idx]: e.target.checked }))
              }
              className="w-3.5 h-3.5 mt-0.5 accent-brand shrink-0"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>

      {/* Signature Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Signatory 1 */}
        <div
          className={`rounded-md border p-4 space-y-2.5 ${
            isSigned ? 'border-[#26890D]/50 bg-[#26890D]/5' : 'border-slate-300 bg-[#F6F7F9]'
          }`}
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#0B0E11]">
              {doc.id === 'SIGN-05' ? 'Guarantor 1' : 'Borrower / Applicant 1'}
            </span>
            {isSigned ? (
              <span className="inline-flex items-center gap-1 text-[#26890D] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Executed
              </span>
            ) : (
              <span className="text-[#B45309] font-medium">Awaiting signature</span>
            )}
          </div>

          <div className="min-h-[54px] flex items-end border-b border-slate-400 pb-1">
            {isSigned ? (
              <span className="font-serif italic text-2xl text-slate-900 tracking-wide">
                {typedBorrower1 || ctx.borrowerName}
              </span>
            ) : (
              <input
                type="text"
                value={typedBorrower1}
                onChange={(e) => setTypedBorrower1(e.target.value)}
                placeholder="Type full legal name to sign"
                aria-label="Primary signatory full legal name"
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none font-serif italic"
              />
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500 tabular-nums">
            <span>{typedBorrower1 || ctx.borrowerName}</span>
            <span className="font-mono">{ctx.todayDate}</span>
          </div>

          <button
            type="button"
            disabled={!allChecked && !isSigned}
            onClick={() => onToggleSign(typedBorrower1 || ctx.borrowerName)}
            className={`w-full py-2 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-45 print:hidden ${
              isSigned
                ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                : 'bg-brand text-brand-on hover:bg-brand-hover'
            }`}
          >
            {isSigned ? 'Clear Demo Signature' : 'Apply Electronic Signature'}
          </button>
        </div>

        {/* Signatory 2 / Solicitor */}
        <div
          className={`rounded-md border p-4 space-y-2.5 ${
            coSigned && doc.id !== 'SIGN-05'
              ? 'border-emerald-400 bg-emerald-50/35'
              : 'border-dashed border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-800">
              {doc.id === 'SIGN-05'
                ? 'Independent Solicitor (ILA Cert)'
                : doc.id === 'SIGN-03'
                ? 'Co-Mortgagor / VOI Witness'
                : 'Co-Borrower / Applicant 2'}
            </span>
            <span
              className={
                coSigned && doc.id !== 'SIGN-05'
                  ? 'inline-flex items-center gap-1 text-emerald-700 font-semibold'
                  : 'text-slate-500'
              }
            >
              {doc.id === 'SIGN-05'
                ? 'Practising Cert req.'
                : coSigned
                ? 'Executed'
                : ctx.coBorrowerName
                ? 'Joint required'
                : 'Not applicable'}
            </span>
          </div>

          <div className="min-h-[54px] flex items-end border-b border-slate-300 pb-1">
            {doc.id === 'SIGN-05' ? (
              <span className="text-[11px] text-slate-400 italic">
                Solicitor signature, firm stamp &amp; Law Society ID
              </span>
            ) : coSigned ? (
              <span className="font-serif italic text-2xl text-slate-900 tracking-wide">
                {typedBorrower2 || ctx.coBorrowerName}
              </span>
            ) : ctx.coBorrowerName ? (
              <input
                type="text"
                value={typedBorrower2}
                onChange={(e) => setTypedBorrower2(e.target.value)}
                placeholder="Type co-borrower legal name"
                aria-label="Co-borrower full legal name"
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none font-serif italic"
              />
            ) : (
              <span className="text-[11px] text-slate-400 italic">
                Single-borrower facility — no co-borrower required
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500 tabular-nums">
            <span>
              {doc.id === 'SIGN-05'
                ? 'Independent Australian Legal Practitioner'
                : ctx.coBorrowerName || 'N/A'}
            </span>
            <span className="font-mono">
              {coSigned && doc.id !== 'SIGN-05' ? ctx.todayDate : 'Pending'}
            </span>
          </div>

          {doc.id !== 'SIGN-05' && ctx.coBorrowerName && (
            <button
              type="button"
              disabled={!allChecked && !coSigned}
              onClick={() => setCoSigned((v) => !v)}
              className={`w-full py-2 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-45 print:hidden ${
                coSigned
                  ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {coSigned ? 'Clear Co-Borrower Signature' : 'Sign as Co-Borrower (Demo)'}
            </button>
          )}
        </div>
      </div>

      {/* Cryptographic ETA Audit Strip */}
      <div className="border border-slate-200 rounded-md bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-600 font-mono">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          Envelope Audit ID: {certHash}
        </span>
        <span>AU WORM Archive: 7 Years Post-Closure (ap-southeast-2)</span>
      </div>
    </section>
  );
}

/* ============================================================================
   SIGN-01: FULL 4-PAGE CBA-STANDARD CONSUMER CREDIT CONTRACT SCHEDULE & FORM 5
   ============================================================================ */
function ConsumerCreditContractPack({
  doc,
  ctx,
  isSigned,
  onToggleSign,
}: BankSignPaperProps) {
  const [methodOfOperation, setMethodOfOperation] = useState<'all' | 'either'>('all');
  const mcp = STATE_MCP_REFS[ctx.state] ?? STATE_MCP_REFS.NSW;

  const refRate = Number((ctx.interestRateNum + 2.45).toFixed(2));
  const discountRate = (refRate - ctx.interestRateNum).toFixed(2);
  const upfrontBrokerAud = formatAud(Math.round(ctx.loanAmountNum * 0.0065 * 1.1));
  const trailBrokerAud = formatAud(Math.round(ctx.loanAmountNum * 0.0015 * 1.1));

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-4">
      {/* Quick Jump Navigation for the 4-Page Contract Pack */}
      <div className="max-w-[840px] mx-auto bg-white border border-slate-200 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <span className="text-[11px] font-semibold text-slate-700">
          4-Page Consumer Credit Contract Pack:
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'ccc-page-1', label: '1. Financial Table (A–F)' },
            { id: 'ccc-page-2', label: '2. Funding & Conditions (G–K)' },
            { id: 'ccc-page-3', label: '3. Usual Terms & Form 5' },
            { id: 'ccc-page-4', label: '4. Execution & Audit' },
          ].map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* PAGE 1: COVER, OFFER NOTICE & NCCP s.17 FINANCIAL TABLE (ITEMS A–F) */}
      <PageShell doc={doc} ctx={ctx} pageNumber={1} totalPages={4} sectionAnchorId="ccc-page-1">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-brand-text">
            Pre-Contractual Statement &amp; Consumer Credit Contract Schedule (NCC s.16–17)
          </p>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
            Home Loan Consumer Credit Contract &amp; Letter of Offer
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            This Contract Schedule, together with the{' '}
            <strong>Consumer Mortgage Lending Usual Terms &amp; Conditions (UTC-2026.2)</strong> and{' '}
            <strong>Form 5 Information Statement</strong>, constitutes our binding offer of credit to you.
            If there is any inconsistency between this Schedule and the Usual Terms &amp; Conditions, this
            Schedule prevails.
          </p>
        </div>

        {/* Offer Acceptance Box */}
        <div className="border border-amber-300 bg-amber-50/70 rounded-md px-4 py-3 text-xs text-amber-950 space-y-1">
          <p className="font-bold">Important — Offer Acceptance &amp; Termination Rights</p>
          <p className="leading-relaxed">
            This offer remains open for <strong>21 calendar days</strong> from the Disclosure Date (until{' '}
            <span className="font-mono font-semibold">{ctx.dueDate21d}</span>). Statutory cooling-off periods
            apply to residential property purchase contracts, not executed home loan contracts; however, under{' '}
            <strong>National Credit Code s.21</strong> you may terminate this contract in writing at any time
            before loan funds are drawn down.
          </p>
        </div>

        {/* Item A */}
        <section className="space-y-2">
          <SectionHeading title="Item A — Parties, Loan Facility & Term" meta="NCC s.17(1)–(3)" />
          <KeyValueTable
            rows={[
              {
                label: 'Credit Provider',
                value: 'Eric Home Loans Pty Ltd (ABN 00 000 000 000 · ACL 000000)',
              },
              {
                label: 'Borrower(s)',
                sublabel: 'Joint & Several Liability applies to all borrowers',
                value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}`,
              },
              {
                label: 'Security Property',
                value: `${ctx.propertyAddress} (${ctx.state})`,
              },
              {
                label: 'Amount of Credit (Total Credit Limit)',
                value: `${ctx.loanAmountAud}   (Estimated LVR: ${ctx.lvrPct}%)`,
                highlight: true,
              },
              {
                label: 'Loan Product & Facility Type',
                value: `${ctx.productName} · ${ctx.purpose} · ${ctx.repaymentType}`,
              },
              {
                label: 'Loan Term',
                value: `${ctx.loanTermYears} years (${ctx.loanTermYears * 12} monthly instalments)`,
              },
            ]}
          />
        </section>

        {/* Item B */}
        <section className="space-y-2">
          <SectionHeading
            title="Item B — Annual Percentage Rate(s) & Calculation Basis"
            meta="NCC s.17(4)–(5)"
          />
          <KeyValueTable
            rows={[
              {
                label: 'Standard Variable Reference Rate (SVR)',
                value: `${refRate.toFixed(2)}% p.a. (variable reference rate)`,
              },
              {
                label: 'Ongoing Product Margin / Discount',
                value: `−${discountRate}% p.a. (applied for life of eligible product)`,
              },
              {
                label: 'Effective Annual Percentage Rate',
                value: `${ctx.interestRatePct}% p.a.`,
                highlight: true,
              },
              {
                label: 'Comparison Rate*',
                sublabel: 'Calculated on $150,000 secured loan over 25 years',
                value: `${ctx.comparisonRatePct}% p.a.*`,
              },
              {
                label: 'Default Interest Rate Margin',
                value: '+2.00% p.a. above effective rate (applied strictly to overdue unpaid amounts)',
              },
              {
                label: 'Interest Calculation & Debit Basis',
                value: 'Accrued daily on unpaid balance net of verified 100% Offset (Balance × Rate ÷ 365); debited monthly',
              },
            ]}
          />
        </section>

        {/* Item C & D */}
        <section className="space-y-2">
          <SectionHeading
            title="Items C & D — Total Interest, Total Repayments & Schedule"
            meta="NCC s.17(6)–(7)"
          />
          <KeyValueTable
            rows={[
              {
                label: 'Regular Repayment Amount & Frequency',
                value: `${ctx.monthlyRepaymentAud} ${ctx.repaymentFrequency} (${ctx.repaymentType})`,
                highlight: true,
              },
              {
                label: 'First Repayment Due Date',
                value: '1 calendar month after Settlement / Funding Date via Direct Debit Request (SIGN-04)',
              },
              {
                label: `Total Estimated Interest Charges (${ctx.loanTermYears} yrs)`,
                sublabel: 'Assumes current rate remains unchanged for full term',
                value: ctx.totalInterestAud,
              },
              {
                label: `Total Amount of Repayments (${ctx.loanTermYears * 12} instalments)`,
                value: ctx.totalRepaymentsAud,
                highlight: true,
              },
              {
                label: 'Total Estimated Cost per $1.00 Borrowed',
                value: `$${ctx.costPerDollar}`,
              },
            ]}
          />
        </section>

        {/* Item E */}
        <section className="space-y-2">
          <SectionHeading
            title="Item E — Ascertainable & Contingent Credit Fees and Charges"
            meta="NCC s.17(8) · REG-10"
          />
          <table className="w-full text-xs border-collapse border border-slate-200">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-2 px-3 text-left border-r border-slate-200">Fee / Charge</th>
                <th className="py-2 px-3 text-right border-r border-slate-200 whitespace-nowrap">Amount</th>
                <th className="py-2 px-3 text-left">When Payable &amp; Legal Basis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 tabular-nums">
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Loan Establishment &amp; Standard Valuation</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">$0.00</td>
                <td className="py-2 px-3 text-slate-600">Waived for standard residential security</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Annual Package Fee</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">{ctx.annualPackageFeeAud} p.a.</td>
                <td className="py-2 px-3 text-slate-600">Debited at funding and annually on settlement anniversary</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Early Exit / Deferred Establishment Fee</td>
                <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-800 border-r border-slate-200">$0.00</td>
                <td className="py-2 px-3 text-slate-600">Prohibited under Australian law (post-1 Jul 2011)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Standard Mortgage Discharge Fee</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">{ctx.dischargeFeeAud}</td>
                <td className="py-2 px-3 text-slate-600">On full discharge (plus state Land Registry statutory fee)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Optional 90-Day Fixed Rate Lock</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">{ctx.rateLockFeeAud}</td>
                <td className="py-2 px-3 text-slate-600">Only if elected via SIGN-06 (0.15% rounded $10, non-refundable)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Fixed Early Repayment Adjustment (ERA)</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">Wholesale calc</td>
                <td className="py-2 px-3 text-slate-600">Only if breaking fixed term early or paying &gt;$10,000/yr extra</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Item F */}
        <section className="space-y-2">
          <SectionHeading title="Item F — Security Property & Registered Mortgage" meta={`ARNECC · ${ctx.state}`} />
          <KeyValueTable
            rows={[
              { label: 'Security Land & Improvements', value: ctx.propertyAddress },
              { label: 'Mortgage Ranking & Registry', value: `First-Ranking Registered Mortgage · ${mcp.registry}` },
              { label: 'Incorporated MCP & Act', value: `${mcp.mcpNumber} under ${mcp.legislation}` },
              {
                label: 'Mandatory Building Insurance',
                value: 'Full replacement value from settlement, noting Eric Home Loans Pty Ltd as Interested Party (APRA CPG 229)',
              },
            ]}
          />
        </section>
      </PageShell>

      {/* PAGE 2: OFFSET, METHOD OF OPERATION, COMMISSIONS, FUNDING TABLE & CONDITIONS (ITEMS G–K) */}
      <PageShell doc={doc} ctx={ctx} pageNumber={2} totalPages={4} sectionAnchorId="ccc-page-2">
        {/* Item G */}
        <section className="space-y-2">
          <SectionHeading
            title="Item G — Everyday Offset Account & Redraw Facility"
            meta="ASIC REP 837 · UTC §6–7"
          />
          <KeyValueTable
            rows={[
              {
                label: '100% Everyday Offset Eligibility',
                value: ctx.offsetEligible
                  ? 'Active — 100% Everyday Offset linked to eligible variable split (BSB 062-000 · •••• 4821)'
                  : 'Not active on this product / fixed term (offset pauses during fixed-rate periods)',
                highlight: ctx.offsetEligible,
              },
              {
                label: 'Pre-Drawdown Verification (REP 837)',
                value: 'Eric Home verifies active offset account linkage prior to settlement so 100% interest reduction starts Day 1',
              },
              {
                label: 'Redraw Facility & Fee',
                value: '$0.00 online redraw fee on eligible variable splits (subject to available extra repayments and no arrears)',
              },
            ]}
          />
        </section>

        {/* Item H: Interactive CBA-style Method of Operation */}
        <section className="space-y-2.5">
          <SectionHeading
            title="Item H — Method of Operation (Joint Borrowers)"
            meta="Contract Authority · S.7"
          />
          <p className="text-xs text-slate-600 leading-relaxed">
            For joint home loans, select how day-to-day redraw and account enquiries may be operated.
            Regardless of your selection below, <strong>all borrowers must digitally approve within 48 hours</strong>{' '}
            for any loan variation, product switch, loan split, credit limit increase, or mortgage discharge.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              className={`border rounded-md p-3.5 cursor-pointer transition-colors ${
                methodOfOperation === 'all'
                  ? 'border-brand bg-brand-soft/60'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="method-of-operation"
                  checked={methodOfOperation === 'all'}
                  onChange={() => setMethodOfOperation('all')}
                  className="accent-brand"
                />
                <span className="text-xs font-bold text-slate-900">
                  All Borrowers to Operate (Recommended)
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
                Every borrower must jointly approve online redraw requests and account instructions — maximum joint safeguard against unauthorised withdrawals.
              </p>
            </label>
            <label
              className={`border rounded-md p-3.5 cursor-pointer transition-colors ${
                methodOfOperation === 'either'
                  ? 'border-brand bg-brand-soft/60'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="method-of-operation"
                  checked={methodOfOperation === 'either'}
                  onChange={() => setMethodOfOperation('either')}
                  className="accent-brand"
                />
                <span className="text-xs font-bold text-slate-900">
                  Either / Any Borrower to Operate
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
                Any single borrower may draw available surplus redraw independently. Note: DFV Safe Mode allows either borrower to request immediate dual-signature lock anytime.
              </p>
            </label>
          </div>
        </section>

        {/* Item I: Commissions Disclosure */}
        <section className="space-y-2">
          <SectionHeading
            title="Item I — Commissions & Broker Best Interests Duty Disclosure"
            meta="NCC s.17(14) · RG 273"
          />
          <KeyValueTable
            rows={[
              { label: 'Origination Channel', value: ctx.channel },
              {
                label: 'Upfront Commission Payable by Lender',
                value:
                  ctx.channel === 'Accredited Broker'
                    ? `0.65% + GST of net funded balance (Est. ${upfrontBrokerAud}) — paid by Eric Home, not added to your loan`
                    : '$0.00 (Direct Digital Channel — no third-party broker commission payable)',
              },
              {
                label: 'Ongoing Trail Commission Payable by Lender',
                value:
                  ctx.channel === 'Accredited Broker'
                    ? `0.15% p.a. + GST on net-of-offset balance (Est. ${trailBrokerAud}/yr) — disclosed in signed BID Proposal (DOC-23)`
                    : '$0.00 p.a.',
              },
            ]}
          />
        </section>

        {/* Item J: Settlement Sources & Uses Funding Table */}
        <section className="space-y-2">
          <SectionHeading
            title="Item J — Settlement Sources & Uses (Indicative Funding Table)"
            meta="PEXA Atomic RTGS"
          />
          <table className="w-full text-xs border-collapse border border-slate-200 tabular-nums">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-2 px-3 text-left border-r border-slate-200">Settlement Line Item</th>
                <th className="py-2 px-3 text-left border-r border-slate-200">Payee / Source</th>
                <th className="py-2 px-3 text-right">Indicative AUD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Property Purchase Price / Valuation</td>
                <td className="py-2 px-3 text-slate-600 border-r border-slate-200">Vendor / Outgoing Mortgagee via PEXA</td>
                <td className="py-2 px-3 text-right font-mono">{ctx.propertyValueAud}</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Estimated State Stamp Duty ({ctx.state})</td>
                <td className="py-2 px-3 text-slate-600 border-r border-slate-200">{ctx.state} State Revenue Office</td>
                <td className="py-2 px-3 text-right font-mono">{ctx.stampDutyAud}</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Title Registration, Mortgage &amp; PEXA Statutory Fees</td>
                <td className="py-2 px-3 text-slate-600 border-r border-slate-200">{mcp.registry} / PEXA</td>
                <td className="py-2 px-3 text-right font-mono">{ctx.govRegFeesAud}</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Lenders Mortgage Insurance (LMI)</td>
                <td className="py-2 px-3 text-slate-600 border-r border-slate-200">LMI Insurer (waived if LVR ≤80% or Scheme)</td>
                <td className="py-2 px-3 text-right font-mono">{ctx.lmiAud}</td>
              </tr>
              <tr className="bg-slate-50/70">
                <td className="py-2 px-3 font-medium border-r border-slate-200">Less: Borrower Deposit &amp; Funds to Complete</td>
                <td className="py-2 px-3 text-slate-600 border-r border-slate-200">Borrower Nominated Shortfall Account</td>
                <td className="py-2 px-3 text-right font-mono text-emerald-800">−{ctx.borrowerContributionAud}</td>
              </tr>
              <tr className="bg-slate-100/80 font-bold">
                <td className="py-2.5 px-3 text-slate-900 border-r border-slate-200">Net Eric Home Loan Proceeds Disbursed</td>
                <td className="py-2.5 px-3 text-slate-700 border-r border-slate-200">Contract {ctx.referenceNumber}</td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-900">{ctx.loanAmountAud}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Item K: Special Conditions Precedent */}
        <section className="space-y-2">
          <SectionHeading
            title="Item K — Special Conditions Precedent to Funding"
            meta="Mandatory Pre-Settlement Gates"
          />
          <ol className="space-y-1.5 text-xs text-slate-700 border border-slate-200 rounded-md p-3.5 bg-slate-50/40">
            {[
              `Receipt of fully executed Contract of Sale (DOC-17) and satisfactory independent valuation confirming market value ≥ ${ctx.propertyValueAud}.`,
              'Receipt of current Building Insurance Certificate of Currency (DOC-18) effective from settlement noting Eric Home Loans Pty Ltd as Interested Party.',
              `Execution of Registered Mortgage (SIGN-03), Direct Debit Request (SIGN-04), Authority to Complete (SIGN-09), and ARNECC VOI Safe Harbour certification.`,
              'Verification that any linked Everyday Offset account (BSB/Account) is active and offsetting 100% of interest prior to drawdown (ASIC REP 837).',
              'Confirmation of Payee (CoP) verification on all non-PEXA settlement disbursements under the Scams Prevention Framework Act 2025 (REG-29 / REG-30).',
              'No material adverse change in borrower employment, income, liabilities, or credit report between Disclosure Date and Settlement Date.',
            ].map((cond, idx) => (
              <li key={cond} className="flex items-start gap-2.5 leading-relaxed">
                <span className="font-mono font-bold text-brand-text shrink-0 w-5">
                  K.{idx + 1}
                </span>
                <span>{cond}</span>
              </li>
            ))}
          </ol>
        </section>
      </PageShell>

      {/* PAGE 3: USUAL TERMS & CONDITIONS DIGEST + STATUTORY FORM 5 */}
      <PageShell doc={doc} ctx={ctx} pageNumber={3} totalPages={4} sectionAnchorId="ccc-page-3">
        <section className="space-y-3">
          <SectionHeading
            title="Consumer Mortgage Lending — Usual Terms & Conditions Digest (UTC-2026.2)"
            meta="Incorporated by Reference"
          />
          <p className="text-xs text-slate-600 leading-relaxed">
            The following digest summarises the core legal covenants contained in the full Eric Home Consumer
            Mortgage Lending Usual Terms &amp; Conditions booklet provided alongside this Schedule.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {UTC_KEY_CLAUSES.map((c) => (
              <div
                key={c.clauseNo}
                className="border border-slate-200 rounded-md p-3 bg-white space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-bold text-brand-text">{c.clauseNo}</span>
                  <span className="font-mono text-[10px] text-slate-400">{c.statuteRef}</span>
                </div>
                <p className="text-xs font-bold text-slate-900">{c.title}</p>
                <p className="text-[11px] text-slate-600 leading-relaxed">{c.summary}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Statutory Form 5 */}
        <section className="space-y-2.5 pt-2">
          <SectionHeading
            title='Statutory Form 5 — Information Statement ("Things You Should Know About Your Proposed Credit Contract")'
            meta="NCCP Regs 2010 · Schedule 1 Form 5"
          />
          <div className="border border-slate-300 rounded-md divide-y divide-slate-200">
            {FORM_5_STATUTORY_QA.map((item) => (
              <div key={item.question} className="p-3.5 space-y-1">
                <p className="text-[10px] font-semibold text-brand-text">{item.section}</p>
                <p className="text-xs font-bold text-slate-900">{item.question}</p>
                <p className="text-[11px] text-slate-700 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </PageShell>

      {/* PAGE 4: CUSTOMER ACKNOWLEDGEMENTS & ELECTRONIC EXECUTION */}
      <PageShell doc={doc} ctx={ctx} pageNumber={4} totalPages={4} sectionAnchorId="ccc-page-4">
        <div className="border border-slate-200 rounded-md bg-slate-50 px-4 py-3 text-xs text-slate-700 space-y-1">
          <p className="font-bold text-slate-900">Acceptance of Offer &amp; Joint &amp; Several Liability</p>
          <p className="leading-relaxed">
            By applying your electronic signature below, you accept Eric Home Loans&apos; offer of credit of{' '}
            <strong className="font-mono text-slate-900">{ctx.loanAmountAud}</strong> on the terms set out in
            Pages 1–3 of this Consumer Credit Contract Schedule ({doc.documentCode}), Usual Terms &amp;
            Conditions (UTC-2026.2), and Form 5 Information Statement. Each borrower is individually and
            jointly liable for the entire debt.
          </p>
        </div>

        <ExecutionSection
          doc={doc}
          ctx={ctx}
          isSigned={isSigned}
          onToggleSign={onToggleSign}
          acknowledgements={[
            `I/We have reviewed the NCCP s.17 Financial Table (Items A–F), including the Effective Interest Rate (${ctx.interestRatePct}% p.a.), Total Estimated Repayments (${ctx.totalRepaymentsAud}), and itemized Credit Fees.`,
            'I/We acknowledge receiving the Usual Terms & Conditions (UTC-2026.2), Form 5 Information Statement, Target Market Determination (TMD), and Key Facts Sheet (SIGN-10) before signing.',
            'I/We understand Joint & Several Liability, that statutory cooling-off periods do not apply to home loan contracts, and that I/we may terminate in writing before drawdown under NCC s.21.',
            'I/We consent to execute this Consumer Credit Contract electronically under the Electronic Transactions Act 1999 (Cth) and acknowledge our free dispute rights via AFCA (1800 931 678).',
          ]}
        />

        <p className="text-[10px] text-slate-500 leading-relaxed border-t border-slate-200 pt-3">
          *Comparison Rate Warning: The comparison rate of {ctx.comparisonRatePct}% p.a. is calculated on the
          basis of a secured loan of $150,000 over a term of 25 years. WARNING: This comparison rate is true
          only for the examples given and may not include all fees and charges. Different terms, fees or other
          loan amounts might result in a different comparison rate.
        </p>
      </PageShell>
    </div>
  );
}

/* ============================================================================
   SIGN-02 TO SIGN-10: BESPOKE CBA-GRADE LEGAL & DISCLOSURE A4 DOCUMENTS
   ============================================================================ */
export function BankSignDocumentPaper(props: BankSignPaperProps) {
  const { doc, ctx, isSigned, onToggleSign } = props;
  const [ddrBsb, setDdrBsb] = useState('062-000');
  const [ddrAcct, setDdrAcct] = useState('1048 4821');
  const [ddrFreq, setDdrFreq] = useState<'Monthly' | 'Fortnightly' | 'Weekly'>(
    ctx.repaymentFrequency
  );
  const [dischargeReason, setDischargeReason] = useState<'sale' | 'refi' | 'payout'>('sale');
  const [variationType, setVariationType] = useState<'split' | 'refix' | 'variable'>('split');

  if (doc.id === 'SIGN-01') {
    return <ConsumerCreditContractPack {...props} />;
  }

  const mcp = STATE_MCP_REFS[ctx.state] ?? STATE_MCP_REFS.NSW;

  // SIGN-10: Statutory Key Facts Sheet (NCCP s.133AC)
  if (doc.id === 'SIGN-10') {
    return (
      <PageShell doc={doc} ctx={ctx} pageNumber={1} totalPages={1}>
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-brand-text">
            Prescribed Australian Comparison Document · NCCP Act s.133AC (Schedule 5)
          </p>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
            Home Loan Key Facts Sheet (KFS)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            This Key Facts Sheet sets out the key cost and repayment figures for your proposed Eric Home loan in
            the standardised Australian Government format so you can compare loans side-by-side.
          </p>
        </div>

        {/* Headline 4-Metric Key Facts Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          <div className="border border-slate-200 rounded-md p-3 bg-slate-50/70">
            <p className="text-[10px] font-medium text-slate-500">Amount Borrowed</p>
            <p className="text-base font-bold font-mono text-slate-900 mt-1">{ctx.loanAmountAud}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{ctx.loanTermYears} yrs · {ctx.lvrPct}% LVR</p>
          </div>
          <div className="border border-slate-200 rounded-md p-3 bg-slate-50/70">
            <p className="text-[10px] font-medium text-slate-500">Interest / Comparison</p>
            <p className="text-base font-bold font-mono text-brand-text mt-1">{ctx.interestRatePct}% p.a.</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Comp. {ctx.comparisonRatePct}% p.a.*</p>
          </div>
          <div className="border border-slate-200 rounded-md p-3 bg-slate-50/70">
            <p className="text-[10px] font-medium text-slate-500">Total to Pay Back</p>
            <p className="text-base font-bold font-mono text-slate-900 mt-1">{ctx.totalRepaymentsAud}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Interest: {ctx.totalInterestAud}</p>
          </div>
          <div className="border border-slate-200 rounded-md p-3 bg-slate-50/70">
            <p className="text-[10px] font-medium text-slate-500">Cost per $1 Borrowed</p>
            <p className="text-base font-bold font-mono text-slate-900 mt-1">${ctx.costPerDollar}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Over {ctx.loanTermYears} years</p>
          </div>
        </div>

        <section className="space-y-2">
          <SectionHeading title="Section 1 — Description of This Home Loan" meta="NCCP Schedule 5" />
          <KeyValueTable
            rows={[
              { label: 'Lender & Product', value: `Eric Home Loans Pty Ltd — ${ctx.productName}` },
              { label: 'Borrower(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
              { label: 'Purpose & Repayment Type', value: `${ctx.purpose} · ${ctx.repaymentType} (${ctx.repaymentFrequency})` },
              { label: 'Upfront Establishment Fee', value: '$0.00' },
              { label: 'Ongoing Annual Package Fee', value: `${ctx.annualPackageFeeAud} p.a.` },
              { label: '100% Everyday Offset Feature', value: ctx.offsetEligible ? 'Included (verified prior to settlement)' : 'Not included on this product' },
            ]}
          />
        </section>

        {/* Mandatory Rate-Rise Stress Table */}
        <section className="space-y-2">
          <SectionHeading
            title="Section 2 — How Interest Rate Rises Affect Your Repayments"
            meta="Mandatory Stress Disclosure"
          />
          <table className="w-full text-xs border-collapse border border-slate-200 tabular-nums">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-2 px-3 text-left border-r border-slate-200">Interest Rate Scenario</th>
                <th className="py-2 px-3 text-right border-r border-slate-200">Annual Rate</th>
                <th className="py-2 px-3 text-right">Est. Monthly Repayment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2 px-3 font-medium border-r border-slate-200">Current Proposed Rate</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">{ctx.interestRatePct}% p.a.</td>
                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">{ctx.monthlyRepaymentAud}</td>
              </tr>
              <tr className="bg-amber-50/40">
                <td className="py-2 px-3 font-medium border-r border-slate-200">If Interest Rates Rise by +1.00% p.a.</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">{(ctx.interestRateNum + 1).toFixed(2)}% p.a.</td>
                <td className="py-2 px-3 text-right font-mono font-semibold text-amber-900">{ctx.repaymentPlus1PctAud}</td>
              </tr>
              <tr className="bg-red-50/40">
                <td className="py-2 px-3 font-medium border-r border-slate-200">If Interest Rates Rise by +2.00% p.a.</td>
                <td className="py-2 px-3 text-right font-mono border-r border-slate-200">{(ctx.interestRateNum + 2).toFixed(2)}% p.a.</td>
                <td className="py-2 px-3 text-right font-mono font-bold text-brand-text">{ctx.repaymentPlus2PctAud}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <ExecutionSection
          doc={doc}
          ctx={ctx}
          isSigned={isSigned}
          onToggleSign={onToggleSign}
          acknowledgements={[
            'I/We acknowledge receiving this personalised Home Loan Key Facts Sheet prior to entering the Consumer Credit Contract.',
            'I/We acknowledge receiving the applicable Target Market Determination (TMD) and Form 5 Information Statement.',
          ]}
        />
      </PageShell>
    );
  }

  // SIGN-09: Authority to Complete & Settlement Disbursement Direction
  if (doc.id === 'SIGN-09') {
    return (
      <PageShell doc={doc} ctx={ctx} pageNumber={1} totalPages={1}>
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-brand-text">
            Formal Offer &amp; Settlement Pack · PEXA RTGS &amp; SPF Act 2025
          </p>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
            {doc.title}
          </h3>
        </div>

        <div className="border border-amber-300 bg-amber-50/70 rounded-md px-4 py-3 text-xs text-amber-950 space-y-1">
          <p className="font-bold">Scams Prevention Framework Act 2025 — Confirmation of Payee (CoP) Gate</p>
          <p className="leading-relaxed">
            Property settlements are a high-value target for email-interception fraud. Eric Home runs automated
            Confirmation of Payee (CoP) checks on every third-party payout instruction and will automatically
            hold funds for independent phone callback if any payee account name does not match.
          </p>
        </div>

        <section className="space-y-2">
          <SectionHeading title="Part A — Authority to Complete Administrative Blanks" meta="Standard AU Offer Pack" />
          <ol className="space-y-1.5 text-xs text-slate-700 border border-slate-200 rounded-md p-3.5 bg-slate-50/40">
            <li className="flex items-start gap-2.5 leading-relaxed">
              <span className="font-mono font-bold text-brand-text shrink-0">1.</span>
              <span>
                Insert the final Settlement / Funding Date, Certificate of Title / Folio Identifier, and PEXA
                Workspace reference onto the Consumer Credit Contract Schedule (SIGN-01) and Registered
                Mortgage (SIGN-03) prior to lodgement.
              </span>
            </li>
            <li className="flex items-start gap-2.5 leading-relaxed">
              <span className="font-mono font-bold text-brand-text shrink-0">2.</span>
              <span>
                Correct minor clerical or typographical errors in security title descriptions without altering
                the Amount of Credit ({ctx.loanAmountAud}), Annual Percentage Rate ({ctx.interestRatePct}% p.a.),
                or Loan Term ({ctx.loanTermYears} years).
              </span>
            </li>
          </ol>
        </section>

        <section className="space-y-2">
          <SectionHeading title="Part B — Irrevocable Settlement Disbursement & Shortfall Direction" meta={`PEXA · ${ctx.state}`} />
          <KeyValueTable
            rows={[
              { label: 'Security Property & Jurisdiction', value: `${ctx.propertyAddress} (${mcp.registry})` },
              { label: 'Property Purchase Price / Payout', value: ctx.propertyValueAud },
              { label: `Est. State Stamp Duty (${ctx.state}) & Reg Fees`, value: `${ctx.stampDutyAud} + ${ctx.govRegFeesAud}` },
              { label: 'Shortfall Account Sweep Authorised', value: `${ctx.borrowerContributionAud} from BSB 062-000 · •••• 4821` },
              { label: 'Net Loan Proceeds Disbursed via PEXA', value: ctx.loanAmountAud, highlight: true },
            ]}
          />
        </section>

        <ExecutionSection
          doc={doc}
          ctx={ctx}
          isSigned={isSigned}
          onToggleSign={onToggleSign}
          acknowledgements={[
            'I/We authorise Eric Home Loans and its panel settlement solicitors to complete dates, title references, and clerical blanks to prevent settlement delays.',
            'I/We irrevocably direct Eric Home to disburse net loan proceeds via PEXA RTGS and sweep any net settlement shortfall from our nominated account.',
          ]}
        />
      </PageShell>
    );
  }

  // SIGN-04: Interactive Direct Debit Request (DDR) & Service Agreement
  if (doc.id === 'SIGN-04') {
    return (
      <PageShell doc={doc} ctx={ctx} pageNumber={1} totalPages={1}>
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-brand-text">
            BECS Direct Debit Authority · Debit User ID 000000
          </p>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
            {doc.title}
          </h3>
        </div>

        <section className="space-y-2.5">
          <SectionHeading title="Part A — Nominated Repayment Account & Frequency" meta="Interactive Setup" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-md p-3.5 text-xs">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-slate-600 block">Nominated BSB</span>
              <input
                type="text"
                value={ddrBsb}
                onChange={(e) => setDdrBsb(e.target.value)}
                className="w-full px-2.5 py-1.5 font-mono bg-white border border-slate-300 rounded text-slate-900"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-slate-600 block">Account Number</span>
              <input
                type="text"
                value={ddrAcct}
                onChange={(e) => setDdrAcct(e.target.value)}
                className="w-full px-2.5 py-1.5 font-mono bg-white border border-slate-300 rounded text-slate-900"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-slate-600 block">Repayment Frequency</span>
              <select
                value={ddrFreq}
                onChange={(e) => setDdrFreq(e.target.value as 'Monthly' | 'Fortnightly' | 'Weekly')}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900"
              >
                <option value="Monthly">Monthly</option>
                <option value="Fortnightly">Fortnightly</option>
                <option value="Weekly">Weekly</option>
              </select>
            </label>
          </div>
          <KeyValueTable
            rows={[
              { label: 'Account Holder(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
              { label: 'Nominated Account', value: `BSB ${ddrBsb} · Acct ${ddrAcct}`, highlight: true },
              { label: 'Indicative Instalment', value: `${ctx.monthlyRepaymentAud} (${ddrFreq} · ${ctx.repaymentType})`, highlight: true },
              { label: 'Debit User & Notice Period', value: 'Eric Home Loans Pty Ltd (ID 000000) · ≥14 days written notice for changes' },
            ]}
          />
        </section>

        <section className="space-y-2">
          <SectionHeading title="Part B — Direct Debit Request Service Agreement (DDRSA)" meta="BECS Rules" />
          <ol className="space-y-1.5 text-xs text-slate-700 border border-slate-200 rounded-md p-3.5">
            {doc.keyClauses.map((clause, idx) => (
              <li key={clause} className="flex items-start gap-2.5 leading-relaxed">
                <span className="font-mono font-bold text-brand-text shrink-0">{idx + 1}.</span>
                <span>{clause}</span>
              </li>
            ))}
          </ol>
        </section>

        <ExecutionSection
          doc={doc}
          ctx={ctx}
          isSigned={isSigned}
          onToggleSign={onToggleSign}
          acknowledgements={[
            `I/We authorise Eric Home Loans (User ID 000000) to debit scheduled repayments from BSB ${ddrBsb} Account ${ddrAcct} on a ${ddrFreq} cycle.`,
            'I/We have read the Direct Debit Request Service Agreement and understand how to vary or cancel debits via the app, phone, or my financial institution.',
          ]}
        />
      </PageShell>
    );
  }

  // Remaining contracts: SIGN-02, SIGN-03, SIGN-05, SIGN-06, SIGN-07, SIGN-08
  const scheduleRows: ScheduleRow[] = (() => {
    switch (doc.id) {
      case 'SIGN-02':
        return [
          { label: 'Credit Provider & ACL', value: 'Eric Home Loans Pty Ltd · ABN 00 000 000 000 · ACL 000000' },
          { label: 'Applicant(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
          { label: 'Credit Bureaus Authorised (Part IIIA)', value: 'Equifax, Illion & Experian (CCR · 24m RHI · FHI)' },
          { label: 'Identity & AML/CTF Checks', value: 'Government DVS + Biometric Liveness + PEP / Sanctions' },
          { label: 'Automated Decisions (APP 1.7–1.9)', value: 'Zero AI auto-declines · Human credit officer review guaranteed', highlight: true },
          { label: 'CDR Open Banking & TFN Rule', value: 'AU-hosted (ap-southeast-2) · 90-day raw feed purge · 0 unmasked TFNs' },
        ];
      case 'SIGN-03':
        return [
          { label: 'Land Registry & Act', value: `${mcp.registry} · ${mcp.legislation}` },
          { label: 'Incorporated MCP Number', value: mcp.mcpNumber, highlight: true },
          { label: 'Mortgagor(s) (Registered Owners)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
          { label: 'Security Property', value: ctx.propertyAddress },
          { label: 'Secured Credit Facility', value: `${ctx.loanAmountAud} (First-Ranking Registered Mortgage)`, highlight: true },
          { label: 'Lodgement & VOI Rule', value: mcp.paperRule },
        ];
      case 'SIGN-05':
        return [
          { label: 'Primary Borrower(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
          { label: 'Underlying Home Loan Facility', value: `${ctx.loanAmountAud} over ${ctx.propertyAddress}`, highlight: true },
          { label: 'Guarantee Scope', value: 'Limited Family Equity Guarantee (strict dollar cap — NOT unlimited)' },
          { label: 'Mandatory Review Window', value: 'Minimum 3 business days before signing (BCOP 2025 Part 7)', highlight: true },
          { label: 'Private Meeting & Coercion Check', value: 'Conducted privately without borrower present (DFV / elder abuse check)' },
          { label: 'Independent Legal Advice (ILA)', value: 'Mandatory signed certificate from independent Australian solicitor' },
        ];
      case 'SIGN-06':
        return [
          { label: 'Applicant(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
          { label: 'Fixed Rate Locked', value: `${ctx.interestRatePct}% p.a. (${ctx.productName})`, highlight: true },
          { label: 'Non-Refundable Rate Lock Fee', value: `${ctx.rateLockFeeAud} (0.15% rounded $10, deducted at drawdown)`, highlight: true },
          { label: 'Lock Validity Window', value: `90 calendar days (Expires ${ctx.expiryDate90d}) · Day-75 alert` },
          { label: 'Lower-Of Rate Drop Benefit', value: 'Automatically receives LOWER of locked rate or settlement-day fixed rate' },
          { label: 'Prerequisite Gate', value: 'Signed Contract of Sale (DOC-17) verified prior to activation' },
        ];
      case 'SIGN-07':
        return [
          { label: 'Property to Release', value: `${ctx.propertyAddress} (${mcp.registry})` },
          { label: 'Registered Title Owner(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
          { label: 'Discharge Administration Fee', value: `${ctx.dischargeFeeAud} ($0 variable early exit fee + statutory pass-through)`, highlight: true },
          { label: 'Target Completion SLA', value: 'Within 10 business days of valid signed authority (REG-26)', highlight: true },
          { label: 'Settlement Workspace', value: 'PEXA Electronic Title Release with incoming lender / conveyancer' },
          { label: 'Fixed-Rate Break Cost (ERA)', value: 'Calculated on settlement day (indicative quotes expire daily)' },
        ];
      case 'SIGN-11':
        return [
          { label: 'Affected Borrower', value: `${ctx.borrowerName} (Individual Update — no co-borrower consent required)` },
          { label: 'Accepted Evidence (DOC-25)', value: 'Official State/Territory BDM Marriage, Divorce Order, or Change of Name Cert', highlight: true },
          { label: 'Bank Administration Fee', value: '$0.00 (FEE-07 · Bank, Loan, Offset, Direct Debit & Equifax CCR)', highlight: true },
          { label: 'Optional PEXA Title Dealing', value: `${mcp.registry} · $0 bank fee + state statutory pass-through (5–10 bus. days)` },
          { label: 'Verification & Privacy', value: 'DVS + ARNECC Biometric VOI · Privacy Act APP 13 · DFV Safe Mode (REG-12)' },
        ];
      default:
        return [
          { label: 'Account Owner(s)', value: `${ctx.borrowerName}${ctx.coBorrowerName ? ` & ${ctx.coBorrowerName}` : ''}` },
          { label: 'Current Facility', value: `${ctx.loanAmountAud} · ${ctx.productName} @ ${ctx.interestRatePct}% p.a.` },
          { label: 'Self-Serve Eligibility', value: 'Loan Split (≤2 borrowers), Refix (1–5 yr), Variable Switch, Frequency' },
          { label: 'Offset Pause Rule', value: '100% Everyday Offset pauses on fixed splits & resumes on variable rollover' },
          { label: '48-Hour Joint Digital Consent', value: 'ALL joint owners must approve in-app within 48h or request expires', highlight: true },
        ];
    }
  })();

  const warningBox = (() => {
    if (doc.id === 'SIGN-05') {
      return {
        tone: 'red' as const,
        title: 'IMPORTANT WARNING — STOP AND READ BEFORE SIGNING (BANKING CODE 2025)',
        text: `If ${ctx.borrowerName} does not repay this home loan (${ctx.loanAmountAud}), Eric Home may require the Guarantor to pay up to the Limited Guarantee Cap — and could sell the Guarantor's security property to recover the debt. Obtain independent legal and financial advice before signing.`,
      };
    }
    if (doc.id === 'SIGN-02') {
      return {
        tone: 'amber' as const,
        title: 'Automated Decision-Making Transparency Notice (Privacy Act APP 1.7–1.9)',
        text: 'Eric Home uses automated policy rules, AI OCR extraction, and property AVMs to speed up assessment. No home loan application is ever automatically declined by AI — you have the right to request a human credit review at any time.',
      };
    }
    if (doc.id === 'SIGN-08') {
      return {
        tone: 'amber' as const,
        title: 'Mandatory 48-Hour Co-Borrower Digital Consent Window',
        text: 'Every joint borrower must independently review and approve this variation inside the Eric Home app within 48 hours of submission, or the request expires automatically with no changes applied.',
      };
    }
    if (doc.id === 'SIGN-11') {
      return {
        tone: 'amber' as const,
        title: 'Official Australian BDM Certificate Required & DFV Safe Mode Protection',
        text: 'Ceremonial church or celebrant marriage certificates cannot be accepted for AML/CTF or Land Registry verification. Individual legal name updates do not require co-borrower approval and suppress joint notifications whenever DFV Safe Mode (REG-12) is enabled.',
      };
    }
    return {
      tone: 'slate' as const,
      title: 'Customer Review & Record Retention Notice',
      text: `Review Window: ${doc.reviewWindow}. Keep a copy for your records — Eric Home archives executed contracts in immutable AU storage for 7 years post-closure.`,
    };
  })();

  return (
    <PageShell doc={doc} ctx={ctx} pageNumber={1} totalPages={1}>
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold text-brand-text">
          {doc.packGroup} · {doc.signingMethod}
        </p>
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
          {doc.title}
        </h3>
        <p className="text-xs text-slate-500 font-mono">
          File: {doc.fileName} · Signatories: {doc.signatories}
        </p>
      </div>

      {/* Warning / Notice Callout */}
      <div
        className={`rounded-md border px-4 py-3 text-xs leading-relaxed ${
          warningBox.tone === 'red'
            ? 'bg-red-50 border-red-300 text-red-950'
            : warningBox.tone === 'amber'
            ? 'bg-amber-50/70 border-amber-300 text-amber-950'
            : 'bg-slate-50 border-slate-200 text-slate-700'
        }`}
      >
        <p className="font-bold mb-0.5">{warningBox.title}</p>
        <p>{warningBox.text}</p>
      </div>

      {/* Part A Schedule */}
      <section className="space-y-2">
        <SectionHeading title="Part A — Key Schedule & Statutory Details" meta={doc.complianceRef} />
        <KeyValueTable rows={scheduleRows} />
      </section>

      {/* Interactive Selection Helpers for SIGN-06 / SIGN-07 / SIGN-08 */}
      {doc.id === 'SIGN-06' && (
        <section className="space-y-2">
          <SectionHeading title="Lower-Of Rate Protection — Worked Example" meta="Customer Benefit" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="border border-slate-200 rounded-md p-3 bg-slate-50/60">
              <p className="font-bold text-slate-900">If Fixed Rates Rise Before Settlement</p>
              <p className="text-slate-600 mt-1 leading-relaxed">
                Suppose advertised fixed rates rise +0.35% to{' '}
                <span className="font-mono font-semibold">{(ctx.interestRateNum + 0.35).toFixed(2)}%</span>. You stay
                protected at your locked rate of{' '}
                <span className="font-mono font-bold text-emerald-800">{ctx.interestRatePct}% p.a.</span>
              </p>
            </div>
            <div className="border border-slate-200 rounded-md p-3 bg-slate-50/60">
              <p className="font-bold text-slate-900">If Fixed Rates Fall Before Settlement</p>
              <p className="text-slate-600 mt-1 leading-relaxed">
                Suppose advertised fixed rates drop −0.25% to{' '}
                <span className="font-mono font-semibold">{(ctx.interestRateNum - 0.25).toFixed(2)}%</span>. Eric Home
                automatically grants you the lower{' '}
                <span className="font-mono font-bold text-emerald-800">{(ctx.interestRateNum - 0.25).toFixed(2)}% p.a.</span>
              </p>
            </div>
          </div>
        </section>
      )}

      {doc.id === 'SIGN-07' && (
        <section className="space-y-2">
          <SectionHeading title="Discharge Purpose Selection" meta="Select One" />
          <div className="flex flex-wrap gap-3 text-xs">
            {[
              { id: 'sale', label: 'Sale of Property' },
              { id: 'refi', label: 'Refinance to Incoming Lender' },
              { id: 'payout', label: 'Full Payout & Release Title' },
            ].map((opt) => (
              <label
                key={opt.id}
                className={`inline-flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer ${
                  dischargeReason === opt.id
                    ? 'border-brand bg-brand-soft/60 font-semibold text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="discharge-reason"
                  checked={dischargeReason === opt.id}
                  onChange={() => setDischargeReason(opt.id as 'sale' | 'refi' | 'payout')}
                  className="accent-brand"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </section>
      )}

      {doc.id === 'SIGN-08' && (
        <section className="space-y-2">
          <SectionHeading title="Requested Loan Variation" meta="Self-Serve ≤2 Borrowers" />
          <div className="flex flex-wrap gap-3 text-xs">
            {[
              { id: 'split', label: 'Split Loan (Variable + Fixed)' },
              { id: 'refix', label: 'Refix Rate (1–5 Years)' },
              { id: 'variable', label: 'Switch to Variable Rate' },
            ].map((opt) => (
              <label
                key={opt.id}
                className={`inline-flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer ${
                  variationType === opt.id
                    ? 'border-brand bg-brand-soft/60 font-semibold text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="variation-type"
                  checked={variationType === opt.id}
                  onChange={() => setVariationType(opt.id as 'split' | 'refix' | 'variable')}
                  className="accent-brand"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Part B Clauses */}
      <section className="space-y-2">
        <SectionHeading title="Part B — Key Legal Clauses & Covenants" meta="Review Before Signing" />
        <ol className="space-y-2 text-xs text-slate-700 border border-slate-200 rounded-md p-3.5 bg-white">
          {doc.keyClauses.map((clause, idx) => (
            <li key={clause} className="flex items-start gap-2.5 leading-relaxed">
              <span className="font-mono font-bold text-brand-text shrink-0 w-5">{idx + 1}.</span>
              <span>{clause}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Part C Execution */}
      <ExecutionSection
        doc={doc}
        ctx={ctx}
        isSigned={isSigned}
        onToggleSign={onToggleSign}
        acknowledgements={[
          'I/We confirm we have read and understood Part A and Part B of this document in full.',
          'I/We consent to execute this instrument electronically under the Electronic Transactions Act 1999 (Cth) (or via witnessed PEXA/wet-ink where required by state land registry law).',
        ]}
      />
    </PageShell>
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
      <div className="max-w-sm mx-auto bg-slate-900 rounded-[28px] p-3.5">
        <div className="bg-white rounded-[20px] p-4 space-y-3">
          <div className="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-100 pb-2">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
              <Smartphone className="w-3.5 h-3.5 text-brand-text" />
              Eric Home Alerts
            </span>
            <span>Just now</span>
          </div>
          <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-3.5 py-3 text-xs text-slate-800 leading-relaxed">
            {rawBody}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="flex-1 text-center py-1.5 rounded-lg bg-brand text-brand-on text-[11px] font-semibold">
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
    <article className="bg-white border border-slate-300 rounded-md overflow-hidden max-w-[840px] mx-auto print:border-0">
      <div className="h-1.5 bg-rail-obsidian" />
      <div className="h-0.5 bg-brand" />
      <header className="px-7 sm:px-9 pt-5 pb-4 border-b border-[#E2E6EC] flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-rail-obsidian text-white flex items-center justify-center font-bold text-xs shrink-0">
            EH
          </div>
          <div>
            <p className="text-sm font-bold text-ink">Eric Home Loans</p>
            <p className="text-[11px] text-[#667085]">
              {template.channel} · {template.stage}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right text-[11px] text-[#667085] tabular-nums">
          <p className="font-mono font-semibold text-[#0B0E11] inline-flex items-center gap-1">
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
            const isBullets = lines.every(
              (l) => l.trim().startsWith('•') || l.trim().match(/^\d+\./)
            );
            if (isBullets) {
              return (
                <ul
                  key={idx}
                  className="space-y-1.5 pl-4 bg-slate-50/70 border border-slate-200 py-2.5 pr-3 rounded-md"
                >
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
              (firstLine.startsWith('ERIC HOME LOANS') ||
                firstLine.endsWith('Summary') ||
                firstLine.endsWith('Next') ||
                firstLine.endsWith('Notices') ||
                firstLine.endsWith('Support') ||
                firstLine.endsWith('Protections') ||
                firstLine.endsWith('Guarantee') ||
                firstLine.endsWith('Works') ||
                firstLine.endsWith('Reminder') ||
                firstLine.endsWith('This') ||
                firstLine.endsWith('Do') ||
                firstLine.endsWith('Approval'))
            ) {
              return (
                <div key={idx} className="space-y-1">
                  <p className="font-bold text-slate-900 text-xs pt-1">{firstLine}</p>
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
