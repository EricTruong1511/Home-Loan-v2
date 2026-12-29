import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  formatAud,
  formatMonthsToYearsMonths,
  runRepaymentSimulation,
} from '../lib/auHomeLoanMath';
import {
  CalculatedProduct,
  PropertyScenario,
  RepaymentFrequency,
} from '../types/loan';

interface OffsetSimulatorViewProps {
  property: PropertyScenario;
  loanAmount: number;
  activeProduct: CalculatedProduct;
  onPropertyChange: (next: Partial<PropertyScenario>) => void;
  onStartPreApproval: () => void;
}

export function OffsetSimulatorView({
  property,
  loanAmount,
  activeProduct,
  onPropertyChange,
  onStartPreApproval,
}: OffsetSimulatorViewProps) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const [scheduleGranularity, setScheduleGranularity] = useState<'milestone' | 'all'>('milestone');

  const sim = runRepaymentSimulation(
    loanAmount,
    activeProduct.interestRate,
    property.loanTermYears,
    activeProduct.hasOffset ? property.offsetBalance : 0,
    property.extraMonthlyRepayment,
    property.frequency
  );

  // SVG Chart Geometry
  const chartW = 760;
  const chartH = 290;
  const padL = 68;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxYear = Math.max(1, property.loanTermYears);
  const maxBalance = Math.max(100000, loanAmount);

  const xForYear = (yr: number) => padL + (yr / maxYear) * plotW;
  const yForBalance = (bal: number) => padT + plotH - (bal / maxBalance) * plotH;

  const standardPath = sim.yearlySchedule
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xForYear(pt.year).toFixed(1)} ${yForBalance(pt.standardBalance).toFixed(1)}`)
    .join(' ');

  const acceleratedPath = sim.yearlySchedule
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xForYear(pt.year).toFixed(1)} ${yForBalance(pt.acceleratedBalance).toFixed(1)}`)
    .join(' ');

  const acceleratedArea = `${acceleratedPath} L ${xForYear(maxYear).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xForYear(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const activePoint =
    hoveredYear !== null
      ? sim.yearlySchedule.find((p) => p.year === hoveredYear) ?? sim.yearlySchedule[Math.floor(sim.yearlySchedule.length / 2)]
      : sim.yearlySchedule[Math.min(10, sim.yearlySchedule.length - 1)];

  const displayedSchedule = sim.yearlySchedule.filter((row) => {
    if (row.year === 0) return false;
    if (scheduleGranularity === 'all') return true;
    return row.year === 1 || row.year % 5 === 0 || row.year === property.loanTermYears;
  });

  const frequencyLabel =
    property.frequency === 'monthly'
      ? 'Monthly'
      : property.frequency === 'fortnightly'
      ? 'Fortnightly'
      : 'Weekly';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500 tabular-nums">
            {activeProduct.name} · {activeProduct.interestRate.toFixed(2)}% p.a. · {formatAud(loanAmount)} over {property.loanTermYears} years
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Offset & Repayment Simulator
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              onPropertyChange({
                offsetBalance: 0,
                extraMonthlyRepayment: 0,
                frequency: 'monthly',
              })
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Boosts
          </button>
          <button
            type="button"
            onClick={onStartPreApproval}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Pre-Approval
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4-Column Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Minimum {frequencyLabel} Repayment</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900">
            {formatAud(sim.periodicRepayment)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {property.frequency === 'fortnightly'
              ? '26 half-monthly payments / yr (13 mo equiv.)'
              : property.frequency === 'weekly'
              ? '52 quarter-monthly payments / yr'
              : '12 monthly instalments / yr'}
          </p>
        </div>

        <div className="bg-white border border-[#E2E6EC] rounded-lg p-5">
          <p className="text-xs font-medium text-[#667085]">Total Interest Saved</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-[#26890D]">
            {formatAud(sim.interestSaved)}
          </p>
          <p className="mt-1.5 text-xs text-[#667085] tabular-nums">
            Total interest drops to {formatAud(sim.acceleratedTotalInterest)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Time Saved Off Loan</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900">
            {formatMonthsToYearsMonths(sim.monthsSaved)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Paid off in {sim.acceleratedPayoffYears} years (vs {sim.standardPayoffYears} yrs)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Standard Total Interest</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-700">
            {formatAud(sim.standardTotalInterest)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Without offset or extra payments
          </p>
        </div>
      </div>

      {/* Controls + Amortization Curve */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Panel */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Acceleration Controls</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Model Australian 100% offset balances, fortnightly frequency, and extra monthly repayments.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Repayment Frequency
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'monthly', label: 'Monthly' },
                  { id: 'fortnightly', label: 'Fortnightly' },
                  { id: 'weekly', label: 'Weekly' },
                ] as { id: RepaymentFrequency; label: string }[]
              ).map((freq) => (
                <button
                  key={freq.id}
                  type="button"
                  onClick={() => onPropertyChange({ frequency: freq.id })}
                  className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    property.frequency === freq.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {freq.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="offset-slider" className="text-xs font-medium text-slate-700">
                100% Offset Account Balance
              </label>
              <span className="text-sm font-semibold font-mono tabular-nums text-brand-text">
                {activeProduct.hasOffset ? formatAud(property.offsetBalance) : 'Not eligible'}
              </span>
            </div>
            <input
              id="offset-slider"
              type="range"
              min={0}
              max={Math.min(350000, Math.round(loanAmount * 0.6))}
              step={5000}
              disabled={!activeProduct.hasOffset}
              value={activeProduct.hasOffset ? property.offsetBalance : 0}
              onChange={(e) => onPropertyChange({ offsetBalance: Number(e.target.value) })}
              className="w-full disabled:opacity-40"
            />
            {!activeProduct.hasOffset ? (
              <div className="flex items-center justify-between text-xs text-amber-800 pt-1">
                <span>{activeProduct.name} excludes offset.</span>
                <button
                  type="button"
                  onClick={() => onPropertyChange({ selectedProductId: 'var-offset' })}
                  className="underline font-medium hover:text-amber-950 cursor-pointer"
                >
                  Switch to Offset Plus
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                Every $1 held in offset reduces daily interest calculated at {activeProduct.interestRate.toFixed(2)}% p.a.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="extra-repayment-slider" className="text-xs font-medium text-slate-700">
                Extra Monthly Repayment
              </label>
              <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                +{formatAud(property.extraMonthlyRepayment)}/mo
              </span>
            </div>
            <input
              id="extra-repayment-slider"
              type="range"
              min={0}
              max={3000}
              step={50}
              value={property.extraMonthlyRepayment}
              onChange={(e) =>
                onPropertyChange({ extraMonthlyRepayment: Number(e.target.value) })
              }
              className="w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
              <span>$0</span>
              <span>$1,500</span>
              <span>$3,000</span>
            </div>
          </div>

          {activePoint && (
            <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
              <p className="font-semibold text-slate-900">
                Year {activePoint.year} Snapshot (Hover chart to inspect)
              </p>
              <div className="flex justify-between">
                <span className="text-slate-600">Standard Remaining Balance</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formatAud(activePoint.standardBalance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">With Offset & Boosts</span>
                <span className="font-mono tabular-nums font-semibold text-brand-text">
                  {formatAud(activePoint.acceleratedBalance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Cumulative Interest Saved</span>
                <span className="font-mono tabular-nums text-[#26890D] font-semibold">
                  {formatAud(
                    Math.max(
                      0,
                      activePoint.standardCumulativeInterest - activePoint.acceleratedCumulativeInterest
                    )
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* SVG Amortization Chart */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Remaining Principal Trajectory
              </h2>
              <p className="text-xs text-slate-500">
                Standard minimum schedule compared with offset and extra repayment boosts
              </p>
            </div>
            <div className="flex items-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-0.5 bg-slate-400 inline-block border-t border-dashed border-slate-500" />
                Standard Schedule
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-slate-900">
                <span className="w-4 h-0.5 bg-brand inline-block" />
                Accelerated Schedule
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-auto min-w-[540px]"
              role="img"
              aria-label="Home loan balance payoff chart over loan term"
              onMouseLeave={() => setHoveredYear(null)}
            >
              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const val = maxBalance * ratio;
                const y = yForBalance(val);
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={y}
                      y2={y}
                      stroke="#E2E6EC"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#667085] text-[10px] font-mono"
                    >
                      {val === 0 ? '$0' : `$${Math.round(val / 1000)}k`}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Year Labels */}
              {sim.yearlySchedule
                .filter((p) => p.year === 0 || p.year % 5 === 0 || p.year === maxYear)
                .map((p) => (
                  <text
                    key={p.year}
                    x={xForYear(p.year)}
                    y={chartH - 10}
                    textAnchor="middle"
                    className="fill-[#667085] text-[10px] font-mono"
                  >
                    Yr {p.year}
                  </text>
                ))}

              {/* Shaded Area Under Accelerated Curve */}
              <path d={acceleratedArea} fill="var(--theme-brand)" fillOpacity="0.10" />

              {/* Standard Balance Curve */}
              <path
                d={standardPath}
                fill="none"
                stroke="#525D6C"
                strokeWidth="2"
                strokeDasharray="5 4"
              />

              {/* Accelerated Balance Curve */}
              <path d={acceleratedPath} fill="none" stroke="var(--theme-brand-text)" strokeWidth="2.5" />

              {/* Interactive Hover Targets */}
              {sim.yearlySchedule.map((pt) => {
                const x = xForYear(pt.year);
                const isActive = activePoint?.year === pt.year;
                return (
                  <g key={pt.year}>
                    {isActive && (
                      <>
                        <line
                          x1={x}
                          x2={x}
                          y1={padT}
                          y2={padT + plotH}
                          stroke="#DCE1E8"
                          strokeWidth="1"
                        />
                        <circle
                          cx={x}
                          cy={yForBalance(pt.standardBalance)}
                          r="4"
                          fill="var(--theme-ink)"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={x}
                          cy={yForBalance(pt.acceleratedBalance)}
                          r="5"
                          fill="var(--theme-brand-text)"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                      </>
                    )}
                    <rect
                      x={x - plotW / maxYear / 2}
                      y={padT}
                      width={Math.max(12, plotW / maxYear)}
                      height={plotH}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredYear(pt.year)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Yearly Amortization Ledger */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Amortization Schedule Ledger</h2>
            <p className="text-xs text-slate-500">
              Year-by-year principal reduction and cumulative interest comparison
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setScheduleGranularity('milestone')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                scheduleGranularity === 'milestone'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              5-Year Milestones
            </button>
            <button
              type="button"
              onClick={() => setScheduleGranularity('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                scheduleGranularity === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All {property.loanTermYears} Years
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Year</th>
                <th className="py-3 px-4 text-right">Standard Balance</th>
                <th className="py-3 px-4 text-right">Accelerated Balance</th>
                <th className="py-3 px-4 text-right">Principal Paid (Yr)</th>
                <th className="py-3 px-4 text-right">Interest Paid (Yr)</th>
                <th className="py-3 px-5 text-right">Cumulative Interest Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm font-mono tabular-nums">
              {displayedSchedule.map((row) => {
                const saved = Math.max(
                  0,
                  row.standardCumulativeInterest - row.acceleratedCumulativeInterest
                );
                return (
                  <tr key={row.year} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-sans font-medium text-slate-900">
                      Year {row.year}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      {formatAud(row.standardBalance)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {formatAud(row.acceleratedBalance)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700">
                      {formatAud(row.annualPrincipalPaid)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700">
                      {formatAud(row.annualInterestPaid)}
                    </td>
                    <td className="py-3 px-5 text-right font-medium text-brand-text">
                      {formatAud(saved)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
