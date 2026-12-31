import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ResetIcon } from './Icons';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('React Error Boundary Caught:', error, errorInfo);
    this.setState({ errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--fg)] p-4">
          <div className="max-w-lg w-full rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--fg)]">
                Something interrupted the clock
              </h1>
              <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
                Time Flux hit an unexpected display error. Reload to resume, or clear saved preferences if the issue persists.
              </p>
            </div>

            {this.state.error && (
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs font-mono overflow-auto max-h-52">
                <p className="text-rose-400 font-semibold mb-1.5">
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <pre className="text-[var(--fg-subtle)] whitespace-pre-wrap break-all">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 min-h-[42px] px-4 rounded-xl bg-[var(--accent)] text-[#000000] text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ResetIcon className="w-4 h-4" />
                <span>Reload App</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.clear();
                  } catch {
                    // ignore
                  }
                  window.location.reload();
                }}
                className="flex-1 min-h-[42px] px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer"
              >
                Reset Local Data
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;