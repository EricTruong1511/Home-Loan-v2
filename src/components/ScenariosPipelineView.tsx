import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Search,
  Trash2,
} from 'lucide-react';
import { formatAud } from '../lib/auHomeLoanMath';
import {
  ApplicationRecord,
  ApplicationStatus,
  SavedScenario,
} from '../types/loan';
import { ResilientImage } from './ResilientImage';

interface ScenariosPipelineViewProps {
  scenarios: SavedScenario[];
  applications: ApplicationRecord[];
  onLoadScenario: (scenario: SavedScenario) => void;
  onDeleteScenario: (id: string) => void;
  onUpdateApplicationStatus: (id: string, status: ApplicationStatus) => void;
  onStartNewApplication: () => void;
  onOpenDocuments: (appId: string) => void;
  onNotify?: (message: string) => void;
}

const STATUS_FLOW: ApplicationStatus[] = [
  'Draft',
  'Conditional Approval',
  'Valuation Ordered',
  'Formal Assessment',
  'Unconditional',
];

export function ScenariosPipelineView({
  scenarios,
  applications,
  onLoadScenario,
  onDeleteScenario,
  onUpdateApplicationStatus,
  onStartNewApplication,
  onOpenDocuments,
  onNotify,
}: ScenariosPipelineViewProps) {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'scenarios'>('pipeline');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(
    applications[0]?.id ?? null
  );
  const [bankerActionNotes, setBankerActionNotes] = useState<Record<string, string>>({});

  const slaQueues = [
    { queue: 'Purchase', days: '1–2 bus. days' },
    { queue: 'Refinance', days: '2–3 bus. days' },
    { queue: 'Home Guarantee', days: '2 bus. days' },
    { queue: 'Supporting Docs', days: '1 bus. day' },
    { queue: 'Splits / Refix', days: '1 bus. day' },
  ];

  const filteredApps = applications.filter((app) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      app.applicantName.toLowerCase().includes(q) ||
      app.referenceNumber.toLowerCase().includes(q) ||
      app.propertyAddress.toLowerCase().includes(q) ||
      app.productName.toLowerCase().includes(q)
    );
  });

  const selectedApp =
    applications.find((a) => a.id === selectedAppId) ?? filteredApps[0] ?? null;

  const totalPipelineVolume = applications.reduce((acc, a) => acc + a.loanAmount, 0);
  const unconditionalCount = applications.filter((a) => a.status === 'Unconditional').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Banker Worklist, PEXA Fulfillment & Saved Customer Scenarios
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Origination Pipeline & Scenarios
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('pipeline')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'pipeline'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Banker Pipeline ({applications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('scenarios')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'scenarios'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Saved Scenarios ({scenarios.length})
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'pipeline' ? (
        <div className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Active Pipeline Volume</p>
              <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
                {formatAud(totalPipelineVolume)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Across {applications.length} origination files
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Ready for PEXA Settlement</p>
              <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-brand-text">
                {unconditionalCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Unconditional approval issued</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">CDR Straight-Through Verified</p>
              <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
                {applications.filter((a) => a.cdrConnected).length} / {applications.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Open Banking income & expenses matched</p>
            </div>
          </div>

          {/* Live Queue SLA Turnaround Strip (NAB Broker Portal benchmark) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-900">
                Live Credit Queue SLAs (NAB Broker Benchmark)
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Current turnaround guide by queue once supporting documents &amp; 48h co-borrower consent are complete.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {slaQueues.map((q) => (
                <div
                  key={q.queue}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px]"
                >
                  <span className="text-slate-500">{q.queue}: </span>
                  <strong className="font-mono text-slate-900">{q.days}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Search Bar & Worklist Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reference, applicant, suburb, product..."
                  className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="button"
                onClick={onStartNewApplication}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap cursor-pointer"
              >
                New Application
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {filteredApps.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm font-medium text-slate-900">No matching applications</p>
                <p className="text-xs text-slate-500">
                  Clear your search filter or start a new application.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-3 px-5">Reference & Applicant</th>
                      <th className="py-3 px-4">Security Property</th>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4 text-right">Loan Amount</th>
                      <th className="py-3 px-4 text-right">LVR</th>
                      <th className="py-3 px-5">Stage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredApps.map((app) => {
                      const isSelected = selectedApp?.id === app.id;
                      return (
                        <tr
                          key={app.id}
                          onClick={() => setSelectedAppId(app.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-red-50/50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-900">
                              {app.applicantName}
                              {app.coApplicantName ? ` & ${app.coApplicantName}` : ''}
                            </p>
                            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                              {app.referenceNumber} · {app.createdAt}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 max-w-[220px] truncate">
                            {app.propertyAddress}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {app.productName}
                            <span className="text-xs text-slate-500 font-mono tabular-nums ml-1.5">
                              {app.interestRate.toFixed(2)}%
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {formatAud(app.loanAmount)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {app.lvr.toFixed(1)}%
                          </td>
                          <td className="py-3.5 px-5 whitespace-nowrap">
                            <span
                              className={`text-xs font-medium ${
                                app.status === 'Unconditional'
                                  ? 'text-emerald-800'
                                  : app.status === 'Conditional Approval'
                                  ? 'text-brand-text'
                                  : 'text-amber-800'
                              }`}
                            >
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Fulfillment & PEXA Settlement Detail Inspector */}
          {selectedApp && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-mono text-slate-500">{selectedApp.referenceNumber}</p>
                    <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                      Fulfillment Stage & PEXA Workspace
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-brand-text">
                    Current Stage: {selectedApp.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-600 mb-2">
                    Progress Application Workflow Stage
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {STATUS_FLOW.map((st) => {
                      const active = selectedApp.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateApplicationStatus(selectedApp.id, st)}
                          className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'bg-brand text-brand-on border-brand'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      PEXA Settlement Workspace
                    </p>
                    <p className="font-mono tabular-nums text-slate-900 font-medium">
                      PEXA-{selectedApp.state}-994218
                    </p>
                    <p className="text-xs text-slate-500">
                      {selectedApp.status === 'Unconditional'
                        ? 'Loan docs signed · Settlement booked T+14 days'
                        : 'Awaiting unconditional credit sign-off to invite conveyancer'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      Credit & Valuation Summary
                    </p>
                    <p className="font-mono tabular-nums text-slate-900 font-medium">
                      AVM {formatAud(selectedApp.avmEstimate)} ({selectedApp.avmConfidence})
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Max Borrowing Power: {formatAud(selectedApp.borrowingPower)}
                    </p>
                  </div>
                </div>

                {/* 1-Click Banker Follow-Up Actions */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const msg = `48h digital consent SMS queued for ${selectedApp.applicantName} (auto-expires if unsigned).`;
                        setBankerActionNotes((prev) => ({
                          ...prev,
                          [selectedApp.id]: msg,
                        }));
                        onNotify?.(msg);
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Send 48h Consent SMS
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const msg = `Missing documents reminder emailed for ${selectedApp.referenceNumber} (1 bus. day review SLA).`;
                        setBankerActionNotes((prev) => ({
                          ...prev,
                          [selectedApp.id]: msg,
                        }));
                        onNotify?.(msg);
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Request Missing Docs
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDocuments(selectedApp.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <FileCheck2 className="w-3.5 h-3.5 text-brand-text" />
                      Letters &amp; Sign Pack
                    </button>
                  </div>
                  {bankerActionNotes[selectedApp.id] && (
                    <p className="text-[11px] font-medium text-emerald-800">
                      {bankerActionNotes[selectedApp.id]}
                    </p>
                  )}
                </div>
              </div>

              {/* APRA / ASIC Decision Audit Trail */}
              <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
                  APRA / ASIC Compliance Audit Trail
                </h2>
                <ul className="space-y-3 text-xs">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900">
                        NCCP Responsible Lending Assessment Logged
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Serviceability tested with APRA buffer and HEM floor benchmark.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900">
                        {selectedApp.cdrConnected
                          ? `CDR Open Banking Verified (${selectedApp.cdrBankName})`
                          : 'Manual Income & Expense Verification Queued'}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Consent ID recorded under Consumer Data Right rules.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900">
                        {selectedApp.idVerified
                          ? 'AML/CTF & DVS Identity Check Passed'
                          : 'AML/CTF Identity Verification Pending'}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Target Market Determination (TMD) confirmed for {selectedApp.productName}.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Saved Scenarios Grid */
        <div>
          {scenarios.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900">No saved scenarios yet</p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Save any borrowing capacity and purchase calculation from the Borrowing Power view to compare properties side-by-side.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {scenarios.map((sc) => (
                <div
                  key={sc.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="h-36 w-full bg-slate-100 relative">
                    <ResilientImage
                      src={sc.imageUrl}
                      alt={sc.label}
                      title={sc.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        {sc.property.state} · {sc.createdAt} · {sc.snapshot.productName}
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 mt-1">{sc.label}</h3>

                      <dl className="mt-4 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Property Value</dt>
                          <dd className="font-mono tabular-nums font-medium text-slate-900">
                            {formatAud(sc.property.propertyValue)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Loan Amount / LVR</dt>
                          <dd className="font-mono tabular-nums font-medium text-slate-900">
                            {formatAud(sc.snapshot.loanAmount)} ({sc.snapshot.lvr.toFixed(1)}%)
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-slate-500">Stamp Duty</dt>
                          <dd className="font-mono tabular-nums text-slate-700">
                            {formatAud(sc.snapshot.stampDuty)}
                          </dd>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-slate-100">
                          <dt className="text-slate-600 font-medium">Est. Monthly</dt>
                          <dd className="font-mono tabular-nums font-semibold text-brand-text">
                            {formatAud(sc.snapshot.monthlyRepayment)} ({sc.snapshot.interestRate.toFixed(2)}%)
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onLoadScenario(sc)}
                        className="flex-1 py-2 px-3 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
                      >
                        Load Scenario
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScenario(sc.id)}
                        aria-label={`Delete ${sc.label}`}
                        className="p-2 text-slate-400 hover:text-red-700 border border-slate-200 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
