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
      message: error?.message || 'Ocorreu um erro inesperado.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-[#E4DDD0] rounded-2xl p-8 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-[#1A1917]">
              Algo interrompeu sua lista de Natal
            </h2>
            <p className="mt-3 text-sm text-[#625D54] leading-relaxed">
              Não foi possível concluir a operação solicitada. Recarregue a página para continuar.
            </p>
            <p className="mt-4 text-xs font-mono bg-[#F2ECE1] text-[#1A1917] p-3 rounded-lg break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#9E1B24] hover:bg-[#7F141C] rounded-lg transition-colors"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
