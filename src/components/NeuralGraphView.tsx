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
    color: '#6366f1',
    stroke: '#818cf8',
    bgBadge: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
  },
  architecture: {
    label: 'Arquitetura',
    color: '#10b981',
    stroke: '#34d399',
    bgBadge: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
  },
  component: {
    label: 'Componentes UI',
    color: '#06b6d4',
    stroke: '#38bdf8',
    bgBadge: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
  },
  integration: {
    label: 'Integrações',
    color: '#f59e0b',
    stroke: '#fbbf24',
    bgBadge: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
  },
  governance: {
    label: 'Governança & Contratos',
    color: '#a855f7',
    stroke: '#c084fc',
    bgBadge: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--accent-primary)] font-semibold">
            Mapeamento Sináptico em Tempo Real
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Córtex Neural dos Seus Projetos
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="input-neural-search"
              data-ref="neural-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar projeto ou padrão..."
              className="bg-[var(--bg-input)] border border-[var(--border-hairline)] pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] rounded-lg w-56"
            />
          </div>

          <button
            id="btn-cortex-internet-scan"
            data-ref="cortex-internet-scan"
            type="button"
            disabled={isGlobalScanning}
            onClick={() => void handleQuickInternetScan()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-mono uppercase tracking-wider hover:bg-cyan-500/20 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            <Globe className={`w-3.5 h-3.5 ${isGlobalScanning ? 'animate-spin' : ''}`} />
            {isGlobalScanning ? 'Varrendo Internet...' : 'Puxar da Internet'}
          </button>

          <button
            id="btn-open-train-modal"
            data-ref="open-train-modal"
            type="button"
            onClick={() => setIsTrainModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] rounded-lg transition cursor-pointer shadow-sm"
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
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-xs font-mono text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] rounded-lg transition cursor-pointer"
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
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-lg border transition cursor-pointer ${
              selectedCategory === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-lg border transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
        <div className="flex items-center gap-1.5 bg-[var(--bg-card)] border border-[var(--border-hairline)] p-1 rounded-lg">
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
                className={`px-3 py-1 text-[11px] font-mono uppercase tracking-wider rounded transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white font-semibold shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
        <div className="xl:col-span-8 bento-card relative overflow-hidden">
          {/* Controles de Zoom */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-[var(--bg-surface)]/90 backdrop-blur border border-[var(--border-hairline)] p-1 rounded-lg shadow-sm">
            <button
              id="btn-zoom-out"
              data-ref="graph-zoom-out"
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Reduzir zoom"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono text-[var(--text-muted)]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              id="btn-zoom-in"
              data-ref="graph-zoom-in"
              type="button"
              onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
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
                      stroke={isHighlighted ? '#6366f1' : 'rgba(148, 163, 184, 0.25)'}
                      strokeWidth={isHighlighted ? 2.5 : 1}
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
                        stroke="#6366f1"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />
                    )}
                    <circle
                      r={radius}
                      fill="var(--bg-surface)"
                      stroke={isSelected ? '#6366f1' : meta.stroke}
                      strokeWidth={isSelected ? 2.5 : 1.75}
                    />
                    <circle r={4} fill={meta.color} />
                    <text
                      y={radius + 14}
                      textAnchor="middle"
                      fill={isSelected ? 'var(--text-primary)' : 'var(--text-secondary)'}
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

          <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-card)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
            <span>Clique em qualquer nó para inspecionar conexões sinápticas</span>
            <span>{synapses.length} sinapses ativas</span>
          </div>
        </div>

        {/* Painel Inspetor Lateral */}
        <aside
          id="neural-inspector-panel"
          data-ref="neural-inspector"
          className="xl:col-span-4 bento-card p-6 flex flex-col justify-between gap-5"
        >
          {selectedNode ? (
            <div className="space-y-5">
              <div className="space-y-2 border-b border-[var(--border-hairline)] pb-4">
                <span
                  className={`inline-block text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${
                    CATEGORY_META[selectedNode.category].bgBadge
                  }`}
                >
                  {CATEGORY_META[selectedNode.category].label}
                </span>
                <h3 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {selectedNode.label}
                </h3>
                <p className="text-xs font-mono text-[var(--accent-primary)] font-medium">{selectedNode.subtitle}</p>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{selectedNode.description}</p>

              {/* Peso Sináptico */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)]">
                  <span>Peso no Seu DNA</span>
                  <span className="text-[var(--text-primary)] font-medium">{selectedNode.weight}/10</span>
                </div>
                <div className="h-1.5 bg-[var(--bg-card)] rounded-full border border-[var(--border-hairline)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-primary)] rounded-full transition-all"
                    style={{ width: `${selectedNode.weight * 10}%` }}
                  />
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5">
                {selectedNode.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-mono text-[var(--text-secondary)] border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-0.5 rounded-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Snippet (se houver) */}
              {selectedNode.codeSnippet && (
                <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-hairline)]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                      Padrão Extraído
                    </span>
                    <button
                      id="btn-copy-node-snippet"
                      data-ref="copy-node-snippet"
                      type="button"
                      onClick={() => handleCopySnippet(selectedNode.codeSnippet ?? '')}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--accent-primary)] hover:underline cursor-pointer"
                    >
                      {copiedSnippet ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedSnippet ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                  <pre className="p-3 text-[11px] font-mono text-[var(--text-primary)] max-h-44 overflow-auto">
                    <code>{selectedNode.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Conexões Sinápticas */}
              <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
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
                        className="text-left text-[11px] font-mono border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1 rounded-md text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                      >
                        {other.label}{' '}
                        <span className="text-[var(--text-muted)]">({syn.label})</span>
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
      <div className="bento-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg-card)]">
          <div className="flex items-center gap-2.5">
            <FolderSearch className="w-4 h-4 text-[var(--accent-primary)]" />
            <div>
              <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                Radar de Repositórios em Tempo Real
              </h3>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">{projectsRootPath}</p>
            </div>
          </div>
          <button
            id="btn-rescan-projects"
            data-ref="rescan-projects"
            type="button"
            onClick={() => void runWorkspaceScan()}
            disabled={scanLoading}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanLoading ? 'animate-spin' : ''}`} />
            Reescanear Pasta
          </button>
        </div>

        {scannedProjects.length === 0 ? (
          <div className="p-6 text-xs text-[var(--text-secondary)] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>
              Inicie via <code className="font-mono text-[var(--text-primary)] font-semibold">npm run dev</code> para ler em
              tempo real os diretórios de <code className="font-mono text-[var(--text-primary)] font-semibold">Desktop/Projetos</code>.
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="workspace-scan-table" className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-card)]">
                  <th className="py-3 px-4">Projeto no Disco</th>
                  <th className="py-3 px-4">Stack Detectada</th>
                  <th className="py-3 px-4">AGENTS.md</th>
                  <th className="py-3 px-4">ARQUITETURA</th>
                  <th className="py-3 px-4">ORÇAMENTO</th>
                  <th className="py-3 px-4">RESGUARDO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
                {scannedProjects.map((proj) => (
                  <tr key={proj.name} className="hover:bg-[var(--accent-soft)] transition-colors">
                    <td className="py-3 px-4 font-mono text-[var(--text-primary)] font-medium flex items-center gap-2">
                      <Database className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      {proj.name}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">{proj.stackHint}</td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasAgentsMd ? (
                        <span className="text-emerald-500 font-semibold">Sim</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasArquiteturaMd ? (
                        <span className="text-emerald-500 font-semibold">Sim</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasOrcamentoMd ? (
                        <span className="text-emerald-500 font-semibold">Sim</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {proj.hasTermoResguardoMd ? (
                        <span className="text-emerald-500 font-semibold">Sim</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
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
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h3 className="font-semibold text-base tracking-tight text-[var(--text-primary)]">
                Treinar Novo Padrão no Córtex
              </h3>
              <button
                id="btn-close-train-modal"
                data-ref="close-train-modal"
                type="button"
                onClick={() => setIsTrainModalOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleTrainSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                    Nome do Padrão
                  </label>
                  <input
                    id="input-train-label"
                    data-ref="train-label"
                    type="text"
                    required
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="ex: Webhook Stripe V3"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                    Categoria
                  </label>
                  <select
                    id="select-train-category"
                    data-ref="train-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as NeuralCategory)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                  >
                    {(Object.keys(CATEGORY_META) as NeuralCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Subtítulo / Resumo Rápido
                </label>
                <input
                  id="input-train-subtitle"
                  data-ref="train-subtitle"
                  type="text"
                  required
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="ex: Assinatura idempotente com fallback"
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Descrição Completa &amp; Regra
                </label>
                <textarea
                  id="textarea-train-description"
                  data-ref="train-description"
                  required
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Explique detalhadamente como este padrão opera..."
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Tags (separadas por vírgula)
                </label>
                <input
                  id="input-train-tags"
                  data-ref="train-tags"
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="stripe, webhooks, idempotência, segurança"
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Código de Exemplo / Snippet (Opcional)
                </label>
                <textarea
                  id="textarea-train-snippet"
                  data-ref="train-snippet"
                  rows={4}
                  value={newSnippet}
                  onChange={(e) => setNewSnippet(e.target.value)}
                  placeholder="export function handleWebhook() { ... }"
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <button
                  id="btn-cancel-train"
                  data-ref="cancel-train"
                  type="button"
                  onClick={() => setIsTrainModalOpen(false)}
                  className="px-4 py-2 border border-[var(--border-hairline)] rounded-lg text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-train"
                  data-ref="submit-train"
                  type="submit"
                  className="px-5 py-2 bg-[var(--accent-primary)] text-white text-xs font-medium rounded-lg hover:bg-[var(--accent-primary-hover)] transition cursor-pointer shadow-sm"
                >
                  Salvar Neurônio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
