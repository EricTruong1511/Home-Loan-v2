import { formatRevisionMarkdown } from './revisionHistory';

export interface GovernanceForum {
  id: string;
  forum: string;
  chair: string;
  cadence: string;
  decisionAuthority: string;
  keyOutputs: string;
}

export interface FarAccountableOfficer {
  id: string;
  executiveRole: string;
  farResponsibilityArea: string;
  keyControlsOwned: string;
  linkedRegs: string;
}

export interface CreditDlaTier {
  tier: string;
  role: string;
  maxExposureAud: string;
  maxLvrPct: string;
  dtiAndPolicyScope: string;
  slaTarget: string;
}

export interface RaciRow {
  id: string;
  decision: string;
  productOwner: 'R' | 'A' | 'C' | 'I';
  creditRisk: 'R' | 'A' | 'C' | 'I';
  techArch: 'R' | 'A' | 'C' | 'I';
  legalComp: 'R' | 'A' | 'C' | 'I';
  opsSettlement: 'R' | 'A' | 'C' | 'I';
  execSponsor: 'R' | 'A' | 'C' | 'I';
}

export interface BauTeamSizingRow {
  team: string;
  phase1Fte: number;
  phase2Fte: number;
  phase3Fte: number;
  coreResponsibilities: string;
  primarySla: string;
}

export const TOM_AS_OF = 'Dec 2026 · FAR (REG-23) & BAU Target Operating Model';

export const GOVERNANCE_FORUMS: GovernanceForum[] = [
  {
    id: 'GOV-01',
    forum: 'Home Loan Steering Committee (SteerCo)',
    chair: 'Executive Sponsor (Retail Banking EGM)',
    cadence: 'Fortnightly',
    decisionAuthority: 'Approves funding drawdowns ($11.80M budget), phase exit gates, scope changes >$250k, and Go/No-Go launches.',
    keyOutputs: 'Gate sign-offs (MVP / Pilot / Scale), risk escalations, CFO/CRO alignment.',
  },
  {
    id: 'GOV-02',
    forum: 'Credit Risk & Policy Committee',
    chair: 'Chief Risk Officer (CRO)',
    cadence: 'Monthly (or ad-hoc RBA change)',
    decisionAuthority: 'Approves APRA buffer/floor, DTI ≥6x 20% portfolio cap, HEM tables, LVR postcode limits, and DLA >$3.0M exceptions.',
    keyOutputs: 'Signed Credit Policy updates, ARS 223 concentration review, exception audit.',
  },
  {
    id: 'GOV-03',
    forum: 'Architecture, Security & AI Design Authority',
    chair: 'Chief Information Officer (CIO) / CISO',
    cadence: 'Weekly during build',
    decisionAuthority: 'Governs BIAN 9.0 conformance, AU residency (Sydney/Melbourne), CPS 234 pen-tests, NFR gates, and AI OCR/Copilot model cards.',
    keyOutputs: 'Approved API/LIXI specs, CPS 230 DR sign-off, AI Model Risk clearance.',
  },
  {
    id: 'GOV-04',
    forum: 'Product, Legal & DDO Governance Forum',
    chair: 'General Counsel & Product Owner (Eric)',
    cadence: 'Fortnightly',
    decisionAuthority: 'Approves TMDs (TMD-01..04), A4 customer letters & contracts (OB-01..10, SIGN-01..10), UCT review, and RG 271 complaint triggers.',
    keyOutputs: 'Published TMDs, legal sign-off pack (RSK-09), quarterly DDO review.',
  },
];

export const FAR_ACCOUNTABLE_OFFICERS: FarAccountableOfficer[] = [
  {
    id: 'FAR-01',
    executiveRole: 'EGM Retail & Home Lending (Sponsor)',
    farResponsibilityArea: 'End-to-end Home Loan Product P&L, DDO/TMD distribution & customer outcomes',
    keyControlsOwned: 'Product governance, broker accreditation, pricing transparency, and retention.',
    linkedRegs: 'REG-07, REG-08, REG-09, REG-23',
  },
  {
    id: 'FAR-02',
    executiveRole: 'Chief Risk Officer (CRO)',
    farResponsibilityArea: 'Credit underwriting standards, APRA macroprudential limits & Model Risk',
    keyControlsOwned: '3% APRA buffer, 20% DTI ≥6x cap, HEM/serviceability rules, AI Copilot governance.',
    linkedRegs: 'REG-01, REG-02, REG-03, REG-22, REG-23',
  },
  {
    id: 'FAR-03',
    executiveRole: 'Chief Information Officer (CIO) & CISO',
    farResponsibilityArea: 'Operational resilience, AU data residency, cybersecurity & CDR controls',
    keyControlsOwned: '99.95% availability, RTO ≤15m / RPO ≤5m DR, zero-TFN redaction, 72h CPS 234 breach SLA.',
    linkedRegs: 'REG-04, REG-05, REG-18, REG-23',
  },
  {
    id: 'FAR-04',
    executiveRole: 'Head of Financial Crime & AML/CTF Officer',
    farResponsibilityArea: 'AML/CTF Tranche 2, DVS biometric ID, UBO ≥25%, SMR quarantine & SPF scams',
    keyControlsOwned: 'Zero tipping-off SMR vault, Source of Funds checks, Confirmation of Payee & scam holds.',
    linkedRegs: 'REG-15, REG-16, REG-29, REG-30',
  },
  {
    id: 'FAR-05',
    executiveRole: 'General Counsel & Head of Customer Care',
    farResponsibilityArea: 'NCCP contracts, Privacy/ADM transparency, Hardship, DFV & IDR/AFCA',
    keyControlsOwned: 'Signed legal pack, 21-day hardship SLA, DFV Safe Mode, 30-day RG 271 IDR resolution.',
    linkedRegs: 'REG-10, REG-11, REG-12, REG-17, REG-25, REG-27, REG-28',
  },
];

export const CREDIT_DLA_TIERS: CreditDlaTier[] = [
  {
    tier: 'Tier 1 · Lending Specialist',
    role: 'Retail Banker / Junior Credit Assessor',
    maxExposureAud: '≤ $1,000,000',
    maxLvrPct: '≤ 80% (or ≤95% FHB Scheme)',
    dtiAndPolicyScope: 'Clean PAYG policy deals only; DTI < 6.0x; AVM High confidence; zero policy waivers.',
    slaTarget: '< 24 hrs conditional approval',
  },
  {
    tier: 'Tier 2 · Senior Credit Assessor',
    role: 'Delegated Credit Officer',
    maxExposureAud: '≤ $2,000,000',
    maxLvrPct: '≤ 95% (incl. LMI)',
    dtiAndPolicyScope: 'Self-employed (2yr NOA), streamline 1.0% refi buffer, minor process waivers (CO.3), DTI up to 6.99x within 20% cap.',
    slaTarget: '1–2 business days',
  },
  {
    tier: 'Tier 3 · Credit Manager',
    role: 'Regional / Specialist Credit Lead',
    maxExposureAud: '≤ $3,500,000',
    maxLvrPct: '≤ 95%',
    dtiAndPolicyScope: 'Construction progress loans, Family Guarantors (post-ILA), Small Biz <$5M trusts, policy waivers (CO.9), DTI 7.0x–8.0x.',
    slaTarget: '2–3 business days',
  },
  {
    tier: 'Tier 4 · Chief Credit Officer / Committee',
    role: 'CCO & Credit Risk Committee',
    maxExposureAud: '> $3,500,000 (up to $5.0M)',
    maxLvrPct: 'Per policy (exception review)',
    dtiAndPolicyScope: 'High-value multi-security portfolios, DTI > 8.0x hard-ceiling escalations, and systemic policy amendments.',
    slaTarget: '3–5 business days',
  },
];

export const RACI_MATRIX: RaciRow[] = [
  { id: 'RAC-01', decision: 'Product roadmap, UX & backlog priority', productOwner: 'R', creditRisk: 'C', techArch: 'C', legalComp: 'C', opsSettlement: 'C', execSponsor: 'A' },
  { id: 'RAC-02', decision: 'Credit policy parameters (Buffer, DTI, HEM)', productOwner: 'C', creditRisk: 'R', techArch: 'I', legalComp: 'C', opsSettlement: 'I', execSponsor: 'A' },
  { id: 'RAC-03', decision: 'BIAN 9.0 architecture & AU cloud hosting', productOwner: 'C', creditRisk: 'C', techArch: 'A', legalComp: 'I', opsSettlement: 'I', execSponsor: 'I' },
  { id: 'RAC-04', decision: 'TMD drafts, A4 contracts & UCT legal sign-off', productOwner: 'R', creditRisk: 'C', techArch: 'I', legalComp: 'A', opsSettlement: 'C', execSponsor: 'I' },
  { id: 'RAC-05', decision: 'AI OCR & Credit Copilot model risk clearance', productOwner: 'C', creditRisk: 'A', techArch: 'R', legalComp: 'C', opsSettlement: 'I', execSponsor: 'I' },
  { id: 'RAC-06', decision: '500-deal calculation parity verification', productOwner: 'A', creditRisk: 'R', techArch: 'R', legalComp: 'I', opsSettlement: 'C', execSponsor: 'I' },
  { id: 'RAC-07', decision: '30-broker pilot onboarding & BID audits', productOwner: 'R', creditRisk: 'C', techArch: 'I', legalComp: 'C', opsSettlement: 'R', execSponsor: 'A' },
  { id: 'RAC-08', decision: 'PEXA settlement, FASTRefi & 10-day discharge', productOwner: 'I', creditRisk: 'I', techArch: 'C', legalComp: 'C', opsSettlement: 'A', execSponsor: 'I' },
  { id: 'RAC-09', decision: 'FinCrime SMR quarantine & SPF scam holds', productOwner: 'I', creditRisk: 'C', techArch: 'C', legalComp: 'A', opsSettlement: 'R', execSponsor: 'I' },
  { id: 'RAC-10', decision: 'Hardship (NCC s.72), DFV Safe Mode & IDR/AFCA', productOwner: 'I', creditRisk: 'C', techArch: 'I', legalComp: 'A', opsSettlement: 'R', execSponsor: 'I' },
  { id: 'RAC-11', decision: 'CPS 230 DR failover drill & 5× surge test', productOwner: 'I', creditRisk: 'C', techArch: 'A', legalComp: 'I', opsSettlement: 'R', execSponsor: 'I' },
  { id: 'RAC-12', decision: 'Phase Go/No-Go & Legacy system sunset', productOwner: 'R', creditRisk: 'C', techArch: 'C', legalComp: 'C', opsSettlement: 'C', execSponsor: 'A' },
];

export const BAU_TEAM_SIZING: BauTeamSizingRow[] = [
  {
    team: 'Credit Assessment & Underwriting',
    phase1Fte: 6,
    phase2Fte: 12,
    phase3Fte: 18,
    coreResponsibilities: 'Review AI Copilot memos, verify self-employed/trust financials, execute DLA sign-offs.',
    primarySla: '< 24h Purchase · < 48h Refi',
  },
  {
    team: 'Settlements, PEXA & Discharges',
    phase1Fte: 4,
    phase2Fte: 8,
    phase3Fte: 14,
    coreResponsibilities: 'Verify COI & Guarantor ILA, manage PEXA workspaces, FASTRefi payouts, and ≤10-day discharges.',
    primarySla: '> 98% on-time · ≤ 10 bus. day discharge',
  },
  {
    team: 'Broker Support & Direct Concierge',
    phase1Fte: 4,
    phase2Fte: 8,
    phase3Fte: 12,
    coreResponsibilities: 'Support 30 pilot → national accredited brokers, handle ad-hoc docs (CO.4), assist direct borrowers.',
    primarySla: '1 bus. day supporting doc review',
  },
  {
    team: 'Customer Care, Hardship & IDR',
    phase1Fte: 2,
    phase2Fte: 4,
    phase3Fte: 7,
    coreResponsibilities: 'Manage NCC s.72 hardship notices, DFV Safe Mode cases, RG 271 complaints & AFCA responses.',
    primarySla: '≤ 21d Hardship · ≤ 30d IDR',
  },
  {
    team: 'Financial Crime & Scam Operations',
    phase1Fte: 2,
    phase2Fte: 3,
    phase3Fte: 5,
    coreResponsibilities: 'Investigate quarantined SMRs (zero tipping-off), Tranche 2 UBO escalations, and SPF CoP scam holds.',
    primarySla: '< 4h high-value scam review · 24h AUSTRAC',
  },
  {
    team: 'Platform SRE, Data & Cloud Ops',
    phase1Fte: 3,
    phase2Fte: 4,
    phase3Fte: 6,
    coreResponsibilities: '24×7 AU cloud availability, vendor fallback queues (REG-04), DR drills, and ARS 223 reporting.',
    primarySla: '99.95% uptime · RTO ≤ 15m / RPO ≤ 5m',
  },
];

export function generateOperatingModelMarkdown(): string {
  const totalP1 = BAU_TEAM_SIZING.reduce((s, r) => s + r.phase1Fte, 0);
  const totalP2 = BAU_TEAM_SIZING.reduce((s, r) => s + r.phase2Fte, 0);
  const totalP3 = BAU_TEAM_SIZING.reduce((s, r) => s + r.phase3Fte, 0);

  const lines: string[] = [
    '# Eric Home — Target Operating Model & Governance',
    '',
    `> Governance charter, FAR accountable executives (\`REG-23\`), Credit Delegated Lending Authority (DLA) tiers, RACI matrix, and BAU team sizing. Snapshot: **${TOM_AS_OF}**. Cross-references: [\`docs/business-case.md\`](./business-case.md) · [\`docs/compliance-and-legal.md\`](./compliance-and-legal.md) · [\`docs/delivery-roadmap.md\`](./delivery-roadmap.md).`,
    '',
    '## Governance Forums',
    '',
    '| ID | Forum | Chair | Cadence | Decision Authority | Key Outputs |',
    '| :--- | :--- | :--- | :---: | :--- | :--- |',
  ];

  for (const g of GOVERNANCE_FORUMS) {
    lines.push(`| ${g.id} | **${g.forum}** | ${g.chair} | ${g.cadence} | ${g.decisionAuthority} | ${g.keyOutputs} |`);
  }

  lines.push('', '## FAR Accountable Executives (REG-23)', '');
  lines.push('| ID | Executive Role | FAR Accountability Area | Key Controls Owned | Linked Regs |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const f of FAR_ACCOUNTABLE_OFFICERS) {
    lines.push(`| ${f.id} | **${f.executiveRole}** | ${f.farResponsibilityArea} | ${f.keyControlsOwned} | ${f.linkedRegs} |`);
  }

  lines.push('', '## Credit Delegated Lending Authority (DLA) Tiers', '');
  lines.push('| Tier | Role | Max Exposure | Max LVR | DTI & Policy Scope | Target SLA |');
  lines.push('| :--- | :--- | :---: | :---: | :--- | :---: |');
  for (const d of CREDIT_DLA_TIERS) {
    lines.push(`| **${d.tier}** | ${d.role} | ${d.maxExposureAud} | ${d.maxLvrPct} | ${d.dtiAndPolicyScope} | ${d.slaTarget} |`);
  }

  lines.push('', '## Key Program & BAU Decisions (RACI)', '');
  lines.push('| ID | Decision / Gate | PO (Eric) | Credit Risk | Tech & Arch | Legal & Comp | Ops & Sett | Exec Sponsor |');
  lines.push('| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |');
  for (const r of RACI_MATRIX) {
    lines.push(`| ${r.id} | ${r.decision} | **${r.productOwner}** | **${r.creditRisk}** | **${r.techArch}** | **${r.legalComp}** | **${r.opsSettlement}** | **${r.execSponsor}** |`);
  }

  lines.push('', '## BAU Operations Team Sizing (FTE Ramp)', '');
  lines.push('| Function | Phase 1 (MVP) | Phase 2 (Pilot) | Phase 3 (Scale) | Core Responsibilities | Primary SLA |');
  lines.push('| :--- | :---: | :---: | :---: | :--- | :--- |');
  for (const t of BAU_TEAM_SIZING) {
    lines.push(`| **${t.team}** | ${t.phase1Fte} | ${t.phase2Fte} | ${t.phase3Fte} | ${t.coreResponsibilities} | ${t.primarySla} |`);
  }
  lines.push(`| **TOTAL BAU FTE** | **${totalP1}** | **${totalP2}** | **${totalP3}** | **Full-scale operations across Origination, Care & SRE** | **99.95% · <24–48h SLA** |`);

  lines.push(formatRevisionMarkdown('tom'));
  return lines.join('\n');
}
