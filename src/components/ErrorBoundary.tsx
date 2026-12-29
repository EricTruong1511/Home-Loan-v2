import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  isChunkError: boolean;
}

const CHUNK_RELOAD_KEY = 'eric_home_eb_chunk_reload_v1';

function isDynamicImportError(message: string): boolean {
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('ChunkLoadError') ||
    message.includes('Loading chunk')
  );
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, message: '', isChunkError: false };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Something went wrong while loading this workspace.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; path?: string };
      if (parsed?.error) {
        message = parsed.error.includes('Quota exceeded')
          ? 'Daily database quota exceeded. Please try again after midnight Pacific.'
          : `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
      }
    } catch {
      message = error.message || message;
    }
    return {
      hasError: true,
      message,
      isChunkError: isDynamicImportError(message),
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Eric Home ErrorBoundary caught:', error, info);
    if (isDynamicImportError(error.message || '') && !sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
      window.location.reload();
    }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-center">
            <h1 className="text-lg font-bold text-slate-900">
              {this.state.isChunkError ? 'New version available' : 'Unable to load view'}
            </h1>
            <p className="text-xs text-slate-600 break-words">
              {this.state.isChunkError
                ? 'A newer version of Eric Home was deployed. Please reload the page to fetch the latest files.'
                : this.state.message}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem(CHUNK_RELOAD_KEY);
                  window.location.reload();
                }}
                className="px-4 py-2 text-xs font-medium text-brand-on bg-brand rounded-lg hover:bg-brand-hover cursor-pointer"
              >
                Reload latest version
              </button>
              {!this.state.isChunkError && (
                <button
                  type="button"
                  onClick={() => this.setState({ hasError: false, message: '', isChunkError: false })}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
