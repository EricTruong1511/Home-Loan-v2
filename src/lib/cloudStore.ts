import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type { WorkspaceRole } from '../contexts/AuthContext';
import type { AuState, LoanPurpose, PolicyConfig, PropertyType } from '../types/loan';

export type CloudLoanStatus =
  | 'Draft'
  | 'Submitted'
  | 'Conditional Approval'
  | 'Valuation Ordered'
  | 'Formal Assessment'
  | 'Unconditional'
  | 'Settled'
  | 'Declined'
  | 'Closed';

export type CloudEmploymentType =
  | 'PAYG Full-Time'
  | 'PAYG Part-Time'
  | 'Self-Employed (ABN)'
  | 'Trust / Company';

export interface CloudLoanApplication {
  id: string;
  ownerId: string;
  referenceNumber: string;
  status: CloudLoanStatus;
  channel: 'Direct' | 'Broker';
  applicantName: string;
  employmentType: CloudEmploymentType;
  state: AuState;
  purpose: LoanPurpose;
  isRefinance: boolean;
  isNewBuildOrBridging: boolean;
  useDepositScheme: boolean;
  isSingleParentScheme: boolean;
  propertyValue: number;
  loanAmount: number;
  grossAnnualIncome: number;
  lvr: number;
  dtiRatio: number;
  assessmentRatePct: number;
  productName: string;
  interestRate: number;
  rateLockActive: boolean;
  rateLockFee: number;
  rateLockCertRef: string;
  rateLockExpiresAt: string;
  preApprovalExpiresAt: string;
  borrowerCount: number;
  notes: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CloudAuditEvent {
  id: string;
  ownerId: string;
  actorUid: string;
  actorName: string;
  code: string;
  message: string;
  createdAtMs: number;
}

export interface CloudNotification {
  id: string;
  ownerId: string;
  channel: 'SMS' | 'Email' | 'In-App';
  stage: string;
  title: string;
  preview: string;
  status: 'Delivered' | 'Queued';
  createdAtMs: number;
}

export interface CloudSavedScenario {
  id: string;
  ownerId: string;
  label: string;
  state: AuState;
  suburb: string;
  propertyType: PropertyType;
  propertyValue: number;
  depositAvailable: number;
  loanAmount: number;
  lvr: number;
  borrowingPower: number;
  monthlyRepayment: number;
  productName: string;
  interestRate: number;
  stampDuty: number;
  createdAtMs: number;
}

export interface CloudUserRow {
  uid: string;
  displayName: string;
  role: WorkspaceRole;
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function sanitizeId(raw: string, prefix = 'rec'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  return VALID_ID_RE.test(cleaned) ? cleaned : `${prefix}-${Date.now()}`;
}

function clampNum(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, Number(v.toFixed(2))));
}

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export function formatPreApprovalExpiry(daysFromNow = 90): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' });
}

export interface SaveLoanInput {
  id?: string;
  referenceNumber: string;
  status: CloudLoanStatus;
  channel: 'Direct' | 'Broker';
  applicantName: string;
  employmentType: CloudEmploymentType;
  state: AuState;
  purpose: LoanPurpose;
  isRefinance: boolean;
  isNewBuildOrBridging: boolean;
  useDepositScheme: boolean;
  isSingleParentScheme: boolean;
  propertyValue: number;
  loanAmount: number;
  grossAnnualIncome: number;
  lvr: number;
  dtiRatio: number;
  assessmentRatePct: number;
  productName: string;
  interestRate: number;
  rateLockActive: boolean;
  rateLockFee: number;
  rateLockCertRef: string;
  rateLockExpiresAt: string;
  preApprovalExpiresAt: string;
  borrowerCount: number;
  notes: string;
}

export async function saveLoanApplicationToCloud(
  input: SaveLoanInput,
  initialAuditMessage?: string,
  initialNotification?: { channel: 'SMS' | 'Email' | 'In-App'; stage: string; title: string; preview: string }
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in with Google to save applications to the cloud.');

  const appId = sanitizeId(input.id ?? input.referenceNumber, 'app');
  const appRef = doc(db, 'loanApplications', appId);
  const path = `loanApplications/${appId}`;

  const payload = {
    ownerId: user.uid,
    referenceNumber: sanitizeId(input.referenceNumber, 'HL').slice(0, 40),
    status: input.status,
    channel: input.channel,
    applicantName: (input.applicantName || 'Applicant').trim().slice(0, 120),
    employmentType: input.employmentType,
    state: input.state,
    purpose: input.purpose,
    isRefinance: Boolean(input.isRefinance),
    isNewBuildOrBridging: Boolean(input.isNewBuildOrBridging),
    useDepositScheme: Boolean(input.useDepositScheme),
    isSingleParentScheme: Boolean(input.isSingleParentScheme),
    propertyValue: clampNum(input.propertyValue, 0, 100000000),
    loanAmount: clampNum(input.loanAmount, 0, 100000000),
    grossAnnualIncome: clampNum(input.grossAnnualIncome, 0, 50000000),
    lvr: clampNum(input.lvr, 0, 120),
    dtiRatio: clampNum(input.dtiRatio, 0, 50),
    assessmentRatePct: clampNum(input.assessmentRatePct, 0, 25),
    productName: (input.productName || 'Home Loan').trim().slice(0, 120),
    interestRate: clampNum(input.interestRate, 0, 25),
    rateLockActive: Boolean(input.rateLockActive),
    rateLockFee: clampNum(input.rateLockFee, 0, 1000000),
    rateLockCertRef: (input.rateLockCertRef || '').trim().slice(0, 40),
    rateLockExpiresAt: (input.rateLockExpiresAt || '').trim().slice(0, 40),
    preApprovalExpiresAt: (input.preApprovalExpiresAt || '').trim().slice(0, 40),
    borrowerCount: Math.max(1, Math.min(6, Math.round(input.borrowerCount || 1))),
    notes: (input.notes || '').trim().slice(0, 600),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(appRef, payload);

    if (initialAuditMessage) {
      await appendAuditEvent(appId, user.uid, 'CO.11', initialAuditMessage);
    }
    if (initialNotification) {
      await appendNotification(
        appId,
        user.uid,
        initialNotification.channel,
        initialNotification.stage,
        initialNotification.title,
        initialNotification.preview
      );
    }
    return appId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function listLoanApplicationsFromCloud(
  isStaff: boolean
): Promise<CloudLoanApplication[]> {
  const user = auth.currentUser;
  if (!user) return [];
  const path = 'loanApplications';

  try {
    const q = isStaff
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('ownerId', '==', user.uid), limit(50));
    const snap = await getDocs(q);
    const items: CloudLoanApplication[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? ''),
        referenceNumber: String(data.referenceNumber ?? d.id),
        status: (data.status as CloudLoanStatus) ?? 'Draft',
        channel: (data.channel as 'Direct' | 'Broker') ?? 'Broker',
        applicantName: String(data.applicantName ?? 'Applicant'),
        employmentType: (data.employmentType as CloudEmploymentType) ?? 'PAYG Full-Time',
        state: (data.state as AuState) ?? 'NSW',
        purpose: (data.purpose as LoanPurpose) ?? 'owner_occupier',
        isRefinance: Boolean(data.isRefinance),
        isNewBuildOrBridging: Boolean(data.isNewBuildOrBridging),
        useDepositScheme: Boolean(data.useDepositScheme),
        isSingleParentScheme: Boolean(data.isSingleParentScheme),
        propertyValue: Number(data.propertyValue ?? 0),
        loanAmount: Number(data.loanAmount ?? 0),
        grossAnnualIncome: Number(data.grossAnnualIncome ?? 0),
        lvr: Number(data.lvr ?? 0),
        dtiRatio: Number(data.dtiRatio ?? 0),
        assessmentRatePct: Number(data.assessmentRatePct ?? 0),
        productName: String(data.productName ?? 'Home Loan'),
        interestRate: Number(data.interestRate ?? 0),
        rateLockActive: Boolean(data.rateLockActive),
        rateLockFee: Number(data.rateLockFee ?? 0),
        rateLockCertRef: String(data.rateLockCertRef ?? ''),
        rateLockExpiresAt: String(data.rateLockExpiresAt ?? ''),
        preApprovalExpiresAt: String(data.preApprovalExpiresAt ?? ''),
        borrowerCount: Number(data.borrowerCount ?? 1),
        notes: String(data.notes ?? ''),
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateLoanStatusInCloud(
  app: CloudLoanApplication,
  nextStatus: CloudLoanStatus,
  note?: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required.');
  const path = `loanApplications/${app.id}`;
  try {
    await updateDoc(doc(db, 'loanApplications', app.id), {
      status: nextStatus,
      notes: (note ?? app.notes).trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
    await appendAuditEvent(
      app.id,
      app.ownerId,
      nextStatus === 'Declined' ? 'REG-11' : 'CO.11',
      nextStatus === 'Declined'
        ? `Status updated to Declined. IDR/AFCA dispute rights notice queued (zero AML/SMR tipping-off).`
        : `Status updated from ${app.status} to ${nextStatus}.`
    );
    await appendNotification(
      app.id,
      app.ownerId,
      'Email',
      nextStatus === 'Settled' ? 'Setup & Get' : 'Assess & Verify',
      `Application ${app.referenceNumber}: ${nextStatus}`,
      nextStatus === 'Declined'
        ? 'Your credit decision letter with IDR and free AFCA dispute rights is ready.'
        : `Your home loan status is now ${nextStatus}. Open your portal for next steps.`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function appendAuditEvent(
  appId: string,
  ownerId: string,
  code: string,
  message: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const evId = sanitizeId(`ev-${Date.now()}-${Math.floor(Math.random() * 9999)}`, 'ev');
  const path = `loanApplications/${appId}/auditEvents/${evId}`;
  try {
    await setDoc(doc(db, 'loanApplications', appId, 'auditEvents', evId), {
      ownerId,
      actorUid: user.uid,
      actorName: (user.displayName || user.email?.split('@')[0] || 'User').slice(0, 120),
      code: code.slice(0, 24),
      message: message.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function appendNotification(
  appId: string,
  ownerId: string,
  channel: 'SMS' | 'Email' | 'In-App',
  stage: string,
  title: string,
  preview: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const nId = sanitizeId(`ntf-${Date.now()}-${Math.floor(Math.random() * 9999)}`, 'ntf');
  const path = `loanApplications/${appId}/notifications/${nId}`;
  try {
    await setDoc(doc(db, 'loanApplications', appId, 'notifications', nId), {
      ownerId,
      channel,
      stage: stage.slice(0, 40),
      title: title.slice(0, 140),
      preview: preview.slice(0, 400),
      status: 'Delivered',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function listSubcollectionEvents(appId: string): Promise<CloudAuditEvent[]> {
  const path = `loanApplications/${appId}/auditEvents`;
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          ownerId: String(data.ownerId ?? ''),
          actorUid: String(data.actorUid ?? ''),
          actorName: String(data.actorName ?? 'System'),
          code: String(data.code ?? 'CO.11'),
          message: String(data.message ?? ''),
          createdAtMs: toMs(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function listSubcollectionNotifications(appId: string): Promise<CloudNotification[]> {
  const path = `loanApplications/${appId}/notifications`;
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          ownerId: String(data.ownerId ?? ''),
          channel: (data.channel as 'SMS' | 'Email' | 'In-App') ?? 'Email',
          stage: String(data.stage ?? 'Apply'),
          title: String(data.title ?? ''),
          preview: String(data.preview ?? ''),
          status: (data.status as 'Delivered' | 'Queued') ?? 'Delivered',
          createdAtMs: toMs(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Explicit user-triggered seed (never runs automatically on mount).
 * Writes 6 realistic AU loan records showing APRA DTI >= 6x portfolio mix.
 */
export async function seedSamplePortfolioOnce(): Promise<number> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in with Google first.');

  const batch = writeBatch(db);
  const exp90 = formatPreApprovalExpiry(90);
  const expSoon = formatPreApprovalExpiry(9);

  const samples: Array<Omit<SaveLoanInput, 'notes'> & { notes: string }> = [
    {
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
      notes: 'PAYG dual income. 90-day Rate Lock on 50% fixed split (lower-rate rule applies).',
    },
    {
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
      notes: '2% single-parent deposit scheme (no LMI). DTI >= 6x — counted in OO 20% cap.',
    },
    {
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
      notes: 'Newly built dwelling — exempt from APRA DTI 20% cap. 2-year financials verified.',
    },
    {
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
      notes: 'FASTRefi settled via 1.0% modified refinance buffer (like-for-like policy).',
    },
    {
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
      notes: 'Investor DTI >= 6x — counted in Investor 20% portfolio cap. UBO verified.',
    },
    {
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
      notes: 'Declined — DTI > 8.0x hard cap. IDR/AFCA dispute notice issued (no AML disclosure).',
    },
  ];

  for (const item of samples) {
    const appId = sanitizeId(item.referenceNumber, 'app');
    batch.set(doc(db, 'loanApplications', appId), {
      ownerId: user.uid,
      ...item,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const evId = `ev-seed-${appId}`;
    batch.set(doc(db, 'loanApplications', appId, 'auditEvents', evId), {
      ownerId: user.uid,
      actorUid: user.uid,
      actorName: (user.displayName || 'Workspace User').slice(0, 120),
      code: item.status === 'Declined' ? 'REG-11' : 'CO.11',
      message: item.notes.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return samples.length;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'loanApplications');
  }
}

export async function saveScenarioToCloud(input: Omit<CloudSavedScenario, 'id' | 'ownerId' | 'createdAtMs'> & { id?: string }): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required.');
  const scId = sanitizeId(input.id ?? `sc-${Date.now()}`, 'sc');
  const path = `savedScenarios/${scId}`;
  try {
    await setDoc(doc(db, 'savedScenarios', scId), {
      ownerId: user.uid,
      label: input.label.trim().slice(0, 120),
      state: input.state,
      suburb: (input.suburb || '').trim().slice(0, 80),
      propertyType: input.propertyType,
      propertyValue: clampNum(input.propertyValue, 0, 100000000),
      depositAvailable: clampNum(input.depositAvailable, 0, 100000000),
      loanAmount: clampNum(input.loanAmount, 0, 100000000),
      lvr: clampNum(input.lvr, 0, 120),
      borrowingPower: clampNum(input.borrowingPower, 0, 100000000),
      monthlyRepayment: clampNum(input.monthlyRepayment, 0, 1000000),
      productName: input.productName.trim().slice(0, 120),
      interestRate: clampNum(input.interestRate, 0, 25),
      stampDuty: clampNum(input.stampDuty, 0, 20000000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return scId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteScenarioFromCloud(id: string): Promise<void> {
  const path = `savedScenarios/${id}`;
  try {
    await deleteDoc(doc(db, 'savedScenarios', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function savePolicyConfigToCloud(policy: PolicyConfig): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required.');
  const path = 'policyConfigs/default';
  try {
    const existingSnap = await getDoc(doc(db, 'policyConfigs', 'default'));
    const body = {
      apraBufferRate: clampNum(policy.apraBufferRate, 0, 10),
      floorRate: clampNum(policy.floorRate, 0, 20),
      refiBufferRate: clampNum(policy.refiBufferRate, 0, 10),
      creditCardCommitmentPct: clampNum(policy.creditCardCommitmentPct, 0, 15),
      otherIncomeShadingPct: clampNum(policy.otherIncomeShadingPct, 0, 100),
      maxLvrStandard: clampNum(policy.maxLvrStandard, 50, 100),
      dtiPortfolioCapPct: clampNum(policy.dtiPortfolioCapPct, 5, 50),
      dtiHardDecline: clampNum(policy.dtiHardDecline, 4, 20),
      dischargeFeeAud: clampNum(policy.dischargeFeeAud, 0, 5000),
      rateLockFeePct: clampNum(policy.rateLockFeePct, 0, 2),
      fhbGuaranteeEnabled: Boolean(policy.fhbGuaranteeEnabled),
      hemMultiplier: clampNum(policy.hemMultiplier, 0.5, 2.5),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'policyConfigs', 'default'), body);
    } else {
      await setDoc(doc(db, 'policyConfigs', 'default'), { ownerId: user.uid, ...body });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadPolicyConfigFromCloud(): Promise<Partial<PolicyConfig> | null> {
  if (!auth.currentUser) return null;
  const path = 'policyConfigs/default';
  try {
    const snap = await getDoc(doc(db, 'policyConfigs', 'default'));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      apraBufferRate: Number(d.apraBufferRate ?? 3.0),
      floorRate: Number(d.floorRate ?? 5.75),
      refiBufferRate: Number(d.refiBufferRate ?? 1.0),
      creditCardCommitmentPct: Number(d.creditCardCommitmentPct ?? 3.8),
      otherIncomeShadingPct: Number(d.otherIncomeShadingPct ?? 80),
      maxLvrStandard: Number(d.maxLvrStandard ?? 95),
      dtiPortfolioCapPct: Number(d.dtiPortfolioCapPct ?? 20),
      dtiHardDecline: Number(d.dtiHardDecline ?? 8),
      dischargeFeeAud: Number(d.dischargeFeeAud ?? 350),
      rateLockFeePct: Number(d.rateLockFeePct ?? 0.15),
      fhbGuaranteeEnabled: Boolean(d.fhbGuaranteeEnabled ?? true),
      hemMultiplier: Number(d.hemMultiplier ?? 1.0),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function listAllUsersForAdmin(): Promise<CloudUserRow[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: d.id,
        displayName: String(data.displayName ?? 'User'),
        role: (data.role as WorkspaceRole) ?? 'customer',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateUserRoleAsAdmin(targetUid: string, nextRole: WorkspaceRole): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: nextRole,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
