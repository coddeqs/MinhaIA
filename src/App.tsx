import { useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Cpu,
  Factory,
  Moon,
  Network,
  Sun,
} from 'lucide-react';
import { AntigravityBrainView } from './components/AntigravityBrainView';
import { AutonomousAgentView } from './components/AutonomousAgentView';
import { DnaCatalogView } from './components/DnaCatalogView';
import { NeuralGraphView } from './components/NeuralGraphView';
import { ProjectFactoryView } from './components/ProjectFactoryView';
import { ToastHost } from './components/Toast';
import {
  neuralGraphService,
  NeuralStateSnapshot,
} from './services/neuralGraphService';
import { ScoutServerState } from './types';

type ActiveTab = 'cortex' | 'agent' | 'factory' | 'dna' | 'plugin';
type CockpitTheme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'minhaia_theme_v1';

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  subtitle: string;
  Icon: typeof Network;
}> = [
  {
    id: 'cortex',
    label: 'Córtex Neural',
    subtitle: 'Grafo vivo de projetos, arquitetura e sinapses',
    Icon: Network,
  },
  {
    id: 'agent',
    label: 'Agente & APIs IA',
    subtitle: 'Mineração contínua, Ollama local, cloud e auditoria',
    Icon: Bot,
  },
  {
    id: 'factory',
    label: 'Fábrica Unificada',
    subtitle: 'Intermediação por IA, 5 direções visuais e DESIGN.md',
    Icon: Factory,
  },
  {
    id: 'dna',
    label: 'DNA & Snippets',
    subtitle: 'Padrões Datechnologia e blocos reutilizáveis',
    Icon: BookOpen,
  },
  {
    id: 'plugin',
    label: 'Plugin Antigravity',
    subtitle: 'Integração global, skills e histórico de gerações',
    Icon: Cpu,
  },
];

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cortex');
  const [theme, setTheme] = useState<CockpitTheme>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [serverOnline, setServerOnline] = useState<boolean>(false);
  const [snapshot, setSnapshot] = useState<NeuralStateSnapshot>(() =>
    neuralGraphService.getSnapshot()
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Silencioso caso storage esteja bloqueado
    }
  }, [theme]);

  useEffect(() => {
    const unsubscribe = neuralGraphService.subscribe(setSnapshot);
    return unsubscribe;
  }, []);

  // Sincroniza automaticamente lojas, sistemas, utilidades, esquemas e princípios da internet com o Córtex Neural ao abrir
  useEffect(() => {
    fetch('/api/scout/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { ok?: boolean; state?: ScoutServerState } | null) => {
        if (data?.ok && data.state) {
          setServerOnline(true);
          neuralGraphService.syncServerStateIntoCortex(
            data.state.reports || [],
            data.state.selfEvolution?.learnedSolutions || []
          );
        }
      })
      .catch(() => {
        setServerOnline(false);
      });
  }, []);

  const projectsCount = snapshot.nodes.filter((n) => n.category === 'project').length;
  const activeMeta = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  return (
    <div
      id="minhaia-app-shell"
      className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-app)] text-[var(--text-primary)]"
    >
      {/* Sidebar Desktop (Cockpit Moderno) */}
      <aside
        id="minhaia-sidebar"
        data-ref="minhaia-sidebar"
        className="hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col lg:justify-between border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)] sticky top-0 h-screen p-5"
      >
        <div className="space-y-6">
          {/* Marca */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-primary)]/35 flex items-center justify-center">
                <Network className="w-5 h-5 text-[var(--accent-primary)]" />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                  MinhaIA
                </h1>
                <p className="text-[11px] font-mono text-[var(--text-muted)]">
                  Neural Core · v2.0
                </p>
              </div>
            </div>

            <button
              id="btn-toggle-theme-desktop"
              data-ref="theme-switcher"
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Mudar para Modo Claro Studio' : 'Mudar para Modo Escuro Cockpit'}
              aria-label={theme === 'dark' ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
              className="w-9 h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Navegação Principal */}
          <nav
            id="minhaia-main-nav"
            data-ref="main-navigation"
            aria-label="Navegação principal"
            className="space-y-1.5"
          >
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  id={`btn-nav-${id}`}
                  data-ref={`nav-${id}`}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition border-l-2 ${
                    isActive
                      ? 'border-l-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold'
                      : 'border-l-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Telemetria Bento no Rodapé da Sidebar */}
        <div className="space-y-3 pt-4 border-t border-[var(--border-hairline)]">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-2.5 text-center">
              <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">
                {projectsCount}
              </div>
              <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Proj</div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-2.5 text-center">
              <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">
                {snapshot.nodes.length}
              </div>
              <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Neur</div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-2.5 text-center">
              <div className="text-sm font-mono font-semibold text-[var(--text-primary)]">
                {snapshot.synapses.length}
              </div>
              <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">Sinap</div>
            </div>
          </div>

          <div
            id="status-server-sidebar"
            data-ref="server-status"
            className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2 text-[11px] font-mono"
          >
            <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
              <Activity
                className="w-3.5 h-3.5"
                style={{
                  color: serverOnline ? 'var(--status-success)' : 'var(--status-warning)',
                }}
              />
              {serverOnline ? 'Servidor 3030 Ativo' : 'Modo Local'}
            </span>
            <span className="text-[10px] text-[var(--text-muted)]">Impeccable</span>
          </div>
        </div>
      </aside>

      {/* Coluna Direita (Header Mobile + Context Bar + Main + Footer) */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header Mobile / Tablet */}
        <header
          id="minhaia-top-header"
          data-ref="minhaia-header"
          className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden w-9 h-9 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-primary)]/35 flex items-center justify-center shrink-0">
                <Network className="w-4 h-4 text-[var(--accent-primary)]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-semibold tracking-tight text-[var(--text-primary)] truncate">
                  {activeMeta.label}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {activeMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[11px] font-mono text-[var(--text-secondary)]">
                <Activity
                  className="w-3.5 h-3.5"
                  style={{
                    color: serverOnline ? 'var(--status-success)' : 'var(--status-warning)',
                  }}
                />
                {serverOnline ? 'API Online' : 'Offline'}
              </span>

              <button
                id="btn-toggle-theme-mobile"
                data-ref="theme-switcher-mobile"
                type="button"
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? 'Claro' : 'Escuro'}</span>
              </button>
            </div>
          </div>

          {/* Barra de Navegação Horizontal Rolável (Mobile/Tablet, sem quebra de linha) */}
          <nav
            id="minhaia-mobile-nav"
            data-ref="mobile-navigation"
            aria-label="Navegação móvel"
            className="lg:hidden flex items-center gap-1.5 overflow-x-auto flex-nowrap px-4 sm:px-6 pb-2.5"
          >
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  id={`btn-mobile-nav-${id}`}
                  data-ref={`mobile-nav-${id}`}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setActiveTab(id)}
                  className={`flex-none inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border-b-2 transition ${
                    isActive
                      ? 'border-b-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-semibold'
                      : 'border-b-transparent bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        <main className="flex-1">
          {activeTab === 'cortex' && (
            <NeuralGraphView nodes={snapshot.nodes} synapses={snapshot.synapses} />
          )}
          {activeTab === 'agent' && <AutonomousAgentView />}
          {activeTab === 'factory' && <ProjectFactoryView />}
          {activeTab === 'dna' && <DnaCatalogView />}
          {activeTab === 'plugin' && <AntigravityBrainView history={snapshot.history} />}
        </main>

        <footer
          id="minhaia-footer"
          className="border-t border-[var(--border-hairline)] bg-[var(--bg-sidebar)] py-4 px-6 text-xs text-[var(--text-muted)]"
        >
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row justify-between gap-2 font-mono">
            <span>MinhaIA · Neural Core, Agente Autônomo &amp; Fábrica Datechnologia</span>
            <span>Padrão Impeccable DESIGN.md · Facilitadores Ativos</span>
          </div>
        </footer>
      </div>

      <ToastHost />
    </div>
  );
}
