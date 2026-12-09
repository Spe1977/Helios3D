import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, errorMessage: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  render() {
    if (this.state.hasError) {
      const isEnglish =
        typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('en');
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#060911] p-6 text-[#F1F5F9]">
          <div className="max-w-md rounded-xl border border-slate-700/60 bg-[#0B101C] p-6 text-center">
            <h1 className="font-display text-xl font-bold text-slate-100">Helios 3D</h1>
            <p className="mt-2 text-sm text-slate-300">
              {isEnglish
                ? 'An unexpected rendering error occurred. Reload the page to restore the simulation.'
                : 'Si è verificato un errore imprevisto nella visualizzazione. Ricarica la pagina per ripristinare la simulazione.'}
            </p>
            <p className="mt-2 font-mono text-xs text-slate-400">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              {isEnglish ? 'Reload' : 'Ricarica'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
