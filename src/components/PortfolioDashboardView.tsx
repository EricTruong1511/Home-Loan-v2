import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Clock,
  Database,
  FileClock,
  Lock,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ROLE_LABELS, useAuth, WorkspaceRole } from '../contexts/AuthContext';
import { formatAud } from '../lib/auHomeLoanMath';
import {
  CloudAuditEvent,
  CloudLoanApplication,
  CloudLoanStatus,
  CloudNotification,
  CloudUserRow,
  formatPreApprovalExpiry,
  listAllUsersForAdmin,
  listLoanApplicationsFromCloud,
  listSubcollectionEvents,
  listSubcollectionNotifications,
  seedSamplePortfolioOnce,
  updateLoanStatusInCloud,
  updateUserRoleAsAdmin,
} from '../lib/cloudStore';
import { PolicyConfig } from '../types/loan';

interface PortfolioDashboardViewProps {
  policy: PolicyConfig;
  refreshToken: number;
  onNotify: (msg: string) => void;
}

const STATUS_OPTIONS: CloudLoanStatus[] = [
  'Draft',
  'Submitted',
  'Conditional Approval',
  'Valuation Ordered',
  'Formal Assessment',
  'Unconditional',
  'Settled',
  'Declined',
  'Closed',
];

const ROLE_OPTIONS: WorkspaceRole[] = [
  'customer',
  'broker',
  'banker',
  'credit_officer',
  'settlements',
  'admin',
];

function isExpiringWithinDays(dateStr: string, days = 14): boolean {
  if (!dateStr) return false;
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) return false;
  const diffDays = (parsed - Date.now()) / (1000 * 60 * 60 * 24);
  return diffDays >= -1 && diffDays <= days;
}

function buildPreviewLoans(): CloudLoanApplication[] {
  const now = Date.now();
  const exp90 = formatPreApprovalExpiry(90);
  const expSoon = formatPreApprovalExpiry(9);
  return [
    {
      id: 'HL-2026-9001',
      ownerId: 'preview',
      referenceNumber: 'HL-2026-9001',
      status: 'Conditional Approval',
      channel: 'Broker',
      applicantName: 'Liam & Chloe Mitchell',
      employmentType: 'PAYG Full-Time',
      state: 'NSW',
      purpose: 'owner_occupier',
      isRefinance: false,
      isNewBuildOrBridging: false,
      useDepositScheme: false,
      isSingleParentScheme: false,
      propertyValue: 1450000,
      loanAmount: 1160000,
      grossAnnualIncome: 255000,
      lvr: 80.0,
      dtiRatio: 4.55,
      assessmentRatePct: 8.92,
      productName: 'Tailored Split Loan',
      interestRate: 5.92,
      rateLockActive: true,
      rateLockFee: 870,
      rateLockCertRef: 'RL-2026-4102',
      rateLockExpiresAt: exp90,
      preApprovalExpiresAt: exp90,
      borrowerCount: 2,
      notes: 'PAYG dual income. 90-day Rate Lock on 50% fixed split (lower-of locked vs. settlement rate; $870 rounded $10 deducted at drawdown).',
      createdAtMs: now - 86400000 * 4,
      updatedAtMs: now - 86400000 * 1,
    },
    {
      id: 'HL-2026-9002',
      ownerId: 'preview',
      referenceNumber: 'HL-2026-9002',
      status: 'Formal Assessment',
      channel: 'Direct',
      applicantName: 'Sarah Nguyen',
      employmentType: 'PAYG Full-Time',
      state: 'VIC',
      purpose: 'owner_occupier',
      isRefinance: false,
      isNewBuildOrBridging: false,
      useDepositScheme: true,
      isSingleParentScheme: true,
      propertyValue: 680000,
      loanAmount: 666400,
      grossAnnualIncome: 108000,
      lvr: 98.0,
      dtiRatio: 6.17,
      assessmentRatePct: 8.89,
      productName: 'Simply Variable',
      interestRate: 5.89,
      rateLockActive: false,
      rateLockFee: 0,
      rateLockCertRef: '',
      rateLockExpiresAt: '',
      preApprovalExpiresAt: expSoon,
      borrowerCount: 1,
      notes: '2% single-parent deposit scheme (LMI waived). DTI ≥ 6x — counted in OO 20% portfolio cap.',
      createdAtMs: now - 86400000 * 7,
      updatedAtMs: now - 86400000 * 2,
    },
    {
      id: 'HL-2026-9003',
      ownerId: 'preview',
      referenceNumber: 'HL-2026-9003',
      status: 'Unconditional',
      channel: 'Broker',
      applicantName: 'James & Tessa Patel',
      employmentType: 'Self-Employed (ABN)',
      state: 'QLD',
      purpose: 'owner_occupier',
      isRefinance: false,
      isNewBuildOrBridging: true,
      useDepositScheme: false,
      isSingleParentScheme: false,
      propertyValue: 1120000,
      loanAmount: 896000,
      grossAnnualIncome: 142000,
      lvr: 80.0,
      dtiRatio: 6.31,
      assessmentRatePct: 9.04,
      productName: 'Offset Plus Variable',
      interestRate: 6.04,
      rateLockActive: false,
      rateLockFee: 0,
      rateLockCertRef: '',
      rateLockExpiresAt: '',
      preApprovalExpiresAt: exp90,
      borrowerCount: 2,
      notes: 'Newly built dwelling — exempt from APRA DTI 20% cap. 2-year P&L, tax returns & NOA verified.',
      createdAtMs: now - 86400000 * 6,
      updatedAtMs: now - 86400000 * 2,
    },
    {
      id: 'HL-2026-9004',
      ownerId: 'preview',
      referenceNumber: 'HL-2026-9004',
      status: 'Settled',
      channel: 'Direct',
      applicantName: 'David OConnor',
      employmentType: 'PAYG Full-Time',
      state: 'WA',
      purpose: 'refinance',
      isRefinance: true,
      isNewBuildOrBridging: false,
      useDepositScheme: false,
      isSingleParentScheme: false,
      propertyValue: 820000,
      loanAmount: 540000,
      grossAnnualIncome: 145000,
      lvr: 65.9,
      dtiRatio: 3.72,
      assessmentRatePct: 6.89,
      productName: 'Simply Variable',
      interestRate: 5.89,
      rateLockActive: false,
      rateLockFee: 0,
      rateLockCertRef: '',
      rateLockExpiresAt: '',
      preApprovalExpiresAt: exp90,
      borrowerCount: 1,
      notes: 'FASTRefi settled using 1.0% streamline like-for-like refinance buffer (floor rate 5.75%).',
      createdAtMs: now - 86400000 * 10,
      updatedAtMs: now - 86400000 * 3,
    },
    {
      id: 'HL-2026-9005',
      ownerId: 'preview',
      referenceNumber: 'HL-2026-9005',
      status: 'Formal Assessment',
      channel: 'Broker',
      applicantName: 'Harcourt Family Trust',
      employmentType: 'Trust / Company',
      state: 'NSW',
      purpose: 'investor',
      isRefinance: false,
      isNewBuildOrBridging: false,
      useDepositScheme: false,
      isSingleParentScheme: false,
      propertyValue: 1600000,
      loanAmount: 1200000,
      grossAnnualIncome: 185000,
      lvr: 75.0,
      dtiRatio: 6.49,
      assessmentRatePct: 9.29,
      productName: 'Offset Plus Variable',
      interestRate: 6.29,
      rateLockActive: false,
      rateLockFee: 0,
      rateLockCertRef: '',
      rateLockExpiresAt: '',
      preApprovalExpiresAt: exp90,
      borrowerCount: 2,
      notes: 'Investor DTI ≥ 6x — counted in Investor 20% portfolio cap. Trust deed, ASIC extract & UBO verified.',
      createdAtMs: now - 86400000 * 5,
      updatedAtMs: now - 86400000 * 1,
    },
    {
      id: 'HL-2026-9006',
      ownerId: 'preview',
      referenceNumber: 'HL-2026-9006',
      status: 'Declined',
      channel: 'Broker',
      applicantName: 'Alex & Morgan Reed',
      employmentType: 'PAYG Part-Time',
      state: 'SA',
      purpose: 'investor',
      isRefinance: false,
      isNewBuildOrBridging: false,
      useDepositScheme: false,
      isSingleParentScheme: false,
      propertyValue: 960000,
      loanAmount: 840000,
      grossAnnualIncome: 95000,
      lvr: 87.5,
      dtiRatio: 8.84,
      assessmentRatePct: 9.54,
      productName: 'Offset Plus Variable',
      interestRate: 6.54,
      rateLockActive: false,
      rateLockFee: 0,
      rateLockCertRef: '',
      rateLockExpiresAt: '',
      preApprovalExpiresAt: '',
      borrowerCount: 2,
      notes: 'Declined — DTI > 8.0x hard cap. IDR/AFCA dispute notice issued (zero AML/SMR tipping-off).',
      createdAtMs: now - 86400000 * 8,
      updatedAtMs: now - 86400000 * 4,
    },
  ];
}

function buildPreviewEvents(loan: CloudLoanApplication): CloudAuditEvent[] {
  return [
    {
      id: `ev-${loan.id}-2`,
      ownerId: 'preview',
      actorUid: 'preview-system',
      actorName: 'Policy Engine',
      code: loan.status === 'Declined' ? 'REG-11' : 'CO.11',
      message: loan.notes,
      createdAtMs: loan.updatedAtMs,
    },
    {
      id: `ev-${loan.id}-1`,
      ownerId: 'preview',
      actorUid: 'preview-system',
      actorName: loan.channel,
      code: 'A.1',
      message: `Application ${loan.referenceNumber} captured (${loan.employmentType}, ${loan.state}, LVR ${loan.lvr.toFixed(1)}%).`,
      createdAtMs: loan.createdAtMs,
    },
  ];
}

function buildPreviewNotifications(loan: CloudLoanApplication): CloudNotification[] {
  return [
    {
      id: `ntf-${loan.id}-1`,
      ownerId: 'preview',
      channel: 'Email',
      stage: loan.status === 'Settled' ? 'Setup & Get' : 'Assess & Verify',
      title: `Application ${loan.referenceNumber}: ${loan.status}`,
      preview:
        loan.status === 'Declined'
          ? 'Your credit decision letter with IDR and free AFCA dispute rights is available.'
          : `Current status is ${loan.status}. Pre-approval expiry: ${loan.preApprovalExpiresAt || 'N/A'}.`,
      status: 'Delivered',
      createdAtMs: loan.updatedAtMs,
    },
  ];
}

export function PortfolioDashboardView({
  policy,
  refreshToken,
  onNotify,
}: PortfolioDashboardViewProps) {
  const { user, authReady, role, isAdmin, isStaff, signInWithGoogle, authError } = useAuth();

  const isPreviewMode = !user;
  const effectiveCanEdit = isPreviewMode || isStaff;

  const [loans, setLoans] = useState<CloudLoanApplication[]>(() => buildPreviewLoans());
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<CloudLoanApplication | null>(
    () => buildPreviewLoans()[0]
  );
  const [auditEvents, setAuditEvents] = useState<CloudAuditEvent[]>([]);
  const [notifications, setNotifications] = useState<CloudNotification[]>([]);
  const [loadingSub, setLoadingSub] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [usersList, setUsersList] = useState<CloudUserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [hardshipOpen, setHardshipOpen] = useState(false);
  const [hardshipReason, setHardshipReason] = useState('Job loss / income reduction');
  const [hardshipType, setHardshipType] = useState<'Temporary' | 'Permanent'>('Temporary');
  const [hardshipSingleCoBorrower, setHardshipSingleCoBorrower] = useState(false);
  const [hardshipRecords, setHardshipRecords] = useState<
    Record<
      string,
      {
        loggedAt: string;
        reason: string;
        hardshipType: 'Temporary' | 'Permanent';
        singleCoBorrower: boolean;
        dueDate: string;
      }
    >
  >({});

  const [idrOpen, setIdrOpen] = useState(false);
  const [idrCategory, setIdrCategory] = useState('Service delay / settlement');
  const [idrSystemic, setIdrSystemic] = useState(false);
  const [idrRecords, setIdrRecords] = useState<
    Record<string, { category: string; systemic: boolean; dueDate: string }>
  >({});

  const [smrFlags, setSmrFlags] = useState<Record<string, boolean>>({});
  const canViewFinCrimeSmr = isPreviewMode || isStaff || isAdmin || role === 'credit_officer';

  const loadPortfolio = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const rows = await listLoanApplicationsFromCloud(isStaff);
      setLoans(rows);
      setSelectedLoan((prev) =>
        prev ? rows.find((r) => r.id === prev.id) ?? rows[0] ?? null : rows[0] ?? null
      );
    } catch {
      // Handled by ErrorBoundary / Firebase error helper
    } finally {
      setLoading(false);
    }
  }, [user, isStaff]);

  useEffect(() => {
    if (authReady && user) {
      void loadPortfolio();
    } else if (authReady && !user) {
      const preview = buildPreviewLoans();
      setLoans(preview);
      setSelectedLoan(preview[0] ?? null);
      setUsersList([]);
    }
  }, [authReady, user, refreshToken, loadPortfolio]);

  useEffect(() => {
    if (!selectedLoan) {
      setAuditEvents([]);
      setNotifications([]);
      return;
    }
    if (!user) {
      setAuditEvents(buildPreviewEvents(selectedLoan));
      setNotifications(buildPreviewNotifications(selectedLoan));
      return;
    }
    let active = true;
    setLoadingSub(true);
    Promise.all([
      listSubcollectionEvents(selectedLoan.id),
      listSubcollectionNotifications(selectedLoan.id),
    ])
      .then(([evs, ntfs]) => {
        if (!active) return;
        setAuditEvents(evs);
        setNotifications(ntfs);
      })
      .catch(() => {
        if (!active) return;
        setAuditEvents([]);
        setNotifications([]);
      })
      .finally(() => {
        if (active) setLoadingSub(false);
      });
    return () => {
      active = false;
    };
  }, [user, selectedLoan]);

  const loadAdminUsers = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoadingUsers(true);
    try {
      const list = await listAllUsersForAdmin();
      setUsersList(list);
    } finally {
      setLoadingUsers(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      void loadAdminUsers();
    }
  }, [authReady, user, isAdmin, loadAdminUsers]);

  const metrics = useMemo(() => {
    const activeLoans = loans.filter((l) => l.status !== 'Declined' && l.status !== 'Closed');
    const totalVolume = activeLoans.reduce((s, l) => s + l.loanAmount, 0);

    // APRA DTI >= 6x 20% portfolio cap excludes newly built and bridging loans
    const ooEligible = activeLoans.filter(
      (l) => l.purpose !== 'investor' && !l.isNewBuildOrBridging
    );
    const ooHighDti = ooEligible.filter((l) => l.dtiRatio >= 6);
    const ooVol = ooEligible.reduce((s, l) => s + l.loanAmount, 0);
    const ooHighVol = ooHighDti.reduce((s, l) => s + l.loanAmount, 0);
    const ooPct = ooVol > 0 ? (ooHighVol / ooVol) * 100 : 0;

    const invEligible = activeLoans.filter(
      (l) => l.purpose === 'investor' && !l.isNewBuildOrBridging
    );
    const invHighDti = invEligible.filter((l) => l.dtiRatio >= 6);
    const invVol = invEligible.reduce((s, l) => s + l.loanAmount, 0);
    const invHighVol = invHighDti.reduce((s, l) => s + l.loanAmount, 0);
    const invPct = invVol > 0 ? (invHighVol / invVol) * 100 : 0;

    const exemptCount = activeLoans.filter(
      (l) => l.dtiRatio >= 6 && l.isNewBuildOrBridging
    ).length;

    const rateLockedLoans = activeLoans.filter((l) => l.rateLockActive);
    const rateLockedVol = rateLockedLoans.reduce((s, l) => s + l.loanAmount, 0);

    const expiringSoonCount = activeLoans.filter(
      (l) =>
        l.status === 'Conditional Approval' || l.status === 'Formal Assessment'
          ? isExpiringWithinDays(l.preApprovalExpiresAt, 14)
          : false
    ).length;

    return {
      totalVolume,
      activeCount: activeLoans.length,
      ooPct: Number(ooPct.toFixed(1)),
      ooHighCount: ooHighDti.length,
      ooTotalCount: ooEligible.length,
      invPct: Number(invPct.toFixed(1)),
      invHighCount: invHighDti.length,
      invTotalCount: invEligible.length,
      exemptCount,
      rateLockedCount: rateLockedLoans.length,
      rateLockedVol,
      expiringSoonCount,
    };
  }, [loans]);

  const handleSeedSamples = async () => {
    setSeeding(true);
    try {
      const count = await seedSamplePortfolioOnce();
      onNotify(`Loaded ${count} sample Australian home loans into cloud portfolio.`);
      await loadPortfolio();
    } catch {
      onNotify('Could not load sample loans.');
    } finally {
      setSeeding(false);
    }
  };

  const handleStatusChange = async (nextStatus: CloudLoanStatus) => {
    if (!selectedLoan || selectedLoan.status === nextStatus) return;
    if (!user) {
      const updated: CloudLoanApplication = {
        ...selectedLoan,
        status: nextStatus,
        updatedAtMs: Date.now(),
      };
      setLoans((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setSelectedLoan(updated);
      setAuditEvents((prev) => [
        {
          id: `ev-local-${Date.now()}`,
          ownerId: 'preview',
          actorUid: 'preview-user',
          actorName: 'Prototype Reviewer',
          code: nextStatus === 'Declined' ? 'REG-11' : 'CO.11',
          message:
            nextStatus === 'Declined'
              ? 'Status moved to Declined. IDR/AFCA dispute rights notice queued (zero AML/SMR tipping-off).'
              : `Status updated from ${selectedLoan.status} to ${nextStatus} (preview mode).`,
          createdAtMs: Date.now(),
        },
        ...prev,
      ]);
      onNotify(`${selectedLoan.referenceNumber} moved to ${nextStatus} (preview).`);
      return;
    }
    setUpdatingStatus(true);
    try {
      await updateLoanStatusInCloud(selectedLoan, nextStatus);
      onNotify(`${selectedLoan.referenceNumber} updated to ${nextStatus}.`);
      await loadPortfolio();
      const [evs, ntfs] = await Promise.all([
        listSubcollectionEvents(selectedLoan.id),
        listSubcollectionNotifications(selectedLoan.id),
      ]);
      setAuditEvents(evs);
      setNotifications(ntfs);
    } catch {
      onNotify('Status update failed.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRoleUpdate = async (targetUid: string, nextRole: WorkspaceRole) => {
    try {
      await updateUserRoleAsAdmin(targetUid, nextRole);
      setUsersList((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, role: nextRole } : u))
      );
      onNotify(`Updated role to ${ROLE_LABELS[nextRole]}.`);
    } catch {
      onNotify('Could not update user role.');
    }
  };

  const capPct = policy.dtiPortfolioCapPct || 20;
  const ooOverCap = metrics.ooPct > capPct;
  const invOverCap = metrics.invPct > capPct;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {isPreviewMode ? (
              <>
                Interactive Prototype Preview · 6 sample AU home loans (no database setup needed)
              </>
            ) : (
              <>
                Cloud Portfolio · {isStaff ? 'Organisation View' : 'My Applications'} · Role:{' '}
                <span className="text-slate-800 font-semibold">{ROLE_LABELS[role]}</span>
              </>
            )}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Portfolio & APRA DTI Cap
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isPreviewMode ? (
            <>
              <button
                type="button"
                onClick={() => {
                  const fresh = buildPreviewLoans();
                  setLoans(fresh);
                  setSelectedLoan(fresh[0] ?? null);
                  onNotify('Preview portfolio reset to 6 sample AU loans.');
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Preview Loans
              </button>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#C80000]" />
                Connect Cloud (Optional)
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void loadPortfolio()}
                disabled={loading}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => void handleSeedSamples()}
                disabled={seeding}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                {seeding ? 'Loading samples…' : 'Load 6 Sample AU Loans'}
              </button>
            </>
          )}
        </div>
      </div>

      {isPreviewMode && authError && (
        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {authError}
        </p>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active Pipeline Volume</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {formatAud(metrics.totalVolume)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.activeCount} active loan(s) · {metrics.exemptCount} new-build/bridging exempt
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">OO DTI ≥ 6x Share</p>
          <p
            className={`mt-2 text-2xl font-semibold font-mono tabular-nums ${
              ooOverCap ? 'text-[#C80000]' : 'text-slate-900'
            }`}
          >
            {metrics.ooPct.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cap {capPct}% · {metrics.ooHighCount} of {metrics.ooTotalCount} loans
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Investor DTI ≥ 6x Share</p>
          <p
            className={`mt-2 text-2xl font-semibold font-mono tabular-nums ${
              invOverCap ? 'text-[#C80000]' : 'text-slate-900'
            }`}
          >
            {metrics.invPct.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cap {capPct}% · {metrics.invHighCount} of {metrics.invTotalCount} loans
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rate-Locked / Expiring Soon</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {formatAud(metrics.rateLockedVol)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.rateLockedCount} locked · {metrics.expiringSoonCount} pre-approval(s) ≤ 14d
          </p>
        </div>
      </div>

      {/* APRA Speed Limit Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900">
              Owner-Occupier DTI ≥ 6x Limit (excl. newly built & bridging)
            </span>
            <span className={`font-mono font-semibold ${ooOverCap ? 'text-[#C80000]' : 'text-emerald-700'}`}>
              {metrics.ooPct.toFixed(1)}% / {capPct}%
            </span>
          </div>
          <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${ooOverCap ? 'bg-[#C80000]' : 'bg-slate-800'}`}
              style={{ width: `${Math.min(100, (metrics.ooPct / Math.max(capPct * 1.5, 30)) * 100)}%` }}
            />
            <div
              className="absolute inset-y-0 w-0.5 bg-red-600"
              style={{ left: `${(capPct / Math.max(capPct * 1.5, 30)) * 100}%` }}
              title={`APRA ${capPct}% cap`}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {ooOverCap
              ? 'Above cap — escalate new DTI ≥ 6x owner-occupier approvals to senior credit.'
              : 'Within APRA macroprudential portfolio speed limit.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900">
              Investor DTI ≥ 6x Limit (excl. newly built & bridging)
            </span>
            <span className={`font-mono font-semibold ${invOverCap ? 'text-[#C80000]' : 'text-emerald-700'}`}>
              {metrics.invPct.toFixed(1)}% / {capPct}%
            </span>
          </div>
          <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${invOverCap ? 'bg-[#C80000]' : 'bg-slate-800'}`}
              style={{ width: `${Math.min(100, (metrics.invPct / Math.max(capPct * 1.5, 30)) * 100)}%` }}
            />
            <div
              className="absolute inset-y-0 w-0.5 bg-red-600"
              style={{ left: `${(capPct / Math.max(capPct * 1.5, 30)) * 100}%` }}
              title={`APRA ${capPct}% cap`}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {invOverCap
              ? 'Above cap — tighten investor DTI threshold or require senior credit sign-off.'
              : 'Within APRA macroprudential portfolio speed limit.'}
          </p>
        </div>
      </div>

      {/* Main Split: Applications Table + Audit/Notification Inspector */}
      {loans.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">No cloud loan applications yet.</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Submit a home loan from the 6-stage prototype while signed in, or click &ldquo;Load 6
            Sample AU Loans&rdquo; above to explore the APRA DTI cap and audit trail.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Table */}
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                {isPreviewMode ? 'Sample Portfolio Applications' : 'Cloud Loan Applications'} ({loans.length})
              </h2>
              <span className="text-[11px] text-slate-500">
                Click a row to inspect CO.11 audit & CO.7 notices
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Reference / Applicant</th>
                    <th className="py-2.5 px-3 font-medium">Loan</th>
                    <th className="py-2.5 px-3 font-medium">DTI</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loans.map((loan) => {
                    const active = selectedLoan?.id === loan.id;
                    const expiringSoon = isExpiringWithinDays(loan.preApprovalExpiresAt, 14);
                    return (
                      <tr
                        key={loan.id}
                        onClick={() => setSelectedLoan(loan)}
                        className={`cursor-pointer transition-colors ${
                          active ? 'bg-red-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-[#C80000]">
                              {loan.referenceNumber}
                            </span>
                            {loan.rateLockActive && (
                              <Lock className="w-3 h-3 text-amber-600" aria-label="Rate Locked" />
                            )}
                            {expiringSoon && (
                              <Clock className="w-3 h-3 text-red-600" aria-label="Expiring soon" />
                            )}
                          </div>
                          <div className="text-slate-700 font-medium mt-0.5">{loan.applicantName}</div>
                          <div className="text-[11px] text-slate-500">
                            {loan.employmentType} · {loan.state} ·{' '}
                            {loan.purpose === 'investor'
                              ? 'Investor'
                              : loan.isRefinance
                              ? 'Refinance'
                              : 'Owner-Occupier'}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-slate-900">
                            {formatAud(loan.loanAmount)}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            LVR {loan.lvr.toFixed(1)}% · {loan.interestRate.toFixed(2)}%
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                          <div
                            className={`font-semibold ${
                              loan.dtiRatio > policy.dtiHardDecline
                                ? 'text-[#C80000]'
                                : loan.dtiRatio >= 6
                                ? 'text-amber-700'
                                : 'text-slate-900'
                            }`}
                          >
                            {loan.dtiRatio.toFixed(2)}x
                          </div>
                          {loan.isNewBuildOrBridging && (
                            <div className="text-[10px] text-emerald-700 font-sans">Cap exempt</div>
                          )}
                          {loan.dtiRatio > policy.dtiHardDecline && (
                            <div className="text-[10px] text-[#C80000] font-sans inline-flex items-center gap-0.5">
                              <AlertTriangle className="w-2.5 h-2.5" /> Hard cap
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                              loan.status === 'Declined'
                                ? 'bg-red-50 text-[#C80000]'
                                : loan.status === 'Settled' || loan.status === 'Unconditional'
                                ? 'bg-emerald-50 text-emerald-700'
                                : loan.status === 'Closed'
                                ? 'bg-slate-200 text-slate-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {loan.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detail & Subcollection Inspector */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            {selectedLoan ? (
              <>
                <div className="border-b border-slate-100 pb-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-mono text-[#C80000]">
                        {selectedLoan.referenceNumber}
                      </p>
                      <h3 className="text-base font-semibold text-slate-900">
                        {selectedLoan.applicantName}
                      </h3>
                    </div>
                    <span className="text-[11px] text-slate-500">{selectedLoan.channel}</span>
                  </div>
                  <p className="text-xs text-slate-600">{selectedLoan.notes || 'No notes recorded.'}</p>

                  {selectedLoan.rateLockActive && (
                    <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-2.5 py-1.5">
                      Rate Lock active ({selectedLoan.rateLockCertRef || 'Cert pending'}) · Fee{' '}
                      {formatAud(selectedLoan.rateLockFee)} · Expires{' '}
                      {selectedLoan.rateLockExpiresAt || '—'}
                    </div>
                  )}

                  {selectedLoan.preApprovalExpiresAt && (
                    <div className="text-[11px] text-slate-500">
                      90-day Conditional Pre-Approval Expiry:{' '}
                      <strong className="text-slate-800">{selectedLoan.preApprovalExpiresAt}</strong>
                    </div>
                  )}

                  {effectiveCanEdit && selectedLoan.status !== 'Declined' && selectedLoan.status !== 'Closed' && (
                    <div className="pt-2">
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Update Loan Status {isPreviewMode ? '(preview only)' : '(writes CO.11 + CO.7)'}
                      </label>
                      <select
                        value={selectedLoan.status}
                        disabled={updatingStatus}
                        onChange={(e) => void handleStatusChange(e.target.value as CloudLoanStatus)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  {(selectedLoan.status === 'Declined' || selectedLoan.status === 'Closed') && (
                    <p className="text-[11px] text-slate-500 italic">
                      Terminal status locked by Firestore security rules.
                    </p>
                  )}

                  {/* NCC s.72 Hardship Notice & FHI Reporting (REG-25 / REG-28) */}
                  {selectedLoan.status !== 'Declined' && selectedLoan.status !== 'Closed' && (
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      {hardshipRecords[selectedLoan.id] ? (
                        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] space-y-1">
                          <div className="flex items-center justify-between gap-2 font-semibold text-amber-900">
                            <span>Hardship Active (NCC s.72)</span>
                            <span className="font-mono">21d SLA</span>
                          </div>
                          <p className="text-amber-800">
                            {hardshipRecords[selectedLoan.id].reason}
                            {hardshipRecords[selectedLoan.id].singleCoBorrower ? ' · Single co-borrower request' : ''}
                          </p>
                          <p className="text-amber-900">
                            Response due by <strong>{hardshipRecords[selectedLoan.id].dueDate}</strong>
                          </p>
                          <p className="text-[10px] text-slate-600 pt-0.5">
                            FHI marker ({hardshipRecords[selectedLoan.id].hardshipType} · CCR): excluded from credit score &amp; auto-hidden after 12 months.
                          </p>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setHardshipOpen((v) => !v)}
                            className="w-full py-1.5 px-3 text-[11px] font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors cursor-pointer"
                          >
                            {hardshipOpen ? 'Cancel Hardship Form' : 'Log Hardship Notice (NCC s.72 · 21d SLA)'}
                          </button>
                          {hardshipOpen && (
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-[11px]">
                              <select
                                value={hardshipReason}
                                onChange={(e) => setHardshipReason(e.target.value)}
                                aria-label="Hardship reason"
                                className="w-full px-2 py-1.5 border border-slate-300 rounded-md bg-white text-slate-800"
                              >
                                <option>Job loss / income reduction</option>
                                <option>Medical / illness</option>
                                <option>Family violence / relationship breakdown</option>
                                <option>Natural disaster</option>
                              </select>
                              <div className="flex items-center gap-3 text-slate-700">
                                {(['Temporary', 'Permanent'] as const).map((t) => (
                                  <label key={t} className="inline-flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="radio"
                                      name={`fhi-type-${selectedLoan.id}`}
                                      checked={hardshipType === t}
                                      onChange={() => setHardshipType(t)}
                                      className="accent-[#C80000]"
                                    />
                                    <span>FHI: {t}</span>
                                  </label>
                                ))}
                              </div>
                              <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={hardshipSingleCoBorrower}
                                  onChange={(e) => setHardshipSingleCoBorrower(e.target.checked)}
                                  className="rounded border-slate-300 accent-[#C80000]"
                                />
                                <span>Single co-borrower independent request</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  const due = new Date(Date.now() + 21 * 86400000).toLocaleDateString('en-AU', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  });
                                  const loggedAt = new Date().toLocaleDateString('en-AU');
                                  setHardshipRecords((prev) => ({
                                    ...prev,
                                    [selectedLoan.id]: {
                                      loggedAt,
                                      reason: hardshipReason,
                                      hardshipType,
                                      singleCoBorrower: hardshipSingleCoBorrower,
                                      dueDate: due,
                                    },
                                  }));
                                  setAuditEvents((prev) => [
                                    {
                                      id: `hs-${Date.now()}`,
                                      ownerId: 'preview',
                                      actorUid: 'preview-user',
                                      actorName: user?.displayName ?? 'Preview Banker',
                                      code: 'REG-25',
                                      message: `NCC s.72 hardship notice logged (${hardshipReason}, FHI ${hardshipType}${hardshipSingleCoBorrower ? ', single co-borrower' : ''}). 21d response due ${due}.`,
                                      createdAtMs: Date.now(),
                                    },
                                    ...prev,
                                  ]);
                                  setNotifications((prev) => [
                                    {
                                      id: `hsn-${Date.now()}`,
                                      ownerId: 'preview',
                                      channel: 'Email',
                                      stage: 'Hardship (s.72)',
                                      title: 'Hardship notice received (21-day SLA)',
                                      preview: `We will respond with a decision by ${due}. Free AFCA escalation rights apply.`,
                                      status: 'Delivered',
                                      createdAtMs: Date.now(),
                                    },
                                    ...prev,
                                  ]);
                                  setHardshipOpen(false);
                                  onNotify(`Hardship notice logged — 21d SLA due ${due}.`);
                                }}
                                className="w-full py-1.5 px-3 font-medium text-white bg-[#C80000] rounded-md hover:bg-[#A10000] cursor-pointer"
                              >
                                Submit Notice &amp; Start 21-Day Timer
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* General Complaint / IDR Case (ASIC RG 271 · 30d SLA · REG-11) */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    {idrRecords[selectedLoan.id] ? (
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-300 text-[11px] space-y-1">
                        <div className="flex items-center justify-between font-semibold text-slate-900">
                          <span>IDR Complaint Open (RG 271)</span>
                          <span className="font-mono">30d SLA</span>
                        </div>
                        <p className="text-slate-700">
                          {idrRecords[selectedLoan.id].category}
                          {idrRecords[selectedLoan.id].systemic ? ' · Systemic issue flagged' : ''}
                        </p>
                        <p className="text-slate-600">
                          Written IDR response due by <strong>{idrRecords[selectedLoan.id].dueDate}</strong> (AFCA notice included).
                        </p>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setIdrOpen((v) => !v)}
                          className="w-full py-1.5 px-3 text-[11px] font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          {idrOpen ? 'Cancel Complaint Form' : 'Log Complaint / IDR Case (RG 271 · 30d SLA)'}
                        </button>
                        {idrOpen && (
                          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-[11px]">
                            <select
                              value={idrCategory}
                              onChange={(e) => setIdrCategory(e.target.value)}
                              aria-label="Complaint category"
                              className="w-full px-2 py-1.5 border border-slate-300 rounded-md bg-white text-slate-800"
                            >
                              <option>Service delay / settlement</option>
                              <option>Fee, offset or interest charge</option>
                              <option>Credit decision / decline review</option>
                              <option>Scam / fraud dispute</option>
                            </select>
                            <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={idrSystemic}
                                onChange={(e) => setIdrSystemic(e.target.checked)}
                                className="rounded border-slate-300 accent-[#C80000]"
                              />
                              <span>Flag as potential systemic issue (ASIC report)</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const due = new Date(Date.now() + 30 * 86400000).toLocaleDateString('en-AU', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                });
                                setIdrRecords((prev) => ({
                                  ...prev,
                                  [selectedLoan.id]: {
                                    category: idrCategory,
                                    systemic: idrSystemic,
                                    dueDate: due,
                                  },
                                }));
                                setAuditEvents((prev) => [
                                  {
                                    id: `idr-${Date.now()}`,
                                    ownerId: 'preview',
                                    actorUid: 'preview-user',
                                    actorName: user?.displayName ?? 'Preview Banker',
                                    code: 'REG-11',
                                    message: `RG 271 complaint opened (${idrCategory}${idrSystemic ? ', systemic flag' : ''}). 30d SLA due ${due}.`,
                                    createdAtMs: Date.now(),
                                  },
                                  ...prev,
                                ]);
                                setNotifications((prev) => [
                                  {
                                    id: `idrn-${Date.now()}`,
                                    ownerId: 'preview',
                                    channel: 'Email',
                                    stage: 'IDR (RG 271)',
                                    title: 'Complaint logged (30-day response SLA)',
                                    preview: `We will respond in writing by ${due}. Free AFCA escalation details included.`,
                                    status: 'Delivered',
                                    createdAtMs: Date.now(),
                                  },
                                  ...prev,
                                ]);
                                setIdrOpen(false);
                                onNotify(`Complaint logged — RG 271 30d SLA due ${due}.`);
                              }}
                              className="w-full py-1.5 px-3 font-medium text-white bg-slate-800 rounded-md hover:bg-slate-900 cursor-pointer"
                            >
                              Open IDR Case &amp; Start 30-Day Timer
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Role-Gated FinCrime SMR Flag (AML/CTF s.41/s.123 · REG-16) */}
                  {canViewFinCrimeSmr && (
                    <div className="pt-2 border-t border-slate-100">
                      <label className="flex items-start gap-2 p-2 rounded-lg bg-slate-900 text-slate-100 text-[11px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(smrFlags[selectedLoan.id])}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSmrFlags((prev) => ({ ...prev, [selectedLoan.id]: checked }));
                            onNotify(
                              checked
                                ? 'FinCrime SMR flag set internally — zero tipping-off enforced.'
                                : 'FinCrime SMR flag cleared.'
                            );
                          }}
                          className="mt-0.5 rounded border-slate-500 accent-[#C80000] shrink-0"
                        />
                        <span>
                          <strong>FinCrime Only — SMR Flag (s.41/s.123):</strong>{' '}
                          Hidden from customer &amp; broker portals (zero tipping-off).
                        </span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Audit Events (CO.11) */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-900 inline-flex items-center gap-1.5">
                    <FileClock className="w-3.5 h-3.5 text-[#C80000]" />
                    Immutable Audit Trail (CO.11)
                  </h4>
                  {loadingSub ? (
                    <p className="text-xs text-slate-400">Loading events…</p>
                  ) : auditEvents.length === 0 ? (
                    <p className="text-xs text-slate-400">No audit events recorded yet.</p>
                  ) : (
                    <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {auditEvents.map((ev) => (
                        <li
                          key={ev.id}
                          className="text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                        >
                          <div className="flex justify-between font-medium text-slate-700">
                            <span className="font-mono text-[#C80000]">{ev.code}</span>
                            <span className="text-slate-400">{ev.actorName}</span>
                          </div>
                          <p className="text-slate-600 mt-1">{ev.message}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Customer Notifications (CO.7) */}
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-900 inline-flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#C80000]" />
                    Customer Notices (CO.7)
                  </h4>
                  {loadingSub ? (
                    <p className="text-xs text-slate-400">Loading notices…</p>
                  ) : notifications.length === 0 ? (
                    <p className="text-xs text-slate-400">No customer notices logged yet.</p>
                  ) : (
                    <ul className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      {notifications.map((n) => (
                        <li
                          key={n.id}
                          className="text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                        >
                          <div className="flex justify-between font-medium text-slate-800">
                            <span>{n.title}</span>
                            <span className="text-slate-400">{n.channel}</span>
                          </div>
                          <p className="text-slate-600 mt-0.5">{n.preview}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-400">Select an application to inspect its trail.</p>
            )}
          </div>
        </div>
      )}

      {/* Admin RBAC Panel */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#C80000]" />
              <h2 className="text-sm font-semibold text-slate-900">
                Admin Role Management (RBAC)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void loadAdminUsers()}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              {loadingUsers ? 'Refreshing…' : 'Refresh users'}
            </button>
          </div>
          {usersList.length === 0 ? (
            <p className="text-xs text-slate-500">No user profiles found yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {usersList.map((u) => (
                <div
                  key={u.uid}
                  className="border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{u.displayName}</p>
                    <p className="text-[10px] font-mono text-slate-400 truncate">{u.uid}</p>
                  </div>
                  <select
                    value={u.role}
                    onChange={(e) => void handleRoleUpdate(u.uid, e.target.value as WorkspaceRole)}
                    className="px-2 py-1 text-xs border border-slate-300 rounded-md bg-white text-slate-800 shrink-0"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
