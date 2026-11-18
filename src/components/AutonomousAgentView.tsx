import { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Compass,
  Copy,
  Cpu,
  DollarSign,
  ExternalLink,
  Globe,
  KeyRound,
  Layers,
  Lightbulb,
  Network,
  Palette,
  Pause,
  Play,
  Plus,
  Power,
  RefreshCw,
  Save,
  Scale,
  Search,
  ShieldCheck,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react';
import { neuralGraphService } from '../services/neuralGraphService';
import {
  AiEvaluationRecord,
  AiProviderConfig,
  KnowledgeKind,
  LearnedSolution,
  OllamaRuntimeStatus,
  ScannedProjectInfo,
  ScoutReport,
  ScoutServerState,
} from '../types';
import { toast } from './Toast';

const FALLBACK_STATE: ScoutServerState = {
  scheduler: {
    enabled: true,
    intervalMinutes: 60,
    lastRunAt: new Date().toISOString(),
    nextRunAt: new Date(Date.now() + 3600 * 1000).toISOString(),
    isRunning: false,
    totalScansCompleted: 1,
  },
  aiConfig: {
    activeProviderId: 'gemini',
    googleAccount: {
      email: 'davimarcal200@gmail.com',
      hasOauthFile: true,
      scope: 'https://www.googleapis.com/auth/cloud-platform openid userinfo.email',
      gcpProjectId: 'iv-relojoaria',
    },
    providers: [
      {
        id: 'gemini',
        name: 'Google Gemini (Conta Vinculada)',
        model: 'gemini-2.5-flash',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
        apiKey: '',
        accountEmail: 'davimarcal200@gmail.com',
        gcpProject: 'iv-relojoaria',
        enabled: true,
        status: 'account_linked',
      },
      {
        id: 'openai',
        name: 'OpenAI (GPT-4o / o3-mini)',
        model: 'gpt-4o-mini',
        baseUrl: 'https://api.openai.com/v1',
        apiKey: '',
        enabled: false,
        status: 'unconfigured',
      },
      {
        id: 'anthropic',
        name: 'Anthropic Claude 3.7 Sonnet',
        model: 'claude-3-7-sonnet-latest',
        baseUrl: 'https://api.anthropic.com/v1',
        apiKey: '',
        enabled: false,
        status: 'unconfigured',
      },
      {
        id: 'groq',
        name: 'Groq Cloud (Llama 3.3 70B)',
        model: 'llama-3.3-70b-versatile',
        baseUrl: 'https://api.groq.com/openai/v1',
        apiKey: '',
        enabled: false,
        status: 'unconfigured',
      },
      {
        id: 'openrouter',
        name: 'OpenRouter (Multi-Model Gateway)',
        model: 'google/gemini-2.5-flash',
        baseUrl: 'https://openrouter.ai/api/v1',
        apiKey: '',
        enabled: false,
        status: 'unconfigured',
      },
      {
        id: 'ollama',
        name: 'Ollama Local (Servidor na Máquina)',
        model: 'llama3.2',
        baseUrl: 'http://127.0.0.1:11434/v1',
        apiKey: 'ollama-local',
        enabled: true,
        status: 'local_ready',
      },
    ],
  },
  targets: [],
  reports: [],
  agentLogs: [],
};

const SEGMENTS = [
  'Alta Relojoaria & Luxury E-commerce',
  'Tattoo Supply & Biossegurança ANVISA',
  'Gestão de Corridas & Inscrições Esportivas',
  'Plataformas Globais de Lojas & Checkout',
  'Engenharia Web & Design Systems',
  'Educação Corporativa & LMS CCO',
  'Perícia Técnica & Consultoria',
  'SaaS & Backends Corporativos',
];

const KIND_LABELS: Record<KnowledgeKind, string> = {
  utility: 'Utilidade',
  schema: 'Esquema',
  principle: 'Princípio',
  store_pattern: 'Loja & Sistema',
  ai_rule: 'Regra de IA',
};

const PROVIDER_MODEL_PRESETS: Record<string, string[]> = {
  gemini: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
  openai: ['gpt-4o-mini', 'gpt-4o', 'o3-mini'],
  anthropic: ['claude-3-7-sonnet-latest', 'claude-3-5-haiku-latest'],
  groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'deepseek-r1-distill-llama-70b'],
  openrouter: ['google/gemini-2.5-flash', 'anthropic/claude-3.7-sonnet', 'openai/gpt-4o-mini'],
  ollama: ['qwen2.5-coder:7b', 'qwen2.5-coder:14b'],
};

function getModelsForProvider(
  providerId: string,
  providers: AiProviderConfig[],
  ollamaRuntime: OllamaRuntimeStatus | null
): string[] {
  if (providerId === 'auto-rotate') return ['Rotação Multi-IA'];
  if (providerId === 'ollama') {
    const installed = ollamaRuntime?.models || [];
    return installed.length > 0 ? installed : PROVIDER_MODEL_PRESETS.ollama;
  }
  const configured = providers.find((p) => p.id === providerId)?.model;
  const presets = PROVIDER_MODEL_PRESETS[providerId] || [];
  return Array.from(new Set([configured, ...presets].filter((x): x is string => Boolean(x))));
}

export function AutonomousAgentView() {
  const [subView, setSubView] = useState<'scout' | 'auto-research' | 'audit' | 'ai-hub'>('scout');
  const [serverState, setServerState] = useState<ScoutServerState>(FALLBACK_STATE);
  const [isLoading, setIsLoading] = useState(false);
  const [runningTargetId, setRunningTargetId] = useState<string | null>(null);

  // Auto-Evolução & Radar da Internet
  const [researchTopic, setResearchTopic] = useState('Padrões de Engenharia Web, IA & E-commerce 2026');
  const [isResearching, setIsResearching] = useState(false);
  const [isGlobalScanning, setIsGlobalScanning] = useState(false);
  const [kindFilter, setKindFilter] = useState<'all' | KnowledgeKind>('all');
  const [copiedSolSnippetId, setCopiedSolSnippetId] = useState<string | null>(null);

  // Ollama & Mineração Contínua por Tempo Indeterminado
  const [ollamaRuntime, setOllamaRuntime] = useState<OllamaRuntimeStatus | null>(null);
  const [isStartingOllama, setIsStartingOllama] = useState(false);
  const [isMiningStepRunning, setIsMiningStepRunning] = useState(false);

  // Auditoria & Avaliação Sob Demanda por IA
  const [evalTargetType, setEvalTargetType] = useState<'url' | 'project' | 'code'>('url');
  const [evalInput, setEvalInput] = useState('https://iv-relojoalheria.onrender.com');
  const [evalFocus, setEvalFocus] = useState('Auditoria Completa (4 Lentes Datechnologia)');
  const [evalProviderId, setEvalProviderId] = useState<string>('ollama');
  const [evalModel, setEvalModel] = useState<string>('qwen2.5-coder:14b');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [workspaceProjects, setWorkspaceProjects] = useState<ScannedProjectInfo[]>([]);

  // Novo alvo
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newSegment, setNewSegment] = useState(SEGMENTS[0]);
  const [newRole, setNewRole] = useState<'benchmark' | 'own_system'>('benchmark');

  // Edição de provedores de IA
  const [editableProviders, setEditableProviders] = useState<AiProviderConfig[]>(
    FALLBACK_STATE.aiConfig.providers
  );
  const [activeProviderId, setActiveProviderId] = useState<string>('gemini');
  const [selectedRunProviderId, setSelectedRunProviderId] = useState<string>('gemini');
  const [cardLensTab, setCardLensTab] = useState<
    Record<string, 'engineering' | 'commercial' | 'compliance' | 'uxBranding'>
  >({});
  const [testingProviderId, setTestingProviderId] = useState<string | null>(null);
  const [testResultText, setTestResultText] = useState<string | null>(null);

  const fetchServerState = async () => {
    try {
      const res = await fetch('/api/scout/state');
      if (!res.ok) return;
      const data = (await res.json()) as { ok: boolean; state: ScoutServerState };
      if (data.ok && data.state) {
        setServerState(data.state);
        setEditableProviders(data.state.aiConfig.providers);
        setActiveProviderId(data.state.aiConfig.activeProviderId);
        if (data.state.scheduler.lastProviderUsed) {
          setSelectedRunProviderId(data.state.scheduler.lastProviderUsed);
        }
      }
    } catch {
      // Fallback caso esteja estático
    }
  };

  const fetchOllamaStatus = async () => {
    try {
      const res = await fetch('/api/ollama/status');
      if (!res.ok) return;
      const data = (await res.json()) as { ok: boolean; runtime?: OllamaRuntimeStatus };
      if (data.ok && data.runtime) {
        setOllamaRuntime(data.runtime);
        if (data.runtime.models.length > 0) {
          const auditPreferred =
            data.runtime.models.find((m) => m.includes('14b')) || data.runtime.models[0];
          setEvalModel((curr) => (data.runtime?.models.includes(curr) ? curr : auditPreferred));
        }
      }
    } catch {
      // ignora
    }
  };

  const fetchProjectsList = async () => {
    try {
      const res = await fetch('/api/projects-scan');
      if (!res.ok) return;
      const data = (await res.json()) as { projects?: ScannedProjectInfo[] };
      if (Array.isArray(data.projects)) setWorkspaceProjects(data.projects);
    } catch {
      // ignora
    }
  };

  useEffect(() => {
    void fetchServerState();
    void fetchOllamaStatus();
    void fetchProjectsList();
    const timer = window.setInterval(() => {
      void fetchServerState();
      void fetchOllamaStatus();
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const handleStartOllama = async () => {
    setIsStartingOllama(true);
    try {
      const res = await fetch('/api/ollama/start', { method: 'POST' });
      const data = (await res.json()) as { ok: boolean; runtime?: OllamaRuntimeStatus };
      if (data.ok && data.runtime) {
        setOllamaRuntime(data.runtime);
        if (data.runtime.running) {
          toast.success(
            `Ollama Local ONLINE (${data.runtime.models.length} modelos prontos: ${data.runtime.models.join(', ')})`
          );
        } else {
          toast.warning('Não foi possível iniciar o Ollama automaticamente nesta máquina.');
        }
      }
    } catch {
      toast.error('Erro ao comunicar com o servidor para iniciar Ollama.');
    } finally {
      setIsStartingOllama(false);
    }
  };

  const handleUpdateMining = async (patch: {
    enabled?: boolean;
    intervalSeconds?: number;
    providerId?: string;
    model?: string;
    runSoon?: boolean;
  }) => {
    try {
      const res = await fetch('/api/mining/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { ok: boolean; state?: ScoutServerState; error?: string };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Erro ao atualizar mineração contínua.');
        return;
      }
      setServerState(data.state);
      void fetchOllamaStatus();
      toast.info(
        data.state.mining?.enabled
          ? `Mineração Contínua ATIVA (${data.state.mining.providerId.toUpperCase()} · ${data.state.mining.model}).`
          : 'Mineração Contínua pausada.'
      );
    } catch {
      toast.error('Falha ao atualizar configuração de mineração.');
    }
  };

  const handleRunMiningStep = async () => {
    setIsMiningStepRunning(true);
    try {
      const res = await fetch('/api/mining/step', { method: 'POST' });
      const data = (await res.json()) as {
        ok: boolean;
        skipped?: boolean;
        minedItems?: LearnedSolution[];
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Erro ao executar ciclo de mineração.');
        return;
      }
      setServerState(data.state);
      if (data.skipped) {
        toast.info('Já existe uma mineração em execução agora.');
        return;
      }
      neuralGraphService.syncServerStateIntoCortex(
        data.state.reports || [],
        data.state.selfEvolution?.learnedSolutions || []
      );
      toast.success(
        `Ciclo minerado! +${data.minedItems?.length ?? 0} itens incorporados no Córtex Neural.`
      );
    } catch {
      toast.error('Erro de comunicação ao minerar ciclo.');
    } finally {
      setIsMiningStepRunning(false);
    }
  };

  const handleRunAiEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalInput.trim()) {
      toast.warning('Informe uma URL, projeto ou código para auditar.');
      return;
    }
    setIsEvaluating(true);
    try {
      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: evalTargetType,
          input: evalInput,
          focus: evalFocus,
          providerId: evalProviderId,
          model: evalModel,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        evaluation?: AiEvaluationRecord;
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Erro na auditoria por IA.');
        return;
      }
      setServerState(data.state);
      toast.success(
        `Avaliação concluída (${data.evaluation?.overallScore ?? 0}/100) via ${data.evaluation?.providerName}.`
      );
    } catch {
      toast.error('Erro ao conectar com o servidor local durante a auditoria.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleRunAllNow = async (overrideProvider?: string) => {
    setIsLoading(true);
    const providerToUse = overrideProvider || selectedRunProviderId;
    try {
      const res = await fetch('/api/scout/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId: providerToUse }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Erro ao executar averiguação.');
        return;
      }
      setServerState(data.state);
      data.state.reports.forEach((rep) => {
        neuralGraphService.injectScoutReportIntoCortex(rep);
      });
      toast.success(
        `${data.state.reports.length} negócios/sistemas averiguados sob 4 visões via ${providerToUse.toUpperCase()} e injetados no Córtex!`
      );
    } catch {
      toast.error('Servidor local indisponível.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunSingleTarget = async (targetId: string, overrideProvider?: string) => {
    setRunningTargetId(targetId);
    const providerToUse = overrideProvider || selectedRunProviderId;
    try {
      const res = await fetch('/api/scout/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId, providerId: providerToUse }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        report?: ScoutReport;
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Falha ao averiguar alvo.');
        return;
      }
      setServerState(data.state);
      if (data.report) {
        neuralGraphService.injectScoutReportIntoCortex(data.report);
        toast.success(
          `Alvo "${data.report.targetName}" averiguado via ${providerToUse.toUpperCase()} (${data.report.audit.responseTimeMs}ms, Score ${data.report.score}/100).`
        );
      }
    } catch {
      toast.error('Erro de conexão com o servidor local.');
    } finally {
      setRunningTargetId(null);
    }
  };

  const handleRunAutoResearch = async (topicOverride?: string) => {
    setIsResearching(true);
    const topicToUse = topicOverride || researchTopic;
    try {
      const res = await fetch('/api/scout/auto-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicToUse,
          providerId: selectedRunProviderId,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        solutions?: LearnedSolution[];
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Falha na pesquisa de auto-evolução.');
        return;
      }
      setServerState(data.state);
      if (Array.isArray(data.solutions)) {
        data.solutions.forEach((sol) => {
          neuralGraphService.injectLearnedSolutionIntoCortex(sol);
        });
      }
      toast.success(
        `${data.solutions?.length ?? 0} novas soluções extraídas da web e injetadas no Córtex!`
      );
    } catch {
      toast.error('Erro ao conectar com o servidor local.');
    } finally {
      setIsResearching(false);
    }
  };

  const handleRunGlobalScan = async (includeSites = true) => {
    setIsGlobalScanning(true);
    try {
      const res = await fetch('/api/scout/global-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: selectedRunProviderId,
          includeSites,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        solutions?: LearnedSolution[];
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Falha na varredura global da internet.');
        return;
      }
      setServerState(data.state);
      neuralGraphService.syncServerStateIntoCortex(
        data.state.reports || [],
        data.state.selfEvolution?.learnedSolutions || []
      );
      toast.success(
        `Varredura Global concluída! ${data.solutions?.length ?? 0} utilidades, esquemas, princípios e padrões sincronizados ao Córtex.`
      );
    } catch {
      toast.error('Servidor local indisponível para varredura global.');
    } finally {
      setIsGlobalScanning(false);
    }
  };

  const handleIncorporateSolution = async (solution: LearnedSolution) => {
    try {
      const res = await fetch('/api/scout/incorporate-solution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ solutionId: solution.id }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        solution?: LearnedSolution;
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Erro ao incorporar solução.');
        return;
      }
      setServerState(data.state);
      neuralGraphService.injectLearnedSolutionIntoCortex(solution);
      toast.success(`Solução "${solution.title}" incorporada ao DNA Datechnologia!`);
    } catch {
      toast.error('Erro de conexão ao incorporar solução.');
    }
  };

  const handleCopySolSnippet = async (solId: string, snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedSolSnippetId(solId);
      toast.success('Snippet de código/regra copiado para a área de transferência.');
      window.setTimeout(() => setCopiedSolSnippetId((curr) => (curr === solId ? null : curr)), 2000);
    } catch {
      toast.error('Não foi possível acessar a área de transferência.');
    }
  };

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newUrl.trim()) {
      toast.warning('Informe o nome e a URL do site ou sistema.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/scout/targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          url: newUrl,
          segment: newSegment,
          role: newRole,
          scanImmediately: true,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        state?: ScoutServerState;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.state) {
        toast.error(data.error ?? 'Erro ao adicionar alvo.');
        return;
      }
      setServerState(data.state);
      if (data.state.reports[0]) {
        neuralGraphService.injectScoutReportIntoCortex(data.state.reports[0]);
      }
      setNewName('');
      setNewUrl('');
      toast.success('Novo alvo averiguado pelo servidor e adicionado à Rede Neural!');
    } catch {
      toast.error('Erro ao comunicar com o servidor local.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveTarget = async (targetId: string) => {
    try {
      const res = await fetch('/api/scout/targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove', targetId }),
      });
      const data = (await res.json()) as { ok: boolean; state?: ScoutServerState };
      if (data.ok && data.state) {
        setServerState(data.state);
        toast.info('Alvo removido da lista de averiguação.');
      }
    } catch {
      toast.error('Erro ao remover alvo.');
    }
  };

  const handleUpdateScheduler = async (enabled: boolean, intervalMinutes: number) => {
    try {
      const res = await fetch('/api/scout/scheduler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled, intervalMinutes }),
      });
      const data = (await res.json()) as { ok: boolean; state?: ScoutServerState };
      if (data.ok && data.state) {
        setServerState(data.state);
        toast.success(
          `Agendador configurado: ${enabled ? `Ativo a cada ${intervalMinutes} min` : 'Pausado'}.`
        );
      }
    } catch {
      toast.error('Erro ao atualizar agendador.');
    }
  };

  const handleSaveAiConfig = async () => {
    try {
      const res = await fetch('/api/ai/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activeProviderId,
          providers: editableProviders,
        }),
      });
      const data = (await res.json()) as { ok: boolean; state?: ScoutServerState };
      if (data.ok && data.state) {
        setServerState(data.state);
        setEditableProviders(data.state.aiConfig.providers);
        toast.success('Configurações de APIs de IA salvas no servidor local!');
      }
    } catch {
      toast.error('Falha ao salvar configurações de IA.');
    }
  };

  const handleTestProvider = async (providerId: string) => {
    setTestingProviderId(providerId);
    setTestResultText(null);
    try {
      await handleSaveAiConfig();
      const res = await fetch('/api/ai/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        providerName?: string;
        latencyMs?: number;
        responseText?: string;
        error?: string;
      };
      if (data.ok) {
        setTestResultText(
          `[${data.providerName} · ${data.latencyMs}ms]: ${data.responseText}`
        );
        toast.success(`Teste concluído em ${data.latencyMs}ms.`);
      } else {
        toast.error(data.error ?? 'Falha no teste de IA.');
      }
    } catch {
      toast.error('Erro ao testar provedor de IA.');
    } finally {
      setTestingProviderId(null);
    }
  };

  const updateProviderField = (
    id: AiProviderConfig['id'],
    field: 'apiKey' | 'model' | 'baseUrl',
    value: string
  ) => {
    setEditableProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const googleAcc = serverState.aiConfig.googleAccount;

  return (
    <section
      id="autonomous-agent-section"
      data-ref="autonomous-agent-view"
      className="max-w-7xl mx-auto px-6 py-8 space-y-8"
    >
      {/* Cabeçalho & Sub-Navegação */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--accent-primary)]">
            Servidor Local Ativo · Inteligência de Mercado &amp; Multi-LLM
          </p>
          <h2 className="text-2xl font-semibold tracking-tight uppercase tracking-[0.12em] text-white">
            Agente de Averiguação &amp; Hub de APIs de IA
          </h2>
          <p className="text-sm text-zinc-400 max-w-3xl">
            Seu computador opera como servidor autônomo que inspeciona sites, negócios e sistemas
            periodicamente, audita stack/latência/LGPD e alimenta o Córtex Neural automaticamente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-subtab-scout"
            data-ref="subtab-scout"
            type="button"
            onClick={() => setSubView('scout')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
              subView === 'scout'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-white/10 bg-[var(--bg-surface)] text-zinc-400 hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4" />
            Averiguação ({serverState.reports.length})
          </button>
          <button
            id="btn-subtab-auto-research"
            data-ref="subtab-auto-research"
            type="button"
            onClick={() => setSubView('auto-research')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
              subView === 'auto-research'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-white/10 bg-[var(--bg-surface)] text-zinc-400 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4 text-[var(--accent-primary)]" />
            Mineração Ollama &amp; Radar ({serverState.selfEvolution?.learnedSolutions?.length ?? 0})
          </button>
          <button
            id="btn-subtab-audit"
            data-ref="subtab-audit"
            type="button"
            onClick={() => setSubView('audit')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
              subView === 'audit'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-white/10 bg-[var(--bg-surface)] text-zinc-400 hover:text-white'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 text-emerald-400" />
            Auditoria &amp; Avaliação IA ({serverState.evaluations?.length ?? 0})
          </button>
          <button
            id="btn-subtab-ai-hub"
            data-ref="subtab-ai-hub"
            type="button"
            onClick={() => setSubView('ai-hub')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
              subView === 'ai-hub'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-white/10 bg-[var(--bg-surface)] text-zinc-400 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            APIs de IA &amp; Conta Gemini
          </button>
        </div>
      </div>

      {subView === 'scout' && (
        <>
          {/* Barra de Controle do Agendador no Servidor & Seletor de IA */}
          <div className="bg-[var(--bg-surface)] border border-white/10 p-6 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4 space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      serverState.scheduler.enabled ? 'bg-emerald-400' : 'bg-zinc-500'
                    }`}
                  />
                  <span className="text-xs font-mono uppercase tracking-wider text-white">
                    Agendador no Servidor:{' '}
                    <strong className="text-[var(--accent-primary)]">
                      {serverState.scheduler.enabled ? 'ATIVO' : 'PAUSADO'}
                    </strong>
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  Última varredura:{' '}
                  <span className="font-mono text-zinc-200">
                    {serverState.scheduler.lastRunAt
                      ? new Date(serverState.scheduler.lastRunAt).toLocaleString('pt-BR')
                      : 'Aguardando'}
                  </span>
                </p>
                <p className="text-[11px] font-mono text-zinc-500">
                  Conta IA Vinculada: {googleAcc.email} · GCP: {googleAcc.gcpProjectId}
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span className="text-xs font-mono text-zinc-400">Timer:</span>
                </div>
                <select
                  id="select-scheduler-interval"
                  data-ref="scheduler-interval"
                  value={serverState.scheduler.intervalMinutes}
                  onChange={(e) =>
                    void handleUpdateScheduler(
                      serverState.scheduler.enabled,
                      Number(e.target.value)
                    )
                  }
                  className="bg-[var(--bg-card)] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value={15}>15 minutos</option>
                  <option value={30}>30 minutos</option>
                  <option value={60}>1 hora</option>
                  <option value={360}>6 horas</option>
                  <option value={720}>12 horas</option>
                  <option value={1440}>24 horas</option>
                </select>

                <button
                  id="btn-toggle-scheduler"
                  data-ref="toggle-scheduler"
                  type="button"
                  onClick={() =>
                    void handleUpdateScheduler(
                      !serverState.scheduler.enabled,
                      serverState.scheduler.intervalMinutes
                    )
                  }
                  className="px-3 py-2 border border-white/15 text-xs font-mono text-zinc-300 hover:border-[var(--accent-primary)] hover:text-white cursor-pointer"
                >
                  {serverState.scheduler.enabled ? 'Pausar' : 'Ativar'}
                </button>
              </div>

              {/* Seletor de IA para Varredura + Botão de Execução */}
              <div className="lg:col-span-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <div className="flex-1 min-w-[180px]">
                  <label
                    htmlFor="select-run-provider"
                    className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
                  >
                    IA para esta Varredura
                  </label>
                  <select
                    id="select-run-provider"
                    data-ref="select-run-provider"
                    value={selectedRunProviderId}
                    onChange={(e) => setSelectedRunProviderId(e.target.value)}
                    className="w-full bg-[var(--bg-card)] border border-[var(--accent-primary)]/40 px-3 py-2 text-xs font-mono text-[var(--accent-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  >
                    {editableProviders.map((prov) => (
                      <option key={prov.id} value={prov.id} className="bg-[var(--bg-app)] text-white">
                        {prov.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:self-end">
                  <button
                    id="btn-run-full-scout"
                    data-ref="run-full-scout"
                    type="button"
                    disabled={isLoading}
                    onClick={() => void handleRunAllNow()}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    {isLoading ? 'Averiguando...' : 'Averiguar Todos'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Formulário: Adicionar Novo Negócio / Site / Sistema */}
          <form
            id="form-add-scout-target"
            onSubmit={(e) => void handleAddTarget(e)}
            className="bg-[var(--bg-surface)] border border-white/10 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-tight uppercase tracking-[0.15em] text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
                Adicionar Novo Negócio, Concorrente ou Sistema para Averiguação
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <input
                  id="input-scout-name"
                  data-ref="scout-target-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nome do Negócio / Site"
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div className="md:col-span-4">
                <input
                  id="input-scout-url"
                  data-ref="scout-target-url"
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://exemplo.com.br"
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div className="md:col-span-3">
                <select
                  id="select-scout-segment"
                  data-ref="scout-target-segment"
                  value={newSegment}
                  onChange={(e) => setNewSegment(e.target.value)}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {SEGMENTS.map((seg) => (
                    <option key={seg} value={seg}>
                      {seg}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2 flex gap-2">
                <select
                  id="select-scout-role"
                  data-ref="scout-target-role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as 'benchmark' | 'own_system')}
                  className="w-24 bg-[var(--bg-card)] border border-white/15 px-2 py-2.5 text-xs text-zinc-300 focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value="benchmark">Mercado</option>
                  <option value="own_system">Meu Site</option>
                </select>
                <button
                  id="btn-add-scout-target"
                  data-ref="add-scout-target"
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Averiguar
                </button>
              </div>
            </div>
          </form>

          {/* Grid de Relatórios de Averiguação */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {serverState.reports.map((rep) => {
              const isSpinning = runningTargetId === rep.targetId;
              return (
                <article
                  key={rep.id}
                  id={`scout-report-${rep.targetId}`}
                  data-ref="scout-report-card"
                  className="bg-[var(--bg-surface)] border border-white/10 flex flex-col justify-between"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-[var(--accent-primary)]/40 text-[var(--accent-primary)] bg-[var(--accent-soft)]">
                            {rep.role === 'own_system' ? 'Sistema Próprio' : 'Benchmark Mercado'}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-400 truncate">
                            {rep.segment}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold tracking-tight uppercase tracking-wider text-white truncate">
                          {rep.targetName}
                        </h3>
                        <a
                          href={rep.targetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-[var(--accent-primary)] hover:underline"
                        >
                          {rep.targetUrl}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-2xl font-mono font-semibold text-white">
                          {rep.score}
                          <span className="text-xs text-zinc-500">/100</span>
                        </div>
                        <div className="text-[11px] font-mono text-emerald-400">
                          HTTP {rep.audit.httpStatus || 'ERR'} · {rep.audit.responseTimeMs}ms
                        </div>
                      </div>
                    </div>

                    {/* Stack Detectada */}
                    <div className="flex flex-wrap gap-1.5">
                      {rep.audit.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-mono px-2 py-0.5 bg-[var(--bg-card)] border border-white/10 text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Indicadores de Conformidade */}
                    <div className="grid grid-cols-5 gap-1.5 pt-1">
                      {(
                        [
                          ['HTTPS', rep.audit.isHttps],
                          ['WhatsApp', rep.audit.hasWhatsAppLink],
                          ['PIX', rep.audit.hasPixMention],
                          ['LGPD', rep.audit.hasLgpdBanner],
                          ['CNPJ', rep.audit.hasCnpjInFooter],
                        ] as const
                      ).map(([label, ok]) => (
                        <div
                          key={label}
                          className={`px-2 py-1.5 border text-center text-[10px] font-mono uppercase ${
                            ok
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-white/10 bg-[var(--bg-card)] text-zinc-500'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-1">
                            {ok ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <XCircle className="w-3 h-3 text-zinc-600" />
                            )}
                            <span>{label}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Esquemas JSON-LD, Segurança & Utilidades Puxadas */}
                    {((rep.audit.extractedUtilities && rep.audit.extractedUtilities.length > 0) ||
                      (rep.audit.schemaTypes && rep.audit.schemaTypes.length > 0)) && (
                      <div className="bg-[var(--bg-card)] border border-white/10 p-3 space-y-2">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                          Utilidades, Esquemas &amp; Hardening Extraídos:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(rep.audit.extractedUtilities || []).map((util) => (
                            <span
                              key={util}
                              className="text-[10px] font-mono px-2 py-0.5 border border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                            >
                              {util}
                            </span>
                          ))}
                          {(rep.audit.securityHeadersPresent || []).map((hdr) => (
                            <span
                              key={hdr}
                              className="text-[10px] font-mono px-2 py-0.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            >
                              {hdr}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Síntese Analítica */}
                    <div className="bg-[var(--bg-card)] border border-white/10 p-3.5 space-y-2">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                        Diagnóstico Geral ({rep.providerUsed || rep.aiAnalysis.providerName})
                      </p>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {rep.aiAnalysis.summary}
                      </p>
                    </div>

                    {/* Painel Multi-Perspectiva: 4 Visões Especializadas */}
                    {rep.views && (
                      <div className="bg-[var(--bg-card)] border border-white/10 p-3.5 space-y-3">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
                            <Layers className="w-3 h-3" />
                            4 Lentes de Negócio Datechnologia
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 truncate max-w-[200px]">
                            {rep.providerUsed || rep.aiAnalysis.providerName}
                          </span>
                        </div>

                        {/* Abas das 4 Lentes */}
                        <div className="flex flex-wrap gap-1">
                          {(
                            [
                              ['engineering', 'Engenharia', Code2],
                              ['commercial', 'Comercial', DollarSign],
                              ['compliance', 'Jurídico & LGPD', Scale],
                              ['uxBranding', 'Dark UX & Branding', Palette],
                            ] as const
                          ).map(([tabKey, label, Icon]) => {
                            const currentLens = cardLensTab[rep.targetId] || 'engineering';
                            const active = currentLens === tabKey;
                            return (
                              <button
                                key={tabKey}
                                id={`btn-lens-${rep.targetId}-${tabKey}`}
                                data-ref={`lens-tab-${tabKey}`}
                                type="button"
                                onClick={() =>
                                  setCardLensTab((prev) => ({ ...prev, [rep.targetId]: tabKey }))
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider border transition cursor-pointer ${
                                  active
                                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                    : 'border-white/10 bg-[var(--bg-app)] text-zinc-400 hover:text-white'
                                }`}
                              >
                                <Icon className="w-3 h-3" />
                                {label}
                              </button>
                            );
                          })}
                        </div>

                        {/* Conteúdo da Lente Selecionada */}
                        {(() => {
                          const currentLens = cardLensTab[rep.targetId] || 'engineering';
                          if (currentLens === 'engineering') {
                            return (
                              <div className="space-y-2 text-xs text-zinc-300">
                                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                                  <span>
                                    Stack: <strong className="text-white">{rep.audit.techStack.slice(0, 3).join(', ') || 'Web Padrão'}</strong>
                                  </span>
                                  <span>
                                    Latência TTFB: <strong className={rep.audit.responseTimeMs < 900 ? 'text-emerald-400' : 'text-amber-400'}>{rep.audit.responseTimeMs}ms</strong>
                                  </span>
                                </div>
                                <p className="text-[11px] text-zinc-300 leading-relaxed font-sans bg-[var(--bg-app)] border border-white/5 p-2.5">
                                  {rep.views.engineering}
                                </p>
                              </div>
                            );
                          }
                          if (currentLens === 'commercial') {
                            return (
                              <div className="space-y-2 text-xs text-zinc-300">
                                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                                  <span>
                                    PIX: <strong className={rep.audit.hasPixMention ? 'text-emerald-400' : 'text-zinc-500'}>{rep.audit.hasPixMention ? 'Identificado' : 'Ausente'}</strong>
                                  </span>
                                  <span>
                                    WhatsApp wa.me: <strong className={rep.audit.hasWhatsAppLink ? 'text-emerald-400' : 'text-zinc-500'}>{rep.audit.hasWhatsAppLink ? 'Operacional' : 'Não detectado'}</strong>
                                  </span>
                                </div>
                                <p className="text-[11px] text-zinc-300 leading-relaxed font-sans bg-[var(--bg-app)] border border-white/5 p-2.5">
                                  {rep.views.commercial}
                                </p>
                              </div>
                            );
                          }
                          if (currentLens === 'compliance') {
                            return (
                              <div className="space-y-2 text-xs text-zinc-300">
                                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                                  <span>
                                    LGPD: <strong className={rep.audit.hasLgpdBanner ? 'text-emerald-400' : 'text-amber-400'}>{rep.audit.hasLgpdBanner ? 'Conforme' : 'Atenção'}</strong>
                                  </span>
                                  <span>
                                    Decreto 7.962 (CNPJ): <strong className={rep.audit.hasCnpjInFooter ? 'text-emerald-400' : 'text-amber-400'}>{rep.audit.hasCnpjInFooter ? 'No Rodapé' : 'Ausente'}</strong>
                                  </span>
                                </div>
                                <p className="text-[11px] text-zinc-300 leading-relaxed font-sans bg-[var(--bg-app)] border border-white/5 p-2.5">
                                  {rep.views.compliance}
                                </p>
                              </div>
                            );
                          }
                          // currentLens === 'uxBranding'
                          return (
                            <div className="space-y-2 text-xs text-zinc-300">
                              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                                <span>
                                  Estética Dark: <strong className="text-[var(--accent-primary)]">Obsidian + Hairline</strong>
                                </span>
                                <span>
                                  Zero Sparkles: <strong className="text-emerald-400">100% Conforme</strong>
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-300 leading-relaxed font-sans bg-[var(--bg-app)] border border-white/5 p-2.5">
                                {rep.views.uxBranding}
                              </p>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* Padrões e Oportunidades */}
                    <div className="space-y-1.5 text-xs">
                      <p className="text-[11px] font-mono uppercase text-zinc-400">
                        Padrões Extraídos para a Rede Neural:
                      </p>
                      {rep.insights.patternsToAbsorb.map((pat, idx) => (
                        <p key={idx} className="text-zinc-300 flex items-start gap-2">
                          <span className="text-[var(--accent-primary)] font-mono">+</span>
                          <span>{pat}</span>
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Ações do Card */}
                  <div className="px-6 py-3 bg-[var(--bg-card)] border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-zinc-500 truncate max-w-[260px]">
                      {new Date(rep.scannedAt).toLocaleTimeString('pt-BR')} · {rep.providerUsed || rep.aiAnalysis.providerName}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        id={`btn-rescan-${rep.targetId}`}
                        data-ref="rescan-single-target"
                        type="button"
                        disabled={isSpinning}
                        onClick={() => void handleRunSingleTarget(rep.targetId)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-white/15 text-[11px] font-mono text-zinc-300 hover:border-[var(--accent-primary)] hover:text-white cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${isSpinning ? 'animate-spin' : ''}`} />
                        Atualizar
                      </button>

                      <button
                        id={`btn-inject-cortex-${rep.targetId}`}
                        data-ref="inject-into-cortex"
                        type="button"
                        onClick={() => {
                          const node = neuralGraphService.injectScoutReportIntoCortex(rep);
                          toast.success(`Neurônio "${node.label}" sincronizado no Córtex Neural.`);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40 text-[11px] font-mono text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25 cursor-pointer"
                      >
                        <Network className="w-3 h-3" />
                        Sincronizar Córtex
                      </button>

                      <button
                        id={`btn-delete-target-${rep.targetId}`}
                        data-ref="delete-scout-target"
                        type="button"
                        onClick={() => void handleRemoveTarget(rep.targetId)}
                        className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                        title="Remover alvo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Log do Servidor Local */}
          <div className="bg-[var(--bg-card)] border border-white/10 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
              <Activity className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Histórico de Operações do Agente no Servidor
            </div>
            <div className="max-h-40 overflow-y-auto space-y-1.5 font-mono text-[11px]">
              {serverState.agentLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-zinc-400">
                  <span className="text-zinc-600 shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                  </span>
                  <span
                    className={
                      log.level === 'success'
                        ? 'text-emerald-400'
                        : log.level === 'error'
                          ? 'text-red-400'
                          : 'text-zinc-300'
                    }
                  >
                    {log.message}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* SUB-ABA 2: AUTO-EVOLUÇÃO, MINERAÇÃO CONTÍNUA (OLLAMA) & RADAR GLOBAL */}
      {subView === 'auto-research' && (
        <div className="space-y-8">
          {/* Painel de Mineração Contínua na Máquina (Ollama por Tempo Indeterminado) */}
          <div
            id="ollama-continuous-mining-panel"
            data-ref="ollama-mining-panel"
            className={`bg-[var(--bg-surface)] border p-6 space-y-5 ${
              serverState.mining?.enabled ? 'border-emerald-500/45' : 'border-[var(--accent-primary)]/35'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      serverState.mining?.enabled
                        ? serverState.mining.isMiningNow
                          ? 'bg-[var(--accent-primary)] animate-pulse'
                          : 'bg-emerald-400'
                        : 'bg-zinc-500'
                    }`}
                  />
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                    Mineração Contínua Local · Tempo Indeterminado (Custo Zero)
                  </span>
                  {ollamaRuntime && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 border ${
                        ollamaRuntime.running
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      Ollama: {ollamaRuntime.running ? 'ONLINE (11434)' : ollamaRuntime.installed ? 'PARADO' : 'NÃO DETECTADO'}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold tracking-tight uppercase tracking-wider text-white">
                  Minerador Autônomo de Dados com Ollama Local
                </h3>
                <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                  Deixe sua máquina minerando repositórios GitHub, lojas, esquemas e princípios em fila
                  rotativa sem custo de API e com controle seguro de intervalo para não sobrecarregar a CPU.
                </p>
              </div>

              {/* Ações Principais Ollama & Daemon */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {ollamaRuntime && !ollamaRuntime.running && ollamaRuntime.installed && (
                  <button
                    id="btn-start-ollama-daemon"
                    data-ref="start-ollama"
                    type="button"
                    disabled={isStartingOllama}
                    onClick={() => void handleStartOllama()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono uppercase tracking-wider hover:bg-emerald-500/20 cursor-pointer disabled:opacity-50"
                  >
                    <Power className={`w-3.5 h-3.5 ${isStartingOllama ? 'animate-spin' : ''}`} />
                    {isStartingOllama ? 'Ligando Ollama...' : 'Ligar Ollama Local'}
                  </button>
                )}

                <button
                  id="btn-toggle-continuous-mining"
                  data-ref="toggle-continuous-mining"
                  type="button"
                  onClick={() =>
                    void handleUpdateMining({
                      enabled: !serverState.mining?.enabled,
                      runSoon: !serverState.mining?.enabled,
                    })
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-widest transition cursor-pointer ${
                    serverState.mining?.enabled
                      ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30'
                      : 'bg-[var(--accent-primary)] text-black hover:bg-[var(--accent-primary-hover)]'
                  }`}
                >
                  {serverState.mining?.enabled ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pausar Mineração
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Ativar Mineração Contínua
                    </>
                  )}
                </button>

                <button
                  id="btn-run-mining-step"
                  data-ref="run-mining-step"
                  type="button"
                  disabled={isMiningStepRunning || serverState.mining?.isMiningNow}
                  onClick={() => void handleRunMiningStep()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-white/15 bg-[var(--bg-card)] text-xs font-mono text-zinc-200 hover:border-[var(--accent-primary)] cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-[var(--accent-primary)] ${
                      isMiningStepRunning || serverState.mining?.isMiningNow ? 'animate-spin' : ''
                    }`}
                  />
                  Minerar 1 Ciclo Agora
                </button>
              </div>
            </div>

            {/* Controles de Modelo, Cadência & Telemetria da Mineração */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-3">
                <label
                  htmlFor="select-mining-provider"
                  className="block text-[10px] font-mono uppercase text-zinc-400 mb-1"
                >
                  Motor de Mineração (Qual IA)
                </label>
                <select
                  id="select-mining-provider"
                  data-ref="mining-provider-select"
                  value={serverState.mining?.providerId || 'ollama'}
                  onChange={(e) => {
                    const nextProv = e.target.value;
                    const validModels = getModelsForProvider(nextProv, editableProviders, ollamaRuntime);
                    void handleUpdateMining({
                      providerId: nextProv,
                      model: validModels[0],
                    });
                  }}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2 text-xs font-mono text-[var(--accent-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value="auto-rotate" className="bg-[var(--bg-app)] text-[var(--accent-primary)]">
                    Rotação Multi-IA (Alternar IAs Prontas)
                  </option>
                  {editableProviders.map((prov) => {
                    const isReady =
                      prov.id === 'ollama'
                        ? Boolean(ollamaRuntime?.installed || ollamaRuntime?.running)
                        : Boolean(prov.apiKey?.trim());
                    return (
                      <option key={prov.id} value={prov.id} className="bg-[var(--bg-app)] text-white">
                        {prov.name} {isReady ? '· Pronta' : '· Sem Chave'}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="select-mining-model"
                  className="block text-[10px] font-mono uppercase text-zinc-400 mb-1"
                >
                  Modelo da IA Selecionada
                </label>
                <select
                  id="select-mining-model"
                  data-ref="mining-model-select"
                  disabled={(serverState.mining?.providerId || 'ollama') === 'auto-rotate'}
                  value={(() => {
                    const pId = serverState.mining?.providerId || 'ollama';
                    const opts = getModelsForProvider(pId, editableProviders, ollamaRuntime);
                    const curr = serverState.mining?.model || '';
                    return opts.includes(curr) ? curr : opts[0];
                  })()}
                  onChange={(e) => void handleUpdateMining({ model: e.target.value })}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50"
                >
                  {getModelsForProvider(
                    serverState.mining?.providerId || 'ollama',
                    editableProviders,
                    ollamaRuntime
                  ).map((m) => (
                    <option key={m} value={m} className="bg-[var(--bg-app)] text-white">
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="select-mining-interval"
                  className="block text-[10px] font-mono uppercase text-zinc-400 mb-1"
                >
                  Pausa Entre Ciclos (Controle CPU)
                </label>
                <select
                  id="select-mining-interval"
                  data-ref="mining-interval-select"
                  value={serverState.mining?.intervalSeconds ?? 180}
                  onChange={(e) =>
                    void handleUpdateMining({ intervalSeconds: Number(e.target.value) })
                  }
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value={60}>1 minuto (Agressivo)</option>
                  <option value={180}>3 minutos (Equilibrado)</option>
                  <option value={300}>5 minutos (Leve p/ CPU)</option>
                  <option value={900}>15 minutos (Ultra Leve)</option>
                  <option value={1800}>30 minutos</option>
                </select>
              </div>

              <div className="md:col-span-3 bg-[var(--bg-card)] border border-white/10 px-3.5 py-2 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-mono uppercase text-zinc-500">Ciclos</p>
                  <p className="text-base font-mono font-semibold text-white">
                    {serverState.mining?.cyclesCompleted ?? 0}
                  </p>
                </div>
                <div className="w-px h-7 bg-white/10" />
                <div className="text-right">
                  <p className="text-[10px] font-mono uppercase text-zinc-500">Minerados</p>
                  <p className="text-base font-mono font-semibold text-[var(--accent-primary)]">
                    {serverState.mining?.totalMinedItems ?? 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[var(--bg-card)] border border-white/10 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-zinc-400">
              <span className="flex items-center gap-2 truncate">
                <Terminal className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                {serverState.mining?.currentTaskLabel || 'Aguardando ativação'}
              </span>
              {serverState.mining?.lastCycleAt && (
                <span className="text-zinc-500 shrink-0">
                  Última mineração: {new Date(serverState.mining.lastCycleAt).toLocaleTimeString('pt-BR')}
                </span>
              )}
            </div>
          </div>

          {/* Painel de Controle de Auto-Evolução */}
          <div className="bg-[var(--bg-surface)] border border-white/10 p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent-primary)] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  Radar Global: Lojas, Sistemas, Utilidades, Esquemas &amp; Princípios
                </span>
                <h3 className="text-lg font-semibold tracking-tight uppercase tracking-wider text-white">
                  Varrer a Internet &amp; Popular a Rede Neural Automaticamente
                </h3>
                <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                  O agente pesquisa repositórios do GitHub, artigos no Dev.to, discussões no HackerNews e
                  lojas/sistemas líderes pela internet — puxando utilidades prontas, esquemas JSON-LD/DB e princípios de programação direto para o Córtex.
                </p>
              </div>

              {/* Botão Varredura Global Multi-Fonte + Métrica */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <div className="flex items-center gap-4 bg-[var(--bg-card)] border border-white/10 px-4 py-2.5">
                  <div className="text-center">
                    <p className="text-[10px] font-mono uppercase text-zinc-500">Extraídos</p>
                    <p className="text-lg font-mono font-semibold text-white">
                      {serverState.selfEvolution?.totalSolutionsLearned ?? 0}
                    </p>
                  </div>
                  <div className="w-px h-7 bg-white/10" />
                  <div className="text-center">
                    <p className="text-[10px] font-mono uppercase text-zinc-500">Fontes</p>
                    <p className="text-[11px] font-mono text-[var(--accent-primary)] font-semibold">GitHub · Dev.to · HN · Lojas</p>
                  </div>
                </div>

                <button
                  id="btn-run-global-internet-scan"
                  data-ref="run-global-internet-scan"
                  type="button"
                  disabled={isGlobalScanning || isResearching}
                  onClick={() => void handleRunGlobalScan(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] transition cursor-pointer disabled:opacity-50"
                >
                  <Globe className={`w-4 h-4 ${isGlobalScanning ? 'animate-spin' : ''}`} />
                  {isGlobalScanning ? 'Varrendo Internet...' : 'Varredura Global (Tudo)'}
                </button>
              </div>
            </div>

            {/* Input de Pesquisa Específica & Seletor de IA */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-6">
                <label
                  htmlFor="input-research-topic"
                  className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
                >
                  Ou Pesquisar Tema Específico (Utilidade, Esquema, Princípio ou Nicho)
                </label>
                <input
                  id="input-research-topic"
                  data-ref="research-topic-input"
                  type="text"
                  value={researchTopic}
                  onChange={(e) => setResearchTopic(e.target.value)}
                  placeholder="Ex: Clean Architecture TypeScript, Checkout PIX Idempotente, Schema.org Lojas..."
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="select-research-provider"
                  className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
                >
                  IA para Síntese
                </label>
                <select
                  id="select-research-provider"
                  data-ref="research-provider-select"
                  value={selectedRunProviderId}
                  onChange={(e) => setSelectedRunProviderId(e.target.value)}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs font-mono text-[var(--accent-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {editableProviders.map((prov) => (
                    <option key={prov.id} value={prov.id} className="bg-[var(--bg-app)] text-white">
                      {prov.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <button
                  id="btn-run-auto-research"
                  data-ref="run-auto-research"
                  type="button"
                  disabled={isResearching || isGlobalScanning}
                  onClick={() => void handleRunAutoResearch()}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-semibold uppercase tracking-widest hover:bg-[var(--accent-primary)]/25 transition cursor-pointer disabled:opacity-50"
                >
                  <Search className={`w-3.5 h-3.5 ${isResearching ? 'animate-spin' : ''}`} />
                  {isResearching ? 'Pesquisando...' : 'Pesquisar Tema'}
                </button>
              </div>
            </div>

            {/* Pílulas de Sugestão de Pesquisa */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[10px] font-mono uppercase text-zinc-500">Explorar por Trilha:</span>
              {[
                'TypeScript Utilities Hooks & Zod Schemas',
                'Princípios SOLID Clean Architecture & Design Patterns',
                'Checkout Asaas/Stripe PIX com Polling e Idempotência',
                'E-commerce Schema.org JSON-LD & Core Web Vitals',
                'Engenharia de Contexto para LLMs & AGENTS.md',
              ].map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => {
                    setResearchTopic(sug);
                    void handleRunAutoResearch(sug);
                  }}
                  className="text-[10px] font-mono px-2.5 py-1 bg-[var(--bg-card)] border border-white/10 text-zinc-400 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition cursor-pointer"
                >
                  + {sug}
                </button>
              ))}
            </div>
          </div>

          {/* Grid de Soluções Aprendidas */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <h3 className="text-sm font-semibold tracking-tight uppercase tracking-wider text-white flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[var(--accent-primary)]" />
                Acervo Puxado da Internet (Utilidades, Esquemas, Princípios &amp; Lojas)
              </h3>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'Todos'],
                    ['utility', 'Utilidades'],
                    ['schema', 'Esquemas'],
                    ['principle', 'Princípios'],
                    ['store_pattern', 'Lojas & Sistemas'],
                    ['ai_rule', 'Regras IA'],
                  ] as const
                ).map(([kKey, kLabel]) => (
                  <button
                    key={kKey}
                    id={`btn-filter-kind-${kKey}`}
                    data-ref={`filter-kind-${kKey}`}
                    type="button"
                    onClick={() => setKindFilter(kKey)}
                    className={`px-2.5 py-1 text-[10px] font-mono uppercase border transition cursor-pointer ${
                      kindFilter === kKey
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-white/10 bg-[var(--bg-card)] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {kLabel}
                  </button>
                ))}
              </div>
            </div>

            {(!serverState.selfEvolution?.learnedSolutions ||
              serverState.selfEvolution.learnedSolutions.length === 0) && (
              <div className="bg-[var(--bg-surface)] border border-white/10 p-12 text-center space-y-3">
                <Compass className="w-8 h-8 text-[var(--accent-primary)] mx-auto opacity-70" />
                <h4 className="text-sm font-semibold tracking-tight uppercase tracking-wider text-white">
                  Nenhuma Varredura Global Realizada Ainda
                </h4>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  Clique em Varredura Global para pesquisar lojas, sistemas, repositórios no GitHub e
                  artigos técnicos, populando sua rede neural automaticamente.
                </p>
                <button
                  type="button"
                  onClick={() => void handleRunGlobalScan(true)}
                  disabled={isGlobalScanning}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Iniciar Varredura Global Agora
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(serverState.selfEvolution?.learnedSolutions || [])
                .filter((s) => kindFilter === 'all' || (s.kind || 'utility') === kindFilter)
                .map((sol) => {
                const isCopied = copiedSolSnippetId === sol.id;
                const solKindLabel = KIND_LABELS[sol.kind || 'utility'] || 'Utilidade';
                return (
                  <article
                    key={sol.id}
                    id={`learned-solution-${sol.id}`}
                    data-ref="learned-solution-card"
                    className="bg-[var(--bg-surface)] border border-white/10 flex flex-col justify-between"
                  >
                    <div className="p-6 space-y-4">
                      {/* Topo do Card */}
                      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-[var(--accent-primary)]/50 text-[var(--accent-primary)] bg-[var(--accent-soft)]">
                              {solKindLabel}
                            </span>
                            <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 border border-white/15 text-zinc-300 bg-[var(--bg-card)]">
                              {sol.category.toUpperCase()}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400 truncate">
                              Via {sol.providerUsed}
                            </span>
                          </div>
                          <h4 className="text-base font-semibold tracking-tight uppercase tracking-wider text-white">
                            {sol.title}
                          </h4>
                          <a
                            href={sol.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-mono text-[var(--accent-primary)] hover:underline"
                          >
                            Fonte: {sol.sourceTitle}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xl font-mono font-semibold text-white">
                            {sol.relevanceScore}
                            <span className="text-xs text-zinc-500">/100</span>
                          </div>
                          <span className="text-[10px] font-mono text-emerald-400">Relevância</span>
                        </div>
                      </div>

                      {/* Gargalo Resolvido */}
                      <div className="bg-[var(--bg-card)] border border-white/10 p-3 space-y-1">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                          Gargalo / Oportunidade que Resolve:
                        </p>
                        <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                          {sol.problemSolved}
                        </p>
                      </div>

                      {/* Solução Sintetizada */}
                      <div className="space-y-1 text-xs text-zinc-300">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                          Solução Proposta pelo Agente:
                        </p>
                        <p className="leading-relaxed">{sol.solutionDraft}</p>
                      </div>

                      {/* Snippet Acionável */}
                      {sol.actionableSnippet && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono uppercase text-zinc-400 flex items-center gap-1">
                              <Code2 className="w-3 h-3 text-[var(--accent-primary)]" />
                              Snippet Executável ({sol.snippetLanguage || 'código'})
                            </span>
                            <button
                              id={`btn-copy-sol-${sol.id}`}
                              data-ref="copy-sol-snippet"
                              type="button"
                              onClick={() => void handleCopySolSnippet(sol.id, sol.actionableSnippet)}
                              className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copiar Snippet</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="bg-[var(--bg-card)] border border-white/10 p-3 text-[11px] font-mono text-zinc-200 overflow-x-auto max-h-44">
                            <code>{sol.actionableSnippet}</code>
                          </pre>
                        </div>
                      )}

                      {/* Segmentos de Aplicação */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {sol.applicableSegments.map((seg) => (
                          <span
                            key={seg}
                            className="text-[10px] font-mono px-2 py-0.5 bg-[var(--bg-card)] border border-white/10 text-zinc-400"
                          >
                            {seg}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Rodapé do Card */}
                    <div className="px-6 py-3 bg-[var(--bg-card)] border-t border-white/10 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-zinc-500">
                        {new Date(sol.discoveredAt).toLocaleTimeString('pt-BR')} · {new Date(sol.discoveredAt).toLocaleDateString('pt-BR')}
                      </span>

                      <div className="flex items-center gap-2">
                        {sol.incorporatedIntoCortex ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            No Córtex
                          </span>
                        ) : (
                          <button
                            id={`btn-incorporate-sol-${sol.id}`}
                            data-ref="incorporate-solution"
                            type="button"
                            onClick={() => void handleIncorporateSolution(sol)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40 text-[11px] font-mono text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25 cursor-pointer"
                          >
                            <Network className="w-3 h-3" />
                            Incorporar ao Córtex
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-ABA 3: AUDITORIA & AVALIAÇÃO SOB DEMANDA POR IA */}
      {subView === 'audit' && (
        <div className="space-y-8">
          <form
            id="form-ai-evaluation"
            data-ref="ai-evaluation-form"
            onSubmit={(e) => void handleRunAiEvaluation(e)}
            className="bg-[var(--bg-surface)] border border-white/10 p-6 space-y-5"
          >
            <div className="border-b border-white/10 pb-4 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5">
                <ClipboardCheck className="w-3.5 h-3.5" />
                Parecer Técnico, Comercial, Segurança &amp; UX
              </span>
              <h3 className="text-lg font-semibold tracking-tight uppercase tracking-wider text-white">
                Pedir para a IA Auditar e Avaliar Site, Projeto ou Código
              </h3>
              <p className="text-xs text-zinc-400 max-w-3xl leading-relaxed">
                Submeta qualquer URL da internet, um dos seus projetos em <code className="font-mono text-[var(--accent-primary)]">Desktop\Projetos</code> ou
                um trecho de código/proposta para a IA (inclusive <strong>Ollama qwen2.5-coder:14b</strong> local) emitir notas, riscos e recomendações.
              </p>
            </div>

            {/* Seletor de Tipo de Alvo */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['url', 'URL de Site / Loja', Globe],
                  ['project', 'Projeto do Meu Disco', Layers],
                  ['code', 'Código / Regra / Contrato', Code2],
                ] as const
              ).map(([tKey, tLabel, Icon]) => (
                <button
                  key={tKey}
                  id={`btn-eval-type-${tKey}`}
                  data-ref={`eval-type-${tKey}`}
                  type="button"
                  onClick={() => {
                    setEvalTargetType(tKey);
                    if (tKey === 'url') {
                      setEvalInput('https://iv-relojoalheria.onrender.com');
                    } else if (tKey === 'project') {
                      setEvalInput(workspaceProjects[0]?.name || 'Iv-Relojoalheria');
                    } else {
                      setEvalInput('');
                    }
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
                    evalTargetType === tKey
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-white/10 bg-[var(--bg-card)] text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tLabel}
                </button>
              ))}
            </div>

            {/* Campo do Alvo */}
            <div className="space-y-2">
              <label
                htmlFor="input-eval-target"
                className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400"
              >
                {evalTargetType === 'url'
                  ? 'URL do Negócio, Loja ou Sistema para Auditar'
                  : evalTargetType === 'project'
                    ? 'Selecione o Projeto em Desktop\\Projetos'
                    : 'Cole o Código TypeScript, Firestore Rules, HTML ou Texto para Avaliação'}
              </label>

              {evalTargetType === 'url' && (
                <div className="space-y-2">
                  <input
                    id="input-eval-target"
                    data-ref="eval-url-input"
                    type="text"
                    value={evalInput}
                    onChange={(e) => setEvalInput(e.target.value)}
                    placeholder="https://exemplo.com.br"
                    className="w-full bg-[var(--bg-card)] border border-white/15 px-3.5 py-2.5 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  {serverState.targets.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {serverState.targets.slice(0, 6).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setEvalInput(t.url)}
                          className="text-[10px] font-mono px-2 py-0.5 bg-[var(--bg-card)] border border-white/10 text-zinc-400 hover:border-[var(--accent-primary)] hover:text-white cursor-pointer"
                        >
                          {t.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {evalTargetType === 'project' && (
                <select
                  id="input-eval-target"
                  data-ref="eval-project-select"
                  value={evalInput}
                  onChange={(e) => setEvalInput(e.target.value)}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3.5 py-2.5 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {(workspaceProjects.length > 0
                    ? workspaceProjects.map((p) => p.name)
                    : ['Iv-Relojoalheria', 'Royaltattoosuply', 'gorunn_gestao', 'MinhaIA']
                  ).map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              )}

              {evalTargetType === 'code' && (
                <textarea
                  id="input-eval-target"
                  data-ref="eval-code-textarea"
                  rows={6}
                  value={evalInput}
                  onChange={(e) => setEvalInput(e.target.value)}
                  placeholder="Cole aqui o componente React, service, regra firestore.rules ou texto comercial..."
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3.5 py-2.5 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                />
              )}
            </div>

            {/* Foco, Provedor e Botão Executar */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <label
                  htmlFor="select-eval-focus"
                  className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
                >
                  Foco da Auditoria &amp; Avaliação
                </label>
                <select
                  id="select-eval-focus"
                  data-ref="eval-focus-select"
                  value={evalFocus}
                  onChange={(e) => setEvalFocus(e.target.value)}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  <option value="Auditoria Completa (4 Lentes Datechnologia)">
                    Auditoria Completa (4 Lentes Datechnologia)
                  </option>
                  <option value="Segurança, Vulnerabilidades, LGPD & Decreto 7.962">
                    Segurança, Vulnerabilidades, LGPD &amp; Decreto 7.962
                  </option>
                  <option value="Performance, Clean Code & Princípios SOLID">
                    Performance, Clean Code &amp; Princípios SOLID
                  </option>
                  <option value="UI/UX Dark Luxury & Zero Vícios de IA">
                    UI/UX Dark Luxury &amp; Zero Vícios de IA
                  </option>
                  <option value="Viabilidade Comercial, PIX & Proposta ao Cliente">
                    Viabilidade Comercial, PIX &amp; Proposta ao Cliente
                  </option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="select-eval-provider"
                  className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
                >
                  IA Auditora
                </label>
                <select
                  id="select-eval-provider"
                  data-ref="eval-provider-select"
                  value={evalProviderId}
                  onChange={(e) => {
                    const nextProv = e.target.value;
                    setEvalProviderId(nextProv);
                    const opts = getModelsForProvider(nextProv, editableProviders, ollamaRuntime);
                    setEvalModel(
                      nextProv === 'ollama'
                        ? opts.find((m) => m.includes('14b')) || opts[0]
                        : opts[0]
                    );
                  }}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs font-mono text-[var(--accent-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {editableProviders.map((prov) => (
                    <option key={prov.id} value={prov.id} className="bg-[var(--bg-app)] text-white">
                      {prov.id.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="select-eval-model"
                  className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
                >
                  Modelo Auditor
                </label>
                <select
                  id="select-eval-model"
                  data-ref="eval-model-select"
                  value={(() => {
                    const opts = getModelsForProvider(evalProviderId, editableProviders, ollamaRuntime);
                    return opts.includes(evalModel) ? evalModel : opts[0];
                  })()}
                  onChange={(e) => setEvalModel(e.target.value)}
                  className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2.5 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {getModelsForProvider(evalProviderId, editableProviders, ollamaRuntime).map((m) => (
                    <option key={m} value={m} className="bg-[var(--bg-app)] text-white">
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <button
                  id="btn-run-ai-evaluation"
                  data-ref="run-ai-evaluation"
                  type="submit"
                  disabled={isEvaluating}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] transition cursor-pointer disabled:opacity-50"
                >
                  <ClipboardCheck className={`w-4 h-4 ${isEvaluating ? 'animate-spin' : ''}`} />
                  {isEvaluating ? 'Auditando com IA...' : 'Auditar & Avaliar'}
                </button>
              </div>
            </div>
          </form>

          {/* Lista de Avaliações Realizadas */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-semibold tracking-tight uppercase tracking-wider text-white">
                Pareceres &amp; Auditorias Emitidas pela IA
              </h3>
              <span className="text-xs font-mono text-zinc-500">
                {serverState.evaluations?.length ?? 0} avaliações registradas
              </span>
            </div>

            {(!serverState.evaluations || serverState.evaluations.length === 0) && (
              <div className="bg-[var(--bg-surface)] border border-white/10 p-10 text-center space-y-2">
                <ClipboardCheck className="w-7 h-7 text-[var(--accent-primary)] mx-auto opacity-75" />
                <p className="text-sm text-white font-semibold tracking-tight uppercase tracking-wider">
                  Nenhuma Auditoria Solicitada Ainda
                </p>
                <p className="text-xs text-zinc-400">
                  Escolha acima uma URL, um projeto do disco ou cole um código para receber uma avaliação completa da IA.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6">
              {(serverState.evaluations || []).map((ev) => (
                <article
                  key={ev.id}
                  id={`ai-evaluation-${ev.id}`}
                  data-ref="ai-evaluation-card"
                  className="bg-[var(--bg-surface)] border border-white/10 p-6 space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                          {ev.targetType.toUpperCase()}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-400">
                          {ev.providerName} {ev.usedAi ? '· LLM Real' : '· Heurística'}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-500">
                          {new Date(ev.createdAt).toLocaleString('pt-BR')}
                        </span>
                      </div>
                      <h4 className="text-base font-semibold tracking-tight uppercase tracking-wider text-white truncate">
                        {ev.targetLabel}
                      </h4>
                      <p className="text-xs font-mono text-[var(--accent-primary)]">Foco: {ev.focus}</p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className="text-[10px] font-mono uppercase text-zinc-500 block">
                          Nota Geral
                        </span>
                        <span className="text-3xl font-mono font-bold text-white">
                          {ev.overallScore}
                          <span className="text-sm text-zinc-500">/100</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Notas por Pilar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(
                      [
                        ['Engenharia', ev.scores.engineering],
                        ['Segurança & LGPD', ev.scores.security],
                        ['Comercial & PIX', ev.scores.commercial],
                        ['Dark UX & UI', ev.scores.uxDark],
                      ] as const
                    ).map(([label, val]) => (
                      <div key={label} className="bg-[var(--bg-card)] border border-white/10 p-3 space-y-1.5">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-zinc-400">{label}</span>
                          <span className="text-white font-semibold">{val}/100</span>
                        </div>
                        <div className="h-1 bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-[var(--accent-primary)]"
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Parecer Executivo */}
                  <div className="bg-[var(--bg-card)] border border-white/10 p-4 space-y-1">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                      Parecer Executivo da Auditoria
                    </p>
                    <p className="text-xs text-zinc-200 leading-relaxed">{ev.verdict}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="bg-[var(--bg-card)] border border-emerald-500/20 p-4 space-y-2">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                        Pontos Fortes
                      </p>
                      {ev.strengths.map((s, idx) => (
                        <p key={idx} className="text-zinc-300 flex items-start gap-1.5">
                          <span className="text-emerald-400 font-mono">+</span>
                          <span>{s}</span>
                        </p>
                      ))}
                    </div>

                    <div className="bg-[var(--bg-card)] border border-amber-500/20 p-4 space-y-2">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                        Riscos &amp; Gargalos
                      </p>
                      {ev.risks.map((r, idx) => (
                        <p key={idx} className="text-zinc-300 flex items-start gap-1.5">
                          <span className="text-amber-400 font-mono">!</span>
                          <span>{r}</span>
                        </p>
                      ))}
                    </div>

                    <div className="bg-[var(--bg-card)] border border-[var(--accent-primary)]/25 p-4 space-y-2">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)]">
                        Recomendações Práticas
                      </p>
                      {ev.recommendations.map((rec, idx) => (
                        <p key={idx} className="text-zinc-300 flex items-start gap-1.5">
                          <span className="text-[var(--accent-primary)] font-mono">›</span>
                          <span>{rec}</span>
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
                    <p className="text-zinc-400">
                      <strong className="text-zinc-200 font-mono uppercase text-[10px]">
                        Oportunidade Datechnologia:{' '}
                      </strong>
                      {ev.commercialOpportunity}
                    </p>
                    <button
                      id={`btn-eval-to-cortex-${ev.id}`}
                      data-ref="save-evaluation-to-cortex"
                      type="button"
                      onClick={() => {
                        neuralGraphService.addCustomNode({
                          label: `Audit: ${ev.targetLabel}`,
                          category: 'governance',
                          subtitle: `Nota ${ev.overallScore}/100 · ${ev.providerName}`,
                          description: `${ev.verdict} | Recomendações: ${ev.recommendations.join(' ; ')}`,
                          tags: ['Auditoria IA', ev.targetType, `Nota ${ev.overallScore}`],
                          connectToNodeIds: ['gov-auditoria-lgpd', 'arch-observable-services'],
                          codeSnippet: ev.recommendations.join('\n'),
                        });
                        toast.success(`Auditoria de "${ev.targetLabel}" salva como neurônio no Córtex!`);
                      }}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--accent-primary)]/45 bg-[var(--accent-soft)] text-[11px] font-mono text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25 cursor-pointer"
                    >
                      <Network className="w-3.5 h-3.5" />
                      Salvar no Córtex
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-ABA 4: HUB MULTI-IA & CONTA GOOGLE GEMINI */}
      {subView === 'ai-hub' && (
        <div className="space-y-6">
          {/* Card da Conta Google Vinculada */}
          <div
            id="gemini-account-card"
            data-ref="gemini-account-card"
            className="bg-[var(--bg-surface)] border border-[var(--accent-primary)]/45 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40 text-[11px] font-mono uppercase text-[var(--accent-primary)]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Conta Google / Gemini Vinculada nesta Máquina
              </div>
              <h3 className="text-xl font-semibold tracking-tight uppercase tracking-wider text-white">
                {googleAcc.email}
              </h3>
              <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed">
                Identidade detectada automaticamente de{' '}
                <code className="font-mono text-[var(--accent-primary)]">~/.gemini/google_accounts.json</code> e
                vinculada ao projeto Google Cloud{' '}
                <code className="font-mono text-white">{googleAcc.gcpProjectId}</code>. Você pode
                utilizar o motor Gemini padrão ou conectar qualquer API externa abaixo (OpenAI,
                Claude, Groq, OpenRouter ou Ollama Local).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="bg-[var(--bg-card)] border border-white/10 px-4 py-2.5">
                <p className="text-[10px] font-mono uppercase text-zinc-500">Provedor Ativo</p>
                <select
                  id="select-active-ai-provider"
                  data-ref="active-ai-provider"
                  value={activeProviderId}
                  onChange={(e) => setActiveProviderId(e.target.value)}
                  className="bg-transparent text-xs font-mono text-[var(--accent-primary)] focus:outline-none mt-0.5"
                >
                  {editableProviders.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[var(--bg-app)] text-white">
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                id="btn-save-ai-config"
                data-ref="save-ai-config"
                type="button"
                onClick={() => void handleSaveAiConfig()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Salvar Provedores
              </button>
            </div>
          </div>

          {testResultText && (
            <div
              id="ai-test-result-banner"
              className="bg-[#0b1611] border border-emerald-500/35 p-4 text-xs font-mono text-emerald-300"
            >
              {testResultText}
            </div>
          )}

          {/* Grid de Provedores Configuráveis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {editableProviders.map((prov) => {
              const isSelected = activeProviderId === prov.id;
              const isTesting = testingProviderId === prov.id;
              return (
                <div
                  key={prov.id}
                  id={`ai-provider-card-${prov.id}`}
                  data-ref={`ai-provider-${prov.id}`}
                  className={`bg-[var(--bg-surface)] border p-6 space-y-4 ${
                    isSelected ? 'border-[var(--accent-primary)]' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--accent-primary)]">
                        {prov.id.toUpperCase()}
                      </span>
                      <h4 className="text-sm font-semibold tracking-tight uppercase tracking-wider text-white mt-0.5">
                        {prov.name}
                      </h4>
                    </div>
                    <button
                      id={`btn-select-provider-${prov.id}`}
                      data-ref="set-active-provider"
                      type="button"
                      onClick={() => setActiveProviderId(prov.id)}
                      className={`px-2.5 py-1 text-[10px] font-mono uppercase border cursor-pointer ${
                        isSelected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white font-semibold'
                          : 'border-white/15 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {isSelected ? 'Em Uso' : 'Usar Este'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                        Modelo Padrão
                      </label>
                      <input
                        id={`input-ai-model-${prov.id}`}
                        data-ref={`ai-model-${prov.id}`}
                        type="text"
                        value={prov.model}
                        onChange={(e) => updateProviderField(prov.id, 'model', e.target.value)}
                        className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                        Endpoint Base URL
                      </label>
                      <input
                        id={`input-ai-url-${prov.id}`}
                        data-ref={`ai-url-${prov.id}`}
                        type="text"
                        value={prov.baseUrl}
                        onChange={(e) => updateProviderField(prov.id, 'baseUrl', e.target.value)}
                        className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2 text-xs font-mono text-zinc-300 focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <KeyRound className="w-3 h-3 text-[var(--accent-primary)]" />
                        Chave de API (API Key)
                      </span>
                      {prov.id === 'gemini' && (
                        <span className="text-[var(--accent-primary)]">
                          Conta: {googleAcc.email}
                        </span>
                      )}
                    </label>
                    <input
                      id={`input-ai-key-${prov.id}`}
                      data-ref={`ai-key-${prov.id}`}
                      type="password"
                      value={prov.apiKey}
                      onChange={(e) => updateProviderField(prov.id, 'apiKey', e.target.value)}
                      placeholder={
                        prov.id === 'gemini'
                          ? 'Opcional: AIzaSy... (Google AI Studio Key) ou use a conta vinculada'
                          : prov.id === 'ollama'
                            ? 'Dispensa chave (execução 100% local)'
                            : 'Cole sua API Key aqui (ex: sk-...)'
                      }
                      className="w-full bg-[var(--bg-card)] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] font-mono text-zinc-500">
                      Status:{' '}
                      <strong className="text-zinc-300">
                        {prov.apiKey
                          ? 'API Key Configurada'
                          : prov.id === 'gemini'
                            ? `Vinculado (${googleAcc.email})`
                            : prov.id === 'ollama'
                              ? 'Local Ready'
                              : 'Aguardando Chave'}
                      </strong>
                    </span>

                    <button
                      id={`btn-test-provider-${prov.id}`}
                      data-ref={`test-provider-${prov.id}`}
                      type="button"
                      disabled={isTesting}
                      onClick={() => void handleTestProvider(prov.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/15 text-xs font-mono text-zinc-200 hover:border-[var(--accent-primary)] hover:text-white cursor-pointer"
                    >
                      <Play className="w-3 h-3 text-[var(--accent-primary)]" />
                      {isTesting ? 'Testando...' : 'Testar Conexão'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
