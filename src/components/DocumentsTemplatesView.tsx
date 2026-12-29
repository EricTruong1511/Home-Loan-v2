import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, FileCheck2, FileSignature, Mail, Printer, Search } from 'lucide-react';
import { BankLetterPaper, BankSignDocumentPaper } from './BankDocumentPaper';
import { DocumentRevisionPanel } from './DocumentRevisionPanel';
import {
  BORROWER_DOC_FILTERS,
  DOC_CATEGORIES,
  DocCategory,
  generateDocumentsMarkdown,
  OUTBOUND_BANK_TEMPLATES,
  OutboundTemplateContext,
  REQUIRED_DOCUMENTS,
  SIGNABLE_DOCUMENTS,
  SignPackGroup,
} from '../data/documentsData';
import { calculateMonthlyRepayment, formatAud, PurchaseCosts } from '../lib/auHomeLoanMath';
import { copyMarkdownText, downloadMarkdownFile } from '../lib/markdownExport';
import { ApplicationRecord, CalculatedProduct, PolicyConfig, PropertyScenario } from '../types/loan';

export type DocumentsTab = 'required' | 'outbound' | 'sign';

interface DocumentsTemplatesViewProps {
  property: PropertyScenario;
  costs: PurchaseCosts;
  activeProduct: CalculatedProduct;
  policy: PolicyConfig;
  applications: ApplicationRecord[];
  selectedAppId: string | null;
  onSelectAppId: (id: string | null) => void;
  initialTab?: DocumentsTab;
  onNotify: (message: string) => void;
}

export function DocumentsTemplatesView({
  property,
  costs,
  activeProduct,
  policy,
  applications,
  selectedAppId,
  onSelectAppId,
  initialTab,
  onNotify,
}: DocumentsTemplatesViewProps) {
  const [activeTab, setActiveTab] = useState<DocumentsTab>(initialTab ?? 'required');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | DocCategory>('All');
  const [borrowerFilter, setBorrowerFilter] = useState<(typeof BORROWER_DOC_FILTERS)[number]>('All');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({
    'DOC-01': true,
    'DOC-02': true,
    'DOC-05': true,
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState(OUTBOUND_BANK_TEMPLATES[0].id);
  const [selectedSignId, setSelectedSignId] = useState(SIGNABLE_DOCUMENTS[0].id);
  const [signedIds, setSignedIds] = useState<Record<string, boolean>>({ 'SIGN-02': true });
  const [signPreviewMode, setSignPreviewMode] = useState<'esign' | 'wetsign'>('esign');

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  const activeDeal = useMemo(
    () => (selectedAppId ? applications.find((a) => a.id === selectedAppId) ?? null : null),
    [applications, selectedAppId]
  );

  const liveCtx = useMemo<OutboundTemplateContext>(() => {
    const now = new Date();
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' });
    const loanAmount = activeDeal ? activeDeal.loanAmount : costs.loanAmountRequired;
    const propertyValue = activeDeal ? activeDeal.propertyValue : property.propertyValue;
    const ratePct = activeDeal ? activeDeal.interestRate : activeProduct.interestRate;
    const compRatePct = activeDeal
      ? Number((activeDeal.interestRate + 0.15).toFixed(2))
      : activeProduct.comparisonRate;
    const termYears = property.loanTermYears || 30;
    const monthlyRepay =
      activeDeal?.monthlyRepayment ??
      Math.round(calculateMonthlyRepayment(loanAmount, ratePct, termYears, property.repaymentType));
    const totalRepayments = Math.round(monthlyRepay * termYears * 12);
    const totalInterest = Math.max(0, totalRepayments - loanAmount);
    const costPerDollar = loanAmount > 0 ? (totalRepayments / loanAmount).toFixed(2) : '0.00';
    const repayPlus1 = Math.round(
      calculateMonthlyRepayment(loanAmount, ratePct + 1.0, termYears, property.repaymentType)
    );
    const repayPlus2 = Math.round(
      calculateMonthlyRepayment(loanAmount, ratePct + 2.0, termYears, property.repaymentType)
    );
    const prodName = activeDeal?.productName ?? activeProduct.name;
    const offsetEligible =
      activeDeal
        ? /offset|split/i.test(activeDeal.productName)
        : activeProduct.hasOffset;
    const annualPkgFee = activeDeal
      ? /offset|split/i.test(activeDeal.productName)
        ? 295
        : 0
      : activeProduct.annualFee;
    const stampDutyVal = activeDeal
      ? Math.round(propertyValue * 0.04)
      : Math.round(costs.stampDuty);
    const govRegVal = activeDeal ? 3250 : Math.round(costs.transferAndMortgageFees);
    const lmiVal = activeDeal
      ? activeDeal.lvr > 80
        ? Math.round(loanAmount * 0.018)
        : 0
      : Math.round(costs.lmiEstimate);
    const borrowerContrib = Math.max(
      0,
      propertyValue + stampDutyVal + govRegVal + lmiVal - loanAmount
    );
    const freqLabel: 'Monthly' | 'Fortnightly' | 'Weekly' =
      property.frequency === 'weekly'
        ? 'Weekly'
        : property.frequency === 'fortnightly'
        ? 'Fortnightly'
        : 'Monthly';

    return {
      borrowerName: activeDeal?.applicantName ?? 'Liam Mitchell',
      coBorrowerName: activeDeal
        ? activeDeal.coApplicantName ?? ''
        : 'Chloe Mitchell',
      referenceNumber: activeDeal?.referenceNumber ?? 'HL-2026-PREVIEW',
      propertyAddress:
        activeDeal?.propertyAddress ??
        `${property.suburb || 'Manly Vale'} ${property.state} ${property.postcode || '2093'}`,
      state: activeDeal?.state ?? property.state,
      loanAmountAud: formatAud(loanAmount),
      propertyValueAud: formatAud(propertyValue),
      lvrPct: (activeDeal?.lvr ?? costs.lvr).toFixed(1),
      productName: prodName,
      interestRatePct: ratePct.toFixed(2),
      comparisonRatePct: compRatePct.toFixed(2),
      monthlyRepaymentAud: formatAud(monthlyRepay),
      dischargeFeeAud: formatAud(policy.dischargeFeeAud),
      rateLockFeeAud: formatAud(
        Math.max(10, Math.round((loanAmount * (policy.rateLockFeePct / 100)) / 10) * 10)
      ),
      todayDate: fmt(now),
      dueDate21d: fmt(new Date(now.getTime() + 21 * 86400000)),
      expiryDate90d: fmt(new Date(now.getTime() + 90 * 86400000)),
      loanAmountNum: loanAmount,
      propertyValueNum: propertyValue,
      interestRateNum: ratePct,
      loanTermYears: termYears,
      repaymentFrequency: freqLabel,
      repaymentType:
        property.repaymentType === 'interest_only'
          ? 'Interest Only'
          : 'Principal & Interest',
      purpose: 'Owner Occupier',
      annualPackageFeeAud: formatAud(annualPkgFee),
      stampDutyAud: formatAud(stampDutyVal),
      govRegFeesAud: formatAud(govRegVal),
      borrowerContributionAud: formatAud(borrowerContrib),
      lmiAud: formatAud(lmiVal),
      totalRepaymentsAud: formatAud(totalRepayments),
      totalInterestAud: formatAud(totalInterest),
      costPerDollar,
      repaymentPlus1PctAud: formatAud(repayPlus1),
      repaymentPlus2PctAud: formatAud(repayPlus2),
      offsetEligible,
      channel: activeDeal?.id === 'app-2' ? 'Accredited Broker' : 'Direct Digital',
    };
  }, [activeDeal, property, costs, activeProduct, policy]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REQUIRED_DOCUMENTS.filter((doc) => {
      if (categoryFilter !== 'All' && doc.category !== categoryFilter) return false;
      if (
        borrowerFilter !== 'All' &&
        !doc.appliesTo.includes('All') &&
        !doc.appliesTo.includes(borrowerFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        doc.id.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.whyNeeded.toLowerCase().includes(q) ||
        doc.complianceRef.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter, borrowerFilter]);

  const checkedCount = REQUIRED_DOCUMENTS.filter((d) => checkedIds[d.id]).length;
  const mandatoryCount = REQUIRED_DOCUMENTS.filter((d) => d.mandatory).length;
  const signedCount = SIGNABLE_DOCUMENTS.filter((s) => signedIds[s.id]).length;
  const mandatorySignDocs = SIGNABLE_DOCUMENTS.filter((s) => s.mandatoryForSettlement);
  const mandatorySignedCount = mandatorySignDocs.filter((s) => signedIds[s.id]).length;
  const signPackGroups: SignPackGroup[] = [
    'Formal Offer & Settlement',
    'Pre-Approval & Apply',
    'Post-Settlement & Close',
  ];
  const selectedTemplate =
    OUTBOUND_BANK_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
    OUTBOUND_BANK_TEMPLATES[0];
  const selectedSignDoc =
    SIGNABLE_DOCUMENTS.find((s) => s.id === selectedSignId) ??
    SIGNABLE_DOCUMENTS[0];

  const handleCopyAll = async () => {
    const ok = await copyMarkdownText(generateDocumentsMarkdown(liveCtx));
    onNotify(ok ? 'Documents & bank letters Markdown copied.' : 'Could not copy automatically.');
  };

  const handleDownloadAll = () => {
    downloadMarkdownFile('home-loan-documents.md', generateDocumentsMarkdown(liveCtx));
    onNotify('Downloaded home-loan-documents.md');
  };

  const handleCopyTemplate = async () => {
    const text = `Subject: ${selectedTemplate.subject(liveCtx)}\n\n${selectedTemplate.body(liveCtx)}`;
    const ok = await copyMarkdownText(text);
    onNotify(ok ? `Copied ${selectedTemplate.code} draft letter.` : 'Could not copy automatically.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Home Loan Documents &amp; Bank Letters
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Required borrower documents, outbound bank letters, and signable A4 loan contracts — synced live with your selected customer deal or calculator scenario.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadAll}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* Live Deal Selector (syncs Banker Pipeline & Customer Pre-Approval with PDFs) */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div className="text-xs min-w-0">
          <p className="font-semibold text-slate-900">
            Previewing Deal:{' '}
            <span className="font-mono text-brand-text">{liveCtx.referenceNumber}</span>
            <span className="text-slate-500 font-normal">
              {' '}· {liveCtx.borrowerName}
              {liveCtx.coBorrowerName ? ` & ${liveCtx.coBorrowerName}` : ''}
            </span>
          </p>
          <p className="text-[11px] text-slate-500 truncate mt-0.5">
            {liveCtx.propertyAddress} · {liveCtx.loanAmountAud} ({liveCtx.lvrPct}% LVR) · {liveCtx.productName}
          </p>
        </div>
        <select
          value={activeDeal?.id ?? ''}
          onChange={(e) => onSelectAppId(e.target.value || null)}
          aria-label="Select customer application for document preview"
          className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-lg shrink-0"
        >
          <option value="">Calculator Scenario ({property.suburb || property.state})</option>
          {applications.map((app) => (
            <option key={app.id} value={app.id}>
              {app.referenceNumber} · {app.applicantName} ({app.status})
            </option>
          ))}
        </select>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden" aria-label="Documents summary">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Required Docs Catalogue</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {REQUIRED_DOCUMENTS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{mandatoryCount} mandatory core items</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Checked Collected</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {checkedCount} / {REQUIRED_DOCUMENTS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Interactive checklist tracker</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Outbound Letters &amp; Sign Pack</p>
          <p className="mt-2 text-2xl font-bold text-brand-text tabular-nums">
            {OUTBOUND_BANK_TEMPLATES.length} / {SIGNABLE_DOCUMENTS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {signedCount} of {SIGNABLE_DOCUMENTS.length} sign files completed
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Loan Terms</p>
          <p className="mt-2 text-xl font-bold font-mono text-slate-900 tabular-nums">
            {liveCtx.loanAmountAud}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {liveCtx.productName} · {liveCtx.interestRatePct}%
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit print:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('required')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            activeTab === 'required' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          Required Documents ({REQUIRED_DOCUMENTS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('outbound')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            activeTab === 'outbound' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          Outbound Bank Letters ({OUTBOUND_BANK_TEMPLATES.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sign')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            activeTab === 'sign' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileSignature className="w-3.5 h-3.5" />
          Customer Sign Pack ({SIGNABLE_DOCUMENTS.length})
        </button>
      </div>

      {activeTab === 'required' && (
        <div className="space-y-4">
          {/* Filters */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search document, stage, or compliance rule (e.g. payslip, ILA, insurance, CDR)..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
              </div>
              <select
                value={borrowerFilter}
                onChange={(e) =>
                  setBorrowerFilter(e.target.value as (typeof BORROWER_DOC_FILTERS)[number])
                }
                aria-label="Filter by borrower type"
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
              >
                {BORROWER_DOC_FILTERS.map((b) => (
                  <option key={b} value={b}>
                    {b === 'All' ? 'All borrower types' : b}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...DOC_CATEGORIES] as Array<'All' | DocCategory>).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                      categoryFilter === cat
                        ? 'bg-brand text-brand-on border-brand'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                Showing {filteredDocs.length} of {REQUIRED_DOCUMENTS.length}
              </span>
            </div>
          </section>

          {/* Required Docs Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 pl-4 pr-2 w-10">Got</th>
                    <th className="py-3 px-3 min-w-[230px]">Document &amp; Purpose</th>
                    <th className="py-3 px-3 whitespace-nowrap">Category</th>
                    <th className="py-3 px-3 whitespace-nowrap">Stage</th>
                    <th className="py-3 px-3 min-w-[160px]">Accepted Format &amp; Validity</th>
                    <th className="py-3 px-3 whitespace-nowrap">Applies To</th>
                    <th className="py-3 px-4 whitespace-nowrap">Rule / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDocs.map((doc) => {
                    const checked = Boolean(checkedIds[doc.id]);
                    return (
                      <tr
                        key={doc.id}
                        className={`hover:bg-slate-50/70 align-top ${checked ? 'bg-emerald-50/20' : ''}`}
                      >
                        <td className="py-3 pl-4 pr-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setCheckedIds((prev) => ({ ...prev, [doc.id]: e.target.checked }))
                            }
                            aria-label={`Mark ${doc.title} collected`}
                            className="w-4 h-4 rounded border-slate-300 accent-emerald-700 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-mono text-[11px] text-slate-500">{doc.id}</div>
                          <div className={`font-semibold mt-0.5 ${checked ? 'text-emerald-900' : 'text-slate-900'}`}>
                            {doc.title}
                          </div>
                          <p className="text-slate-600 mt-0.5 leading-snug">{doc.whyNeeded}</p>
                        </td>
                        <td className="py-3 px-3 text-slate-700 whitespace-nowrap">{doc.category}</td>
                        <td className="py-3 px-3 font-medium text-slate-800 whitespace-nowrap">{doc.stageRequired}</td>
                        <td className="py-3 px-3 text-slate-600">
                          <div>{doc.acceptedFormat}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{doc.validity}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{doc.appliesTo.join(', ')}</td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className={`font-semibold ${doc.mandatory ? 'text-brand-text' : 'text-slate-600'}`}>
                            {doc.mandatory ? 'Mandatory' : 'Conditional'}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{doc.complianceRef}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'outbound' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start print:block">
          {/* Left: Template Picker */}
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden print:hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
              <p className="text-xs font-semibold text-slate-900">
                Bank → Customer Draft Letters ({OUTBOUND_BANK_TEMPLATES.length})
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Select any template to inspect live content &amp; compliance notices.
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {OUTBOUND_BANK_TEMPLATES.map((tpl) => {
                const active = tpl.id === selectedTemplate.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      active ? 'bg-red-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-brand-text">{tpl.code}</span>
                      <span className="text-slate-500">{tpl.stage} · {tpl.channel}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900 mt-1">{tpl.title}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right: Live Formatted Draft Letter Preview */}
          <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden print:border-0 print:rounded-none">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-start justify-between gap-3 bg-slate-50/50 print:hidden">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-brand-text">{selectedTemplate.code}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-medium text-slate-700">{selectedTemplate.channel}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500">{selectedTemplate.stage}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1">{selectedTemplate.title}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  <strong>Trigger:</strong> {selectedTemplate.trigger}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={handleCopyTemplate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Draft
                </button>
              </div>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 bg-amber-50/40 text-xs text-amber-900 print:hidden">
              <strong>Compliance Safeguards:</strong> {selectedTemplate.complianceNotes}
            </div>

            <div className="p-5 sm:p-6 bg-slate-100/80 print:bg-white print:p-0">
              <BankLetterPaper template={selectedTemplate} ctx={liveCtx} />
            </div>
          </section>
        </div>
      )}

      {activeTab === 'sign' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start print:block">
          {/* Left: Grouped CBA-Standard Offer & Execution Pack List */}
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden print:hidden">
            <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50/70 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Offer &amp; Execution Sign Pack ({SIGNABLE_DOCUMENTS.length})
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    NCCP s.17 Contract Schedule, UTC, Form 5, Key Facts &amp; Settlement Pack.
                  </p>
                </div>
                <span className="text-[11px] font-mono font-semibold text-emerald-700 whitespace-nowrap tabular-nums">
                  {signedCount}/{SIGNABLE_DOCUMENTS.length}
                </span>
              </div>

              {/* Mandatory Settlement Readiness Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-slate-600 font-medium">
                    Mandatory Settlement Pack
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    {mandatorySignedCount} / {mandatorySignDocs.length} signed
                  </span>
                </div>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all"
                    style={{
                      width: `${Math.round((mandatorySignedCount / mandatorySignDocs.length) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    const next: Record<string, boolean> = { ...signedIds };
                    mandatorySignDocs.forEach((d) => {
                      next[d.id] = true;
                    });
                    setSignedIds(next);
                    onNotify('All 6 mandatory settlement pack contracts marked signed (demo).');
                  }}
                  className="flex-1 py-1.5 px-2.5 text-[11px] font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer whitespace-nowrap"
                >
                  Sign Offer Pack (Demo)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSignedIds({ 'SIGN-02': true });
                    onNotify('Sign Pack reset to initial draft state.');
                  }}
                  className="py-1.5 px-2.5 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {signPackGroups.map((group) => {
                const items = SIGNABLE_DOCUMENTS.filter((d) => d.packGroup === group);
                return (
                  <div key={group}>
                    <div className="px-4 py-2 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-700">{group}</span>
                      <span className="text-slate-400 tabular-nums">{items.length}</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {items.map((doc) => {
                        const active = doc.id === selectedSignDoc.id;
                        const isSigned = Boolean(signedIds[doc.id]);
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => setSelectedSignId(doc.id)}
                            className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                              active ? 'bg-red-50/75' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                              <span className="font-mono font-semibold text-brand-text">
                                {doc.id} · {doc.pageCount}p
                              </span>
                              <span
                                className={
                                  isSigned
                                    ? 'font-semibold text-emerald-700'
                                    : doc.mandatoryForSettlement
                                    ? 'text-slate-700 font-medium'
                                    : 'text-slate-400'
                                }
                              >
                                {isSigned
                                  ? 'Signed'
                                  : doc.mandatoryForSettlement
                                  ? 'Required'
                                  : 'Conditional'}
                              </span>
                            </div>
                            <p
                              className={`text-xs font-semibold mt-1 leading-snug ${
                                active ? 'text-brand-text' : 'text-slate-900'
                              }`}
                            >
                              {doc.title}
                            </p>
                            <p className="text-[11px] font-mono text-slate-400 mt-0.5 truncate">
                              {doc.documentCode} · {doc.signingMethod}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right: Contract File Preview & Sign-Off Controls */}
          <section className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden print:border-0 print:rounded-none">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-start justify-between gap-3 bg-slate-50/50 print:hidden">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-brand-text">{selectedSignDoc.id}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-[11px] text-slate-600">{selectedSignDoc.fileName}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1">{selectedSignDoc.title}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  <strong>Signatories:</strong> {selectedSignDoc.signatories} · <strong>Method:</strong> {selectedSignDoc.signingMethod}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center p-0.5 bg-white border border-slate-300 rounded-lg text-[11px]">
                  <button
                    type="button"
                    onClick={() => setSignPreviewMode('esign')}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                      signPreviewMode === 'esign' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    e-Sign Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignPreviewMode('wetsign')}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                      signPreviewMode === 'wetsign' ? 'bg-brand text-brand-on' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Wet-Sign (Print)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyMarkdownText(selectedSignDoc.body(liveCtx));
                    onNotify(ok ? `Copied ${selectedSignDoc.fileName} draft.` : 'Could not copy.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover cursor-pointer whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Text
                </button>
              </div>
            </div>

            {signPreviewMode === 'wetsign' && (
              <div className="mx-5 mt-4 p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">Wet-Sign (Print &amp; Sign) Execution Mode Active — OB-12 / FEE-08 ($0)</p>
                  <span className="font-mono text-[11px] font-semibold text-amber-900">Return within 21 calendar days</span>
                </div>
                <p className="leading-relaxed">
                  Print single-sided on A4 paper and sign in <strong>black or blue wet ink</strong> before an{' '}
                  <strong>independent adult witness (18+)</strong> who prints their full name, address &amp; signature (Solicitor witness mandatory for Guarantor Deed <code>SIGN-05</code>). Do not use white-out; return all pages via the prepaid Express Post satchel or branch drop-off.
                </p>
              </div>
            )}

            <div className="p-5 sm:p-7 bg-slate-100/90 print:bg-white print:p-0">
              <BankSignDocumentPaper
                key={`${selectedSignDoc.id}-${liveCtx.referenceNumber}`}
                doc={selectedSignDoc}
                ctx={liveCtx}
                isSigned={Boolean(signedIds[selectedSignDoc.id])}
                onToggleSign={(name) => {
                  const next = !signedIds[selectedSignDoc.id];
                  setSignedIds((prev) => ({ ...prev, [selectedSignDoc.id]: next }));
                  onNotify(
                    next
                      ? `${selectedSignDoc.id} ${signPreviewMode === 'wetsign' ? 'logged as Wet-Signed & Witnessed' : 'electronically signed'} by ${name ?? liveCtx.borrowerName} (demo).`
                      : `${selectedSignDoc.id} reset to Awaiting Signature.`
                  );
                }}
              />
            </div>
          </section>
        </div>
      )}

      <div className="print:hidden">
        <DocumentRevisionPanel docKey="documents" onNotify={onNotify} />
      </div>
    </div>
  );
}
