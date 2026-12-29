import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Calculator,
  Compass,
  Database,
  DollarSign,
  FileCheck2,
  FileText,
  FolderKanban,
  Gauge,
  GitBranch,
  Home,
  Landmark,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Milestone,
  Network,
  Palette,
  Rocket,
  Scale,
  ShieldCheck,
  Sliders,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import type { CalculatorSubTab } from './components/CalculatorsView';
import type { DocumentsTab } from './components/DocumentsTemplatesView';
import { DocumentRevisionPanel } from './components/DocumentRevisionPanel';
import { LoanJourney3StageView } from './components/LoanJourney3StageView';
import { ResilientImage } from './components/ResilientImage';
import { ROLE_LABELS, useAuth } from './contexts/AuthContext';
import {
  calculateBorrowingPower,
  calculatePurchaseCosts,
  DEFAULT_POLICY,
  getCalculatedProducts,
} from './lib/auHomeLoanMath';
import {
  applyBankThemeToDocument,
  BANK_THEME_MAP,
  BANK_THEMES,
  BankThemeId,
  loadSavedBankTheme,
} from './lib/bankThemes';
import {
  deleteScenarioFromCloud,
  loadPolicyConfigFromCloud,
  savePolicyConfigToCloud,
  saveScenarioToCloud,
} from './lib/cloudStore';
import {
  ApplicationRecord,
  ApplicationStatus,
  BorrowerProfile,
  NavSection,
  PolicyConfig,
  PropertyScenario,
  SavedScenario,
  WorkspaceMode,
} from './types/loan';

import { ArchitectureView } from './components/ArchitectureView';
import { BpmnProcessView } from './components/BpmnProcessView';
import { BusinessCaseView } from './components/BusinessCaseView';
import { CalculatorsView } from './components/CalculatorsView';
import { CapabilityListView } from './components/CapabilityListView';
import { ComplianceLegalView } from './components/ComplianceLegalView';
import { DataIntegrationView } from './components/DataIntegrationView';
import { DatabaseModelView } from './components/DatabaseModelView';
import { DesignSystemView } from './components/DesignSystemView';
import { DocumentsTemplatesView } from './components/DocumentsTemplatesView';
import { ExecutiveProposalView } from './components/ExecutiveProposalView';
import { GoLivePlanView } from './components/GoLivePlanView';
import { MarketResearchView } from './components/MarketResearchView';
import { NfrView } from './components/NfrView';
import { OperatingModelView } from './components/OperatingModelView';
import { PainPointsView } from './components/PainPointsView';
import { PlatformBenchmarkView } from './components/PlatformBenchmarkView';
import { PolicyControlsView } from './components/PolicyControlsView';
import { PortfolioDashboardView } from './components/PortfolioDashboardView';
import { PreApprovalFlowView } from './components/PreApprovalFlowView';
import { PrivacyAiRiskView } from './components/PrivacyAiRiskView';
import { ProductSpecView } from './components/ProductSpecView';
import { RoadmapView } from './components/RoadmapView';
import { ScenariosPipelineView } from './components/ScenariosPipelineView';

const STORAGE_KEY = 'eric_home_au_prototype_v1';
const LEGACY_STORAGE_KEY = 'bayside_home_au_prototype_v1';

const BASE = import.meta.env.BASE_URL;
const COASTAL_HOME_IMG = `${BASE}src/assets/images/au_coastal_home_1797004218359.jpg`;
const MELBOURNE_TERRACE_IMG = `${BASE}src/assets/images/au_melbourne_townhouse_1797004215379.jpg`;
const ERIC_HOME_LOGO_IMG = `${BASE}src/assets/images/eric_home_ai_logo_1797704498333.jpg`;
const ERIC_MASCOT_IMG = `${BASE}src/assets/images/eric_animal_mascot_1798033175576.jpg`;

const INITIAL_PROFILE: BorrowerProfile = {
  purpose: 'owner_occupier',
  applicants: 2,
  applicant1Income: 145000,
  applicant2Income: 110000,
  otherIncome: 12000,
  monthlyLivingExpenses: 3600,
  creditCardLimits: 15000,
  otherMonthlyCommitments: 350,
  dependents: 1,
  hasHecsDebt: false,
  isFirstHomeBuyer: false,
  useFirstHomeGuarantee: false,
};

const INITIAL_PROPERTY: PropertyScenario = {
  state: 'NSW',
  suburb: 'Manly Vale',
  postcode: '2093',
  propertyType: 'house',
  propertyValue: 1150000,
  depositAvailable: 280000,
  loanTermYears: 30,
  repaymentType: 'principal_interest',
  selectedProductId: 'var-offset',
  splitFixedRatio: 50,
  offsetBalance: 45000,
  extraMonthlyRepayment: 350,
  frequency: 'fortnightly',
};

const INITIAL_SCENARIOS: SavedScenario[] = [
  {
    id: 'sc-melbourne-terrace',
    label: 'Fitzroy North Victorian Terrace',
    createdAt: '8 Dec 2026',
    imageUrl: MELBOURNE_TERRACE_IMG,
    profile: {
      ...INITIAL_PROFILE,
      isFirstHomeBuyer: false,
      applicant1Income: 165000,
      applicant2Income: 115000,
    },
    property: {
      ...INITIAL_PROPERTY,
      state: 'VIC',
      suburb: 'Fitzroy North',
      postcode: '3068',
      propertyType: 'townhouse',
      propertyValue: 1280000,
      depositAvailable: 340000,
      selectedProductId: 'split-hybrid',
    },
    snapshot: {
      borrowingPower: 1245000,
      loanAmount: 1012250,
      lvr: 79.1,
      monthlyRepayment: 6018,
      productName: 'Tailored Split Loan',
      interestRate: 5.92,
      stampDuty: 70400,
    },
  },
  {
    id: 'sc-qld-fhb',
    label: 'New Farm First Home Apartment',
    createdAt: '5 Dec 2026',
    imageUrl: COASTAL_HOME_IMG,
    profile: {
      ...INITIAL_PROFILE,
      applicants: 1,
      applicant1Income: 128000,
      applicant2Income: 0,
      dependents: 0,
      isFirstHomeBuyer: true,
      useFirstHomeGuarantee: true,
    },
    property: {
      ...INITIAL_PROPERTY,
      state: 'QLD',
      suburb: 'New Farm',
      postcode: '4005',
      propertyType: 'apartment',
      propertyValue: 690000,
      depositAvailable: 65000,
      selectedProductId: 'var-basic',
    },
    snapshot: {
      borrowingPower: 660000,
      loanAmount: 627150,
      lvr: 90.9,
      monthlyRepayment: 3796,
      productName: 'Simply Variable',
      interestRate: 6.14,
      stampDuty: 0,
    },
  },
];

const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'app-hl-2026-8841',
    referenceNumber: 'HL-2026-8841',
    createdAt: '10 Dec 2026',
    status: 'Conditional Approval',
    applicantName: 'Liam Mitchell',
    coApplicantName: 'Chloe Mitchell',
    email: 'liam.mitchell@example.com.au',
    phone: '0418 552 910',
    employmentType: 'PAYG Full-Time',
    employerName: 'Canva Pty Ltd',
    cdrConnected: true,
    cdrBankName: 'Macquarie Bank',
    idVerified: true,
    avmEstimate: 1465000,
    avmConfidence: 'High',
    propertyAddress: '18 Banksia Avenue, Manly Vale NSW 2093',
    state: 'NSW',
    propertyValue: 1450000,
    loanAmount: 1160000,
    lvr: 80.0,
    productName: 'Tailored Split Loan',
    interestRate: 5.92,
    monthlyRepayment: 6895,
    serviceabilityPass: true,
    borrowingPower: 1295000,
  },
  {
    id: 'app-hl-2026-8790',
    referenceNumber: 'HL-2026-8790',
    createdAt: '7 Dec 2026',
    status: 'Unconditional',
    applicantName: 'Priya Nair',
    email: 'priya.nair@example.com.au',
    phone: '0421 308 774',
    employmentType: 'PAYG Full-Time',
    employerName: 'CSL Limited',
    cdrConnected: true,
    cdrBankName: 'Commonwealth Bank (CBA)',
    idVerified: true,
    avmEstimate: 890000,
    avmConfidence: 'High',
    propertyAddress: '72 St Georges Road, Fitzroy North VIC 3068',
    state: 'VIC',
    propertyValue: 880000,
    loanAmount: 616000,
    lvr: 70.0,
    productName: 'Offset Plus Variable',
    interestRate: 5.97,
    monthlyRepayment: 3681,
    serviceabilityPass: true,
    borrowingPower: 745000,
  },
];

interface PersistedState {
  profile: BorrowerProfile;
  property: PropertyScenario;
  policy: PolicyConfig;
  scenarios: SavedScenario[];
  applications: ApplicationRecord[];
}

function loadPersistedState(): PersistedState | null {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

type NavItem = {
  id: NavSection;
  label: string;
  breadcrumb: string;
  icon: typeof Calculator;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const WORKSPACE_MODES: {
  id: WorkspaceMode;
  label: string;
  shortLabel: string;
  defaultNav: NavSection;
  icon: typeof Home;
}[] = [
  {
    id: 'customer',
    label: 'Customer Demo',
    shortLabel: 'Customer',
    defaultNav: 'journey',
    icon: Home,
  },
  {
    id: 'banker',
    label: 'Banker Desk',
    shortLabel: 'Banker',
    defaultNav: 'scenarios',
    icon: Briefcase,
  },
  {
    id: 'program',
    label: 'Program Docs',
    shortLabel: 'Docs',
    defaultNav: 'proposal',
    icon: Compass,
  },
];

const NAV_GROUPS_BY_MODE: Record<WorkspaceMode, NavGroup[]> = {
  customer: [
    {
      title: 'Customer Journey',
      items: [
        {
          id: 'journey',
          label: 'Home loan prototype',
          breadcrumb: 'Explore → Close (6-Stage)',
          icon: GitBranch,
        },
        {
          id: 'calculators',
          label: 'Calculators',
          breadcrumb: 'Borrowing, Rates & Offset',
          icon: Calculator,
        },
        {
          id: 'application',
          label: 'Pre-Approval',
          breadcrumb: 'Self-Serve Pre-Approval',
          icon: FileText,
        },
        {
          id: 'documents',
          label: 'Documents & Letters',
          breadcrumb: 'Home Loan Documents & Letters',
          icon: FileCheck2,
        },
      ],
    },
  ],
  banker: [
    {
      title: 'Banker Workspace',
      items: [
        {
          id: 'scenarios',
          label: 'Pipeline & Saved',
          breadcrumb: 'Origination Pipeline',
          icon: FolderKanban,
        },
        {
          id: 'portfolio',
          label: 'Portfolio & DTI Cap',
          breadcrumb: 'Portfolio & APRA DTI Cap',
          icon: ShieldCheck,
        },
        {
          id: 'policy',
          label: 'Policy Controls',
          breadcrumb: 'Credit Policy Sandbox',
          icon: Sliders,
        },
        {
          id: 'documents',
          label: 'Documents & Letters',
          breadcrumb: 'Home Loan Documents & Letters',
          icon: FileCheck2,
        },
      ],
    },
  ],
  program: [
    {
      title: 'Strategy & Commercial',
      items: [
        {
          id: 'proposal',
          label: 'Executive Proposal',
          breadcrumb: 'Executive Project Proposal & Board Brief',
          icon: Landmark,
        },
        {
          id: 'businesscase',
          label: 'Business Case & ROI',
          breadcrumb: 'Business Case & Financial Model',
          icon: DollarSign,
        },
        {
          id: 'productspec',
          label: 'Product & Credit Spec',
          breadcrumb: 'Product & Credit Policy Specification',
          icon: BookOpen,
        },
        {
          id: 'market',
          label: 'Market Research',
          breadcrumb: 'AU Market Research',
          icon: BarChart3,
        },
        {
          id: 'painpoints',
          label: 'Pain Points & Solutions',
          breadcrumb: 'Pain Points & Solutions',
          icon: Lightbulb,
        },
        {
          id: 'benchmark',
          label: 'Platform Benchmark',
          breadcrumb: 'Platform Benchmark',
          icon: Award,
        },
      ],
    },
    {
      title: 'Design & Engineering',
      items: [
        {
          id: 'capabilities',
          label: 'Capability List',
          breadcrumb: 'Program Capability List',
          icon: ListChecks,
        },
        {
          id: 'architecture',
          label: 'Architecture',
          breadcrumb: 'Target Architecture',
          icon: Network,
        },
        {
          id: 'dataspec',
          label: 'Data & Integration',
          breadcrumb: 'Data, Integration & Migration Spec',
          icon: Database,
        },
        {
          id: 'dbmodel',
          label: 'Database & Data Model',
          breadcrumb: 'Database Conceptual & Data Model',
          icon: Layers,
        },
        {
          id: 'nfr',
          label: 'Non-Functional (NFR)',
          breadcrumb: 'Non-Functional Requirements',
          icon: Gauge,
        },
        {
          id: 'bpmn',
          label: 'BPMN Process',
          breadcrumb: 'BPMN 2.0 Loan Process',
          icon: Workflow,
        },
        {
          id: 'designsystem',
          label: 'Design System & Brand',
          breadcrumb: 'Design System & Brand Guidelines',
          icon: Palette,
        },
      ],
    },
    {
      title: 'Governance & Delivery',
      items: [
        {
          id: 'tom',
          label: 'Operating Model & FAR',
          breadcrumb: 'Target Operating Model & Governance',
          icon: Users,
        },
        {
          id: 'compliance',
          label: 'Compliance & Legal',
          breadcrumb: 'Compliance & Legal Register',
          icon: Scale,
        },
        {
          id: 'privacyai',
          label: 'Privacy & AI Risk',
          breadcrumb: 'Privacy Impact & AI Risk Assessment',
          icon: Lock,
        },
        {
          id: 'documents',
          label: 'Documents & Letters',
          breadcrumb: 'Home Loan Documents & Letters',
          icon: FileCheck2,
        },
        {
          id: 'roadmap',
          label: 'Delivery Roadmap',
          breadcrumb: 'Delivery Roadmap & Risks',
          icon: Milestone,
        },
        {
          id: 'golive',
          label: 'Go-Live & Change Plan',
          breadcrumb: 'Test, Pilot & Go-Live Readiness Plan',
          icon: Rocket,
        },
      ],
    },
  ],
};

function findPrimaryModeForNav(nav: NavSection): WorkspaceMode {
  if (nav === 'scenarios' || nav === 'portfolio' || nav === 'policy') return 'banker';
  if (
    nav === 'proposal' ||
    nav === 'businesscase' ||
    nav === 'productspec' ||
    nav === 'market' ||
    nav === 'painpoints' ||
    nav === 'benchmark' ||
    nav === 'capabilities' ||
    nav === 'architecture' ||
    nav === 'dataspec' ||
    nav === 'dbmodel' ||
    nav === 'nfr' ||
    nav === 'bpmn' ||
    nav === 'designsystem' ||
    nav === 'tom' ||
    nav === 'compliance' ||
    nav === 'privacyai' ||
    nav === 'roadmap' ||
    nav === 'golive'
  ) {
    return 'program';
  }
  return 'customer';
}

function getAllNavItems(): NavItem[] {
  return [
    ...NAV_GROUPS_BY_MODE.customer.flatMap((g) => g.items),
    ...NAV_GROUPS_BY_MODE.banker.flatMap((g) => g.items),
    ...NAV_GROUPS_BY_MODE.program.flatMap((g) => g.items),
  ];
}

const ALL_NAV_ITEMS = getAllNavItems();

function isCalculatorSubTab(section: NavSection): section is CalculatorSubTab {
  return section === 'borrowing' || section === 'products' || section === 'simulator';
}


interface SidebarContentProps {
  workspaceMode: WorkspaceMode;
  activeNav: NavSection;
  activeTheme: BankThemeId;
  onModeChange: (mode: WorkspaceMode) => void;
  onSelectNav: (nav: NavSection) => void;
  onSelectTheme: (themeId: BankThemeId) => void;
}

function SidebarContent({
  workspaceMode,
  activeNav,
  activeTheme,
  onModeChange,
  onSelectNav,
  onSelectTheme,
}: SidebarContentProps) {
  const groups = NAV_GROUPS_BY_MODE[workspaceMode];
  const currentThemeMeta = BANK_THEME_MAP[activeTheme];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* 3-Mode Audience Switcher — Dark Rail Housing */}
      <div className="px-3.5 pt-4 pb-2.5">
        <p className="px-1 pb-2 text-[11px] font-medium text-rail-muted">
          Workspace Mode
        </p>
        <div
          className="grid grid-cols-3 gap-1 bg-rail-surface border border-rail-border p-1 rounded-md"
          role="tablist"
          aria-label="Workspace mode"
        >
          {WORKSPACE_MODES.map((m) => {
            const active = workspaceMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(m.id)}
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-xs transition-colors cursor-pointer truncate ${
                  active
                    ? 'bg-white text-[#0B0E11]'
                    : 'text-rail-text hover:text-white'
                }`}
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-5 overflow-y-auto obsidian-scroll" aria-label="Primary">
        {groups.map((group, idx) => (
          <div
            key={group.title}
            className={idx > 0 ? 'space-y-1 pt-4 border-t border-rail-border' : 'space-y-1'}
          >
            <p className="px-3 pb-1 text-[11px] font-medium text-rail-muted">{group.title}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-rail-surface text-white font-semibold'
                      : 'text-rail-text font-medium hover:bg-rail-surface/70 hover:text-white'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-rail-accent rounded-r-xs"
                    />
                  )}
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-rail-accent' : 'text-rail-muted'}`}
                    strokeWidth={active ? 2.1 : 1.75}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Big 4 AU Bank Theme Switcher */}
      <div className="px-3.5 py-3 border-t border-rail-border">
        <div className="px-1 pb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-rail-muted">Bank Theme</span>
          <span className="text-[11px] font-mono text-white truncate">
            {currentThemeMeta.name}
          </span>
        </div>
        <div
          className="grid grid-cols-5 gap-1 bg-rail-surface border border-rail-border p-1 rounded-md"
          role="group"
          aria-label="Select Big 4 AU bank theme"
        >
          {BANK_THEMES.map((theme) => {
            const selected = activeTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={selected}
                title={`${theme.bankLabel} — ${theme.subtitle}`}
                onClick={() => onSelectTheme(theme.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-0.5 rounded-xs transition-colors cursor-pointer ${
                  selected
                    ? 'bg-white text-[#0B0E11] font-bold'
                    : 'text-rail-text hover:text-white hover:bg-white/5 font-medium'
                }`}
              >
                <span className="w-5 h-1.5 rounded-xs overflow-hidden flex border border-black/15 shrink-0">
                  <span className="w-1/2 h-full" style={{ backgroundColor: theme.railBg }} />
                  <span className="w-1/2 h-full" style={{ backgroundColor: theme.brand }} />
                </span>
                <span className="text-[10px] leading-none tracking-tight whitespace-nowrap">
                  {theme.shortCode}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const persisted = useMemo(() => loadPersistedState(), []);
  const { user, role, displayName, isCreditOrAdmin, signInWithGoogle, signOut } = useAuth();

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('customer');
  const [activeNav, setActiveNav] = useState<NavSection>('journey');
  const [activeTheme, setActiveTheme] = useState<BankThemeId>(() => loadSavedBankTheme());
  const [calculatorSubTab, setCalculatorSubTab] = useState<CalculatorSubTab>('borrowing');
  const [documentsInitialTab, setDocumentsInitialTab] = useState<DocumentsTab>('required');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [portfolioRefreshToken, setPortfolioRefreshToken] = useState(0);

  useEffect(() => {
    applyBankThemeToDocument(activeTheme);
  }, [activeTheme]);

  const [profile, setProfile] = useState<BorrowerProfile>(
    persisted?.profile ?? INITIAL_PROFILE
  );
  const [property, setProperty] = useState<PropertyScenario>(
    persisted?.property ?? INITIAL_PROPERTY
  );
  const [policy, setPolicy] = useState<PolicyConfig>(() => ({
    ...DEFAULT_POLICY,
    ...(persisted?.policy ?? {}),
  }));
  const [scenarios, setScenarios] = useState<SavedScenario[]>(
    persisted?.scenarios ?? INITIAL_SCENARIOS
  );
  const [applications, setApplications] = useState<ApplicationRecord[]>(
    persisted?.applications ?? INITIAL_APPLICATIONS
  );
  const [selectedAppId, setSelectedAppId] = useState<string | null>(
    (persisted?.applications ?? INITIAL_APPLICATIONS)[0]?.id ?? null
  );

  // Centralized navigation keeps deep-links ('borrowing' | 'products' | 'simulator') working
  const navigateTo = (section: NavSection) => {
    if (isCalculatorSubTab(section)) {
      setCalculatorSubTab(section);
      setActiveNav('calculators');
      setWorkspaceMode('customer');
      return;
    }

    setActiveNav(section);

    // Keep the active item visible inside the current mode (documents lives in both customer & banker)
    const visibleInCurrentMode = NAV_GROUPS_BY_MODE[workspaceMode].some((g) =>
      g.items.some((i) => i.id === section)
    );
    if (!visibleInCurrentMode) {
      setWorkspaceMode(findPrimaryModeForNav(section));
    }
  };

  const handleModeChange = (mode: WorkspaceMode) => {
    setWorkspaceMode(mode);
    const hasCurrent = NAV_GROUPS_BY_MODE[mode].some((g) =>
      g.items.some((i) => i.id === activeNav)
    );
    if (!hasCurrent) {
      const target = WORKSPACE_MODES.find((m) => m.id === mode)?.defaultNav ?? 'journey';
      setActiveNav(target);
    }
  };

  // Load shared org credit policy from Firestore when signed in
  useEffect(() => {
    if (!user) return;
    let active = true;
    loadPolicyConfigFromCloud()
      .then((cloudPolicy) => {
        if (active && cloudPolicy) {
          setPolicy((prev) => ({ ...prev, ...cloudPolicy }));
        }
      })
      .catch(() => {
        // Fallback silently to local policy baseline
      });
    return () => {
      active = false;
    };
  }, [user]);

  // Persist changes locally
  useEffect(() => {
    try {
      const stateToSave: PersistedState = {
        profile,
        property,
        policy,
        scenarios,
        applications,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, property, policy, scenarios, applications]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleSelectTheme = (themeId: BankThemeId) => {
    setActiveTheme(themeId);
    const meta = BANK_THEME_MAP[themeId];
    showToast(`Theme switched to ${meta.bankLabel} (${meta.subtitle}).`);
  };

  // Real-time Australian home loan computations
  const costs = useMemo(
    () => calculatePurchaseCosts(property, profile, policy),
    [property, profile, policy]
  );

  const products = useMemo(
    () =>
      getCalculatedProducts(
        property,
        profile,
        costs.lvr,
        costs.loanAmountRequired,
        policy
      ),
    [property, profile, costs.lvr, costs.loanAmountRequired, policy]
  );

  const activeProduct = useMemo(
    () => products.find((p) => p.id === property.selectedProductId) ?? products[0],
    [products, property.selectedProductId]
  );

  const assessment = useMemo(
    () =>
      calculateBorrowingPower(
        profile,
        activeProduct.interestRate,
        property.loanTermYears,
        policy
      ),
    [profile, activeProduct.interestRate, property.loanTermYears, policy]
  );

  const handleSaveScenario = () => {
    const newScenario: SavedScenario = {
      id: `sc-${Date.now()}`,
      label: `${property.suburb || property.state} ${
        property.propertyType === 'house'
          ? 'House'
          : property.propertyType === 'townhouse'
          ? 'Townhouse'
          : property.propertyType === 'apartment'
          ? 'Apartment'
          : 'New Build'
      }`,
      createdAt: new Date().toLocaleDateString('en-AU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      imageUrl:
        property.state === 'VIC' ? MELBOURNE_TERRACE_IMG : COASTAL_HOME_IMG,
      profile: { ...profile },
      property: { ...property },
      snapshot: {
        borrowingPower: assessment.maxBorrowingPower,
        loanAmount: costs.loanAmountRequired,
        lvr: costs.lvr,
        monthlyRepayment: activeProduct.monthlyRepayment,
        productName: activeProduct.name,
        interestRate: activeProduct.interestRate,
        stampDuty: costs.stampDuty,
      },
    };
    setScenarios((prev) => [newScenario, ...prev]);
    if (user) {
      void saveScenarioToCloud({
        id: newScenario.id,
        label: newScenario.label,
        state: property.state,
        suburb: property.suburb,
        propertyType: property.propertyType,
        propertyValue: property.propertyValue,
        depositAvailable: property.depositAvailable,
        loanAmount: costs.loanAmountRequired,
        lvr: costs.lvr,
        borrowingPower: assessment.maxBorrowingPower,
        monthlyRepayment: activeProduct.monthlyRepayment,
        productName: activeProduct.name,
        interestRate: activeProduct.interestRate,
        stampDuty: costs.stampDuty,
      });
    }
    showToast(`Saved "${newScenario.label}" to scenarios.`);
  };

  const handleLoadScenario = (sc: SavedScenario) => {
    setProfile({ ...sc.profile });
    setProperty({ ...sc.property });
    navigateTo('borrowing');
    showToast(`Loaded "${sc.label}" into Calculators.`);
  };

  const handleDeleteScenario = (id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    if (user) {
      void deleteScenarioFromCloud(id).catch(() => undefined);
    }
    showToast('Scenario removed.');
  };

  const handleSubmitApplication = (record: ApplicationRecord) => {
    setApplications((prev) => [record, ...prev]);
    setSelectedAppId(record.id);
    showToast(`Application ${record.referenceNumber} submitted.`);
  };

  const handleOpenDocumentsForApp = (appId: string, tab: DocumentsTab = 'outbound') => {
    setSelectedAppId(appId);
    setDocumentsInitialTab(tab);
    setActiveNav('documents');
    if (workspaceMode === 'program') {
      setWorkspaceMode('banker');
    }
  };

  const handleUpdateApplicationStatus = (id: string, status: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
    showToast(`Application moved to ${status}.`);
  };

  const handleResetAllDemoData = () => {
    setProfile(INITIAL_PROFILE);
    setProperty(INITIAL_PROPERTY);
    setPolicy(DEFAULT_POLICY);
    setScenarios(INITIAL_SCENARIOS);
    setApplications(INITIAL_APPLICATIONS);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    showToast('Prototype restored to default Australian demo data.');
  };

  const currentModeMeta =
    WORKSPACE_MODES.find((m) => m.id === workspaceMode) ?? WORKSPACE_MODES[0];

  const currentBreadcrumb =
    ALL_NAV_ITEMS.find((item) => item.id === activeNav)?.breadcrumb ?? 'Home loan prototype';

  const revisionDocKey =
    activeNav === 'calculators'
      ? calculatorSubTab
      : activeNav === 'journey' ||
        activeNav === 'application' ||
        activeNav === 'scenarios' ||
        activeNav === 'portfolio' ||
        activeNav === 'policy'
      ? activeNav
      : null;

  const headerCta =
    workspaceMode === 'program'
      ? { label: 'Open Prototype', action: () => navigateTo('journey') }
      : workspaceMode === 'banker'
      ? { label: 'New Application', action: () => navigateTo('application') }
      : { label: 'Start Pre-Approval', action: () => navigateTo('application') };

  return (
    <div className="min-h-screen bg-canvas text-ink flex print:bg-white print:block">
      {/* Desktop Institutional Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-rail-obsidian text-slate-200 border-r border-rail-border z-30 print:hidden">
        <div className="h-16 px-5 flex items-center border-b border-rail-border">
          <button
            type="button"
            onClick={() => navigateTo('journey')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-md overflow-hidden border border-rail-border bg-white shrink-0 flex items-center justify-center">
              <img
                src={ERIC_HOME_LOGO_IMG}
                alt="Eric Home logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-125"
              />
            </span>
            <span>Eric Home</span>
          </button>
        </div>

        <SidebarContent
          workspaceMode={workspaceMode}
          activeNav={activeNav}
          activeTheme={activeTheme}
          onModeChange={handleModeChange}
          onSelectNav={navigateTo}
          onSelectTheme={handleSelectTheme}
        />

        {/* Eric Home Executive Profile Footer */}
        <div className="p-4 border-t border-rail-border flex items-center gap-3 bg-rail-obsidian">
          <div className="w-9 h-9 rounded-md overflow-hidden border border-rail-border bg-rail-surface shrink-0 flex items-center justify-center">
            <ResilientImage
              src={ERIC_MASCOT_IMG}
              alt="Eric koala mascot avatar"
              className="w-full h-full object-cover scale-125"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">Eric · Product Owner</p>
            <p className="text-[11px] font-mono text-rail-signal truncate">
              AU · {BANK_THEME_MAP[activeTheme].shortCode} Theme
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-[#0B0E11]/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-rail-obsidian text-slate-200 h-full flex flex-col border-r border-rail-border z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-rail-border">
              <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white">
                <span className="w-8 h-8 rounded-md overflow-hidden border border-rail-border bg-white shrink-0 flex items-center justify-center">
                  <img
                    src={ERIC_HOME_LOGO_IMG}
                    alt="Eric Home logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover scale-125"
                  />
                </span>
                <span>Eric Home</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent
              workspaceMode={workspaceMode}
              activeNav={activeNav}
              activeTheme={activeTheme}
              onModeChange={handleModeChange}
              onSelectNav={(nav) => {
                navigateTo(nav);
                setMobileMenuOpen(false);
              }}
              onSelectTheme={handleSelectTheme}
            />
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 print:pl-0">
        {/* Top Bar Contract: Breadcrumb on Left + 1 Primary Action on Right */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-hairline px-4 sm:px-8 flex items-center justify-between gap-8 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-ink cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#667085] min-w-0">
              <span className="hidden sm:inline whitespace-nowrap shrink-0">
                {currentModeMeta.label}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-ink truncate">{currentBreadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <div className="hidden sm:flex items-center gap-2 border border-hairline rounded-md px-2.5 py-1.5 bg-canvas">
                <div className="text-right leading-tight">
                  <p className="text-[11px] font-semibold text-ink max-w-[120px] truncate">
                    {displayName}
                  </p>
                  <p className="text-[10px] text-[#667085]">{ROLE_LABELS[role]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void signOut().then(() => showToast('Signed out.'));
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-1 text-slate-500 hover:text-ink cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-ink bg-white border border-hairline rounded-md hover:bg-canvas transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in
              </button>
            )}
            <button
              type="button"
              onClick={headerCta.action}
              className="px-4 py-2 text-xs font-semibold text-brand-on bg-brand rounded-md hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {headerCta.label}
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1280px] w-full mx-auto print:p-0 print:max-w-none">
          {activeNav === 'journey' && (
            <LoanJourney3StageView
              profile={profile}
              property={property}
              policy={policy}
              assessment={assessment}
              costs={costs}
              products={products}
              activeProduct={activeProduct}
              onProfileChange={(next) => setProfile((prev) => ({ ...prev, ...next }))}
              onPropertyChange={(next) => setProperty((prev) => ({ ...prev, ...next }))}
              onCompleteFulfillment={handleSubmitApplication}
              onCloudLoanSaved={() => setPortfolioRefreshToken((t) => t + 1)}
              onOpenPipeline={() => navigateTo('scenarios')}
              onOpenCapabilities={() => navigateTo('capabilities')}
              onNavigateSection={navigateTo}
              onNotify={showToast}
            />
          )}

            {activeNav === 'calculators' && (
              <CalculatorsView
                activeSubTab={calculatorSubTab}
                onSubTabChange={setCalculatorSubTab}
                profile={profile}
                property={property}
                policy={policy}
                assessment={assessment}
                costs={costs}
                products={products}
                activeProduct={activeProduct}
                onProfileChange={(next) => setProfile((prev) => ({ ...prev, ...next }))}
                onPropertyChange={(next) => setProperty((prev) => ({ ...prev, ...next }))}
                onSaveScenario={handleSaveScenario}
                onStartPreApproval={() => navigateTo('application')}
              />
            )}

            {activeNav === 'application' && (
              <PreApprovalFlowView
                profile={profile}
                property={property}
                policy={policy}
                assessment={assessment}
                costs={costs}
                activeProduct={activeProduct}
                onPropertyChange={(next) => setProperty((prev) => ({ ...prev, ...next }))}
                onSubmitApplication={handleSubmitApplication}
                onOpenSignPack={(appId) => handleOpenDocumentsForApp(appId, 'sign')}
                onViewPipeline={() => navigateTo('scenarios')}
              />
            )}

            {activeNav === 'scenarios' && (
              <ScenariosPipelineView
                scenarios={scenarios}
                applications={applications}
                onLoadScenario={handleLoadScenario}
                onDeleteScenario={handleDeleteScenario}
                onUpdateApplicationStatus={handleUpdateApplicationStatus}
                onStartNewApplication={() => navigateTo('application')}
                onOpenDocuments={(appId) => handleOpenDocumentsForApp(appId, 'outbound')}
                onNotify={showToast}
              />
            )}

            {activeNav === 'portfolio' && (
              <PortfolioDashboardView
                policy={policy}
                refreshToken={portfolioRefreshToken}
                onNotify={showToast}
              />
            )}

            {activeNav === 'policy' && (
              <PolicyControlsView
                policy={policy}
                assessment={assessment}
                costs={costs}
                activeProduct={activeProduct}
                canSaveToCloud={isCreditOrAdmin}
                onSavePolicyToCloud={async () => {
                  await savePolicyConfigToCloud(policy);
                  showToast('Shared organisation credit policy saved to cloud.');
                }}
                onPolicyChange={(next) => setPolicy((prev) => ({ ...prev, ...next }))}
                onResetPolicy={() => {
                  setPolicy(DEFAULT_POLICY);
                  showToast('Policy parameters restored to APRA baseline.');
                }}
                onResetAllDemoData={handleResetAllDemoData}
              />
            )}

            {activeNav === 'market' && (
              <MarketResearchView
                onNotify={showToast}
                onOpenPainPointsDoc={() => navigateTo('painpoints')}
              />
            )}

            {activeNav === 'painpoints' && (
              <PainPointsView
                onNotify={showToast}
                onNavigate={navigateTo}
              />
            )}

            {activeNav === 'capabilities' && (
              <CapabilityListView onNotify={showToast} />
            )}

            {activeNav === 'architecture' && (
              <ArchitectureView
                onNotify={showToast}
                onOpenNfr={() => navigateTo('nfr')}
              />
            )}

            {activeNav === 'nfr' && <NfrView onNotify={showToast} />}

            {activeNav === 'bpmn' && <BpmnProcessView onNotify={showToast} />}

            {activeNav === 'designsystem' && (
              <DesignSystemView
                activeTheme={activeTheme}
                onSelectTheme={handleSelectTheme}
                onNotify={showToast}
              />
            )}

            {activeNav === 'compliance' && (
              <ComplianceLegalView onNotify={showToast} />
            )}

            {activeNav === 'documents' && (
              <DocumentsTemplatesView
                property={property}
                costs={costs}
                activeProduct={activeProduct}
                policy={policy}
                applications={applications}
                selectedAppId={selectedAppId}
                onSelectAppId={setSelectedAppId}
                initialTab={documentsInitialTab}
                onNotify={showToast}
              />
            )}

            {activeNav === 'roadmap' && <RoadmapView onNotify={showToast} />}

            {activeNav === 'proposal' && (
              <ExecutiveProposalView onNotify={showToast} onNavigate={navigateTo} />
            )}

            {activeNav === 'businesscase' && (
              <BusinessCaseView onNotify={showToast} />
            )}

            {activeNav === 'productspec' && (
              <ProductSpecView onNotify={showToast} />
            )}

            {activeNav === 'tom' && (
              <OperatingModelView onNotify={showToast} />
            )}

            {activeNav === 'dataspec' && (
              <DataIntegrationView onNotify={showToast} />
            )}

            {activeNav === 'dbmodel' && (
              <DatabaseModelView
                onNotify={showToast}
                onOpenDataSpec={() => navigateTo('dataspec')}
              />
            )}

            {activeNav === 'privacyai' && (
              <PrivacyAiRiskView onNotify={showToast} />
            )}

            {activeNav === 'golive' && (
              <GoLivePlanView onNotify={showToast} />
            )}

            {activeNav === 'benchmark' && (
              <PlatformBenchmarkView
                onNotify={showToast}
                onOpenPrototype={() => navigateTo('journey')}
              />
            )}

          {revisionDocKey && (
            <div className="print:hidden">
              <DocumentRevisionPanel
                key={revisionDocKey}
                docKey={revisionDocKey}
                onNotify={showToast}
              />
            </div>
          )}
        </main>

        <footer className="px-4 sm:px-8 py-5 border-t border-hairline text-xs text-[#667085] max-w-[1280px] w-full mx-auto flex flex-wrap items-center justify-between gap-2 print:hidden">
          <span>Eric Home · Australian Home Loan Transformation Suite</span>
          <span>TOGAF 10 · BIAN 9.0 · ISO 20022 · NCCP &amp; APRA Aligned · Indicative only</span>
        </footer>
      </div>

      {/* Subtle Institutional Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-rail-obsidian border border-rail-border text-white text-xs font-medium px-4 py-2.5 rounded-md shadow-lg print:hidden"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
