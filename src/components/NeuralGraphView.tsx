import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Check,
  Copy,
  Database,
  FolderSearch,
  GitBranch,
  Globe,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { neuralGraphService } from '../services/neuralGraphService';
import {
  NeuralCategory,
  NeuralNode,
  NeuralSynapse,
  ScannedProjectInfo,
  ScoutServerState,
} from '../types';
import { toast } from './Toast';

interface NeuralGraphViewProps {
  nodes: NeuralNode[];
  synapses: NeuralSynapse[];
}

const CATEGORY_META: Record<
  NeuralCategory,
  { label: string; color: string; stroke: string; bgBadge: string }
> = {
  project: {
    label: 'Projetos Reais',
    color: '#c59b27',
    stroke: '#d4af37',
    bgBadge: 'border-[#c59b27]/40 text-[#d4af37] bg-[#c59b27]/10',
  },
  architecture: {
    label: 'Arquitetura',
    color: '#00E676',
    stroke: '#00E676',
    bgBadge: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
  },
  component: {
    label: 'Componentes UI',
    color: '#3B82F6',
    stroke: '#60A5FA',
    bgBadge: 'border-blue-500/40 text-blue-400 bg-blue-500/10',
  },
  integration: {
    label: 'Integrações',
    color: '#F59E0B',
    stroke: '#FBBF24',
    bgBadge: 'border-amber-500/40 text-amber-400 bg-amber-500/10',
  },
  governance: {
    label: 'Governança & Contratos',
    color: '#E4E4E7',
    stroke: '#FFFFFF',
    bgBadge: 'border-white/30 text-zinc-200 bg-white/5',
  },
};

function isInternetNode(node: NeuralNode): boolean {
  return (
    node.origin === 'internet' ||
    node.id.startsWith('sol-') ||
    node.id.startsWith('mkt-') ||
    (node.id.startsWith('scout-') && node.sourcePaths.some((p) => p.startsWith('http')))
  );
}

export function NeuralGraphView({ nodes, synapses }: NeuralGraphViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | NeuralCategory>('all');
  const [selectedOrigin, setSelectedOrigin] = useState<'all' | 'local' | 'internet'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('arch-observable-services');
  const [zoom, setZoom] = useState(1);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [isGlobalScanning, setIsGlobalScanning] = useState(false);

  // Live workspace scanner
  const [scannedProjects, setScannedProjects] = useState<ScannedProjectInfo[]>([]);
  const [scanLoading, setScanLoading] = useState(false);
  const [projectsRootPath, setProjectsRootPath] = useState<string>(
    'C:\\Users\\Grimp\\Desktop\\Projetos'
  );

  // Modal de treinamento (adicionar novo neurônio)
  const [isTrainModalOpen, setIsTrainModalOpen] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newCategory, setNewCategory] = useState<NeuralCategory>('architecture');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newSnippet, setNewSnippet] = useState('');
  const [newConnectId, setNewConnectId] = useState('arch-observable-services');

  const runWorkspaceScan = async () => {
    setScanLoading(true);
    try {
      const res = await fetch('/api/projects-scan');
      if (!res.ok) throw new Error('API local indisponível');
      const data = (await res.json()) as {
        projectsRoot: string;
        projects: ScannedProjectInfo[];
      };
      setProjectsRootPath(data.projectsRoot);
      setScannedProjects(data.projects);
    } catch {
      // Silencioso caso rode em preview estático sem dev server
    } finally {
      setScanLoading(false);
    }
  };

  const handleQuickInternetScan = async () => {
    setIsGlobalScanning(true);
    try {
      const res = await fetch('/api/scout/global-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ includeSites: false }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        solutions?: unknown[];
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Erro ao varrer a internet.');
        return;
      }
      neuralGraphService.syncServerStateIntoCortex(
        data.state.reports || [],
        data.state.selfEvolution?.learnedSolutions || []
      );
      toast.success(
        `Internet varrida! ${data.solutions?.length ?? 0} utilidades, esquemas, princípios e padrões populados no Córtex.`
      );
    } catch {
      toast.error('Servidor local indisponível.');
    } finally {
      setIsGlobalScanning(false);
    }
  };

  useEffect(() => {
    void runWorkspaceScan();
  }, []);

  const internetCount = useMemo(
    () => nodes.filter((n) => isInternetNode(n)).length,
    [nodes]
  );

  const filteredNodeIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return new Set(
      nodes
        .filter((n) => {
          const matchCat = selectedCategory === 'all' || n.category === selectedCategory;
          if (!matchCat) return false;
          if (selectedOrigin === 'internet' && !isInternetNode(n)) return false;
          if (selectedOrigin === 'local' && isInternetNode(n)) return false;
          if (!q) return true;
          return (
            n.label.toLowerCase().includes(q) ||
            n.subtitle.toLowerCase().includes(q) ||
            n.tags.some((t) => t.toLowerCase().includes(q))
          );
        })
        .map((n) => n.id)
    );
  }, [nodes, selectedCategory, selectedOrigin, searchQuery]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? nodes[0],
    [nodes, selectedNodeId]
  );

  const connectedSynapses = useMemo(() => {
    if (!selectedNode) return [];
    return synapses.filter(
      (s) => s.source === selectedNode.id || s.target === selectedNode.id
    );
  }, [synapses, selectedNode]);

  const neighborIds = useMemo(() => {
    const set = new Set<string>();
    if (selectedNode) set.add(selectedNode.id);
    connectedSynapses.forEach((s) => {
      set.add(s.source);
      set.add(s.target);
    });
    return set;
  }, [connectedSynapses, selectedNode]);

  const handleCopySnippet = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSnippet(true);
      toast.success('Código do neurônio copiado.');
      window.setTimeout(() => setCopiedSnippet(false), 1800);
    } catch {
      toast.error('Erro ao copiar código.');
    }
  };

  const handleTrainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newDescription.trim()) {
      toast.warning('Informe pelo menos o nome e a descrição do novo padrão.');
      return;
    }

    const created = neuralGraphService.addCustomNode({
      label: newLabel,
      category: newCategory,
      subtitle: newSubtitle,
      description: newDescription,
      tags: newTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      connectToNodeIds: [newConnectId],
      codeSnippet: newSnippet,
    });

    setSelectedNodeId(created.id);
    setIsTrainModalOpen(false);
    setNewLabel('');
    setNewSubtitle('');
    setNewDescription('');
    setNewTags('');
    setNewSnippet('');
    toast.success(`Neurônio "${created.label}" integrado ao córtex MinhaIA.`);
  };

  return (
    <section
      id="neural-graph-section"
      data-ref="neural-graph-view"
      className="max-w-7xl mx-auto px-6 py-8 space-y-8"
    >
      {/* Toolbar Superior */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#c59b27]">
            Mapeamento Sináptico em Tempo Real
          </p>
          <h2 className="text-2xl font-display uppercase tracking-[0.12em] text-white">
            Córtex Neural dos Seus Projetos
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="input-neural-search"
              data-ref="neural-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar projeto ou padrão..."
              className="bg-[#0e1017] border border-white/15 pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#c59b27] w-56"
            />
          </div>

          <button
            id="btn-cortex-internet-scan"
            data-ref="cortex-internet-scan"
            type="button"
            disabled={isGlobalScanning}
            onClick={() => void handleQuickInternetScan()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#c59b27]/50 bg-[#c59b27]/10 text-[#d4af37] text-xs font-mono uppercase tracking-wider hover:bg-[#c59b27]/20 transition cursor-pointer disabled:opacity-50"
          >
            <Globe className={`w-3.5 h-3.5 ${isGlobalScanning ? 'animate-spin' : ''}`} />
            {isGlobalScanning ? 'Varrendo Internet...' : 'Puxar da Internet'}
          </button>

          <button
            id="btn-open-train-modal"
            data-ref="open-train-modal"
            type="button"
            onClick={() => setIsTrainModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#c59b27] text-black text-xs font-semibold uppercase tracking-wider hover:bg-[#d4af37] transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Treinar Padrão
          </button>

          <button
            id="btn-reset-cortex"
            data-ref="reset-cortex"
            type="button"
            onClick={() => {
              neuralGraphService.resetCortex();
              toast.info('Córtex restaurado para os padrões mapeados originalmente.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 text-xs font-mono text-zinc-300 hover:border-white/35 transition cursor-pointer"
            title="Restaurar nós iniciais"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filtros por Categoria e Origem */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-cat-all"
            data-ref="neural-filter-all"
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
              selectedCategory === 'all'
                ? 'border-[#c59b27] bg-[#c59b27]/15 text-[#d4af37]'
                : 'border-white/10 bg-[#0e1017] text-zinc-400 hover:text-white'
            }`}
          >
            Todos ({nodes.length})
          </button>
          {(Object.keys(CATEGORY_META) as NeuralCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
            const count = nodes.filter((n) => n.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                id={`btn-cat-${cat}`}
                data-ref={`neural-filter-${cat}`}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
                  active
                    ? 'border-[#c59b27] bg-[#c59b27]/15 text-white'
                    : 'border-white/10 bg-[#0e1017] text-zinc-400 hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                {meta.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Filtro por Origem: Projetos Próprios vs Puxado da Internet */}
        <div className="flex items-center gap-1.5 bg-[#050608] border border-white/10 p-1">
          {(
            [
              ['all', `Tudo (${nodes.length})`],
              ['local', `Meus Projetos (${nodes.length - internetCount})`],
              ['internet', `Internet (${internetCount})`],
            ] as const
          ).map(([origKey, origLabel]) => {
            const active = selectedOrigin === origKey;
            return (
              <button
                key={origKey}
                id={`btn-origin-${origKey}`}
                data-ref={`neural-origin-${origKey}`}
                type="button"
                onClick={() => setSelectedOrigin(origKey)}
                className={`px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider transition cursor-pointer ${
                  active
                    ? 'bg-[#c59b27] text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {origLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Área Principal: Grafo SVG + Inspetor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-[#050608] border border-white/10 relative overflow-hidden">
          {/* Controles de Zoom */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-[#0e1017]/90 border border-white/15 p-1">
            <button
              id="btn-zoom-out"
              data-ref="graph-zoom-out"
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 text-zinc-300 hover:text-white cursor-pointer"
              aria-label="Reduzir zoom"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono text-zinc-400">
              {Math.round(zoom * 100)}%
            </span>
            <button
              id="btn-zoom-in"
              data-ref="graph-zoom-in"
              type="button"
              onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 text-zinc-300 hover:text-white cursor-pointer"
              aria-label="Aumentar zoom"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-full overflow-auto">
            <svg
              id="neural-cortex-svg"
              viewBox="0 0 1000 620"
              className="w-full min-w-[740px] h-[520px] select-none"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 180ms ease-out',
              }}
            >
              <defs>
                <pattern
                  id="hairline-grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(255,255,255,0.035)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>

              <rect width="1000" height="620" fill="url(#hairline-grid)" />

              {/* Sinapses */}
              {synapses.map((syn) => {
                const src = nodes.find((n) => n.id === syn.source);
                const tgt = nodes.find((n) => n.id === syn.target);
                if (!src || !tgt) return null;

                const isHighlighted =
                  selectedNode &&
                  (syn.source === selectedNode.id || syn.target === selectedNode.id);
                const isVisible =
                  filteredNodeIds.has(syn.source) && filteredNodeIds.has(syn.target);

                return (
                  <g key={syn.id} opacity={isVisible ? (isHighlighted ? 0.95 : 0.22) : 0.05}>
                    <line
                      x1={src.x}
                      y1={src.y}
                      x2={tgt.x}
                      y2={tgt.y}
                      stroke={isHighlighted ? '#c59b27' : '#ffffff'}
                      strokeWidth={isHighlighted ? 2.2 : 1}
                      className={isHighlighted ? 'synapse-pulse' : undefined}
                    />
                  </g>
                );
              })}

              {/* Neurônios / Nós */}
              {nodes.map((node) => {
                const meta = CATEGORY_META[node.category];
                const isSelected = selectedNode?.id === node.id;
                const isNeighbor = neighborIds.has(node.id);
                const inFilter = filteredNodeIds.has(node.id);
                const radius = node.category === 'architecture' ? 14 : 11;

                const opacity = !inFilter ? 0.12 : isNeighbor || !selectedNode ? 1 : 0.35;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    opacity={opacity}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        r={radius + 9}
                        fill="none"
                        stroke="#c59b27"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      r={radius}
                      fill="#0e1017"
                      stroke={isSelected ? '#ffffff' : meta.stroke}
                      strokeWidth={isSelected ? 2.5 : 1.75}
                    />
                    <circle r={4} fill={meta.color} />
                    <text
                      y={radius + 14}
                      textAnchor="middle"
                      fill={isSelected ? '#ffffff' : '#d4d4d8'}
                      fontSize="10.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight={isSelected ? '600' : '400'}
                    >
                      {node.label.length > 22 ? `${node.label.slice(0, 20)}..` : node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="px-4 py-2.5 border-t border-white/10 bg-[#08090c] flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>Clique em qualquer nó para inspecionar conexões sinápticas</span>
            <span>{synapses.length} sinapses ativas</span>
          </div>
        </div>

        {/* Painel Inspetor Lateral */}
        <aside
          id="neural-inspector-panel"
          data-ref="neural-inspector"
          className="xl:col-span-4 bg-[#0e1017] border border-white/10 p-6 flex flex-col justify-between gap-5"
        >
          {selectedNode ? (
            <div className="space-y-5">
              <div className="space-y-2 border-b border-white/10 pb-4">
                <span
                  className={`inline-block text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border ${
                    CATEGORY_META[selectedNode.category].bgBadge
                  }`}
                >
                  {CATEGORY_META[selectedNode.category].label}
                </span>
                <h3 className="text-xl font-display uppercase tracking-wider text-white">
                  {selectedNode.label}
                </h3>
                <p className="text-xs font-mono text-[#c59b27]">{selectedNode.subtitle}</p>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">{selectedNode.description}</p>

              {/* Peso Sináptico */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                  <span>Peso no Seu DNA</span>
                  <span className="text-white">{selectedNode.weight}/10</span>
                </div>
                <div className="h-1.5 bg-[#050608] border border-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#c59b27]"
                    style={{ width: `${selectedNode.weight * 10}%` }}
                  />
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5">
                {selectedNode.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-mono text-zinc-300 border border-white/10 bg-[#050608] px-2 py-0.5"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Snippet (se houver) */}
              {selectedNode.codeSnippet && (
                <div className="bg-[#050608] border border-white/10">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                      Padrão Extraído
                    </span>
                    <button
                      id="btn-copy-node-snippet"
                      data-ref="copy-node-snippet"
                      type="button"
                      onClick={() => handleCopySnippet(selectedNode.codeSnippet ?? '')}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[#c59b27] hover:text-white cursor-pointer"
                    >
                      {copiedSnippet ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedSnippet ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                  <pre className="p-3 text-[11px] font-mono text-zinc-300 max-h-44 overflow-auto">
                    <code>{selectedNode.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Conexões Sinápticas */}
              <div className="space-y-2 border-t border-white/10 pt-4">
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#c59b27]" />
                  Conexões Diretas ({connectedSynapses.length})
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {connectedSynapses.map((syn) => {
                    const otherId =
                      syn.source === selectedNode.id ? syn.target : syn.source;
                    const other = nodes.find((n) => n.id === otherId);
                    if (!other) return null;
                    return (
                      <button
                        key={syn.id}
                        id={`btn-jump-node-${other.id}`}
                        data-ref="jump-connected-node"
                        type="button"
                        onClick={() => setSelectedNodeId(other.id)}
                        className="text-left text-[11px] font-mono border border-white/10 bg-[#050608] px-2.5 py-1 text-zinc-300 hover:border-[#c59b27] hover:text-white transition cursor-pointer"
                      >
                        {other.label}{' '}
                        <span className="text-zinc-500">({syn.label})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {selectedNode && (
            <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-zinc-500 break-all">
              Origem: {selectedNode.sourcePaths.join(' | ')}
            </div>
          )}
        </aside>
      </div>

      {/* Scanner ao Vivo do Disco */}
      <div className="bg-[#0e1017] border border-white/10">
        <div className="px-6 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FolderSearch className="w-4 h-4 text-[#c59b27]" />
            <div>
              <h3 className="text-sm font-display uppercase tracking-[0.12em] text-white">
                Radar de Repositórios em Tempo Real
              </h3>
              <p className="text-[11px] font-mono text-zinc-500">{projectsRootPath}</p>
            </div>
          </div>
          <button
            id="btn-rescan-projects"
            data-ref="rescan-projects"
            type="button"
            onClick={() => void runWorkspaceScan()}
            disabled={scanLoading}
            className="inline-flex items-center gap-2 px-3 py-1.5 border border-white/15 text-xs font-mono text-zinc-300 hover:border-[#c59b27] hover:text-white transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanLoading ? 'animate-spin' : ''}`} />
            Reescanear Pasta
          </button>
        </div>

        {scannedProjects.length === 0 ? (
          <div className="p-6 text-xs text-zinc-400 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#c59b27]" />
            <span>
              Inicie via <code className="font-mono text-zinc-200">npm run dev</code> para ler em
              tempo real os diretórios de <code className="font-mono text-zinc-200">Desktop/Projetos</code>.
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="workspace-scan-table" className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-4">Projeto no Disco</th>
                  <th className="py-3 px-4">Stack Detectada</th>
                  <th className="py-3 px-4">AGENTS.md</th>
                  <th className="py-3 px-4">ARQUITETURA</th>
                  <th className="py-3 px-4">ORÇAMENTO</th>
                  <th className="py-3 px-4">RESGUARDO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {scannedProjects.map((proj) => (
                  <tr key={proj.name} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono text-white flex items-center gap-2">
                      <Database className="w-3.5 h-3.5 text-[#c59b27]" />
                      {proj.name}
                    </td>
                    <td className="py-3 px-4 text-zinc-300">{proj.stackHint}</td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasAgentsMd ? (
                        <span className="text-emerald-400">Sim</span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasArquiteturaMd ? (
                        <span className="text-emerald-400">Sim</span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasOrcamentoMd ? (
                        <span className="text-emerald-400">Sim</span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasTermoResguardoMd ? (
                        <span className="text-emerald-400">Sim</span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Treinar Novo Neurônio */}
      {isTrainModalOpen && (
        <div
          id="train-neuron-modal"
          data-ref="train-neuron-modal"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full bg-[#0e1017] border border-white/15 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-base uppercase tracking-widest text-white">
                Treinar Novo Padrão no Córtex
              </h3>
              <button
                id="btn-close-train-modal"
                data-ref="close-train-modal"
                type="button"
                onClick={() => setIsTrainModalOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleTrainSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                    Nome do Padrão
                  </label>
                  <input
                    id="input-train-label"
                    data-ref="train-label"
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Ex: Webhook Stripe / NFe"
                    className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                    Categoria Neural
                  </label>
                  <select
                    id="select-train-category"
                    data-ref="train-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as NeuralCategory)}
                    className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                  >
                    <option value="architecture">Arquitetura</option>
                    <option value="component">Componente UI</option>
                    <option value="integration">Integração</option>
                    <option value="governance">Governança</option>
                    <option value="project">Projeto</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Subtítulo Técnico
                </label>
                <input
                  id="input-train-subtitle"
                  data-ref="train-subtitle"
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="Resumo em uma linha"
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Descrição do Modo de Fazer
                </label>
                <textarea
                  id="textarea-train-desc"
                  data-ref="train-description"
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Explique como esse padrão deve ser aplicado nos próximos projetos..."
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                    Conectar Sinapse A
                  </label>
                  <select
                    id="select-train-connect"
                    data-ref="train-connect"
                    value={newConnectId}
                    onChange={(e) => setNewConnectId(e.target.value)}
                    className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                    Tags (separadas por vírgula)
                  </label>
                  <input
                    id="input-train-tags"
                    data-ref="train-tags"
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    placeholder="API, Auth, Webhook"
                    className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Snippet de Código (Opcional)
                </label>
                <textarea
                  id="textarea-train-snippet"
                  data-ref="train-snippet"
                  rows={3}
                  value={newSnippet}
                  onChange={(e) => setNewSnippet(e.target.value)}
                  placeholder="Cole aqui o código-base reutilizável..."
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs font-mono text-zinc-200 focus:border-[#c59b27] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  id="btn-cancel-train"
                  data-ref="cancel-train"
                  type="button"
                  onClick={() => setIsTrainModalOpen(false)}
                  className="px-4 py-2 border border-white/15 text-xs text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-train"
                  data-ref="submit-train"
                  type="submit"
                  className="px-5 py-2 bg-[#c59b27] text-black text-xs font-semibold uppercase tracking-wider hover:bg-[#d4af37] cursor-pointer"
                >
                  Salvar no Córtex
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
