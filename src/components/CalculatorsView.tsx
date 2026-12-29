import { Calculator, Layers, TrendingDown } from 'lucide-react';
import { BorrowingAssessment, PurchaseCosts } from '../lib/auHomeLoanMath';
import {
  BorrowerProfile,
  CalculatedProduct,
  PolicyConfig,
  PropertyScenario,
} from '../types/loan';
import { BorrowingPowerView } from './BorrowingPowerView';
import { OffsetSimulatorView } from './OffsetSimulatorView';
import { ProductsComparisonView } from './ProductsComparisonView';

export type CalculatorSubTab = 'borrowing' | 'products' | 'simulator';

interface CalculatorsViewProps {
  activeSubTab: CalculatorSubTab;
  onSubTabChange: (tab: CalculatorSubTab) => void;
  profile: BorrowerProfile;
  property: PropertyScenario;
  policy: PolicyConfig;
  assessment: BorrowingAssessment;
  costs: PurchaseCosts;
  products: CalculatedProduct[];
  activeProduct: CalculatedProduct;
  onProfileChange: (next: Partial<BorrowerProfile>) => void;
  onPropertyChange: (next: Partial<PropertyScenario>) => void;
  onSaveScenario: () => void;
  onStartPreApproval: () => void;
}

const SUB_TABS: {
  id: CalculatorSubTab;
  label: string;
  description: string;
  icon: typeof Calculator;
}[] = [
  {
    id: 'borrowing',
    label: 'Borrowing Power & Duty',
    description: 'Estimate capacity, stamp duty & LVR',
    icon: Calculator,
  },
  {
    id: 'products',
    label: 'Rates & Splits',
    description: 'Compare variable, fixed & split options',
    icon: Layers,
  },
  {
    id: 'simulator',
    label: 'Offset & Repayments',
    description: 'Model offset balance & extra payments',
    icon: TrendingDown,
  },
];

export function CalculatorsView({
  activeSubTab,
  onSubTabChange,
  profile,
  property,
  policy,
  assessment,
  costs,
  products,
  activeProduct,
  onProfileChange,
  onPropertyChange,
  onSaveScenario,
  onStartPreApproval,
}: CalculatorsViewProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-2 sm:p-2.5 flex flex-wrap gap-1.5">
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSubTabChange(tab.id)}
              className={`flex-1 min-w-[180px] flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-red-50 text-brand-text ring-1 ring-inset ring-red-200/80'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold truncate">{tab.label}</p>
                <p
                  className={`text-[11px] truncate ${
                    active ? 'text-brand-text/80' : 'text-slate-400'
                  }`}
                >
                  {tab.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {activeSubTab === 'borrowing' && (
        <BorrowingPowerView
          profile={profile}
          property={property}
          policy={policy}
          assessment={assessment}
          costs={costs}
          activeProduct={activeProduct}
          onProfileChange={onProfileChange}
          onPropertyChange={onPropertyChange}
          onSaveScenario={onSaveScenario}
          onNavigateProducts={() => onSubTabChange('products')}
          onStartPreApproval={onStartPreApproval}
        />
      )}

      {activeSubTab === 'products' && (
        <ProductsComparisonView
          profile={profile}
          property={property}
          policy={policy}
          products={products}
          loanAmount={costs.loanAmountRequired}
          lvr={costs.lvr}
          onPropertyChange={onPropertyChange}
          onProceedToSimulator={() => onSubTabChange('simulator')}
          onStartPreApproval={onStartPreApproval}
        />
      )}

      {activeSubTab === 'simulator' && (
        <OffsetSimulatorView
          property={property}
          loanAmount={costs.loanAmountRequired}
          activeProduct={activeProduct}
          onPropertyChange={onPropertyChange}
          onStartPreApproval={onStartPreApproval}
        />
      )}
    </div>
  );
}
