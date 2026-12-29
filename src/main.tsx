import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { applyBankThemeToDocument, loadSavedBankTheme } from './lib/bankThemes.ts';
import './index.css';

// Hydrate selected Big 4 AU bank theme before first paint
applyBankThemeToDocument(loadSavedBankTheme());

// Automatically recover once if a stale cached HTML tries to preload an outdated deploy chunk
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  const reloadKey = 'eric_home_chunk_reload_v1';
  if (!sessionStorage.getItem(reloadKey)) {
    sessionStorage.setItem(reloadKey, '1');
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ErrorBoundary>
);
