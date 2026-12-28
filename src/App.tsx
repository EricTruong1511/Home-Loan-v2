import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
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
  Lightbulb,
  ListChecks,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Milestone,
  Network,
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

// Lazy-load secondary views so the initial landing bundle stays fast and lean
const CalculatorsView = lazy(() =>
  import('./components/CalculatorsView').then((m) => ({ default: m.CalculatorsView }))
);
const PreApprovalFlowView = lazy(() =>
  import('./components/PreApprovalFlowView').then((m) => ({ default: m.PreApprovalFlowView }))
);
const ScenariosPipelineView = lazy(() =>
  import('./components/ScenariosPipelineView').then((m) => ({ default: m.ScenariosPipelineView }))
);
const PortfolioDashboardView = lazy(() =>
  import('./components/PortfolioDashboardView').then((m) => ({ default: m.PortfolioDashboardView }))
);
const PolicyControlsView = lazy(() =>
  import('./components/PolicyControlsView').then((m) => ({ default: m.PolicyControlsView }))
);
const MarketResearchView = lazy(() =>
  import('./components/MarketResearchView').then((m) => ({ default: m.MarketResearchView }))
);
const PainPointsView = lazy(() =>
  import('./components/PainPointsView').then((m) => ({ default: m.PainPointsView }))
);
const CapabilityListView = lazy(() =>
  import('./components/CapabilityListView').then((m) => ({ default: m.CapabilityListView }))
);
const ArchitectureView = lazy(() =>
  import('./components/ArchitectureView').then((m) => ({ default: m.ArchitectureView }))
);
const BpmnProcessView = lazy(() =>
  import('./components/BpmnProcessView').then((m) => ({ default: m.BpmnProcessView }))
);
const ComplianceLegalView = lazy(() =>
  import('./components/ComplianceLegalView').then((m) => ({ default: m.ComplianceLegalView }))
);
const DocumentsTemplatesView = lazy(() =>
  import('./components/DocumentsTemplatesView').then((m) => ({ default: m.DocumentsTemplatesView }))
);
const RoadmapView = lazy(() =>
  import('./components/RoadmapView').then((m) => ({ default: m.RoadmapView }))
);
const PlatformBenchmarkView = lazy(() =>
  import('./components/PlatformBenchmarkView').then((m) => ({ default: m.PlatformBenchmarkView }))
);
const NfrView = lazy(() =>
  import('./components/NfrView').then((m) => ({ default: m.NfrView }))
);
const BusinessCaseView = lazy(() =>
  import('./components/BusinessCaseView').then((m) => ({ default: m.BusinessCaseView }))
);
const ProductSpecView = lazy(() =>
  import('./components/ProductSpecView').then((m) => ({ default: m.ProductSpecView }))
);
const OperatingModelView = lazy(() =>
  import('./components/OperatingModelView').then((m) => ({ default: m.OperatingModelView }))
);
const DataIntegrationView = lazy(() =>
  import('./components/DataIntegrationView').then((m) => ({ default: m.DataIntegrationView }))
);
const PrivacyAiRiskView = lazy(() =>
  import('./components/PrivacyAiRiskView').then((m) => ({ default: m.PrivacyAiRiskView }))
);
const GoLivePlanView = lazy(() =>
  import('./components/GoLivePlanView').then((m) => ({ default: m.GoLivePlanView }))
);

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
    defaultNav: 'businesscase',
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
    nav === 'businesscase' ||
    nav === 'productspec' ||
    nav === 'market' ||
    nav === 'painpoints' ||
    nav === 'benchmark' ||
    nav === 'capabilities' ||
    nav === 'architecture' ||
    nav === 'dataspec' ||
    nav === 'nfr' ||
    nav === 'bpmn' ||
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

function TabLoadingFallback() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8 flex items-center justify-center min-h-[260px]">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span className="w-4 h-4 rounded-full border-2 border-slate-200 border-t-[#C80000] animate-spin" />
        <span>Loading view…</span>
      </div>
    </div>
  );
}

interface SidebarContentProps {
  workspaceMode: WorkspaceMode;
  activeNav: NavSection;
  onModeChange: (mode: WorkspaceMode) => void;
  onSelectNav: (nav: NavSection) => void;
}

function SidebarContent({
  workspaceMode,
  activeNav,
  onModeChange,
  onSelectNav,
}: SidebarContentProps) {
  const groups = NAV_GROUPS_BY_MODE[workspaceMode];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* 3-Mode Audience Switcher */}
      <div className="px-3 pt-4 pb-2">
        <p className="px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace View
        </p>
        <div
          className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg"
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
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer truncate ${
                  active
                    ? 'bg-white text-[#C80000] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-5 overflow-y-auto" aria-label="Primary">
        {groups.map((group, idx) => (
          <div
            key={group.title}
            className={idx > 0 ? 'space-y-1 pt-3 border-t border-slate-100' : 'space-y-1'}
          >
            <p className="px-3 pb-1 text-[11px] font-semibold text-slate-400">{group.title}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-red-50 text-[#C80000]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  const persisted = useMemo(() => loadPersistedState(), []);
  const { user, role, displayName, isCreditOrAdmin, signInWithGoogle, signOut } = useAuth();

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('customer');
  const [activeNav, setActiveNav] = useState<NavSection>('journey');
  const [calculatorSubTab, setCalculatorSubTab] = useState<CalculatorSubTab>('borrowing');
  const [documentsInitialTab, setDocumentsInitialTab] = useState<DocumentsTab>('required');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [portfolioRefreshToken, setPortfolioRefreshToken] = useState(0);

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
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 flex print:bg-white print:block">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30 print:hidden">
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => navigateTo('journey')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0 flex items-center justify-center">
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
          onModeChange={handleModeChange}
          onSelectNav={navigateTo}
        />

        {/* Eric Home Workspace Badge */}
        <div className="p-4 border-t border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
            <ResilientImage
              src={ERIC_MASCOT_IMG}
              alt="Eric koala mascot avatar"
              className="w-full h-full object-cover scale-125"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">Eric · Product Owner</p>
            <p className="text-[11px] text-slate-500 truncate">Eric Home · AU · NCCP</p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
                <span className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0 flex items-center justify-center">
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
                className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent
              workspaceMode={workspaceMode}
              activeNav={activeNav}
              onModeChange={handleModeChange}
              onSelectNav={(nav) => {
                navigateTo(nav);
                setMobileMenuOpen(false);
              }}
            />
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 print:pl-0">
        {/* Top Bar Contract: Breadcrumb on Left + 1 Primary Action on Right */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
              <span className="hidden sm:inline whitespace-nowrap shrink-0">
                {currentModeMeta.label}
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">{currentBreadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <div className="hidden sm:flex items-center gap-2 border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50">
                <div className="text-right leading-tight">
                  <p className="text-[11px] font-semibold text-slate-900 max-w-[120px] truncate">
                    {displayName}
                  </p>
                  <p className="text-[10px] text-slate-500">{ROLE_LABELS[role]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void signOut().then(() => showToast('Signed out.'));
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in
              </button>
            )}
            <button
              type="button"
              onClick={headerCta.action}
              className="px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

          <Suspense fallback={<TabLoadingFallback />}>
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
          </Suspense>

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

        <footer className="px-4 sm:px-8 py-5 border-t border-slate-200 text-xs text-slate-500 max-w-[1280px] w-full mx-auto flex flex-wrap items-center justify-between gap-2 print:hidden">
          <span>Eric Home · Australian Home Loan Interactive Prototype</span>
          <span>Indicative calculations only · Subject to credit assessment</span>
        </footer>
      </div>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg print:hidden"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
