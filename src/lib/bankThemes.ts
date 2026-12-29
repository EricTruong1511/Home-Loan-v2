export type BankThemeId = 'eric-home' | 'cba' | 'westpac' | 'nab' | 'anz';

export interface BankThemeDefinition {
  id: BankThemeId;
  shortCode: string;
  name: string;
  bankLabel: string;
  subtitle: string;
  railBg: string;
  railSurface: string;
  railBorder: string;
  railAccent: string;
  railFooterSignal: string;
  canvas: string;
  hairline: string;
  ink: string;
  brand: string;
  brandHover: string;
  brandOn: string;
  brandText: string;
  brandSoft: string;
  contrastNote: string;
  swatches: [string, string, string];
}

export const BANK_THEME_STORAGE_KEY = 'eric_home_bank_theme_v1';

export const BANK_THEMES: BankThemeDefinition[] = [
  {
    id: 'eric-home',
    shortCode: 'Eric',
    name: 'Eric Home',
    bankLabel: 'Eric Home (Default)',
    subtitle: 'Swiss Obsidian & Crimson',
    railBg: '#0B0E11',
    railSurface: '#151A21',
    railBorder: '#232A34',
    railAccent: '#C80000',
    railFooterSignal: '#86BC25',
    canvas: '#F6F7F9',
    hairline: '#E2E6EC',
    ink: '#0B0E11',
    brand: '#C80000',
    brandHover: '#9E0000',
    brandOn: '#FFFFFF',
    brandText: '#C80000',
    brandSoft: '#FEF2F2',
    contrastNote: 'White on #C80000 · 5.9:1 AA',
    swatches: ['#0B0E11', '#C80000', '#86BC25'],
  },
  {
    id: 'cba',
    shortCode: 'CBA',
    name: 'CommBank',
    bankLabel: 'Commonwealth Bank (CBA)',
    subtitle: 'CommBank Gold & Charcoal',
    railBg: '#121212',
    railSurface: '#1F1F1F',
    railBorder: '#303030',
    railAccent: '#FFCC00',
    railFooterSignal: '#FFCC00',
    canvas: '#F8F7F4',
    hairline: '#E6E3DC',
    ink: '#121212',
    brand: '#FFCC00',
    brandHover: '#E6B800',
    brandOn: '#121212',
    brandText: '#8F6000',
    brandSoft: '#FEF9C3',
    contrastNote: 'Charcoal on #FFCC00 · 13.6:1 AAA',
    swatches: ['#121212', '#FFCC00', '#8F6000'],
  },
  {
    id: 'westpac',
    shortCode: 'WBC',
    name: 'Westpac',
    bankLabel: 'Westpac Banking Corp',
    subtitle: 'Westpac Red & Deep Indigo',
    railBg: '#1F1C4F',
    railSurface: '#2B276B',
    railBorder: '#3C3786',
    railAccent: '#FF4B44',
    railFooterSignal: '#F9A8D4',
    canvas: '#F7F6FA',
    hairline: '#E3E1EE',
    ink: '#1F1C4F',
    brand: '#DA1710',
    brandHover: '#B5120C',
    brandOn: '#FFFFFF',
    brandText: '#DA1710',
    brandSoft: '#FEF2F2',
    contrastNote: 'White on #DA1710 · 5.2:1 AA',
    swatches: ['#1F1C4F', '#DA1710', '#F7F6FA'],
  },
  {
    id: 'nab',
    shortCode: 'NAB',
    name: 'NAB',
    bankLabel: 'National Australia Bank',
    subtitle: 'NAB Crimson & Pitch Carbon',
    railBg: '#181818',
    railSurface: '#262626',
    railBorder: '#383838',
    railAccent: '#E31837',
    railFooterSignal: '#E5E7EB',
    canvas: '#F5F5F5',
    hairline: '#E2E2E2',
    ink: '#181818',
    brand: '#C20000',
    brandHover: '#9A0000',
    brandOn: '#FFFFFF',
    brandText: '#C20000',
    brandSoft: '#FEF2F2',
    contrastNote: 'White on #C20000 · 6.3:1 AA',
    swatches: ['#181818', '#C20000', '#F5F5F5'],
  },
  {
    id: 'anz',
    shortCode: 'ANZ',
    name: 'ANZ',
    bankLabel: 'ANZ Banking Group',
    subtitle: 'ANZ Azure & Pacific Navy',
    railBg: '#002F54',
    railSurface: '#003E6E',
    railBorder: '#0A548C',
    railAccent: '#38BDF8',
    railFooterSignal: '#38BDF8',
    canvas: '#F4F8FB',
    hairline: '#D7E3EE',
    ink: '#002F54',
    brand: '#007DBA',
    brandHover: '#006496',
    brandOn: '#FFFFFF',
    brandText: '#006496',
    brandSoft: '#F0F9FF',
    contrastNote: 'White on #007DBA · 4.6:1 AA',
    swatches: ['#002F54', '#007DBA', '#38BDF8'],
  },
];

export const BANK_THEME_MAP: Record<BankThemeId, BankThemeDefinition> = BANK_THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<BankThemeId, BankThemeDefinition>
);

export function loadSavedBankTheme(): BankThemeId {
  try {
    const saved = localStorage.getItem(BANK_THEME_STORAGE_KEY);
    if (saved && saved in BANK_THEME_MAP) {
      return saved as BankThemeId;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'eric-home';
}

export function applyBankThemeToDocument(themeId: BankThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.bankTheme = themeId;
  try {
    localStorage.setItem(BANK_THEME_STORAGE_KEY, themeId);
  } catch {
    // Ignore storage write errors
  }
}
