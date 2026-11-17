import {
  INITIAL_NEURAL_NODES,
  INITIAL_NEURAL_SYNAPSES,
} from '../data/neuralKnowledgeBase';
import {
  GeneratedProjectRecord,
  LearnedSolution,
  NeuralCategory,
  NeuralNode,
  NeuralSynapse,
  ScoutReport,
} from '../types';

const NODES_KEY = 'minhaia_neural_nodes_v2';
const SYNAPSES_KEY = 'minhaia_neural_synapses_v2';
const HISTORY_KEY = 'minhaia_generated_history_v1';

type Listener<T> = (data: T) => void;

export interface NeuralStateSnapshot {
  nodes: NeuralNode[];
  synapses: NeuralSynapse[];
  history: GeneratedProjectRecord[];
}

class NeuralGraphService {
  private listeners: Listener<NeuralStateSnapshot>[] = [];

  constructor() {
    this.ensureInitialized();
  }

  private ensureInitialized(): void {
    if (typeof window === 'undefined') return;
    try {
      if (!localStorage.getItem(NODES_KEY)) {
        localStorage.setItem(NODES_KEY, JSON.stringify(INITIAL_NEURAL_NODES));
      }
      if (!localStorage.getItem(SYNAPSES_KEY)) {
        localStorage.setItem(SYNAPSES_KEY, JSON.stringify(INITIAL_NEURAL_SYNAPSES));
      }
      if (!localStorage.getItem(HISTORY_KEY)) {
        localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
      }
    } catch (err) {
      console.error('Erro ao inicializar córtex MinhaIA:', err);
    }
  }

  private readStorage<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  getSnapshot(): NeuralStateSnapshot {
    return {
      nodes: this.readStorage<NeuralNode[]>(NODES_KEY, INITIAL_NEURAL_NODES),
      synapses: this.readStorage<NeuralSynapse[]>(SYNAPSES_KEY, INITIAL_NEURAL_SYNAPSES),
      history: this.readStorage<GeneratedProjectRecord[]>(HISTORY_KEY, []),
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  subscribe(listener: Listener<NeuralStateSnapshot>): () => void {
    this.listeners.push(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  addCustomNode(input: {
    label: string;
    category: NeuralCategory;
    subtitle: string;
    description: string;
    tags: string[];
    connectToNodeIds: string[];
    codeSnippet?: string;
  }): NeuralNode {
    const snap = this.getSnapshot();
    const id = `custom-${Date.now()}`;
    const angle = (snap.nodes.length * 0.85) % (Math.PI * 2);
    const x = Math.round(500 + Math.cos(angle) * 260);
    const y = Math.round(310 + Math.sin(angle) * 180);

    const node: NeuralNode = {
      id,
      label: input.label.trim(),
      category: input.category,
      subtitle: input.subtitle.trim() || 'Padrão Aprendido pelo Usuário',
      description: input.description.trim(),
      weight: 8,
      tags: input.tags.filter(Boolean),
      sourcePaths: ['Aprendizado manual na MinhaIA'],
      codeSnippet: input.codeSnippet?.trim() || undefined,
      snippetLanguage: input.codeSnippet?.trim() ? 'typescript' : undefined,
      x,
      y,
      isCustom: true,
    };

    const nextNodes = [...snap.nodes, node];
    const nextSynapses = [...snap.synapses];

    input.connectToNodeIds.forEach((targetId, idx) => {
      if (!targetId) return;
      nextSynapses.push({
        id: `syn-${Date.now()}-${idx}`,
        source: id,
        target: targetId,
        strength: 0.85,
        label: 'sinapse aprendida',
      });
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem(NODES_KEY, JSON.stringify(nextNodes));
      localStorage.setItem(SYNAPSES_KEY, JSON.stringify(nextSynapses));
    }
    this.emit();
    return node;
  }

  injectLearnedSolutionIntoCortex(solution: LearnedSolution): NeuralNode {
    const snap = this.getSnapshot();
    const nodeId = `sol-${solution.id}`;
    const existingIdx = snap.nodes.findIndex((n) => n.id === nodeId);

    const angle = ((snap.nodes.length + 5) * 0.82) % (Math.PI * 2);
    const x =
      existingIdx >= 0 ? snap.nodes[existingIdx].x : Math.round(500 + Math.cos(angle) * 330);
    const y =
      existingIdx >= 0 ? snap.nodes[existingIdx].y : Math.round(310 + Math.sin(angle) * 220);

    const categoryMap: Record<LearnedSolution['category'], NeuralCategory> = {
      architecture: 'architecture',
      ai_prompts: 'governance',
      commercial: 'governance',
      ux_dark: 'architecture',
      security: 'integration',
    };

    const node: NeuralNode = {
      id: nodeId,
      label: `Solução: ${solution.title}`,
      category: categoryMap[solution.category] || 'architecture',
      subtitle: `${solution.category.toUpperCase()} · Score ${solution.relevanceScore}/100 · ${solution.providerUsed}`,
      description: `${solution.problemSolved} | Solução: ${solution.solutionDraft} (Fonte: ${solution.sourceTitle})`,
      weight: Math.round(solution.relevanceScore / 10),
      tags: [solution.category, 'Web Research', ...solution.applicableSegments.slice(0, 2)],
      sourcePaths: [solution.sourceUrl],
      codeSnippet: solution.actionableSnippet,
      snippetLanguage: solution.snippetLanguage || 'typescript',
      x,
      y,
      isCustom: true,
    };

    const nextNodes = [...snap.nodes];
    if (existingIdx >= 0) {
      nextNodes[existingIdx] = node;
    } else {
      nextNodes.push(node);
    }

    const nextSynapses = [...snap.synapses];
    const targets = [
      'gov-agents-arquitetura',
      'arch-observable-services',
      'arch-dark-editorial',
      'proj-iv-relojoaria',
    ];
    targets.forEach((targetId, idx) => {
      const synExists = nextSynapses.some(
        (s) =>
          (s.source === nodeId && s.target === targetId) ||
          (s.source === targetId && s.target === nodeId)
      );
      if (!synExists && nextNodes.some((n) => n.id === targetId)) {
        nextSynapses.push({
          id: `syn-sol-${solution.id}-${idx}`,
          source: nodeId,
          target: targetId,
          strength: 0.95,
          label: 'solução web aprendida',
        });
      }
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem(NODES_KEY, JSON.stringify(nextNodes));
      localStorage.setItem(SYNAPSES_KEY, JSON.stringify(nextSynapses));
    }
    this.emit();
    return node;
  }

  injectScoutReportIntoCortex(report: ScoutReport): NeuralNode {
    const snap = this.getSnapshot();
    const nodeId = `scout-${report.targetId}`;
    const existingIdx = snap.nodes.findIndex((n) => n.id === nodeId);

    const angle = ((snap.nodes.length + 3) * 0.78) % (Math.PI * 2);
    const x = existingIdx >= 0 ? snap.nodes[existingIdx].x : Math.round(500 + Math.cos(angle) * 310);
    const y = existingIdx >= 0 ? snap.nodes[existingIdx].y : Math.round(310 + Math.sin(angle) * 210);

    const node: NeuralNode = {
      id: nodeId,
      label: `Scout: ${report.targetName}`,
      category: report.role === 'own_system' ? 'integration' : 'governance',
      subtitle: `HTTP ${report.audit.httpStatus} · ${report.audit.responseTimeMs}ms · Score ${report.score}/100`,
      description: `${report.aiAnalysis.summary} | Padrões: ${report.insights.patternsToAbsorb.join(' ; ')}`,
      weight: Math.max(6, Math.min(10, Math.round(report.score / 10))),
      tags: [
        ...report.audit.techStack.slice(0, 3),
        `Score ${report.score}/100`,
        `${report.audit.responseTimeMs}ms`,
      ],
      sourcePaths: [report.targetUrl],
      x,
      y,
      isCustom: true,
    };

    const nextNodes = [...snap.nodes];
    if (existingIdx >= 0) {
      nextNodes[existingIdx] = node;
    } else {
      nextNodes.push(node);
    }

    const nextSynapses = [...snap.synapses];
    const targetLinks: string[] = [];
    if (report.segment.includes('Relojoaria')) targetLinks.push('proj-iv-relojoaria', 'int-asaas-pix');
    else if (report.segment.includes('Tattoo')) targetLinks.push('proj-royal-tattoo', 'comp-smart-header');
    else if (report.segment.includes('Corridas')) targetLinks.push('proj-gorunn-gestao', 'proj-gorunn-web');
    else if (report.segment.includes('Moodle') || report.segment.includes('Educação'))
      targetLinks.push('proj-moodle-cco', 'proj-moodle-copasa');
    else targetLinks.push('arch-observable-services', 'proj-datechnologia');

    targetLinks.forEach((targetId, idx) => {
      const synExists = nextSynapses.some(
        (s) =>
          (s.source === nodeId && s.target === targetId) ||
          (s.source === targetId && s.target === nodeId)
      );
      if (!synExists && nextNodes.some((n) => n.id === targetId)) {
        nextSynapses.push({
          id: `syn-scout-${report.targetId}-${idx}`,
          source: nodeId,
          target: targetId,
          strength: 0.9,
          label: 'averiguação agente',
        });
      }
    });

    if (typeof window !== 'undefined') {
      localStorage.setItem(NODES_KEY, JSON.stringify(nextNodes));
      localStorage.setItem(SYNAPSES_KEY, JSON.stringify(nextSynapses));
    }
    this.emit();
    return node;
  }

  registerGeneratedProject(record: Omit<GeneratedProjectRecord, 'id' | 'createdAt'>): void {
    const snap = this.getSnapshot();
    const entry: GeneratedProjectRecord = {
      ...record,
      id: `gen-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [entry, ...snap.history].slice(0, 30);

    const projectNodeId = `proj-${record.projectSlug}`;
    const exists = snap.nodes.some((n) => n.id === projectNodeId);
    let nextNodes = snap.nodes;
    let nextSynapses = snap.synapses;

    if (!exists) {
      const angle = (snap.nodes.length * 0.9) % (Math.PI * 2);
      const newNode: NeuralNode = {
        id: projectNodeId,
        label: record.projectName,
        category: 'project',
        subtitle: `${record.clientName} · ${record.archetype}`,
        description: `Projeto materializado pela Fábrica Unificada MinhaIA em ${record.targetDir} com ${record.filesCount} arquivos prontos.`,
        weight: 9,
        tags: ['MinhaIA Factory', record.archetype, 'Datechnologia DNA'],
        sourcePaths: [record.targetDir],
        x: Math.round(500 + Math.cos(angle) * 320),
        y: Math.round(310 + Math.sin(angle) * 210),
        isCustom: true,
      };
      nextNodes = [...snap.nodes, newNode];

      const coreTargets = [
        'arch-observable-services',
        'arch-dark-editorial',
        'gov-comercial-resguardo',
        'gov-agents-arquitetura',
      ];
      coreTargets.forEach((targetId, index) => {
        if (snap.nodes.some((n) => n.id === targetId)) {
          nextSynapses = [
            ...nextSynapses,
            {
              id: `syn-gen-${Date.now()}-${index}`,
              source: projectNodeId,
              target: targetId,
              strength: 0.95,
              label: 'herda DNA',
            },
          ];
        }
      });
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
      localStorage.setItem(NODES_KEY, JSON.stringify(nextNodes));
      localStorage.setItem(SYNAPSES_KEY, JSON.stringify(nextSynapses));
    }
    this.emit();
  }

  resetCortex(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(NODES_KEY, JSON.stringify(INITIAL_NEURAL_NODES));
      localStorage.setItem(SYNAPSES_KEY, JSON.stringify(INITIAL_NEURAL_SYNAPSES));
    }
    this.emit();
  }
}

export const neuralGraphService = new NeuralGraphService();
