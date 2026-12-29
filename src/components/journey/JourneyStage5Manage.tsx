import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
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
export type NameChangeReason =
  | 'Marriage (BDM Cert)'
  | 'Divorce / Birth Name'
  | 'Registered Change of Name (BDM)'
  | 'DFV / Safety (Safe Mode)';
export type NameChangeScope = 'bank_only' | 'bank_and_title';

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
  dfvSafeMode: boolean;
  buildStagesDone: Record<string, boolean>;
  onPrimaryNameChange: (name: string) => void;
  onEnableDfvSafeMode?: () => void;
  onRedrawAmountChange: (val: number) => void;
  onRedrawNoticeChange: (notice: string | null) => void;
  onRefixChoiceChange: (opt: RefixOption) => void;
  onCoBorrowerConsentChange: (state: CoBorrowerConsentState) => void;
  onBuildStageToggle: (id: string, checked: boolean) => void;
  onLogEvent: (code: string, message: string) => void;
  onSendManageNotification?: (title: string, preview: string) => void;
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
  dfvSafeMode,
  buildStagesDone,
  onPrimaryNameChange,
  onEnableDfvSafeMode,
  onRedrawAmountChange,
  onRedrawNoticeChange,
  onRefixChoiceChange,
  onCoBorrowerConsentChange,
  onBuildStageToggle,
  onLogEvent,
  onSendManageNotification,
  onNotify,
  onBack,
  onNext,
}: JourneyStage5ManageProps) {
  const [nameReason, setNameReason] = useState<NameChangeReason>('Marriage (BDM Cert)');
  const [newLegalName, setNewLegalName] = useState('');
  const [nameScope, setNameScope] = useState<NameChangeScope>('bank_only');
  const [bdmCertVerified, setBdmCertVerified] = useState(false);
  const [dvsVoiPassed, setDvsVoiPassed] = useState(false);
  const [nameChangeStatus, setNameChangeStatus] = useState<string | null>(null);

  const drawnPct = BUILD_STAGES.reduce(
    (sum, s) => sum + (buildStagesDone[s.id] ? s.pct : 0),
    0
  );
  const drawnAmt = Math.round((loanAmountRequired * drawnPct) / 100);

  const isDfvNameChange = dfvSafeMode || nameReason === 'DFV / Safety (Safe Mode)';

  const handleSubmitNameChange = () => {
    const trimmed = newLegalName.trim();
    if (!trimmed || trimmed.toLowerCase() === primaryName.trim().toLowerCase()) {
      setNameChangeStatus('Enter a new legal name that differs from the current name on file.');
      return;
    }
    if (!bdmCertVerified || !dvsVoiPassed) {
      setNameChangeStatus(
        'Verify official Australian BDM certificate (DOC-25) and DVS / ARNECC biometric VOI first.'
      );
      return;
    }

    const previousName = primaryName;
    onPrimaryNameChange(trimmed);
    if (nameReason === 'DFV / Safety (Safe Mode)' && !dfvSafeMode) {
      onEnableDfvSafeMode?.();
    }

    const scopeSummary =
      nameScope === 'bank_and_title'
        ? 'Bank Profile, Offset, Equifax CCR + PEXA Change of Name on Title & Consent of Mortgagee queued (5–10 bus. days · $0 bank fee + state Land Registry pass-through)'
        : 'Bank Profile, Loan Statements, 100% Offset & Equifax CCR updated ($0 fee · 1–2 bus. days; Land Title remains unchanged until sale/refinance)';

    const privacyNote = isDfvNameChange
      ? ' DFV Safe Mode active: zero alert sent to co-borrower (REG-12).'
      : ' Individual legal name update does not require co-borrower consent.';

    setNameChangeStatus(
      `Legal name updated: ${previousName} → ${trimmed} (${nameReason}). ${scopeSummary}.${privacyNote} Executed SIGN-11 & issued OB-11.`
    );
    onLogEvent(
      'AV.12',
      `Legal name change verified (${previousName} → ${trimmed}, ${nameReason}, ${
        nameScope === 'bank_and_title' ? 'Bank + PEXA Title' : 'Bank Only'
      }) · DOC-25 / SIGN-11 / OB-11 · APP 13 / REG-15 / REG-19.`
    );
    onSendManageNotification?.(
      'OB-11 · Legal Name Change Confirmed',
      `Hi ${trimmed}, your Eric Home legal name update (${nameReason}) is confirmed ($0 bank admin fee). ${
        nameScope === 'bank_and_title'
          ? 'PEXA Title Change of Name dealing & Consent of Mortgagee queued.'
          : 'Core loan, offset & CCR records synced.'
      }${isDfvNameChange ? ' [DFV Safe Mode — private channel only]' : ''}`
    );
    onNotify?.(`Change of Name applied for ${trimmed} (SIGN-11 / OB-11).`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-text" />
              <h2 className="text-lg font-semibold text-slate-900">
                Manage — Home Loan Portfolio Space
              </h2>
              <span className="text-[11px] font-medium text-amber-800 whitespace-nowrap">
                · Experience preview · Core servicing roadmap
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Post-settlement customer self-serve layer: redraw, refix, 48h co-borrower consent,
              construction drawdowns, and Australian legal Change of Name (APP 13 / PEXA).
            </p>
          </div>
          <div className="text-left sm:text-right text-xs tabular-nums shrink-0">
            <p className="text-slate-500">
              {drawdownExecuted ? `Active Loan · ${drawdownRef}` : 'Indicative Settled View'} ·{' '}
              <span className="font-medium text-slate-800">{primaryName}</span>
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

        {/* Interactive Customer Self-Serve Hub */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Self-Serve Redraw Preview ($500 min, variable only) */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">Self-Serve Redraw ($500 Min)</p>
              <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                $18,400 avail.
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Variable splits only (≥1 repayment ahead, <strong>$500 min</strong>). Redraw is
              blocked during fixed-rate terms.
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
                    onRedrawNoticeChange(
                      `Redraw of ${formatAud(redrawAmount)} queued (CoP check passed).`
                    );
                    onLogEvent('M.1', `Self-serve redraw requested for ${formatAud(redrawAmount)}.`);
                  }
                }}
                className="px-3 py-1.5 font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover cursor-pointer"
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
              Choose where a maturing fixed split rolls next — variable (with offset) or a new fixed
              term.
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
                    ? 'text-brand-text'
                    : 'text-amber-700'
                }`}
              >
                {coBorrowerConsent}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Joint borrowers ({primaryName} &amp; {coApplicantName || 'Co-borrower'}) receive SMS
              and have <strong>48 hours</strong> to approve loan variations (splits, refix,
              discharge) or the request expires.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onCoBorrowerConsentChange('SMS Sent (48h)');
                  onNotify?.('48-hour digital consent SMS sent to all joint borrowers.');
                }}
                className="px-2.5 py-1.5 font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover cursor-pointer"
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
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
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

          {/* Australian Legal Change of Name (APP 13 · BDM · DVS/VOI · Optional PEXA Land Title) */}
          <div className="lg:col-span-2 border border-slate-200 rounded-xl p-4 space-y-3.5 text-xs bg-slate-50/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-brand-text shrink-0" />
                <p className="font-semibold text-slate-900">
                  Change of Name on Home Loan (AU Legal &amp; Title Flow)
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-600">
                $0 Bank Admin Fee · DOC-25 · SIGN-11 · OB-11 · APP 13
              </span>
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              Standard Australian borrower name change after marriage, divorce, or BDM Deed Poll.
              Individual profile updates do <strong>not</strong> require co-borrower approval and
              fully respect <strong>DFV Safe Mode (REG-12)</strong>. Note: ceremonial
              church/celebrant marriage certificates are not accepted — an official State/Territory
              BDM certificate is required.
            </p>

            {/* Reason Selector */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'Marriage (BDM Cert)',
                  'Divorce / Birth Name',
                  'Registered Change of Name (BDM)',
                  'DFV / Safety (Safe Mode)',
                ] as const
              ).map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => {
                    setNameReason(reason);
                    setNameChangeStatus(null);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border font-medium cursor-pointer transition-colors ${
                    nameReason === reason
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            {/* Name Inputs & Scope Election */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2 bg-white border border-slate-200 rounded-lg p-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Current Legal Name
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={primaryName}
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      New Legal Name
                    </label>
                    <input
                      type="text"
                      value={newLegalName}
                      onChange={(e) => {
                        setNewLegalName(e.target.value);
                        setNameChangeStatus(null);
                      }}
                      placeholder="e.g. Liam Mitchell-Chen"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>

                {/* Evidence & DVS Checkpoints */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer text-[11px] ${
                      bdmCertVerified
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={bdmCertVerified}
                      onChange={(e) => {
                        setBdmCertVerified(e.target.checked);
                        setNameChangeStatus(null);
                      }}
                      className="accent-emerald-700"
                    />
                    <span>1. Official AU BDM Cert / Divorce Order (DOC-25)</span>
                  </label>

                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border cursor-pointer text-[11px] ${
                      dvsVoiPassed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={dvsVoiPassed}
                      onChange={(e) => {
                        setDvsVoiPassed(e.target.checked);
                        setNameChangeStatus(null);
                      }}
                      className="accent-emerald-700"
                    />
                    <span>2. DVS + ARNECC Biometric VOI (AV.1 / AV.13)</span>
                  </label>
                </div>
              </div>

              {/* Update Scope Selector */}
              <div className="space-y-2 bg-white border border-slate-200 rounded-lg p-3">
                <p className="text-[11px] font-semibold text-slate-700">
                  Update Scope (Bank Profile vs. Land Registry Title)
                </p>
                <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-700">
                  <input
                    type="radio"
                    name="name-change-scope"
                    checked={nameScope === 'bank_only'}
                    onChange={() => setNameScope('bank_only')}
                    className="mt-0.5 accent-brand"
                  />
                  <span>
                    <strong className="text-slate-900">
                      Bank Profile, Loan, Offset &amp; Equifax CCR Only ($0 · 1–2 bus. days)
                    </strong>
                    <br />
                    Standard choice — Certificate of Title can stay in previous name and be linked
                    at future sale, refinance, or discharge.
                  </span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-700">
                  <input
                    type="radio"
                    name="name-change-scope"
                    checked={nameScope === 'bank_and_title'}
                    onChange={() => setNameScope('bank_and_title')}
                    className="mt-0.5 accent-brand"
                  />
                  <span>
                    <strong className="text-slate-900">
                      Bank Profile + PEXA Land Title Dealing ($0 bank fee + state Land Registry
                      fee · 5–10 bus. days)
                    </strong>
                    <br />
                    Issues Consent of Mortgagee and lodges electronic <em>Change of Name on Title</em>{' '}
                    via PEXA (REG-19).
                  </span>
                </label>
              </div>
            </div>

            {isDfvNameChange && (
              <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>DFV Safe Mode Guardrail (REG-12):</strong> Shared portal alerts and
                  co-borrower notifications are suppressed. Name change confirmation (OB-11) routes
                  strictly to your nominated safe channel via Customer Care.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleSubmitNameChange}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Apply Change of Name (SIGN-11)
              </button>
              <span className="text-[11px] text-slate-500">
                Logs CO.11 7-yr audit · Syncs Equifax CCR · Generates OB-11 letter
              </span>
            </div>

            {nameChangeStatus && (
              <p
                className={`text-[11px] font-medium leading-relaxed ${
                  nameChangeStatus.startsWith('Legal name updated')
                    ? 'text-emerald-800'
                    : 'text-amber-800'
                }`}
              >
                {nameChangeStatus}
              </p>
            )}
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

