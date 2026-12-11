import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  FileText,
  FolderKanban,
  GitBranch,
  Layers,
  Menu,
  Sliders,
  TrendingDown,
  X,
} from 'lucide-react';
import { BorrowingPowerView } from './components/BorrowingPowerView';
import { LoanJourney3StageView } from './components/LoanJourney3StageView';
import { OffsetSimulatorView } from './components/OffsetSimulatorView';
import { PolicyControlsView } from './components/PolicyControlsView';
import { PreApprovalFlowView } from './components/PreApprovalFlowView';
import { ProductsComparisonView } from './components/ProductsComparisonView';
import { ResilientImage } from './components/ResilientImage';
import { ScenariosPipelineView } from './components/ScenariosPipelineView';
import {
  calculateBorrowingPower,
  calculatePurchaseCosts,
  DEFAULT_POLICY,
  getCalculatedProducts,
} from './lib/auHomeLoanMath';
import {
  ApplicationRecord,
  ApplicationStatus,
  BorrowerProfile,
  NavSection,
  PolicyConfig,
  PropertyScenario,
  SavedScenario,
} from './types/loan';

const STORAGE_KEY = 'bayside_home_au_prototype_v1';

const BASE = import.meta.env.BASE_URL;
const COASTAL_HOME_IMG = `${BASE}src/assets/images/au_coastal_home_1797004218359.jpg`;
const MELBOURNE_TERRACE_IMG = `${BASE}src/assets/images/au_melbourne_townhouse_1797004215379.jpg`;
const PO_AVATAR_IMG = `${BASE}src/assets/images/po_profile_avatar_1797004218359.jpg`;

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
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

export default function App() {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [activeNav, setActiveNav] = useState<NavSection>('journey');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [profile, setProfile] = useState<BorrowerProfile>(
    persisted?.profile ?? INITIAL_PROFILE
  );
  const [property, setProperty] = useState<PropertyScenario>(
    persisted?.property ?? INITIAL_PROPERTY
  );
  const [policy, setPolicy] = useState<PolicyConfig>(
    persisted?.policy ?? DEFAULT_POLICY
  );
  const [scenarios, setScenarios] = useState<SavedScenario[]>(
    persisted?.scenarios ?? INITIAL_SCENARIOS
  );
  const [applications, setApplications] = useState<ApplicationRecord[]>(
    persisted?.applications ?? INITIAL_APPLICATIONS
  );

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
    showToast(`Saved "${newScenario.label}" to scenarios.`);
  };

  const handleLoadScenario = (sc: SavedScenario) => {
    setProfile({ ...sc.profile });
    setProperty({ ...sc.property });
    setActiveNav('borrowing');
    showToast(`Loaded "${sc.label}".`);
  };

  const handleDeleteScenario = (id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    showToast('Scenario removed.');
  };

  const handleSubmitApplication = (record: ApplicationRecord) => {
    setApplications((prev) => [record, ...prev]);
    showToast(`Application ${record.referenceNumber} submitted.`);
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
    showToast('Prototype restored to default Australian demo data.');
  };

  const navItems: {
    id: NavSection;
    label: string;
    breadcrumb: string;
    icon: typeof Calculator;
  }[] = [
    {
      id: 'journey',
      label: 'Home loan prototype',
      breadcrumb: 'Capture · Origination · Fulfill',
      icon: GitBranch,
    },
    {
      id: 'borrowing',
      label: 'Borrowing Power',
      breadcrumb: 'Borrowing Power & Duty',
      icon: Calculator,
    },
    {
      id: 'products',
      label: 'Rates & Splits',
      breadcrumb: 'Home Loan Products',
      icon: Layers,
    },
    {
      id: 'simulator',
      label: 'Offset Simulator',
      breadcrumb: 'Offset & Repayments',
      icon: TrendingDown,
    },
    {
      id: 'application',
      label: 'Pre-Approval',
      breadcrumb: 'Digital Pre-Approval',
      icon: FileText,
    },
    {
      id: 'scenarios',
      label: 'Pipeline & Saved',
      breadcrumb: 'Origination Pipeline',
      icon: FolderKanban,
    },
    {
      id: 'policy',
      label: 'Policy Controls',
      breadcrumb: 'Credit Policy Sandbox',
      icon: Sliders,
    },
  ];

  const currentBreadcrumb =
    navItems.find((item) => item.id === activeNav)?.breadcrumb ?? 'Borrowing Power';

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 flex">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveNav('journey')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Eric Home
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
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
        </nav>

        {/* Product Owner Workspace Profile */}
        <div className="p-4 border-t border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 shrink-0">
            <ResilientImage
              src={PO_AVATAR_IMG}
              alt="Home Loan Product Owner"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">AU Home Loans PO</p>
            <p className="text-[11px] text-slate-500 truncate">Australia · AUD · NCCP</p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Eric Home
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
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-red-50 text-[#C80000]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on Left + 1 Primary Action on Right */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8">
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
              <span className="hidden sm:inline whitespace-nowrap shrink-0">Home Loans AU</span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">{currentBreadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveNav('application')}
              className="px-4 py-2 text-xs font-medium text-white bg-[#C80000] rounded-lg hover:bg-[#A10000] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Pre-Approval
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1280px] w-full mx-auto">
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
              onOpenPipeline={() => setActiveNav('scenarios')}
            />
          )}

          {activeNav === 'borrowing' && (
            <BorrowingPowerView
              profile={profile}
              property={property}
              policy={policy}
              assessment={assessment}
              costs={costs}
              activeProduct={activeProduct}
              onProfileChange={(next) => setProfile((prev) => ({ ...prev, ...next }))}
              onPropertyChange={(next) => setProperty((prev) => ({ ...prev, ...next }))}
              onSaveScenario={handleSaveScenario}
              onNavigateProducts={() => setActiveNav('products')}
              onStartPreApproval={() => setActiveNav('application')}
            />
          )}

          {activeNav === 'products' && (
            <ProductsComparisonView
              profile={profile}
              property={property}
              policy={policy}
              products={products}
              loanAmount={costs.loanAmountRequired}
              lvr={costs.lvr}
              onPropertyChange={(next) => setProperty((prev) => ({ ...prev, ...next }))}
              onProceedToSimulator={() => setActiveNav('simulator')}
              onStartPreApproval={() => setActiveNav('application')}
            />
          )}

          {activeNav === 'simulator' && (
            <OffsetSimulatorView
              property={property}
              loanAmount={costs.loanAmountRequired}
              activeProduct={activeProduct}
              onPropertyChange={(next) => setProperty((prev) => ({ ...prev, ...next }))}
              onStartPreApproval={() => setActiveNav('application')}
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
              onViewPipeline={() => setActiveNav('scenarios')}
            />
          )}

          {activeNav === 'scenarios' && (
            <ScenariosPipelineView
              scenarios={scenarios}
              applications={applications}
              onLoadScenario={handleLoadScenario}
              onDeleteScenario={handleDeleteScenario}
              onUpdateApplicationStatus={handleUpdateApplicationStatus}
              onStartNewApplication={() => setActiveNav('application')}
            />
          )}

          {activeNav === 'policy' && (
            <PolicyControlsView
              policy={policy}
              assessment={assessment}
              costs={costs}
              activeProduct={activeProduct}
              onPolicyChange={(next) => setPolicy((prev) => ({ ...prev, ...next }))}
              onResetPolicy={() => {
                setPolicy(DEFAULT_POLICY);
                showToast('Policy parameters restored to APRA baseline.');
              }}
              onResetAllDemoData={handleResetAllDemoData}
            />
          )}
        </main>

        <footer className="px-4 sm:px-8 py-5 border-t border-slate-200 text-xs text-slate-500 max-w-[1280px] w-full mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>Eric Home · Australian Home Loan Interactive Prototype</span>
          <span>Indicative calculations only · Subject to credit assessment</span>
        </footer>
      </div>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
