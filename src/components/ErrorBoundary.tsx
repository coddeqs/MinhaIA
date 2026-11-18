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
          className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-8 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-xl border border-rose-500/30 bg-rose-500/10 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Recuperação de Estabilidade
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Ocorreu uma falha inesperada na interface da MinhaIA. Seus projetos no disco e
              histórico permanecem intactos.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                id="btn-error-reload"
                data-ref="error-reload"
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-medium hover:bg-[var(--accent-primary-hover)] transition cursor-pointer shadow-sm"
              >
                <RefreshCw className="w-4 h-4" />
                Recarregar Interface
              </button>
              <button
                id="btn-error-reset-cortex"
                data-ref="error-reset-cortex"
                type="button"
                onClick={this.handleResetStorage}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] text-xs hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition cursor-pointer"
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
