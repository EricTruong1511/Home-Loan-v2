import { CapFamily, getCapChipClass, L1Stage } from '../../data/capabilityData';
import { AuState, PropertyType, RepaymentType } from '../../types/loan';

export type MainStage = 1 | 2 | 3 | 4 | 5 | 6;
export type ApplyTab = 'product' | 'securities' | 'financial' | 'documents';
export type TaskStatus = 'Pending' | 'In Review' | 'Verified' | 'Flagged';

function inferCapFamily(code: string): CapFamily {
  if (code.startsWith('AV.')) return 'AV';
  if (code.startsWith('CO.')) return 'CO';
  if (code.startsWith('E.')) return 'E';
  if (code.startsWith('A.')) return 'A';
  if (code.startsWith('S.')) return 'S';
  return 'C';
}

export function CapTag({ code }: { code: string }) {
  const family = inferCapFamily(code);
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold leading-none rounded border whitespace-nowrap shrink-0 ${getCapChipClass(
        family,
        'In Scope'
      )}`}
    >
      {code}
    </span>
  );
}

export function CapTagGroup({ codes }: { codes: string[] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {codes.map((code) => (
        <CapTag key={code} code={code} />
      ))}
    </span>
  );
}

export interface SecurityItem {
  id: string;
  address: string;
  suburb: string;
  state: AuState;
  postcode: string;
  propertyType: PropertyType;
  estimatedValue: number;
  titleReference: string;
  allocatedLoanSharePct: number;
}

export interface FacilitySplit {
  id: string;
  name: string;
  rateType: 'Variable' | 'Fixed 2yr' | 'Fixed 3yr';
  repaymentType: RepaymentType;
  hasOffset: boolean;
  offsetCount: number; // 1–10 linked offset accounts
  sharePct: number;
  rateOffset: number; // delta relative to activeProduct.interestRate
}

export interface AuditEvent {
  id: string;
  time: string;
  actor: string;
  code: string;
  message: string;
}

export interface CustomerNotification {
  id: string;
  time: string;
  channel: 'SMS' | 'Email' | 'In-App';
  stage: L1Stage;
  recipient: string;
  title: string;
  preview: string;
  status: 'Delivered';
}

export interface OcrExtractedField {
  id: string;
  label: string;
  value: string;
  confidence: number;
  target?: 'applicant1Income' | 'propertyValue' | 'employerName' | 'depositAvailable';
  numericValue?: number;
}

export interface UploadedDocItem {
  id: string;
  docType: 'Payslip' | 'Notice of Assessment' | 'Contract of Sale';
  fileName: string;
  uploadedAt: string;
  status: 'Extracted' | 'Applied' | 'Manual Review';
  fields: OcrExtractedField[];
}

export interface VerificationTask {
  id: string;
  category: 'Customer' | 'Financial' | 'Security' | 'Credit & Compliance';
  codes: string[];
  title: string;
  detail: string;
  owner: string;
  status: TaskStatus;
  verifiedAt?: string;
}

export interface SettlementActivity {
  id: string;
  codes: string[];
  title: string;
  party: string;
  dueLabel: string;
  completed: boolean;
}

export const SAMPLE_OCR_PRESETS: Record<
  UploadedDocItem['docType'],
  { fileName: string; fields: OcrExtractedField[] }
> = {
  Payslip: {
    fileName: 'Mitchell_Liam_Payslip_Dec2026.pdf',
    fields: [
      { id: 'f-emp', label: 'Employer Name', value: 'Canva Pty Ltd', confidence: 99, target: 'employerName' },
      { id: 'f-sal', label: 'Annualised Gross Base', value: '$168,000', confidence: 96, target: 'applicant1Income', numericValue: 168000 },
      { id: 'f-pay', label: 'Pay Cycle', value: 'Fortnightly (PAYG)', confidence: 98 },
      { id: 'f-ytd', label: 'YTD Gross Earnings', value: '$77,538', confidence: 95 },
    ],
  },
  'Notice of Assessment': {
    fileName: 'ATO_NOA_FY2025_26_Mitchell.pdf',
    fields: [
      { id: 'f-tax', label: 'Taxable Income (FY25–26)', value: '$164,200', confidence: 97 },
      { id: 'f-tfn', label: 'TFN Status', value: 'Redacted (CPS 234 Mask)', confidence: 100 },
      { id: 'f-hecs', label: 'HELP / HECS Balance', value: '$0.00', confidence: 94 },
    ],
  },
  'Contract of Sale': {
    fileName: 'COS_18_Banksia_Ave_ManlyVale.pdf',
    fields: [
      { id: 'f-price', label: 'Contract Purchase Price', value: '$1,180,000', confidence: 98, target: 'propertyValue', numericValue: 1180000 },
      { id: 'f-dep', label: 'Initial Deposit Paid', value: '$118,000', confidence: 92 },
      { id: 'f-set', label: 'Contract Settlement Term', value: '42 days (PEXA)', confidence: 96 },
      { id: 'f-addr', label: 'Title Folio Reference', value: 'NSW-FOL-4482/12', confidence: 88 },
    ],
  },
};
