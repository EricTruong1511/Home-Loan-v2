import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { ExperienceCapability } from '../../data/capabilityData';
import { formatAud } from '../../lib/auHomeLoanMath';

const BUILD_STAGES = [
  { id: 'slab', label: 'Slab Down', pct: 15 },
  { id: 'frame', label: 'Frame', pct: 20 },
  { id: 'lockup', label: 'Lock-up', pct: 25 },
  { id: 'fixing', label: 'Fixing', pct: 25 },
  { id: 'completion', label: 'Completion', pct: 15 },
];

export type RefixOption = 'Variable' | '1yr Fixed' | '2yr Fixed' | '3yr Fixed' | '5yr Fixed';
export type CoBorrowerConsentState = 'Idle' | 'SMS Sent (48h)' | 'Approved' | 'Expired';

interface JourneyStage5ManageProps {
  drawdownExecuted: boolean;
  drawdownRef: string | null;
  loanAmountRequired: number;
  blendedSplitRate: number;
  splitCount: number;
  combinedSplitMonthly: number;
  manageExperiences: ExperienceCapability[];
  redrawAmount: number;
  redrawNotice: string | null;
  refixChoice: RefixOption;
  coBorrowerConsent: CoBorrowerConsentState;
  primaryName: string;
  coApplicantName: string;
  buildStagesDone: Record<string, boolean>;
  onRedrawAmountChange: (val: number) => void;
  onRedrawNoticeChange: (notice: string | null) => void;
  onRefixChoiceChange: (opt: RefixOption) => void;
  onCoBorrowerConsentChange: (state: CoBorrowerConsentState) => void;
  onBuildStageToggle: (id: string, checked: boolean) => void;
  onLogEvent: (code: string, message: string) => void;
  onNotify?: (message: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function JourneyStage5Manage({
  drawdownExecuted,
  drawdownRef,
  loanAmountRequired,
  blendedSplitRate,
  splitCount,
  combinedSplitMonthly,
  manageExperiences,
  redrawAmount,
  redrawNotice,
  refixChoice,
  coBorrowerConsent,
  primaryName,
  coApplicantName,
  buildStagesDone,
  onRedrawAmountChange,
  onRedrawNoticeChange,
  onRefixChoiceChange,
  onCoBorrowerConsentChange,
  onBuildStageToggle,
  onLogEvent,
  onNotify,
  onBack,
  onNext,
}: JourneyStage5ManageProps) {
  const drawnPct = BUILD_STAGES.reduce(
    (sum, s) => sum + (buildStagesDone[s.id] ? s.pct : 0),
    0
  );
  const drawnAmt = Math.round((loanAmountRequired * drawnPct) / 100);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C80000]" />
              <h2 className="text-lg font-semibold text-slate-900">
                Manage — Home Loan Portfolio Space
              </h2>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-800 whitespace-nowrap">
                Experience preview · Core out of scope
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Future customer experience layer after settlement. Core servicing workflows sit outside initial origination scope.
            </p>
          </div>
          <div className="text-left sm:text-right text-xs tabular-nums shrink-0">
            <p className="text-slate-500">
              {drawdownExecuted ? `Active Loan · ${drawdownRef}` : 'Indicative Settled View'}
            </p>
            <p className="text-base font-semibold font-mono text-slate-900 mt-0.5">
              {formatAud(loanAmountRequired)} · {blendedSplitRate.toFixed(2)}% p.a.
            </p>
            <p className="text-[11px] text-slate-500">
              {splitCount} split(s) · {formatAud(combinedSplitMonthly)}/mo
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {manageExperiences.map((item) => (
            <div
              key={item.id}
              className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-1.5"
            >
              <p className="text-sm font-semibold text-slate-900">{item.name}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{item.shortNote}</p>
            </div>
          ))}
        </div>

        {/* Interactive NAB-Benchmark Customer Self-Serve Hub */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Self-Serve Redraw Preview ($500 min, variable only) */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">Self-Serve Redraw (NAB Rule)</p>
              <span className="font-mono text-emerald-700 font-semibold">$18,400 avail.</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Variable splits only (≥1 repayment ahead, <strong>$500 min</strong>). Redraw is blocked during fixed-rate terms.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={18400}
                step={250}
                value={redrawAmount}
                onChange={(e) => {
                  onRedrawAmountChange(Math.max(0, Number(e.target.value)));
                  onRedrawNoticeChange(null);
                }}
                aria-label="Redraw amount"
                className="w-32 px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg bg-white text-slate-900"
              />
              <button
                type="button"
                onClick={() => {
                  if (redrawAmount < 500) {
                    onRedrawNoticeChange('Minimum online redraw is $500 per transaction.');
                  } else if (redrawAmount > 18400) {
                    onRedrawNoticeChange('Amount exceeds available extra repayments ($18,400).');
                  } else {
                    onRedrawNoticeChange(`Redraw of ${formatAud(redrawAmount)} queued (CoP check passed).`);
                    onLogEvent('M.1', `Self-serve redraw requested for ${formatAud(redrawAmount)}.`);
                  }
                }}
                className="px-3 py-1.5 font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] cursor-pointer"
              >
                Preview Redraw
              </button>
            </div>
            {redrawNotice && (
              <p
                className={`text-[11px] font-medium ${
                  redrawAmount < 500 || redrawAmount > 18400 ? 'text-amber-800' : 'text-emerald-800'
                }`}
              >
                {redrawNotice}
              </p>
            )}
          </div>

          {/* 1-Click Fixed-Rate Refix / Rollover */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">Fixed-Term Expiry &amp; 1-Click Refix</p>
              <span className="font-mono text-slate-500">1–5 yr options</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Choose where a maturing fixed split rolls next — variable (with offset) or a new fixed term.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(['Variable', '1yr Fixed', '2yr Fixed', '3yr Fixed', '5yr Fixed'] as const).map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onRefixChoiceChange(opt);
                      onLogEvent('M.3', `Customer selected rollover/refix option: ${opt}.`);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border font-medium cursor-pointer transition-colors ${
                      refixChoice === opt
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                )
              )}
            </div>
            <p className="text-[11px] text-slate-600">
              Selected: <strong>{refixChoice}</strong>
              {refixChoice === 'Variable'
                ? ' · 100% offset & redraw active'
                : ' · Offset paused during fixed term'}
            </p>
          </div>

          {/* Co-Borrower 48-Hour Digital Consent */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">Co-Borrower 48h Digital Consent</p>
              <span
                className={`font-semibold ${
                  coBorrowerConsent === 'Approved'
                    ? 'text-emerald-700'
                    : coBorrowerConsent === 'Expired'
                    ? 'text-[#C80000]'
                    : 'text-amber-700'
                }`}
              >
                {coBorrowerConsent}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Joint borrowers ({primaryName} &amp; {coApplicantName || 'Co-borrower'}) receive SMS and have <strong>48 hours</strong> to approve banker/app changes or the request expires.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onCoBorrowerConsentChange('SMS Sent (48h)');
                  onNotify?.('48-hour digital consent SMS sent to all joint borrowers.');
                }}
                className="px-2.5 py-1.5 font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] cursor-pointer"
              >
                Send SMS Request
              </button>
              <button
                type="button"
                onClick={() => {
                  onCoBorrowerConsentChange('Approved');
                  onLogEvent('CO.7', 'All co-borrowers digitally approved variation within 48h window.');
                }}
                className="px-2.5 py-1.5 font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 cursor-pointer"
              >
                Approve (All)
              </button>
              <button
                type="button"
                onClick={() => onCoBorrowerConsentChange('Expired')}
                className="px-2.5 py-1.5 font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Simulate 48h Expiry
              </button>
            </div>
          </div>

          {/* Construction Progress Payment Tracker */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">Construction Progress Payments</p>
              <span className="font-mono font-semibold text-slate-900">
                {drawnPct}% · {formatAud(drawnAmt)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Interest is charged only on funds actually drawn down to the builder.
            </p>
            <div className="flex flex-wrap gap-2">
              {BUILD_STAGES.map((s) => (
                <label
                  key={s.id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer text-[11px] ${
                    buildStagesDone[s.id]
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(buildStagesDone[s.id])}
                    onChange={(e) => onBuildStageToggle(s.id, e.target.checked)}
                    className="accent-emerald-700"
                  />
                  <span>
                    {s.label} ({s.pct}%)
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Setup &amp; Get
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            View Close Stage
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
