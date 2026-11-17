import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Erro capturado pelo ErrorBoundary da MinhaIA:', error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleResetStorage = (): void => {
    try {
      localStorage.removeItem('minhaia_neural_nodes_v1');
      localStorage.removeItem('minhaia_neural_synapses_v1');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          id="minhaia-error-fallback"
          data-ref="error-boundary-fallback"
          className="min-h-screen bg-[#08090c] text-[#F5F5F5] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#0e1017] border border-white/10 p-8 text-center space-y-5">
            <div className="w-12 h-12 mx-auto border border-[#c59b27]/40 bg-[#c59b27]/10 flex items-center justify-center text-[#c59b27]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-display uppercase tracking-[0.15em] text-white">
              Recuperação de Estabilidade
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Ocorreu uma falha inesperada na interface da MinhaIA. Seus projetos no disco e
              histórico permanecem intactos.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                id="btn-error-reload"
                data-ref="error-reload"
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#c59b27] text-black text-xs font-semibold uppercase tracking-widest hover:bg-[#d4af37] transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Recarregar
              </button>
              <button
                id="btn-error-reset-cortex"
                data-ref="error-reset-cortex"
                type="button"
                onClick={this.handleResetStorage}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-white/15 text-zinc-300 text-xs uppercase tracking-wider hover:border-[#c59b27] transition cursor-pointer"
              >
                Restaurar Córtex Padrão
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
