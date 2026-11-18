export type NeuralCategory =
  | 'project'
  | 'architecture'
  | 'component'
  | 'governance'
  | 'integration';

export type KnowledgeKind =
  | 'utility'
  | 'schema'
  | 'principle'
  | 'store_pattern'
  | 'ai_rule';

export interface NeuralNode {
  id: string;
  label: string;
  category: NeuralCategory;
  subtitle: string;
  description: string;
  weight: number; // 1 a 10 (força do padrão no seu DNA)
  tags: string[];
  sourcePaths: string[];
  codeSnippet?: string;
  snippetLanguage?: 'typescript' | 'markdown' | 'css' | 'rules' | 'json';
  x: number; // coordenada base (0..1000)
  y: number; // coordenada base (0..620)
  isCustom?: boolean;
  origin?: 'local' | 'internet';
  knowledgeKind?: KnowledgeKind;
}

export interface NeuralSynapse {
  id: string;
  source: string;
  target: string;
  strength: number; // 0.2 a 1.0
  label: string;
}

export type ProjectArchetype =
  | 'ecommerce-luxury'
  | 'saas-cockpit'
  | 'institutional-editorial'
  | 'automation-custom';

export type DesignDirection =
  | 'none'
  | 'minimal-light'
  | 'bento-saas'
  | 'neo-brutalist'
  | 'organic-natural'
  | 'dark-luxury'
  | 'custom';

export interface CustomDesignSpec {
  prompt: string;
  label?: string;
  primaryColor?: string;
  isDark?: boolean;
}

export interface BeautificationKit {
  impeccableDesignMd: boolean;
  motionAnimations: boolean;
  shadcnUtils: boolean;
  bentoAndPatterns: boolean;
}

export interface ProjectModulesConfig {
  authObservable: boolean;
  catalogAndStock: boolean;
  cartAndCheckoutPix: boolean;
  whatsappIntegration: boolean;
  adminCockpit: boolean;
  asaasPolling: boolean;
  firestoreRules: boolean;
  errorBoundaryAndToast: boolean;
}

export interface ProjectDocsConfig {
  agentsMd: boolean;
  arquiteturaMd: boolean;
  guiaEstiloMd: boolean;
  painelAdminMd: boolean;
  orcamentoComercialMd: boolean;
  termoResguardoMd: boolean;
  pendenciasMd: boolean;
  auditoriaLegislacaoMd: boolean;
}

export interface ProjectBlueprintConfig {
  projectName: string;
  projectSlug: string;
  clientName: string;
  cityState: string;
  contractorName: string;
  whatsappNumber: string;
  archetype: ProjectArchetype;
  designDirection?: DesignDirection;
  customDesignPrompt?: string;
  beautification?: BeautificationKit;
  heroHeadline?: string;
  heroSubtitle?: string;
  accentColorHex: string;
  accentName: string;
  deliveryDaysMin: number;
  deliveryDaysMax: number;
  totalValueBRL: number;
  pixDiscountPercent: number;
  includeNoIndexB2B: boolean;
  modules: ProjectModulesConfig;
  docs: ProjectDocsConfig;
}

export type GeneratedFileCategory = 'code' | 'config' | 'doc';

export interface GeneratedFile {
  path: string;
  category: GeneratedFileCategory;
  description: string;
  content: string;
}

export interface ScannedProjectInfo {
  name: string;
  path: string;
  updatedAt: string;
  stackHint: string;
  hasPackageJson: boolean;
  hasAgentsMd: boolean;
  hasArquiteturaMd: boolean;
  hasGuiaEstiloMd: boolean;
  hasOrcamentoMd: boolean;
  hasTermoResguardoMd: boolean;
  hasPendenciasMd: boolean;
  hasSrc: boolean;
}

export interface GeneratedProjectRecord {
  id: string;
  projectName: string;
  projectSlug: string;
  clientName: string;
  archetype: ProjectArchetype;
  filesCount: number;
  targetDir: string;
  createdAt: string;
}

export interface DnaRuleCard {
  id: string;
  title: string;
  pillar:
    | 'Arquitetura'
    | 'Design System'
    | 'Segurança & API'
    | 'Comercial & Resguardo'
    | 'Engenharia de IA & Prompts';
  summary: string;
  rules: string[];
  originProjects: string[];
  snippetTitle: string;
  snippetCode: string;
}

// === AGENTE AUTÔNOMO DE AVERIGUAÇÃO & HUB MULTI-IA ===

export interface GoogleAccountLink {
  email: string;
  hasOauthFile: boolean;
  scope: string;
  gcpProjectId: string;
}

export interface AiProviderConfig {
  id: 'gemini' | 'openai' | 'anthropic' | 'groq' | 'openrouter' | 'ollama';
  name: string;
  model: string;
  baseUrl: string;
  apiKey: string;
  accountEmail?: string;
  gcpProject?: string;
  enabled: boolean;
  status: 'account_linked' | 'ready' | 'local_ready' | 'unconfigured';
}

export interface ScoutTarget {
  id: string;
  name: string;
  url: string;
  segment: string;
  role: 'own_system' | 'benchmark';
  notes: string;
}

export interface ScoutAuditMetrics {
  httpStatus: number;
  responseTimeMs: number;
  isHttps: boolean;
  pageTitle: string;
  metaDescription: string;
  robotsDirective: string;
  hasWhatsAppLink: boolean;
  hasPixMention: boolean;
  hasLgpdBanner: boolean;
  hasCnpjInFooter: boolean;
  techStack: string[];
  schemaTypes?: string[];
  securityHeadersPresent?: string[];
  extractedUtilities?: string[];
  jsonLdPreview?: string;
  fetchError: string | null;
}

export interface ScoutViewsAnalysis {
  engineering: string; // Visão Engenharia & Arquitetura (stack, latência, resiliência)
  commercial: string;  // Visão Comercial & Conversão (funil, checkout PIX, WhatsApp, margem)
  compliance: string;  // Visão Jurídica, LGPD, ANVISA & Resguardo
  uxBranding: string;  // Visão UX, Branding & Design Editorial
}

export interface ScoutReport {
  id: string;
  targetId: string;
  targetName: string;
  targetUrl: string;
  segment: string;
  role: 'own_system' | 'benchmark';
  scannedAt: string;
  score: number;
  providerUsed?: string;
  audit: ScoutAuditMetrics;
  insights: {
    strengths: string[];
    gaps: string[];
    patternsToAbsorb: string[];
  };
  views: ScoutViewsAnalysis;
  aiAnalysis: {
    usedAi: boolean;
    providerName: string;
    summary: string;
  };
}

export interface ScoutSchedulerConfig {
  enabled: boolean;
  intervalMinutes: number;
  lastRunAt: string | null;
  nextRunAt: string | null;
  isRunning: boolean;
  totalScansCompleted: number;
  defaultProviderId?: string;
  lastProviderUsed?: string;
}

export interface ScoutAgentLog {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

export interface LearnedSolution {
  id: string;
  title: string;
  kind?: KnowledgeKind;
  category: 'architecture' | 'ai_prompts' | 'commercial' | 'ux_dark' | 'security';
  sourceTitle: string;
  sourceUrl: string;
  problemSolved: string;
  solutionDraft: string;
  actionableSnippet: string;
  snippetLanguage?: 'typescript' | 'markdown' | 'css' | 'rules' | 'json';
  applicableSegments: string[];
  relevanceScore: number;
  discoveredAt: string;
  providerUsed: string;
  incorporatedIntoCortex: boolean;
}

export interface SelfEvolutionConfig {
  autoResearchEnabled: boolean;
  lastResearchAt: string | null;
  totalSolutionsLearned: number;
  activeTopic?: string;
  learnedSolutions: LearnedSolution[];
}

export interface OllamaRuntimeStatus {
  installed: boolean;
  running: boolean;
  executablePath: string;
  baseUrl: string;
  models: string[];
  recommendedModel: string;
}

export interface ContinuousMiningConfig {
  enabled: boolean;
  isMiningNow: boolean;
  providerId: string;
  model: string;
  intervalSeconds: number;
  cyclesCompleted: number;
  totalMinedItems: number;
  currentTopicIndex: number;
  currentTaskLabel: string;
  lastCycleAt: string | null;
  nextCycleAt: string | null;
  autoStartOllama: boolean;
}

export interface AiEvaluationScores {
  engineering: number;
  security: number;
  commercial: number;
  uxDark: number;
}

export interface AiEvaluationRecord {
  id: string;
  targetType: 'url' | 'project' | 'code';
  targetLabel: string;
  focus: string;
  providerId: string;
  providerName: string;
  usedAi: boolean;
  overallScore: number;
  scores: AiEvaluationScores;
  verdict: string;
  strengths: string[];
  risks: string[];
  recommendations: string[];
  commercialOpportunity: string;
  rawSummary: string;
  createdAt: string;
}

export interface ScoutServerState {
  scheduler: ScoutSchedulerConfig;
  selfEvolution?: SelfEvolutionConfig;
  mining?: ContinuousMiningConfig;
  evaluations?: AiEvaluationRecord[];
  aiConfig: {
    activeProviderId: string;
    googleAccount: GoogleAccountLink;
    providers: AiProviderConfig[];
  };
  targets: ScoutTarget[];
  reports: ScoutReport[];
  agentLogs: ScoutAgentLog[];
}
