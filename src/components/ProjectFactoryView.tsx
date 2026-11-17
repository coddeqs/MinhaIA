import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  FileText,
  FolderPlus,
  Layers,
  Rocket,
  Settings,
  Terminal,
} from 'lucide-react';
import { neuralGraphService } from '../services/neuralGraphService';
import {
  createDefaultBlueprint,
  generateProjectPackage,
  slugifyProjectName,
} from '../services/projectFactoryService';
import {
  GeneratedFile,
  GeneratedFileCategory,
  ProjectArchetype,
  ProjectBlueprintConfig,
} from '../types';
import { toast } from './Toast';

type FileTabFilter = 'all' | 'code' | 'doc';

const ACCENT_OPTIONS = [
  { hex: '#c59b27', name: 'Royal Gold' },
  { hex: '#00E676', name: 'Signal Emerald' },
  { hex: '#3B82F6', name: 'Cobalt Precision' },
  { hex: '#E11D48', name: 'Crimson Studio' },
];

export function ProjectFactoryView() {
  const [config, setConfig] = useState<ProjectBlueprintConfig>(() =>
    createDefaultBlueprint('ecommerce-luxury')
  );
  const [fileFilter, setFileFilter] = useState<FileTabFilter>('all');
  const [selectedFilePath, setSelectedFilePath] = useState<string>('ORCAMENTO_COMERCIAL.md');
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [lastCreatedDir, setLastCreatedDir] = useState<string | null>(null);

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
    if (cat === 'doc') return <FileText className="w-3.5 h-3.5 text-[#c59b27] shrink-0" />;
    if (cat === 'config') return <Settings className="w-3.5 h-3.5 text-zinc-400 shrink-0" />;
    return <Code2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
  };

  return (
    <section
      id="project-factory-section"
      data-ref="project-factory-view"
      className="max-w-7xl mx-auto px-6 py-8 space-y-8"
    >
      {/* Header da Fábrica */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#c59b27]">
            Gerador de Código Base + Pacote Documental &amp; Comercial
          </p>
          <h2 className="text-2xl font-display uppercase tracking-[0.12em] text-white">
            Fábrica Unificada de Projetos Datechnologia
          </h2>
          <p className="text-sm text-zinc-400 max-w-3xl">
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
            className={`px-3 py-2 text-xs font-mono border transition cursor-pointer ${
              config.archetype === 'ecommerce-luxury'
                ? 'border-[#c59b27] bg-[#c59b27]/15 text-[#d4af37]'
                : 'border-white/10 bg-[#0e1017] text-zinc-400 hover:text-white'
            }`}
          >
            Preset E-commerce Luxury
          </button>
          <button
            id="btn-preset-cockpit"
            data-ref="preset-cockpit"
            type="button"
            onClick={() => applyPreset('saas-cockpit')}
            className={`px-3 py-2 text-xs font-mono border transition cursor-pointer ${
              config.archetype === 'saas-cockpit'
                ? 'border-[#c59b27] bg-[#c59b27]/15 text-[#d4af37]'
                : 'border-white/10 bg-[#0e1017] text-zinc-400 hover:text-white'
            }`}
          >
            Preset Cockpit SaaS
          </button>
          <button
            id="btn-preset-institutional"
            data-ref="preset-institutional"
            type="button"
            onClick={() => applyPreset('institutional-editorial')}
            className={`px-3 py-2 text-xs font-mono border transition cursor-pointer ${
              config.archetype === 'institutional-editorial'
                ? 'border-[#c59b27] bg-[#c59b27]/15 text-[#d4af37]'
                : 'border-white/10 bg-[#0e1017] text-zinc-400 hover:text-white'
            }`}
          >
            Preset Institucional
          </button>
        </div>
      </div>

      {/* Grid Principal: Configuração (Esquerda) + Preview & Materialização (Direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Coluna Esquerda: Blueprint */}
        <div className="xl:col-span-5 bg-[#0e1017] border border-white/10 p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Layers className="w-4 h-4 text-[#c59b27]" />
            <h3 className="text-sm font-display uppercase tracking-[0.14em] text-white">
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
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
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
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs font-mono text-[#c59b27] focus:border-[#c59b27] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Nome do Cliente
                </label>
                <input
                  id="input-factory-client"
                  data-ref="factory-client"
                  type="text"
                  value={config.clientName}
                  onChange={(e) => setConfig((p) => ({ ...p, clientName: e.target.value }))}
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Cidade / UF
                </label>
                <input
                  id="input-factory-city"
                  data-ref="factory-city"
                  type="text"
                  value={config.cityState}
                  onChange={(e) => setConfig((p) => ({ ...p, cityState: e.target.value }))}
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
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
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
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
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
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
                    className="w-full bg-[#050608] border border-white/15 px-2 py-2 text-xs font-mono text-white focus:border-[#c59b27] focus:outline-none"
                  />
                  <span className="text-zinc-500 text-xs">-</span>
                  <input
                    id="input-factory-days-max"
                    data-ref="factory-days-max"
                    type="number"
                    min={1}
                    value={config.deliveryDaysMax}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, deliveryDaysMax: Number(e.target.value) || 1 }))
                    }
                    className="w-full bg-[#050608] border border-white/15 px-2 py-2 text-xs font-mono text-white focus:border-[#c59b27] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  WhatsApp (somente dígitos)
                </label>
                <input
                  id="input-factory-whatsapp"
                  data-ref="factory-whatsapp"
                  type="text"
                  value={config.whatsappNumber}
                  onChange={(e) => setConfig((p) => ({ ...p, whatsappNumber: e.target.value }))}
                  className="w-full bg-[#050608] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:border-[#c59b27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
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
                      className={`w-7 h-7 border transition cursor-pointer ${
                        config.accentColorHex === opt.hex
                          ? 'border-white scale-110'
                          : 'border-white/20 opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: opt.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Módulos de Código */}
          <div className="space-y-2.5 border-t border-white/10 pt-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#c59b27]">
              2. Módulos de Código Base
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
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
                  className="flex items-center gap-2 bg-[#050608] border border-white/10 px-3 py-2 cursor-pointer hover:border-white/25"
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
                    className="accent-[#c59b27]"
                  />
                  <span className="truncate">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Documentação Comercial & Técnica */}
          <div className="space-y-2.5 border-t border-white/10 pt-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#c59b27]">
              3. Documentação Padrão &amp; Contratos
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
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
                  className="flex items-center gap-2 bg-[#050608] border border-white/10 px-3 py-2 cursor-pointer hover:border-white/25"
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
                    className="accent-[#c59b27]"
                  />
                  <span className="truncate">{label}</span>
                </label>
              ))}
            </div>
            <label className="flex items-center gap-2 pt-2 text-xs text-zinc-400 cursor-pointer">
              <input
                id="chk-noindex-b2b"
                data-ref="toggle-noindex-b2b"
                type="checkbox"
                checked={config.includeNoIndexB2B}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, includeNoIndexB2B: e.target.checked }))
                }
                className="accent-[#c59b27]"
              />
              Incluir diretiva anti-indexação B2B (<code className="font-mono">noindex, nofollow</code>)
            </label>
          </div>
        </div>

        {/* Coluna Direita: Preview & Materialização */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          {/* Card de Métricas e Ação Principal */}
          <div className="bg-[#0e1017] border border-white/10 p-6 space-y-5">
            <div className="grid grid-cols-3 gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-[11px] font-mono uppercase text-zinc-500">Arquivos Prontos</p>
                <p className="text-2xl font-mono text-white mt-1">{generatedFiles.length}</p>
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase text-zinc-500">Código / Docs</p>
                <p className="text-2xl font-mono text-[#c59b27] mt-1">
                  {codeCount} <span className="text-zinc-500 text-sm">/ {docCount}</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase text-zinc-500">Tempo Poupado</p>
                <p className="text-2xl font-mono text-emerald-400 mt-1">~18h</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer">
                <input
                  id="chk-overwrite-existing"
                  data-ref="toggle-overwrite"
                  type="checkbox"
                  checked={overwriteExisting}
                  onChange={(e) => setOverwriteExisting(e.target.checked)}
                  className="accent-[#c59b27]"
                />
                Permitir sobrescrever se pasta já existir
              </label>

              <button
                id="btn-materialize-project"
                data-ref="materialize-project"
                type="button"
                disabled={isWriting}
                onClick={() => void handleMaterialize()}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#c59b27] text-black text-xs font-semibold uppercase tracking-[0.15em] hover:bg-[#d4af37] transition cursor-pointer disabled:opacity-50"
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
                className="bg-[#0b1611] border border-emerald-500/35 p-3.5 text-xs text-emerald-300 flex items-start gap-2.5"
              >
                <FolderPlus className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Projeto criado fisicamente com sucesso!</p>
                  <p className="font-mono text-[11px] text-emerald-200/80 break-all">
                    {lastCreatedDir}
                  </p>
                  <p className="text-[11px] text-zinc-300">
                    Para rodar: <code className="font-mono">cd &quot;{lastCreatedDir}&quot; &amp;&amp; npm install &amp;&amp; npm run dev</code>
                  </p>
                </div>
              </div>
            )}

            <div className="bg-[#050608] border border-white/10 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Terminal className="w-3.5 h-3.5 text-[#c59b27] shrink-0" />
                <code className="text-[11px] font-mono text-zinc-400 truncate">{cliCommand}</code>
              </div>
              <button
                id="btn-copy-cli-cmd"
                data-ref="copy-cli-cmd"
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(cliCommand);
                  toast.info('Comando CLI copiado.');
                }}
                className="shrink-0 px-2.5 py-1 border border-white/15 text-[11px] font-mono text-zinc-300 hover:border-[#c59b27] cursor-pointer"
              >
                Copiar CLI
              </button>
            </div>
          </div>

          {/* Explorador de Arquivos Gerados */}
          <div className="bg-[#0e1017] border border-white/10 flex-1 flex flex-col min-h-[470px]">
            <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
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
                    className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition cursor-pointer ${
                      fileFilter === tab
                        ? 'border-[#c59b27] bg-[#c59b27]/15 text-[#d4af37]'
                        : 'border-white/10 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0">
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/10 max-h-[430px] overflow-y-auto divide-y divide-white/5">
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
                        isActive ? 'bg-[#c59b27]/12 border-l-2 border-l-[#c59b27]' : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <div className="mt-0.5">{getCategoryIcon(file.category)}</div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-white truncate">{file.path}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{file.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-7 bg-[#050608] flex flex-col max-h-[430px]">
                {activeFile && (
                  <>
                    <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-[#c59b27] truncate">
                        {activeFile.path}
                      </span>
                      <button
                        id="btn-copy-active-file"
                        data-ref="copy-active-file"
                        type="button"
                        onClick={() => void handleCopyFile(activeFile)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-white/15 text-[11px] font-mono text-zinc-300 hover:border-[#c59b27] hover:text-white cursor-pointer"
                      >
                        {copiedPath === activeFile.path ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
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
                    <pre className="p-4 text-[11px] font-mono text-zinc-300 overflow-auto flex-1 leading-relaxed">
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
