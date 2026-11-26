import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interruption occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4EFE6] text-[#1A1D19] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FAF8F4] border border-[#E2DACE] rounded-2xl p-8 text-center shadow-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-[#6A655C] mb-3">
              Aura Athletics Concierge
            </p>
            <h1 className="font-serif text-3xl text-[#14291E] mb-3">
              We encountered a brief interruption
            </h1>
            <p className="text-sm text-[#5C584F] mb-6 leading-relaxed">
              Your session state is preserved. Reload to restore the sanctuary experience.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#14291E] text-[#F4EFE6] text-sm font-medium rounded-lg hover:bg-[#1E3B2C] transition-colors cursor-pointer"
            >
              Restore Session
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
