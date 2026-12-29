import { ArrowLeft, ListChecks, Lock } from 'lucide-react';
import { formatAud } from '../../lib/auHomeLoanMath';

interface JourneyStage6CloseProps {
  dischargeFeeAud: number;
  dischargeDaysElapsed: number;
  hasFixedSplit: boolean;
  indicativeBreakCost: number;
  onBack: () => void;
  onOpenPipeline: () => void;
  onOpenCapabilities?: () => void;
}

export function JourneyStage6Close({
  dischargeFeeAud,
  dischargeDaysElapsed,
  hasFixedSplit,
  indicativeBreakCost,
  onBack,
  onOpenPipeline,
  onOpenCapabilities,
}: JourneyStage6CloseProps) {
  return (
    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 space-y-5">
      <div className="max-w-2xl space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Lock className="w-5 h-5 text-slate-500" />
          <h2 className="text-lg font-semibold text-slate-900">
            Close — Discharge &amp; Payout
          </h2>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded border border-slate-300 bg-white text-slate-600 whitespace-nowrap">
            Out of initial scope
          </span>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Full payout, outgoing refinance discharge, and title release sit under the future{' '}
          <strong className="text-slate-800">Home Loan Portfolio Space</strong> and are intentionally out of scope for the initial origination release.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
          <p className="text-xs font-semibold text-slate-800">Discharge Request · 10-Day SLA</p>
          <p className="text-xs text-slate-500">
            Standard discharge fee:{' '}
            <strong className="font-mono text-slate-900">{formatAud(dischargeFeeAud)}</strong>. Target turnaround: <strong>10 business days</strong> (currently Day {dischargeDaysElapsed} of 10).
          </p>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full"
              style={{ width: `${Math.min(100, (dischargeDaysElapsed / 10) * 100)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400">
            Note: state cooling-off applies to property purchase contracts, not executed loan contracts.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-800">Final Payout &amp; Break Cost</p>
          <p className="text-xs text-slate-500 mt-1">
            {hasFixedSplit
              ? `Indicative break cost if rates fell 0.50% (18 mo left): ${formatAud(indicativeBreakCost)}.`
              : 'Variable split has $0 fixed-rate break cost; accrued interest applies.'}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-800">Mortgage Release</p>
          <p className="text-xs text-slate-500 mt-1">Lodge release of security and archive 7-year records.</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Manage
        </button>
        <button
          type="button"
          onClick={onOpenPipeline}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
        >
          Open Pipeline
        </button>
        {onOpenCapabilities && (
          <button
            type="button"
            onClick={onOpenCapabilities}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
          >
            <ListChecks className="w-3.5 h-3.5" />
            Open Capability List
          </button>
        )}
      </div>
    </div>
  );
}
