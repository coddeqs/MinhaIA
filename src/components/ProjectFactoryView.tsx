import { useMemo, useState } from 'react';
import {
  Bot,
  Check,
  Code2,
  Copy,
  FileText,
  FolderPlus,
  Layers,
  Palette,
  Rocket,
  Settings,
  Terminal,
  Wand2,
} from 'lucide-react';
import { neuralGraphService } from '../services/neuralGraphService';
import {
  createDefaultBlueprint,
  DESIGN_DIRECTIONS_META,
  generateProjectPackage,
  slugifyProjectName,
} from '../services/projectFactoryService';
import {
  BeautificationKit,
  DesignDirection,
  GeneratedFile,
  GeneratedFileCategory,
  ProjectArchetype,
  ProjectBlueprintConfig,
} from '../types';
import { toast } from './Toast';

type FileTabFilter = 'all' | 'code' | 'doc';

const ACCENT_OPTIONS = [
  { hex: '#6366F1', name: 'Electric Indigo' },
  { hex: '#06B6D4', name: 'Neon Cyan' },
  { hex: '#0F766E', name: 'Emerald Teal' },
  { hex: '#2563EB', name: 'Cobalt Tech' },
  { hex: '#FF5C00', name: 'Signal Orange' },
  { hex: '#E11D48', name: 'Crimson Studio' },
];

export function ProjectFactoryView() {
  const [config, setConfig] = useState<ProjectBlueprintConfig>(() =>
    createDefaultBlueprint('ecommerce-luxury')
  );
  const [fileFilter, setFileFilter] = useState<FileTabFilter>('all');
  const [selectedFilePath, setSelectedFilePath] = useState<string>('DESIGN.md');
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [lastCreatedDir, setLastCreatedDir] = useState<string | null>(null);

  // Intermediação Inteligente por IA
  const [ideaPrompt, setIdeaPrompt] = useState('');
  const [architectProvider, setArchitectProvider] = useState('ollama');
  const [isArchitecting, setIsArchitecting] = useState(false);
  const [architectRationale, setArchitectRationale] = useState<string | null>(null);

  const handleArchitectWithAi = async (customIdea?: string) => {
    const ideaToUse = (customIdea ?? ideaPrompt).trim();
    if (!ideaToUse) {
      toast.warning('Descreva rapidamente o projeto ou cliente para a MinhaIA intermediar o esqueleto.');
      return;
    }
    setIsArchitecting(true);
    try {
      const res = await fetch('/api/factory/architect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea: ideaToUse,
          providerId: architectProvider,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        proposal?: {
          projectName: string;
          clientName: string;
          cityState: string;
          archetype: ProjectArchetype;
          designDirection: DesignDirection;
          accentColorHex: string;
          accentName: string;
          heroHeadline: string;
          heroSubtitle: string;
          rationale: string;
          providerName: string;
          modules: {
            catalogAndStock: boolean;
            cartAndCheckoutPix: boolean;
            whatsappIntegration: boolean;
            adminCockpit: boolean;
            asaasPolling: boolean;
          };
        };
        error?: string;
      };
      if (!res.ok || !data.ok || !data.proposal) {
        toast.error(data.error ?? 'Falha ao intermediar esqueleto com IA.');
        return;
      }

      const prop = data.proposal;
      setConfig((prev) => ({
        ...prev,
        projectName: prop.projectName,
        projectSlug: slugifyProjectName(prop.projectName),
        clientName: prop.clientName,
        cityState: prop.cityState,
        archetype: prop.archetype,
        designDirection: prop.designDirection,
        accentColorHex: prop.accentColorHex,
        accentName: prop.accentName,
        heroHeadline: prop.heroHeadline,
        heroSubtitle: prop.heroSubtitle,
        modules: {
          ...prev.modules,
          ...prop.modules,
        },
        beautification: {
          impeccableDesignMd: true,
          motionAnimations: true,
          shadcnUtils: true,
          bentoAndPatterns: true,
        },
      }));
      setArchitectRationale(`${prop.providerName}: ${prop.rationale}`);
      toast.success(`Esqueleto "${prop.projectName}" montado com direção "${prop.designDirection}"!`);
    } catch {
      toast.error('Servidor local indisponível para intermediação IA.');
    } finally {
      setIsArchitecting(false);
    }
  };

  const generatedFiles = useMemo(() => generateProjectPackage(config), [config]);

  const visibleFiles = useMemo(() => {
    if (fileFilter === 'all') return generatedFiles;
    if (fileFilter === 'doc') return generatedFiles.filter((f) => f.category === 'doc');
    return generatedFiles.filter((f) => f.category !== 'doc');
  }, [generatedFiles, fileFilter]);

  const activeFile: GeneratedFile | undefined = useMemo(() => {
    return (
      visibleFiles.find((f) => f.path === selectedFilePath) ??
      visibleFiles[0] ??
      generatedFiles[0]
    );
  }, [visibleFiles, generatedFiles, selectedFilePath]);

  const codeCount = generatedFiles.filter((f) => f.category !== 'doc').length;
  const docCount = generatedFiles.filter((f) => f.category === 'doc').length;

  const applyPreset = (archetype: ProjectArchetype) => {
    const preset = createDefaultBlueprint(archetype);
    setConfig((prev) => ({
      ...preset,
      projectName: prev.projectName === createDefaultBlueprint(prev.archetype).projectName
        ? preset.projectName
        : prev.projectName,
      projectSlug: prev.projectName === createDefaultBlueprint(prev.archetype).projectName
        ? preset.projectSlug
        : prev.projectSlug,
      clientName: prev.clientName,
      cityState: prev.cityState,
    }));
    toast.info(`Preset "${archetype}" aplicado na Fábrica Unificada.`);
  };

  const handleNameChange = (name: string) => {
    setConfig((prev) => ({
      ...prev,
      projectName: name,
      projectSlug: slugifyProjectName(name),
    }));
  };

  const handleCopyFile = async (file: GeneratedFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedPath(file.path);
      toast.success(`Arquivo "${file.path}" copiado.`);
      window.setTimeout(() => setCopiedPath((curr) => (curr === file.path ? null : curr)), 1800);
    } catch {
      toast.error('Falha ao copiar conteúdo.');
    }
  };

  const cliCommand = `npm run scaffold -- --name "${config.projectName}" --slug "${config.projectSlug}" --client "${config.clientName}" --city "${config.cityState}" --archetype "${config.archetype}" --value "${config.totalValueBRL}"`;

  const handleMaterialize = async () => {
    setIsWriting(true);
    try {
      const res = await fetch('/api/scaffold-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectSlug: config.projectSlug,
          overwrite: overwriteExisting,
          files: generatedFiles.map((f) => ({ path: f.path, content: f.content })),
        }),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        targetDir?: string;
        filesWritten?: number;
        error?: string;
      };

      if (!res.ok || !payload.ok || !payload.targetDir) {
        toast.error(payload.error ?? 'Erro ao materializar projeto no disco.');
        return;
      }

      setLastCreatedDir(payload.targetDir);
      neuralGraphService.registerGeneratedProject({
        projectName: config.projectName,
        projectSlug: config.projectSlug,
        clientName: config.clientName,
        archetype: config.archetype,
        filesCount: payload.filesWritten ?? generatedFiles.length,
        targetDir: payload.targetDir,
      });

      toast.success(
        `Projeto criado com ${payload.filesWritten} arquivos em ${payload.targetDir}!`
      );
    } catch {
      toast.error(
        'Bridge local indisponível. Rode a MinhaIA com "npm run dev" ou execute o comando CLI exibido abaixo.'
      );
    } finally {
      setIsWriting(false);
    }
  };

  const getCategoryIcon = (cat: GeneratedFileCategory) => {
    if (cat === 'doc') return <FileText className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />;
    if (cat === 'config') return <Settings className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />;
    return <Code2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
  };

  return (
    <section
      id="project-factory-section"
      data-ref="project-factory-view"
      className="max-w-7xl mx-auto px-6 py-8 space-y-8"
    >
      {/* Header da Fábrica */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--accent-primary)] font-semibold">
            Gerador de Código Base + Pacote Documental &amp; Comercial
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Fábrica Unificada de Projetos Datechnologia
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-3xl">
            Configure uma única vez os dados do cliente e gere simultaneamente a base React 19 +
            Observable Services + Admin Cockpit e todos os documentos comerciais, técnicos e de
            resguardo de prazo prontos na pasta do novo projeto.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            id="btn-preset-ecommerce"
            data-ref="preset-ecommerce"
            type="button"
            onClick={() => applyPreset('ecommerce-luxury')}
            className={`px-3 py-2 text-xs font-mono rounded-lg border transition cursor-pointer ${
              config.archetype === 'ecommerce-luxury'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Preset E-commerce
          </button>
          <button
            id="btn-preset-cockpit"
            data-ref="preset-cockpit"
            type="button"
            onClick={() => applyPreset('saas-cockpit')}
            className={`px-3 py-2 text-xs font-mono rounded-lg border transition cursor-pointer ${
              config.archetype === 'saas-cockpit'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Preset Cockpit SaaS
          </button>
          <button
            id="btn-preset-institutional"
            data-ref="preset-institutional"
            type="button"
            onClick={() => applyPreset('institutional-editorial')}
            className={`px-3 py-2 text-xs font-mono rounded-lg border transition cursor-pointer ${
              config.archetype === 'institutional-editorial'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Preset Institucional
          </button>
        </div>
      </div>

      {/* Intermediação Inteligente por IA (Arquiteto de Esqueleto) */}
      <div
        id="factory-ai-architect-panel"
        data-ref="factory-ai-architect"
        className="bento-card p-5 space-y-4 border-l-4 border-l-[var(--accent-primary)]"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent-primary)] font-semibold flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5" />
              Intermediação Inteligente de Esqueleto (Sem Cara Única)
            </p>
            <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] mt-0.5">
              Descreva o que deseja criar e a MinhaIA monta o esqueleto + direção visual ideal
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="select-architect-provider" className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
              IA:
            </label>
            <select
              id="select-architect-provider"
              data-ref="architect-provider-select"
              value={architectProvider}
              onChange={(e) => setArchitectProvider(e.target.value)}
              className="bg-[var(--bg-input)] border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-mono text-[var(--accent-primary)] rounded-lg focus:outline-none"
            >
              <option value="ollama">Ollama Local</option>
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI</option>
              <option value="anthropic">Claude</option>
              <option value="groq">Groq</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-9">
            <input
              id="input-factory-idea"
              data-ref="factory-idea-input"
              type="text"
              value={ideaPrompt}
              onChange={(e) => setIdeaPrompt(e.target.value)}
              placeholder="Ex: Clínica odontológica moderna e clara em BH com agendamento no WhatsApp, ou SaaS B2B de logística..."
              className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <div className="md:col-span-3">
            <button
              id="btn-architect-with-ai"
              data-ref="architect-with-ai"
              type="button"
              disabled={isArchitecting}
              onClick={() => void handleArchitectWithAi()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider hover:bg-[var(--accent-primary-hover)] rounded-lg transition cursor-pointer shadow-sm disabled:opacity-50"
            >
              <Wand2 className={`w-3.5 h-3.5 ${isArchitecting ? 'animate-spin' : ''}`} />
              {isArchitecting ? 'Arquitetando...' : 'Intermediar Esqueleto'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Exemplos rápidos:</span>
          {[
            'Clínica Odontológica Premium Clean em BH',
            'SaaS B2B de Gestão de Frotas e Logística',
            'Loja Streetwear Ousada com Checkout PIX',
            'Studio de Estética & Bem-Estar Orgânico',
          ].map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setIdeaPrompt(ex);
                void handleArchitectWithAi(ex);
              }}
              className="text-[10px] font-mono px-2.5 py-1 bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-md text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
            >
              + {ex}
            </button>
          ))}
        </div>

        {architectRationale && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs text-emerald-400 font-mono">
            {architectRationale}
          </div>
        )}
      </div>

      {/* Grid Principal: Configuração (Esquerda) + Preview & Materialização (Direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Coluna Esquerda: Blueprint */}
        <div className="xl:col-span-5 bento-card p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
            <Layers className="w-4 h-4 text-[var(--accent-primary)]" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              1. Parâmetros do Novo Projeto
            </h3>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Nome do Projeto
                </label>
                <input
                  id="input-factory-project-name"
                  data-ref="factory-project-name"
                  type="text"
                  value={config.projectName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Pasta (Slug)
                </label>
                <input
                  id="input-factory-slug"
                  data-ref="factory-slug"
                  type="text"
                  value={config.projectSlug}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, projectSlug: slugifyProjectName(e.target.value) }))
                  }
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--accent-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Nome do Cliente
                </label>
                <input
                  id="input-factory-client"
                  data-ref="factory-client"
                  type="text"
                  value={config.clientName}
                  onChange={(e) => setConfig((p) => ({ ...p, clientName: e.target.value }))}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Cidade / UF
                </label>
                <input
                  id="input-factory-city"
                  data-ref="factory-city"
                  type="text"
                  value={config.cityState}
                  onChange={(e) => setConfig((p) => ({ ...p, cityState: e.target.value }))}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Orçamento (R$)
                </label>
                <input
                  id="input-factory-value"
                  data-ref="factory-value"
                  type="number"
                  min={0}
                  value={config.totalValueBRL}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, totalValueBRL: Number(e.target.value) || 0 }))
                  }
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Desc. PIX (%)
                </label>
                <input
                  id="input-factory-pix-discount"
                  data-ref="factory-pix-discount"
                  type="number"
                  min={0}
                  max={30}
                  value={config.pixDiscountPercent}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, pixDiscountPercent: Number(e.target.value) || 0 }))
                  }
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Prazo (Dias Úteis)
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="input-factory-days-min"
                    data-ref="factory-days-min"
                    type="number"
                    min={1}
                    value={config.deliveryDaysMin}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, deliveryDaysMin: Number(e.target.value) || 1 }))
                    }
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-2 py-2 text-xs font-mono text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <span className="text-[var(--text-muted)] text-xs">-</span>
                  <input
                    id="input-factory-days-max"
                    data-ref="factory-days-max"
                    type="number"
                    min={1}
                    value={config.deliveryDaysMax}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, deliveryDaysMax: Number(e.target.value) || 1 }))
                    }
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-2 py-2 text-xs font-mono text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  WhatsApp (somente dígitos)
                </label>
                <input
                  id="input-factory-whatsapp"
                  data-ref="factory-whatsapp"
                  type="text"
                  value={config.whatsappNumber}
                  onChange={(e) => setConfig((p) => ({ ...p, whatsappNumber: e.target.value }))}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[var(--text-muted)] mb-1">
                  Cor de Acento
                </label>
                <div className="flex items-center gap-2 pt-1">
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.hex}
                      id={`btn-accent-${opt.hex.slice(1)}`}
                      data-ref="factory-accent-color"
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({
                          ...p,
                          accentColorHex: opt.hex,
                          accentName: opt.name,
                        }))
                      }
                      title={opt.name}
                      className={`w-7 h-7 rounded-full border transition cursor-pointer ${
                        config.accentColorHex === opt.hex
                          ? 'border-[var(--text-primary)] ring-2 ring-[var(--accent-primary)] scale-110'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: opt.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Direção Visual & Kit de Embelezamento */}
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                Direção Visual
              </p>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                Predefinida, Livre ou Sem Direção
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {/* Opções Predefinidas */}
              {(
                ['minimal-light', 'bento-saas', 'neo-brutalist', 'organic-natural', 'dark-luxury'] as const
              ).map((dirKey) => {
                const meta = DESIGN_DIRECTIONS_META[dirKey];
                const isSelected = config.designDirection === dirKey;
                return (
                  <button
                    key={dirKey}
                    id={`btn-design-dir-${dirKey}`}
                    data-ref={`design-direction-${dirKey}`}
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        designDirection: dirKey,
                        accentColorHex: meta.defaultAccent,
                        accentName: meta.defaultAccentName,
                      }))
                    }
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{meta.label}</p>
                      <p className="text-[10px] text-[var(--text-secondary)] truncate">{meta.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className="w-4 h-4 rounded-full border border-black/20"
                        style={{ backgroundColor: meta.bg }}
                        title="Fundo"
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-black/20"
                        style={{ backgroundColor: meta.surface }}
                        title="Card"
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-black/20"
                        style={{ backgroundColor: meta.defaultAccent }}
                        title="Acento"
                      />
                    </div>
                  </button>
                );
              })}

              {/* Opção 1: Sem Direção Predefinida (Branco / Neutro) */}
              <button
                id="btn-design-dir-none"
                data-ref="design-direction-none"
                type="button"
                onClick={() =>
                  setConfig((p) => ({
                    ...p,
                    designDirection: 'none',
                    customDesignPrompt: '',
                  }))
                }
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border text-left transition cursor-pointer ${
                  config.designDirection === 'none'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    Sem Direção Predefinida (Base Neutra Limpa)
                  </p>
                  <p className="text-[10px] text-[var(--text-secondary)] truncate">
                    Não utiliza nenhum desses temas. Base livre e aberta para criar seu layout do zero.
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className="w-4 h-4 rounded-full border border-dashed border-zinc-400 bg-white"
                    title="Neutro / Sem direção"
                  />
                </div>
              </button>

              {/* Opção 2: Escrever e Gerar Novo / Direção Personalizada */}
              <div
                className={`p-3 rounded-lg border transition ${
                  config.designDirection === 'custom'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="input-custom-design-prompt"
                    className="text-xs font-semibold text-[var(--text-primary)] cursor-pointer flex items-center gap-1.5"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        designDirection: 'custom',
                      }))
                    }
                  >
                    <span>Escrever e Gerar Nova Direção</span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] font-normal">
                      (Personalizado)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        designDirection: 'custom',
                      }))
                    }
                    className={`text-[10px] font-mono px-2 py-0.5 rounded transition ${
                      config.designDirection === 'custom'
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {config.designDirection === 'custom' ? 'Ativo' : 'Selecionar'}
                  </button>
                </div>

                <input
                  id="input-custom-design-prompt"
                  data-ref="custom-design-prompt"
                  type="text"
                  value={config.customDesignPrompt ?? ''}
                  onFocus={() => {
                    if (config.designDirection !== 'custom') {
                      setConfig((p) => ({ ...p, designDirection: 'custom' }));
                    }
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setConfig((p) => ({
                      ...p,
                      designDirection: val.trim() ? 'custom' : 'none',
                      customDesignPrompt: val,
                    }));
                  }}
                  placeholder="Descreva o estilo: ex: Cyberpunk escuro com néon rosa, ou Loja nórdica minimalista bege..."
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <p className="text-[10px] text-[var(--text-muted)] mt-1.5 leading-relaxed">
                  Dica: se não escrever nada ou apagar, o projeto é gerado <strong>sem direção pré-fixada</strong>.
                </p>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Kit de Embelezamento &amp; Design System
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                {(
                  [
                    ['impeccableDesignMd', 'Impeccable (DESIGN.md)'],
                    ['motionAnimations', 'Motion (Animações)'],
                    ['shadcnUtils', 'shadcn/ui (cn + clsx)'],
                    ['bentoAndPatterns', 'Bento Grid Moderno'],
                  ] as ReadonlyArray<readonly [keyof BeautificationKit, string]>
                ).map(([bKey, bLabel]) => {
                  const currentKit = config.beautification ?? {
                    impeccableDesignMd: true,
                    motionAnimations: true,
                    shadcnUtils: true,
                    bentoAndPatterns: true,
                  };
                  return (
                    <label
                      key={bKey}
                      className="flex items-center gap-2 bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 cursor-pointer hover:border-[var(--accent-primary)] transition"
                    >
                      <input
                        id={`chk-beautify-${bKey}`}
                        data-ref={`beautify-${bKey}`}
                        type="checkbox"
                        checked={currentKit[bKey]}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            beautification: {
                              ...(p.beautification ?? {
                                impeccableDesignMd: true,
                                motionAnimations: true,
                                shadcnUtils: true,
                                bentoAndPatterns: true,
                              }),
                              [bKey]: e.target.checked,
                            },
                          }))
                        }
                        className="accent-[var(--accent-primary)]"
                      />
                      <span className="truncate">{bLabel}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Módulos de Código */}
          <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
              2. Módulos de Código Base
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
              {(
                [
                  ['authObservable', 'Auth Observable + Anti-Lockout'],
                  ['catalogAndStock', 'Catálogo & Estoque (+/-)'],
                  ['cartAndCheckoutPix', 'Pedidos & Desconto PIX'],
                  ['adminCockpit', 'Painel Admin Cockpit'],
                  ['asaasPolling', 'Serviço PIX Asaas'],
                  ['firestoreRules', 'Firestore Rules (RBAC)'],
                  ['whatsappIntegration', 'WhatsApp Flutuante'],
                  ['errorBoundaryAndToast', 'ErrorBoundary + Toast'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 cursor-pointer hover:border-[var(--accent-primary)] transition"
                >
                  <input
                    id={`chk-mod-${key}`}
                    data-ref={`module-${key}`}
                    type="checkbox"
                    checked={config.modules[key]}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        modules: { ...p.modules, [key]: e.target.checked },
                      }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                  <span className="truncate">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Documentação Comercial & Técnica */}
          <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
              3. Documentação Padrão &amp; Contratos
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
              {(
                [
                  ['agentsMd', 'AGENTS.md (Regras IA)'],
                  ['arquiteturaMd', 'ARQUITETURA.md (Mermaid)'],
                  ['guiaEstiloMd', 'GUIA_ESTILO_LUXO.md'],
                  ['painelAdminMd', 'PAINEL_ADMIN.md'],
                  ['orcamentoComercialMd', 'ORCAMENTO_COMERCIAL.md'],
                  ['termoResguardoMd', 'TERMO_DE_RESGUARDO.md'],
                  ['pendenciasMd', 'PENDENCIAS.md'],
                  ['auditoriaLegislacaoMd', 'AUDITORIA_LEGISLACAO.md'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-lg px-3 py-2 cursor-pointer hover:border-[var(--accent-primary)] transition"
                >
                  <input
                    id={`chk-doc-${key}`}
                    data-ref={`doc-${key}`}
                    type="checkbox"
                    checked={config.docs[key]}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        docs: { ...p.docs, [key]: e.target.checked },
                      }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                  <span className="truncate">{label}</span>
                </label>
              ))}
            </div>
            <label className="flex items-center gap-2 pt-2 text-xs text-[var(--text-muted)] cursor-pointer">
              <input
                id="chk-noindex-b2b"
                data-ref="toggle-noindex-b2b"
                type="checkbox"
                checked={config.includeNoIndexB2B}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, includeNoIndexB2B: e.target.checked }))
                }
                className="accent-[var(--accent-primary)]"
              />
              Incluir diretiva anti-indexação B2B (<code className="font-mono">noindex, nofollow</code>)
            </label>
          </div>
        </div>

        {/* Coluna Direita: Preview & Materialização */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          {/* Card de Métricas e Ação Principal */}
          <div className="bento-card p-6 space-y-5">
            <div className="grid grid-cols-3 gap-4 border-b border-[var(--border-hairline)] pb-5">
              <div>
                <p className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Arquivos Prontos</p>
                <p className="text-2xl font-mono text-[var(--text-primary)] font-semibold mt-1">{generatedFiles.length}</p>
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Código / Docs</p>
                <p className="text-2xl font-mono text-[var(--accent-primary)] font-semibold mt-1">
                  {codeCount} <span className="text-[var(--text-muted)] text-sm">/ {docCount}</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase text-[var(--text-muted)]">Tempo Poupado</p>
                <p className="text-2xl font-mono text-emerald-500 font-semibold mt-1">~18h</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  id="chk-overwrite-existing"
                  data-ref="toggle-overwrite"
                  type="checkbox"
                  checked={overwriteExisting}
                  onChange={(e) => setOverwriteExisting(e.target.checked)}
                  className="accent-[var(--accent-primary)]"
                />
                Permitir sobrescrever se pasta já existir
              </label>

              <button
                id="btn-materialize-project"
                data-ref="materialize-project"
                type="button"
                disabled={isWriting}
                onClick={() => void handleMaterialize()}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[var(--accent-primary)] text-white text-xs font-medium uppercase tracking-wider rounded-lg hover:bg-[var(--accent-primary-hover)] transition cursor-pointer shadow-sm disabled:opacity-50"
              >
                <Rocket className="w-4 h-4" />
                {isWriting
                  ? 'Materializando no Disco...'
                  : 'Materializar Projeto em Desktop/Projetos'}
              </button>
            </div>

            {lastCreatedDir && (
              <div
                id="scaffold-success-banner"
                data-ref="scaffold-success-banner"
                className="bg-emerald-500/10 border border-emerald-500/35 rounded-xl p-3.5 text-xs text-emerald-400 flex items-start gap-2.5"
              >
                <FolderPlus className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Projeto criado fisicamente com sucesso!</p>
                  <p className="font-mono text-[11px] text-emerald-300 break-all">
                    {lastCreatedDir}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Para rodar: <code className="font-mono text-[var(--text-primary)]">cd &quot;{lastCreatedDir}&quot; &amp;&amp; npm install &amp;&amp; npm run dev</code>
                  </p>
                </div>
              </div>
            )}

            <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-xl p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Terminal className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                <code className="text-[11px] font-mono text-[var(--text-secondary)] truncate">{cliCommand}</code>
              </div>
              <button
                id="btn-copy-cli-cmd"
                data-ref="copy-cli-cmd"
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(cliCommand);
                  toast.info('Comando CLI copiado.');
                }}
                className="shrink-0 px-2.5 py-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                Copiar CLI
              </button>
            </div>
          </div>

          {/* Explorador de Arquivos Gerados */}
          <div className="bento-card flex-1 flex flex-col min-h-[470px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ['all', `Todos (${generatedFiles.length})`],
                    ['code', `Código & Config (${codeCount})`],
                    ['doc', `Documentos & Contratos (${docCount})`],
                  ] as const
                ).map(([tab, label]) => (
                  <button
                    key={tab}
                    id={`btn-file-tab-${tab}`}
                    data-ref={`file-tab-${tab}`}
                    type="button"
                    onClick={() => setFileFilter(tab)}
                    className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider rounded border transition cursor-pointer ${
                      fileFilter === tab
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                        : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0">
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[var(--border-hairline)] max-h-[430px] overflow-y-auto divide-y divide-[var(--border-hairline)]">
                {visibleFiles.map((file) => {
                  const isActive = activeFile?.path === file.path;
                  return (
                    <button
                      key={file.path}
                      id={`btn-select-file-${file.path.replace(/[^a-zA-Z0-9]+/g, '-')}`}
                      data-ref="generated-file-item"
                      type="button"
                      onClick={() => setSelectedFilePath(file.path)}
                      className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 transition cursor-pointer ${
                        isActive ? 'bg-[var(--accent-soft)] border-l-2 border-l-[var(--accent-primary)]' : 'hover:bg-[var(--bg-card)]'
                      }`}
                    >
                      <div className="mt-0.5">{getCategoryIcon(file.category)}</div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-[var(--text-primary)] font-medium truncate">{file.path}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">{file.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-7 bg-[var(--bg-card)] flex flex-col max-h-[430px]">
                {activeFile && (
                  <>
                    <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-[var(--accent-primary)] font-medium truncate">
                        {activeFile.path}
                      </span>
                      <button
                        id="btn-copy-active-file"
                        data-ref="copy-active-file"
                        type="button"
                        onClick={() => void handleCopyFile(activeFile)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded text-[11px] font-mono text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {copiedPath === activeFile.path ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 text-[11px] font-mono text-[var(--text-primary)] overflow-auto flex-1 leading-relaxed">
                      <code>{activeFile.content}</code>
                    </pre>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
