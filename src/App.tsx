import { useEffect, useState } from 'react';
import { BookOpen, Bot, Cpu, Factory, Network } from 'lucide-react';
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

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cortex');
  const [snapshot, setSnapshot] = useState<NeuralStateSnapshot>(() =>
    neuralGraphService.getSnapshot()
  );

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
          neuralGraphService.syncServerStateIntoCortex(
            data.state.reports || [],
            data.state.selfEvolution?.learnedSolutions || []
          );
        }
      })
      .catch(() => {
        // Silencioso caso rode sem backend
      });
  }, []);

  const navItems: Array<{ id: ActiveTab; label: string; Icon: typeof Network }> = [
    { id: 'cortex', label: 'Córtex Neural', Icon: Network },
    { id: 'agent', label: 'Agente & APIs IA', Icon: Bot },
    { id: 'factory', label: 'Fábrica Unificada', Icon: Factory },
    { id: 'dna', label: 'DNA & Snippets', Icon: BookOpen },
    { id: 'plugin', label: 'Plugin Antigravity', Icon: Cpu },
  ];

  const projectsCount = snapshot.nodes.filter((n) => n.category === 'project').length;

  return (
    <div id="minhaia-app-shell" className="min-h-screen bg-[#08090c] text-[#F5F5F5] flex flex-col">
      {/* Header Editorial Datechnologia */}
      <header
        id="minhaia-top-header"
        data-ref="minhaia-header"
        className="sticky top-0 z-40 border-b border-white/10 bg-[#08090c]/95 backdrop-blur"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 border border-[#c59b27]/50 bg-[#0e1017] flex items-center justify-center">
              <Network className="w-5 h-5 text-[#c59b27]" />
            </div>
            <div>
              <h1 className="font-display text-base sm:text-lg uppercase tracking-[0.2em] text-white">
                MinhaIA · Neural Core
              </h1>
              <p className="text-[11px] font-mono text-zinc-400">
                {projectsCount} projetos · {snapshot.nodes.length} neurônios ·{' '}
                {snapshot.synapses.length} sinapses · Agente Servidor Ativo
              </p>
            </div>
          </div>

          <nav
            id="minhaia-main-nav"
            data-ref="main-navigation"
            className="flex flex-wrap items-center gap-1.5"
          >
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  id={`btn-nav-${id}`}
                  data-ref={`nav-${id}`}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
                    isActive
                      ? 'border-[#c59b27] bg-[#c59b27]/15 text-[#d4af37]'
                      : 'border-white/10 bg-[#0e1017] text-zinc-400 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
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
        className="border-t border-white/10 bg-[#050608] py-6 px-6 text-xs text-zinc-500"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between gap-2 font-mono">
          <span>MinhaIA · Rede Neural Pessoal, Agente de Averiguação &amp; Fábrica Datechnologia</span>
          <span>Conta Gemini Vinculada: davimarcal200@gmail.com</span>
        </div>
      </footer>

      <ToastHost />
    </div>
  );
}
