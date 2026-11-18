import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PROJECTS_ROOT = path.resolve(ROOT_DIR, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const STATE_FILE = path.join(DATA_DIR, 'scout-state.json');
const OLLAMA_DEFAULT_BASE = 'http://127.0.0.1:11434';

function resolveOllamaExecutable() {
  const candidates = [
    path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'Ollama', 'ollama.exe'),
    'C:\\Program Files\\Ollama\\ollama.exe',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  try {
    const found = execSync(process.platform === 'win32' ? 'where ollama' : 'which ollama', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .split(/\r?\n/)[0]
      .trim();
    if (found && fs.existsSync(found)) return found;
  } catch {
    // ollama não encontrado no PATH
  }
  return '';
}

function listLocalOllamaManifestModels() {
  const manifestsDir = path.join(os.homedir(), '.ollama', 'models', 'manifests', 'registry.ollama.ai', 'library');
  const models = [];
  if (!fs.existsSync(manifestsDir)) return models;
  try {
    const families = fs.readdirSync(manifestsDir, { withFileTypes: true });
    for (const fam of families) {
      if (!fam.isDirectory()) continue;
      const tagsDir = path.join(manifestsDir, fam.name);
      const tags = fs.readdirSync(tagsDir, { withFileTypes: true });
      for (const t of tags) {
        if (t.isFile()) {
          models.push(`${fam.name}:${t.name}`);
        }
      }
    }
  } catch {
    // ignore read error
  }
  return models;
}

export async function inspectOllamaRuntime(baseUrl = OLLAMA_DEFAULT_BASE) {
  const cleanBase = baseUrl.replace(/\/v1\/?$/, '').replace(/\/$/, '');
  const executablePath = resolveOllamaExecutable();
  const manifestModels = listLocalOllamaManifestModels();

  try {
    const res = await fetch(`${cleanBase}/api/tags`, {
      signal: AbortSignal.timeout(1800),
    });
    if (res.ok) {
      const data = await res.json();
      const apiModels = Array.isArray(data.models) ? data.models.map((m) => m.name) : [];
      const models = Array.from(new Set([...apiModels, ...manifestModels]));
      const recommendedModel =
        models.find((m) => m.includes('qwen2.5-coder:7b')) ||
        models[0] ||
        'qwen2.5-coder:7b';
      return {
        installed: Boolean(executablePath) || apiModels.length > 0,
        running: true,
        executablePath,
        baseUrl: cleanBase,
        models,
        recommendedModel,
      };
    }
  } catch {
    // Ollama offline no momento
  }

  const recommendedModel =
    manifestModels.find((m) => m.includes('qwen2.5-coder:7b')) ||
    manifestModels[0] ||
    'qwen2.5-coder:7b';

  return {
    installed: Boolean(executablePath) || manifestModels.length > 0,
    running: false,
    executablePath,
    baseUrl: cleanBase,
    models: manifestModels,
    recommendedModel,
  };
}

export async function ensureOllamaRunning(baseUrl = OLLAMA_DEFAULT_BASE) {
  const initial = await inspectOllamaRuntime(baseUrl);
  if (initial.running || !initial.executablePath) {
    return initial;
  }

  try {
    const child = spawn(initial.executablePath, ['serve'], {
      detached: true,
      windowsHide: true,
      stdio: 'ignore',
    });
    child.unref();
  } catch {
    return initial;
  }

  // Aguarda até 5 segundos pelo boot do servidor Ollama local
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const check = await inspectOllamaRuntime(baseUrl);
    if (check.running) return check;
  }
  return inspectOllamaRuntime(baseUrl);
}

function detectLocalGoogleAccount() {
  const home = os.homedir();
  const googleAccountsPath = path.join(home, '.gemini', 'google_accounts.json');
  const oauthPath = path.join(home, '.gemini', 'oauth_creds.json');

  let email = 'davimarcal200@gmail.com';
  let hasOauthFile = false;
  let scope = 'cloud-platform openid userinfo.email';

  try {
    if (fs.existsSync(googleAccountsPath)) {
      const parsed = JSON.parse(fs.readFileSync(googleAccountsPath, 'utf8'));
      if (parsed && typeof parsed.active === 'string' && parsed.active.trim()) {
        email = parsed.active.trim();
      }
    }
    if (fs.existsSync(oauthPath)) {
      hasOauthFile = true;
      const creds = JSON.parse(fs.readFileSync(oauthPath, 'utf8'));
      if (creds && typeof creds.scope === 'string') {
        scope = creds.scope;
      }
    }
  } catch {
    // ignore read errors
  }

  return {
    email,
    hasOauthFile,
    scope,
    gcpProjectId: 'iv-relojoaria',
  };
}

const INITIAL_TARGETS = [
  {
    id: 'target-iv-relojoaria',
    name: 'IV Relojoaria Oficial (Produção)',
    url: 'https://iv-relojoalheria.onrender.com',
    segment: 'Alta Relojoaria & Luxury E-commerce',
    role: 'own_system',
    notes: 'Nosso e-commerce matriz de alta relojoaria com React 19, Asaas PIX e Firebase.',
  },
  {
    id: 'target-caminito-supply',
    name: 'Caminito Tattoo Supply',
    url: 'https://www.caminitotattoosupply.com.br',
    segment: 'Tattoo Supply & Biossegurança ANVISA',
    role: 'benchmark',
    notes: 'Referência nacional em catálogo de tintas/cartuchos homologados ANVISA e marca própria.',
  },
  {
    id: 'target-electric-ink',
    name: 'Electric Ink Store Brasil',
    url: 'https://www.electricink.com.br',
    segment: 'Tattoo Supply & Biossegurança ANVISA',
    role: 'benchmark',
    notes: 'Indústria líder brasileira com conformidade sanitária e laudos ANVISA por lote de pigmento.',
  },
  {
    id: 'target-ticketsports',
    name: 'Ticket Sports Brasil',
    url: 'https://www.ticketsports.com.br',
    segment: 'Gestão de Corridas & Inscrições Esportivas',
    role: 'benchmark',
    notes: 'Maior plataforma de endurance e corridas de rua do Brasil (lotes, kits e organizadores).',
  },
  {
    id: 'target-atletis',
    name: 'Atletis — Gestão de Competições',
    url: 'https://www.atletis.com.br',
    segment: 'Gestão de Corridas & Inscrições Esportivas',
    role: 'benchmark',
    notes: 'Plataforma moderna com automação de lotes, cupons para assessorias e ficha médica.',
  },
  {
    id: 'target-central-corrida',
    name: 'Central da Corrida',
    url: 'https://www.centraldacorrida.com.br',
    segment: 'Gestão de Corridas & Inscrições Esportivas',
    role: 'benchmark',
    notes: 'Plataforma pioneira de cronometragem, inscrições e controle financeiro de corridas de rua.',
  },
  {
    id: 'target-etiqueta-unica',
    name: 'Etiqueta Única (Relógios Certificados)',
    url: 'https://www.etiquetaunica.com.br',
    segment: 'Alta Relojoaria & Luxury E-commerce',
    role: 'benchmark',
    notes: 'Referência em curadoria de autenticidade, certificação Swiss Made/COSC e seminovos de luxo.',
  },
  {
    id: 'target-vivara-luxo',
    name: 'Vivara — Alta Joalheria & Relógios',
    url: 'https://www.vivara.com.br',
    segment: 'Alta Relojoaria & Luxury E-commerce',
    role: 'benchmark',
    notes: 'Maior rede de joalherias do Brasil com forte posicionamento editorial e logística nacional.',
  },
  {
    id: 'target-moodle-org',
    name: 'Moodle LMS Oficial',
    url: 'https://moodle.org',
    segment: 'Educação Corporativa & LMS CCO',
    role: 'benchmark',
    notes: 'Base do ecossistema de trilhas corporativas CCO Globalweb (COPASA, MPMA, CAOA, MEC).',
  },
  {
    id: 'target-sistemando-medoo',
    name: 'Sistemando API Medoo (GoRunn)',
    url: 'https://sistemando.com',
    segment: 'SaaS & Backends Corporativos',
    role: 'own_system',
    notes: 'Servidor de API e infraestrutura integrada ao painel comercial GoRunn.',
  },
  {
    id: 'target-asaas-oficial',
    name: 'Asaas Gestão Financeira & PIX',
    url: 'https://www.asaas.com',
    segment: 'SaaS & Backends Corporativos',
    role: 'benchmark',
    notes: 'Infraestrutura oficial utilizada na Datechnologia para cobrança PIX com polling a cada 4s.',
  },
  {
    id: 'target-bling-erp',
    name: 'Bling ERP Oficial',
    url: 'https://www.bling.com.br',
    segment: 'SaaS & Backends Corporativos',
    role: 'benchmark',
    notes: 'Sistema integrado para emissão de notas fiscais (DANFE), estoque sincronizado e expedição.',
  },
  {
    id: 'target-shopify-dev',
    name: 'Shopify Dev — Storefront Architecture',
    url: 'https://shopify.dev',
    segment: 'Plataformas Globais de Lojas & Checkout',
    role: 'benchmark',
    notes: 'Referência global de arquitetura de lojas, JSON-LD, Webhooks e extensibilidade de checkout.',
  },
  {
    id: 'target-stripe-docs',
    name: 'Stripe — Payments & Idempotency',
    url: 'https://stripe.com',
    segment: 'SaaS & Backends Corporativos',
    role: 'benchmark',
    notes: 'Padrão ouro global de APIs de pagamento, chaves de idempotência, retry e UX de checkout.',
  },
  {
    id: 'target-vtex-io',
    name: 'VTEX Commerce Platform',
    url: 'https://vtex.com',
    segment: 'Plataformas Globais de Lojas & Checkout',
    role: 'benchmark',
    notes: 'Referência enterprise em arquitetura headless e catálogo omnichannel para grandes lojas.',
  },
  {
    id: 'target-linear-app',
    name: 'Linear — SaaS Speed & Dark UI',
    url: 'https://linear.app',
    segment: 'SaaS & Backends Corporativos',
    role: 'benchmark',
    notes: 'Referência global de interface dark editorial, atalhos keyboard-first e sincronização local-first.',
  },
  {
    id: 'target-shadcn-ui',
    name: 'shadcn/ui — Design System & Primitives',
    url: 'https://ui.shadcn.com',
    segment: 'Engenharia Web & Design Systems',
    role: 'benchmark',
    notes: 'Padrão aberto líder em primitivos acessíveis React + Tailwind com código copiável sem lock-in.',
  },
];

let bootNormalized = false;

function defaultMiningState(recommendedModel) {
  return {
    enabled: false,
    isMiningNow: false,
    providerId: 'ollama',
    model: recommendedModel || 'qwen2.5-coder:7b',
    intervalSeconds: 180,
    cyclesCompleted: 0,
    totalMinedItems: 0,
    currentTopicIndex: 0,
    currentTaskLabel: 'Aguardando ativação da mineração contínua local',
    lastCycleAt: null,
    nextCycleAt: null,
    autoStartOllama: true,
  };
}

function createDefaultState() {
  const googleAccount = detectLocalGoogleAccount();
  const localModels = listLocalOllamaManifestModels();
  const preferredOllamaModel =
    localModels.find((m) => m.includes('qwen2.5-coder:7b')) ||
    localModels[0] ||
    'qwen2.5-coder:7b';

  return {
    scheduler: {
      enabled: true,
      intervalMinutes: 60,
      lastRunAt: null,
      nextRunAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      isRunning: false,
      totalScansCompleted: 0,
    },
    aiConfig: {
      activeProviderId: 'gemini',
      googleAccount,
      providers: [
        {
          id: 'gemini',
          name: 'Google Gemini (Conta Vinculada)',
          model: 'gemini-2.5-flash',
          baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
          apiKey: process.env.GEMINI_API_KEY || '',
          accountEmail: googleAccount.email,
          gcpProject: googleAccount.gcpProjectId,
          enabled: true,
          status: 'account_linked',
        },
        {
          id: 'openai',
          name: 'OpenAI (GPT-4o / o3-mini)',
          model: 'gpt-4o-mini',
          baseUrl: 'https://api.openai.com/v1',
          apiKey: process.env.OPENAI_API_KEY || '',
          enabled: false,
          status: 'unconfigured',
        },
        {
          id: 'anthropic',
          name: 'Anthropic Claude 3.7 Sonnet',
          model: 'claude-3-7-sonnet-latest',
          baseUrl: 'https://api.anthropic.com/v1',
          apiKey: process.env.ANTHROPIC_API_KEY || '',
          enabled: false,
          status: 'unconfigured',
        },
        {
          id: 'groq',
          name: 'Groq Cloud (Llama 3.3 70B Ultra-Fast)',
          model: 'llama-3.3-70b-versatile',
          baseUrl: 'https://api.groq.com/openai/v1',
          apiKey: process.env.GROQ_API_KEY || '',
          enabled: false,
          status: 'unconfigured',
        },
        {
          id: 'openrouter',
          name: 'OpenRouter (Multi-Model Gateway)',
          model: 'google/gemini-2.5-flash',
          baseUrl: 'https://openrouter.ai/api/v1',
          apiKey: process.env.OPENROUTER_API_KEY || '',
          enabled: false,
          status: 'unconfigured',
        },
        {
          id: 'ollama',
          name: 'Ollama Local (Servidor na Sua Máquina)',
          model: preferredOllamaModel,
          baseUrl: 'http://127.0.0.1:11434/v1',
          apiKey: 'ollama-local',
          enabled: localModels.length > 0,
          status: 'local_ready',
        },
      ],
    },
    targets: INITIAL_TARGETS,
    reports: [],
    discoveredNeurons: [],
    selfEvolution: {
      autoResearchEnabled: true,
      lastResearchAt: null,
      totalSolutionsLearned: 0,
      activeTopic: 'Padrões de Engenharia Web, IA & E-commerce 2026',
      learnedSolutions: [],
    },
    mining: defaultMiningState(preferredOllamaModel),
    evaluations: [],
    agentLogs: [
      {
        id: `log-init-${Date.now()}`,
        timestamp: new Date().toISOString(),
        level: 'info',
        message: `Agente de Averiguação inicializado. Conta Google vinculada: ${googleAccount.email} (${googleAccount.gcpProjectId}).`,
      },
    ],
  };
}

export function loadScoutState() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STATE_FILE)) {
    const initial = createDefaultState();
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), 'utf8');
    bootNormalized = true;
    return initial;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    raw.aiConfig = raw.aiConfig || createDefaultState().aiConfig;
    raw.aiConfig.googleAccount = detectLocalGoogleAccount();

    const localModels = listLocalOllamaManifestModels();
    const preferredOllamaModel =
      localModels.find((m) => m.includes('qwen2.5-coder:7b')) ||
      localModels[0] ||
      'qwen2.5-coder:7b';

    const ollamaProv = (raw.aiConfig.providers || []).find((p) => p.id === 'ollama');
    if (ollamaProv && (ollamaProv.model === 'llama3.2' || !ollamaProv.model)) {
      ollamaProv.model = preferredOllamaModel;
      ollamaProv.enabled = true;
    }

    raw.selfEvolution = raw.selfEvolution || {
      autoResearchEnabled: true,
      lastResearchAt: null,
      totalSolutionsLearned: 0,
      activeTopic: 'Padrões de Engenharia Web, IA & E-commerce 2026',
      learnedSolutions: [],
    };
    raw.selfEvolution.learnedSolutions = raw.selfEvolution.learnedSolutions || [];

    raw.mining = {
      ...defaultMiningState(preferredOllamaModel),
      ...(raw.mining || {}),
    };
    raw.evaluations = Array.isArray(raw.evaluations) ? raw.evaluations : [];

    // Limpa flags travadas apenas uma única vez no boot do processo Node
    if (!bootNormalized) {
      raw.scheduler.isRunning = false;
      raw.mining.isMiningNow = false;
      bootNormalized = true;
    }

    // Mesclar novos alvos de mercado padrão se ainda não constarem
    raw.targets = raw.targets || [];
    const existingIds = new Set(raw.targets.map((t) => t.id));
    for (const defTarget of INITIAL_TARGETS) {
      if (!existingIds.has(defTarget.id)) {
        raw.targets.push(defTarget);
      }
    }
    return raw;
  } catch {
    const fallback = createDefaultState();
    fs.writeFileSync(STATE_FILE, JSON.stringify(fallback, null, 2), 'utf8');
    bootNormalized = true;
    return fallback;
  }
}

export function saveScoutState(state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, STATE_FILE);
}

function appendLog(state, level, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    level,
    message,
  };
  state.agentLogs = [entry, ...(state.agentLogs || [])].slice(0, 80);
}

function extractTechStack(html, headers) {
  const stack = [];
  const lower = html.toLowerCase();
  const serverHeader = (headers['server'] || '').toLowerCase();
  const poweredBy = (headers['x-powered-by'] || '').toLowerCase();

  if (serverHeader.includes('cloudflare') || headers['cf-ray']) stack.push('Cloudflare CDN');
  if (serverHeader.includes('render') || headers['x-render-origin-server']) stack.push('Render Cloud');
  if (serverHeader.includes('vercel') || headers['x-vercel-id']) stack.push('Vercel');
  if (serverHeader.includes('nginx')) stack.push('Nginx');

  if (lower.includes('_next/') || lower.includes('__next_data__')) stack.push('Next.js');
  else if (lower.includes('id="root"') || lower.includes('vite')) stack.push('React / SPA');

  if (lower.includes('wp-content') || lower.includes('wp-includes')) stack.push('WordPress');
  if (lower.includes('woocommerce')) stack.push('WooCommerce');
  if (lower.includes('wix.com') || lower.includes('wix-bolt')) stack.push('Wix');
  if (lower.includes('cdn.shopify.com') || lower.includes('shopify')) stack.push('Shopify');
  if (lower.includes('vtex') || lower.includes('vteximg')) stack.push('VTEX');
  if (lower.includes('nuvemshop') || lower.includes('d26lpennugtm8s')) stack.push('Nuvemshop');
  if (lower.includes('tray.com.br') || lower.includes('traycorp')) stack.push('Tray E-commerce');
  if (lower.includes('moodle') || lower.includes('yui_combo')) stack.push('Moodle LMS');
  if (lower.includes('bootstrap')) stack.push('Bootstrap');
  if (lower.includes('jquery')) stack.push('jQuery');
  if (lower.includes('tailwind')) stack.push('Tailwind CSS');
  if (lower.includes('googletagmanager.com') || lower.includes('gtag(')) stack.push('Google Tag Manager');
  if (lower.includes('connect.facebook.net') || lower.includes('fbq(')) stack.push('Meta Pixel');
  if (poweredBy.includes('express')) stack.push('Node.js / Express');
  if (poweredBy.includes('php')) stack.push('PHP');

  if (stack.length === 0) stack.push('HTML5 / Custom Stack');
  return Array.from(new Set(stack));
}

function extractDeepWebArtifacts(html, headersObj) {
  const lower = html.toLowerCase();
  const schemaTypes = [];
  let jsonLdPreview = '';

  const ldRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = ldRegex.exec(html)) !== null) {
    const rawJson = match[1].trim();
    if (!jsonLdPreview && rawJson.length > 10) {
      jsonLdPreview = rawJson.replace(/\s+/g, ' ').slice(0, 520);
    }
    try {
      const parsed = JSON.parse(rawJson);
      const collectTypes = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        if (Array.isArray(obj)) {
          obj.forEach(collectTypes);
          return;
        }
        if (typeof obj['@type'] === 'string') schemaTypes.push(obj['@type']);
        if (Array.isArray(obj['@type'])) obj['@type'].forEach((t) => schemaTypes.push(String(t)));
        if (Array.isArray(obj['@graph'])) obj['@graph'].forEach(collectTypes);
      };
      collectTypes(parsed);
    } catch {
      const typeMatches = rawJson.matchAll(/"@type"\s*:\s*"([^"]+)"/g);
      for (const tm of typeMatches) schemaTypes.push(tm[1]);
    }
  }

  const securityHeadersPresent = [];
  if (headersObj['strict-transport-security']) securityHeadersPresent.push('HSTS');
  if (headersObj['content-security-policy']) securityHeadersPresent.push('CSP');
  if (headersObj['x-frame-options']) securityHeadersPresent.push('X-Frame-Options');
  if (headersObj['x-content-type-options']) securityHeadersPresent.push('X-Content-Type');
  if (headersObj['referrer-policy']) securityHeadersPresent.push('Referrer-Policy');
  if (headersObj['cache-control']) securityHeadersPresent.push('Cache-Control');

  const extractedUtilities = [];
  if (schemaTypes.length > 0) {
    extractedUtilities.push(`Schema.org JSON-LD (${Array.from(new Set(schemaTypes)).slice(0, 4).join(', ')})`);
  }
  if (lower.includes('rel="preconnect"') || lower.includes("rel='preconnect'")) {
    extractedUtilities.push('Resource Hint: preconnect');
  }
  if (lower.includes('rel="preload"') || lower.includes("rel='preload'")) {
    extractedUtilities.push('LCP Optimization: preload');
  }
  if (lower.includes('fetchpriority="high"') || lower.includes('fetchpriority')) {
    extractedUtilities.push('FetchPriority Tuning');
  }
  if (lower.includes('loading="lazy"')) {
    extractedUtilities.push('Native Lazy Loading');
  }
  if (lower.includes('property="og:title"') || lower.includes("property='og:title'")) {
    extractedUtilities.push('OpenGraph Social Graph');
  }
  if (lower.includes('manifest.json') || lower.includes('webmanifest')) {
    extractedUtilities.push('PWA WebManifest');
  }
  if (lower.includes('parcel') || lower.includes('juros') || lower.includes('checkout')) {
    extractedUtilities.push('Fluxo de Checkout / Parcelamento');
  }
  if (securityHeadersPresent.length >= 2) {
    extractedUtilities.push(`Hardening HTTP (${securityHeadersPresent.slice(0, 3).join(' + ')})`);
  }

  return {
    schemaTypes: Array.from(new Set(schemaTypes)),
    securityHeadersPresent,
    extractedUtilities: Array.from(new Set(extractedUtilities)),
    jsonLdPreview,
  };
}

function buildDomainInsights(target, audit) {
  const strengths = [];
  const gaps = [];
  const patternsToAbsorb = [];

  if (audit.isHttps) strengths.push('Conexão HTTPS/TLS ativa.');
  else gaps.push('Ausência de HTTPS: risco crítico de segurança e penalização no Google.');

  if (audit.responseTimeMs < 800) {
    strengths.push(`Excelente tempo de resposta (${audit.responseTimeMs}ms).`);
  } else if (audit.responseTimeMs > 2200) {
    gaps.push(`Latência elevada (${audit.responseTimeMs}ms): oportunidade de migração para React 19 + Vite/Edge.`);
  }

  if (audit.hasWhatsAppLink) {
    strengths.push('Canal de conversão rápida via WhatsApp detectado no DOM.');
  } else {
    gaps.push('Sem botão direto de WhatsApp (`wa.me`): perda de conversão imediata no mobile.');
  }

  if (audit.hasPixMention) {
    strengths.push('Destaque para pagamento instantâneo via PIX.');
  } else if (target.segment.includes('E-commerce') || target.segment.includes('Supply')) {
    gaps.push('Pouco destaque para PIX com desconto automático na vitrine inicial.');
  }

  if (audit.hasLgpdBanner) {
    strengths.push('Conformidade com aviso de privacidade/cookies (LGPD).');
  } else {
    gaps.push('Aviso de cookies/LGPD não detectado no HTML inicial.');
  }

  if (audit.hasCnpjInFooter) {
    strengths.push('Identificação empresarial (CNPJ) localizada no corpo da página (Decreto 7.962/2013).');
  } else {
    gaps.push('CNPJ não visível em texto plano no HTML inicial (verificar Decreto do E-commerce).');
  }

  if (audit.techStack.includes('jQuery') || audit.techStack.includes('Bootstrap')) {
    gaps.push('Uso de bibliotecas legadas (jQuery/Bootstrap): oportunidade para modernização Dark Editorial Tailwind v4.');
  }

  // Padrões específicos do segmento para alimentar a Rede Neural MinhaIA
  if (target.segment.includes('Tattoo')) {
    patternsToAbsorb.push(
      'Filtro de homologação ANVISA visível por item (registro MS no card e modal técnico).',
      'Separação entre vitrine institucional aberta (SEO Local) e tabela B2B restrita para profissionais.'
    );
  } else if (target.segment.includes('Corridas')) {
    patternsToAbsorb.push(
      'Virada automática de lotes por data/quantidade e compra em grupo para assessorias esportivas.',
      'Check-in de retirada de kit via QR Code mobile e escolha obrigatória de tamanho de camiseta.'
    );
  } else if (target.segment.includes('Relojoaria') || target.segment.includes('Joalheria')) {
    patternsToAbsorb.push(
      'Selo de certificação técnica (Swiss Made / Revisão Calibre) + garantia documental vinculada ao número de série.',
      'Envio com seguro averbado (Melhor Envio / Sedex Segurado) e checkout PIX com polling em tempo real.'
    );
  } else if (target.segment.includes('Moodle') || target.segment.includes('Educação')) {
    patternsToAbsorb.push(
      'Trilhas modulares de microlearning (vídeos curtos Full HD + banco de questões GIFT + guia rápido de bolso).'
    );
  } else if (target.segment.includes('SaaS') || target.segment.includes('Backends')) {
    patternsToAbsorb.push(
      'Serviço PIX Asaas com polling a cada 4s, emissão automática de DANFE via Bling ERP e interceptores Axios 401/422.'
    );
  } else {
    patternsToAbsorb.push(
      'Arquitetura desacoplada com Observable Services, ErrorBoundary global e Cockpit Administrativo.'
    );
  }

  return { strengths, gaps, patternsToAbsorb };
}

function buildMultiperspectiveViews(target, audit, aiText, providerName) {
  const isLuxury =
    target.segment.includes('Relojoaria') ||
    target.segment.includes('Joalheria') ||
    target.segment.includes('Luxury');
  const isTattoo =
    target.segment.includes('Tattoo') || target.segment.includes('Biossegurança');
  const isSports =
    target.segment.includes('Corridas') ||
    target.segment.includes('Competições') ||
    target.segment.includes('Esportivas');
  const isSaas =
    target.segment.includes('SaaS') ||
    target.segment.includes('Backends') ||
    target.segment.includes('ERP');

  // 1. Visão Engenharia & Arquitetura
  let engineering = `Resposta em ${audit.responseTimeMs}ms via stack [${audit.techStack.join(', ')}]. `;
  if (audit.responseTimeMs > 1800) {
    engineering += `Latência elevada (${audit.responseTimeMs}ms) em stack tradicional. Migração para React 19 + Vite + Observable Services em cache local (padrão Datechnologia) reduz o TTFB para <600ms e zera dependências de banco pesado no primeiro render.`;
  } else {
    engineering += `Latência controlada. Aplicação do padrão Observable Services (Pub/Sub) e ErrorBoundary global em src/main.tsx garante blindagem completa contra white screens.`;
  }

  // 2. Visão Comercial & Conversão
  let commercial = '';
  if (isLuxury) {
    commercial = `Ticket elevado exige canal consultivo no WhatsApp e destaque para PIX com 5% a 10% de desconto à vista. Proposta comercial estruturada em módulos claros com prazo garantido de 7 a 10 dias úteis e 5 dias corridos de homologação.`;
  } else if (isTattoo) {
    commercial = `Distribuição B2B: catálogo com proteção noindex para preservar a tabela de profissionais e compras em escala com frete unificado e fechamento assistido.`;
  } else if (isSports) {
    commercial = `Conversão guiada por lotes promocionais regressivos, compras em grupo para assessorias esportivas e confirmação instantânea de inscrição via PIX com QR Code dinâmico.`;
  } else if (isSaas) {
    commercial = `Previsibilidade de receita: cobrança automatizada via Asaas (PIX/Boleto/Cartão), emissão de DANFE e controle de inadimplência no Cockpit.`;
  } else {
    commercial = `Funil com proposta Datechnologia: escopo fechado, entrada de 50% + 50% na homologação e suporte a PIX com desconto imediato.`;
  }

  // 3. Visão Jurídica, LGPD, ANVISA & Resguardo
  let compliance = '';
  if (audit.hasLgpdBanner) {
    compliance += `Consentimento LGPD ativo no DOM. `;
  } else {
    compliance += `Atenção: Adicionar CookieBanner LGPD essencial no rodapé (Lei nº 13.709/2018). `;
  }
  if (audit.hasCnpjInFooter) {
    compliance += `Identificação empresarial atende ao Decreto do E-commerce (Decreto nº 7.962/2013). `;
  } else {
    compliance += `Exigência legal: exibir CNPJ, razão social e canais oficiais visíveis no rodapé. `;
  }
  if (isTattoo) {
    compliance += `Obrigatoriedade de registro ANVISA/MS para cada pigmento e laudo de esterilização de cartuchos descartáveis. `;
  } else if (isLuxury) {
    compliance += `Certificado documental de autenticidade (Swiss Made/COSC) e apólice de carga averbada (Melhor Envio com seguro). `;
  }
  compliance += `Aplicação mandante do Termo de Resguardo de Prazos Datechnologia (Cláusula 3: pausa automática de cronograma em caso de atraso de acessos do cliente em 24-48h úteis).`;

  // 4. Visão UX, Branding & Design Editorial
  let uxBranding = '';
  if (isLuxury || isTattoo) {
    uxBranding = `Direção visual Dark Luxury Realism: fundo Obsidian (#08090c), superfícies elevadas #0e1017 e acento Royal Gold (#c59b27). Tipografia Cinzel uppercase com tracking 0.15em para títulos nobres e Plus Jakarta Sans para corpo. Proibição irrevogável de vícios de IA (zero estrelinhas Sparkles ou pílulas neon genéricas).`;
  } else if (isSports) {
    uxBranding = `Layout atlético e responsivo, dados numéricos e distâncias em font-mono, Header Smart Scroll (oculta na rolagem para baixo e revela ao subir) e botões rápidos de inscrição com id/data-ref.`;
  } else {
    uxBranding = `Cockpit administrativo de alta densidade, tabelas com no máximo 2 ações visíveis por linha e secundárias em menu MoreHorizontal (···), paleta sóbria com indicadores funcionais.`;
  }

  return { engineering, commercial, compliance, uxBranding };
}

export async function callAiProvider(
  aiConfig,
  promptText,
  overrideProviderId = null,
  overrideModel = null
) {
  const activeId = overrideProviderId || aiConfig.activeProviderId || 'gemini';
  const provider = (aiConfig.providers || []).find((p) => p.id === activeId);
  if (!provider) {
    return { usedAi: false, providerName: 'Motor Heurístico Datechnologia', text: null };
  }

  const chosenModel = overrideModel || provider.model;

  try {
    // 1. Google Gemini API
    if (provider.id === 'gemini') {
      const apiKey = (provider.apiKey || process.env.GEMINI_API_KEY || '').trim();
      if (!apiKey) {
        return {
          usedAi: false,
          providerName: `Gemini (${aiConfig.googleAccount?.email || 'davimarcal200@gmail.com'} · Motor Heurístico Local)`,
          text: null,
        };
      }
      const url = `${provider.baseUrl.replace(/\/$/, '')}/models/${chosenModel}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 900 },
        }),
        signal: AbortSignal.timeout(18000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
      return { usedAi: Boolean(text), providerName: `Google Gemini (${chosenModel})`, text };
    }

    // 2. Anthropic Claude API
    if (provider.id === 'anthropic') {
      const apiKey = (provider.apiKey || '').trim();
      if (!apiKey) return { usedAi: false, providerName: provider.name, text: null };
      const res = await fetch(`${provider.baseUrl.replace(/\/$/, '')}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: chosenModel,
          max_tokens: 900,
          messages: [{ role: 'user', content: promptText }],
        }),
        signal: AbortSignal.timeout(18000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = data?.content?.[0]?.text || null;
      return { usedAi: Boolean(text), providerName: `${provider.name} (${chosenModel})`, text };
    }

    // 3. Ollama Local (API nativa /api/chat com controle de contexto e keep_alive)
    if (provider.id === 'ollama') {
      const runtime = await inspectOllamaRuntime(provider.baseUrl);
      if (!runtime.running) {
        throw new Error('Ollama daemon offline na porta 11434');
      }
      const modelToRun =
        runtime.models.includes(chosenModel) ? chosenModel : runtime.recommendedModel;

      const res = await fetch(`${runtime.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelToRun,
          stream: false,
          keep_alive: '10m',
          options: {
            temperature: 0.25,
            num_ctx: 4096,
            num_predict: 900,
          },
          messages: [
            {
              role: 'system',
              content:
                'Você é o Agente Engenheiro e Estrategista Sênior da Datechnologia. Seja técnico, preciso e conciso em português do Brasil.',
            },
            { role: 'user', content: promptText },
          ],
        }),
        signal: AbortSignal.timeout(90000),
      });
      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
      const data = await res.json();
      const text = data?.message?.content || null;
      return {
        usedAi: Boolean(text),
        providerName: `Ollama Local (${modelToRun})`,
        text,
      };
    }

    // 4. OpenAI / Groq / OpenRouter (OpenAI-compatible Chat Completions)
    const apiKey = (provider.apiKey || '').trim();
    if (!apiKey) {
      return { usedAi: false, providerName: provider.name, text: null };
    }
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };

    const res = await fetch(`${provider.baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: chosenModel,
        messages: [
          {
            role: 'system',
            content:
              'Você é o Agente Estrategista da Datechnologia. Analise tecnicamente, comercialmente, juridicamente e visualmente o negócio sob as 4 lentes da Datechnologia.',
          },
          { role: 'user', content: promptText },
        ],
        temperature: 0.3,
        max_tokens: 900,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || null;
    return { usedAi: Boolean(text), providerName: `${provider.name} (${chosenModel})`, text };
  } catch (err) {
    return {
      usedAi: false,
      providerName: `${provider.name} (Fallback Heurístico)`,
      error: err instanceof Error ? err.message : 'Erro na chamada de IA',
      text: null,
    };
  }
}

export async function inspectSingleTarget(target, aiConfig, specificProviderId = null) {
  const started = Date.now();
  let httpStatus = 0;
  let html = '';
  let headersObj = {};
  let fetchError = null;

  try {
    const res = await fetch(target.url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(9000),
    });
    httpStatus = res.status;
    res.headers.forEach((v, k) => {
      headersObj[k.toLowerCase()] = v;
    });
    html = await res.text();
  } catch (err) {
    fetchError = err instanceof Error ? err.message : 'Timeout ou host inacessível';
  }

  const responseTimeMs = Date.now() - started;
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch
    ? titleMatch[1].replace(/\s+/g, ' ').trim().slice(0, 140)
    : target.name;

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const metaDescription = descMatch ? descMatch[1].trim().slice(0, 220) : '';

  const robotsMatch = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  const robotsDirective = robotsMatch ? robotsMatch[1].trim() : 'index, follow (padrão)';

  const lower = html.toLowerCase();
  const isHttps = target.url.startsWith('https://');
  const hasWhatsAppLink =
    lower.includes('wa.me/') ||
    lower.includes('api.whatsapp.com') ||
    lower.includes('whatsapp');
  const hasPixMention = lower.includes('pix');
  const hasLgpdBanner =
    lower.includes('lgpd') ||
    lower.includes('cookie') ||
    lower.includes('política de privacidade') ||
    lower.includes('politica de privacidade');
  const hasCnpjInFooter =
    /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/.test(html) || lower.includes('cnpj');

  const techStack = extractTechStack(html, headersObj);
  const deepArtifacts = extractDeepWebArtifacts(html, headersObj);

  // Cálculo de Score (0 a 100)
  let score = 50;
  if (httpStatus >= 200 && httpStatus < 400) score += 15;
  else score -= 20;
  if (isHttps) score += 10;
  if (responseTimeMs < 900) score += 8;
  if (hasWhatsAppLink) score += 4;
  if (hasPixMention) score += 4;
  if (hasLgpdBanner) score += 3;
  if (hasCnpjInFooter) score += 3;
  if (deepArtifacts.schemaTypes.length > 0) score += 3;
  if (deepArtifacts.securityHeadersPresent.length >= 2) score += 3;
  score = Math.max(15, Math.min(99, score));

  const audit = {
    httpStatus,
    responseTimeMs,
    isHttps,
    pageTitle,
    metaDescription,
    robotsDirective,
    hasWhatsAppLink,
    hasPixMention,
    hasLgpdBanner,
    hasCnpjInFooter,
    techStack,
    schemaTypes: deepArtifacts.schemaTypes,
    securityHeadersPresent: deepArtifacts.securityHeadersPresent,
    extractedUtilities: deepArtifacts.extractedUtilities,
    jsonLdPreview: deepArtifacts.jsonLdPreview,
    fetchError,
  };

  const insights = buildDomainInsights(target, audit);

  const aiPrompt = `Analise o alvo "${target.name}" (${target.url}) do segmento "${target.segment}".
Status HTTP: ${httpStatus || 'Offline/Bloqueado'}, Latência: ${responseTimeMs}ms, Stack: ${techStack.join(', ')}.
Título: ${pageTitle}.
Pontos fortes: ${insights.strengths.join('; ')}.
Gargalos: ${insights.gaps.join('; ')}.
Gere um diagnóstico executivo curto (3 frases) sobre o que a Datechnologia pode absorver de padrão ou propor comercialmente.`;

  const aiResult = await callAiProvider(aiConfig, aiPrompt, specificProviderId);

  const views = buildMultiperspectiveViews(target, audit, aiResult.text, aiResult.providerName);

  const executiveSummary =
    aiResult.text ||
    `[${aiResult.providerName}] Alvo "${target.name}" (${target.segment}) respondeu em ${responseTimeMs}ms com stack [${techStack.join(', ')}]. ${
      insights.patternsToAbsorb[0] || ''
    } ${
      insights.gaps.length > 0
        ? `Oportunidade detectada: ${insights.gaps[0]}`
        : 'Conformidade técnica e legal sólida.'
    }`;

  return {
    id: `rep-${target.id}`,
    targetId: target.id,
    targetName: target.name,
    targetUrl: target.url,
    segment: target.segment,
    role: target.role,
    scannedAt: new Date().toISOString(),
    score,
    providerUsed: aiResult.providerName,
    audit,
    insights,
    views,
    aiAnalysis: {
      usedAi: aiResult.usedAi,
      providerName: aiResult.providerName,
      summary: executiveSummary,
    },
  };
}

function syncDiscoveredNeuronsFromReports(state) {
  const neurons = [];

  for (const rep of state.reports || []) {
    const connectTo = [];
    if (rep.segment.includes('Relojoaria')) connectTo.push('proj-iv-relojoaria', 'int-asaas-pix');
    else if (rep.segment.includes('Tattoo')) connectTo.push('proj-royal-tattoo', 'comp-smart-header');
    else if (rep.segment.includes('Corridas')) connectTo.push('proj-gorunn-gestao', 'proj-gorunn-web');
    else if (rep.segment.includes('Moodle') || rep.segment.includes('Educação'))
      connectTo.push('proj-moodle-cco', 'proj-moodle-copasa');
    else connectTo.push('arch-observable-services', 'proj-datechnologia');

    neurons.push({
      id: `scout-node-${rep.targetId}`,
      label: `Averiguação: ${rep.targetName}`,
      category: rep.role === 'own_system' ? 'project' : 'governance',
      subtitle: `${rep.segment} · Score ${rep.score}/100 · ${rep.audit.responseTimeMs}ms`,
      description: `${rep.aiAnalysis.summary} Padrões extraídos: ${rep.insights.patternsToAbsorb.join(' | ')}`,
      weight: Math.max(6, Math.min(10, Math.round(rep.score / 10))),
      tags: [...rep.audit.techStack.slice(0, 3), `Score ${rep.score}`, rep.segment.split(' ')[0]],
      sourcePaths: [rep.targetUrl],
      connectTo,
      scannedAt: rep.scannedAt,
    });
  }

  const preservedNonScout = (state.discoveredNeurons || []).filter(
    (n) => !String(n.id).startsWith('scout-node-')
  );
  state.discoveredNeurons = [...neurons, ...preservedNonScout].slice(0, 150);
}

async function runWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
  return results;
}

export async function runFullScoutCycle(
  reason = 'manual',
  specificProviderId = null,
  options = {}
) {
  const state = loadScoutState();
  if (state.scheduler.isRunning) {
    return state;
  }

  state.scheduler.isRunning = true;
  appendLog(
    state,
    'info',
    `Iniciando ciclo de averiguação (${reason}${specificProviderId ? ` via ${specificProviderId}` : ''}) em ${state.targets.length} alvos...`
  );
  saveScoutState(state);

  try {
    const providerForTargets = options?.skipAiPerTarget ? null : specificProviderId;
    const reports = await runWithConcurrency(state.targets, 4, (target) =>
      inspectSingleTarget(target, state.aiConfig, providerForTargets)
    );

    const updated = loadScoutState();
    updated.reports = reports;
    updated.scheduler.isRunning = false;
    updated.scheduler.lastRunAt = new Date().toISOString();
    updated.scheduler.lastProviderUsed =
      specificProviderId || updated.aiConfig?.activeProviderId || 'gemini';
    updated.scheduler.totalScansCompleted = (updated.scheduler.totalScansCompleted || 0) + 1;
    updated.scheduler.nextRunAt = new Date(
      Date.now() + (updated.scheduler.intervalMinutes || 60) * 60 * 1000
    ).toISOString();

    syncDiscoveredNeuronsFromReports(updated);
    appendLog(
      updated,
      'success',
      `Ciclo concluído (${reason}): ${reports.length} negócios/sistemas averiguados sob 4 visões especializadas e sincronizados ao Córtex Neural.`
    );
    saveScoutState(updated);
    return updated;
  } catch (err) {
    const recovered = loadScoutState();
    recovered.scheduler.isRunning = false;
    appendLog(
      recovered,
      'error',
      `Erro no ciclo de averiguação: ${err instanceof Error ? err.message : 'erro inesperado'}`
    );
    saveScoutState(recovered);
    return recovered;
  }
}

export async function inspectAndSaveSingleTarget(targetId, specificProviderId = null) {
  const state = loadScoutState();
  const target = state.targets.find((t) => t.id === targetId);
  if (!target) {
    throw new Error('Alvo não encontrado.');
  }

  const report = await inspectSingleTarget(target, state.aiConfig, specificProviderId);
  const existingIdx = (state.reports || []).findIndex((r) => r.targetId === targetId);
  if (existingIdx >= 0) {
    state.reports[existingIdx] = report;
  } else {
    state.reports.unshift(report);
  }

  state.scheduler.lastProviderUsed = specificProviderId || state.aiConfig?.activeProvider || 'gemini';
  syncDiscoveredNeuronsFromReports(state);
  appendLog(
    state,
    'success',
    `Averiguação individual concluída: ${target.name} (${report.audit.responseTimeMs}ms, Score ${report.score}/100${specificProviderId ? ` via ${specificProviderId}` : ''}).`
  );
  saveScoutState(state);
  return { report, state };
}

let backgroundTimer = null;

export function startBackgroundScoutScheduler() {
  if (backgroundTimer) clearInterval(backgroundTimer);

  backgroundTimer = setInterval(async () => {
    try {
      const state = loadScoutState();
      if (state.scheduler.enabled && !state.scheduler.isRunning) {
        const nextMs = state.scheduler.nextRunAt ? new Date(state.scheduler.nextRunAt).getTime() : 0;
        if (Date.now() >= nextMs) {
          await runFullScoutCycle('agendador-automatico');
        }
      }

      const fresh = loadScoutState();
      if (fresh.mining?.enabled && !fresh.mining.isMiningNow) {
        const nextMineMs = fresh.mining.nextCycleAt ? new Date(fresh.mining.nextCycleAt).getTime() : 0;
        if (Date.now() >= nextMineMs) {
          await runSingleMiningStep('mineracao-continua-background');
        }
      }
    } catch (err) {
      console.error('[Scout Scheduler Erro]:', err);
    }
  }, 15 * 1000);
}

// === MOTOR DE AUTO-EVOLUÇÃO & PESQUISA ATIVA NA INTERNET ===

export async function fetchWebKnowledge(topic, page = 1) {
  const query = (topic || 'web engineering patterns e-commerce').trim();
  const safePage = Math.max(1, Number(page) || 1);
  const results = [];

  // 1. Pesquisa em Hacker News Stories (Algolia Search API pública)
  try {
    const hnUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=5&page=${safePage - 1}`;
    const res = await fetch(hnUrl, {
      signal: AbortSignal.timeout(5500),
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      for (const hit of data.hits || []) {
        if (hit.title && (hit.url || hit.story_text)) {
          results.push({
            title: hit.title,
            url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
            snippet: hit.story_text ? hit.story_text.slice(0, 240) : `HackerNews discussion: ${hit.title} (${hit.points || 0} points, ${hit.num_comments || 0} comments).`,
            source: 'HackerNews Community',
          });
        }
      }
    }
  } catch {
    // continua para a próxima fonte
  }

  // 2. Pesquisa em Repositórios do GitHub (GitHub Search API pública)
  try {
    const ghUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=5&page=${safePage}`;
    const res = await fetch(ghUrl, {
      signal: AbortSignal.timeout(5500),
      headers: {
        'User-Agent': 'MinhaIA-AutonomousAgent/1.0',
        Accept: 'application/vnd.github.v3+json',
      },
    });
    if (res.ok) {
      const data = await res.json();
      for (const repo of data.items || []) {
        results.push({
          title: repo.full_name,
          url: repo.html_url,
          snippet: `${repo.description || 'Repositório de engenharia'} (⭐ ${repo.stargazers_count} stars, stack: ${repo.language || 'TypeScript'})`,
          source: 'GitHub Open Source',
          stars: repo.stargazers_count || 0,
          language: repo.language || 'TypeScript',
        });
      }
    }
  } catch {
    // continua
  }

  // 3. Pesquisa em Artigos Técnicos no Dev.to (Public Articles API)
  try {
    const tagCandidate = query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .find((w) => ['typescript', 'react', 'javascript', 'architecture', 'ecommerce', 'security', 'ai', 'node', 'nextjs', 'tailwind', 'webdev'].includes(w)) || 'webdev';
    const devUrl = `https://dev.to/api/articles?tag=${encodeURIComponent(tagCandidate)}&top=30&per_page=4&page=${safePage}`;
    const res = await fetch(devUrl, {
      signal: AbortSignal.timeout(6000),
      headers: { Accept: 'application/json', 'User-Agent': 'MinhaIA-AutonomousAgent/1.0' },
    });
    if (res.ok) {
      const articles = await res.json();
      for (const art of articles || []) {
        if (art.title && art.url) {
          results.push({
            title: art.title,
            url: art.url,
            snippet: `${art.description || art.title} (${art.public_reactions_count || 0} reações · tags: ${(art.tag_list || []).slice(0, 3).join(', ')})`,
            source: 'Dev.to Engineering',
          });
        }
      }
    }
  } catch {
    // continua
  }

  // 3. Fallback Curado de Padrões Reais de Mercado caso APIs externas sofram throttling
  if (results.length === 0) {
    results.push(
      {
        title: 'Anthropic Context Engineering & AGENTS.md Guidelines',
        url: 'https://github.com/anthropics/anthropic-cookbook',
        snippet: 'Padrão ouro de engenharia de contexto para LLMs: comandos executáveis primeiro, orçamento menor que 150 linhas e fronteiras estritas Always/Ask/Never.',
        source: 'Anthropic Engineering',
      },
      {
        title: 'Awesome Cursor Rules & Modular .mdc Files',
        url: 'https://github.com/awesome-cursorrules',
        snippet: 'Carregamento condicional de regras por globs de arquivos, evitando poluição de tokens e prevenindo context drift em sistemas complexos.',
        source: 'Cursor Rules Community',
      },
      {
        title: 'Asaas PIX Webhook Idempotency & Polling Fallback',
        url: 'https://docs.asaas.com',
        snippet: 'Fluxo resiliente de pagamentos PIX: checagem periódica a cada 4 segundos com garantia de idempotência no banco de dados e contingência sandbox.',
        source: 'Asaas Financial Engineering',
      },
      {
        title: 'Dark Luxury Editorial Design System Guidelines',
        url: 'https://datechnologia.com',
        snippet: 'Fundo Obsidian #08090c, hairline dividers 1px, acento Royal Gold #c59b27, tipografia Cinzel/Plus Jakarta Sans e banimento de ícones de estrelinhas/sparkles.',
        source: 'Datechnologia Design System',
      }
    );
  }

  return results;
}

export async function synthesizeSolutionsFromWeb(
  topic,
  webItems,
  aiConfig,
  specificProviderId = null,
  preferredKind = null,
  overrideModel = null
) {
  const contextSummary = webItems
    .slice(0, 6)
    .map((w, idx) => `[Fonte ${idx + 1}] "${w.title}" (${w.source}): ${w.snippet} | Link: ${w.url}`)
    .join('\n');

  const prompt = `Você é o Agente de Auto-Evolução e Pesquisa Global da Datechnologia.
Tema pesquisado na internet: "${topic}"

Fontes reais encontradas na web (GitHub, Dev.to, HackerNews, Lojas):
${contextSummary}

Com base nessas fontes reais da internet, extraia 2 a 3 artefatos práticos (utilidades de código, esquemas de dados/fluxo, princípios de programação ou padrões de lojas/sistemas).
Responda EXCLUSIVAMENTE em formato JSON (um array de objetos válido), sem blocos de texto adicionais:
[
  {
    "title": "Título conciso da utilidade, esquema, princípio ou padrão",
    "kind": "utility" | "schema" | "principle" | "store_pattern" | "ai_rule",
    "category": "architecture" | "ai_prompts" | "commercial" | "ux_dark" | "security",
    "sourceTitle": "Nome exato da fonte ou repositório encontrado acima",
    "sourceUrl": "URL exata da fonte acima",
    "problemSolved": "Qual gargalo ou limitação técnica/comercial resolve",
    "solutionDraft": "Explicação prática de implementação ou princípio aplicado",
    "actionableSnippet": "// Código TypeScript, JSON-LD Schema, regra .mdc ou blueprint prático",
    "snippetLanguage": "typescript" | "markdown" | "css" | "json",
    "applicableSegments": ["E-commerce & Lojas", "Sistemas SaaS", "Arquitetura Base"],
    "relevanceScore": 95
  }
]`;

  const aiResult = await callAiProvider(aiConfig, prompt, specificProviderId, overrideModel);
  let parsed = null;

  if (aiResult.text) {
    try {
      const jsonMatch = aiResult.text.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      }
    } catch {
      // fallback caso o parse json falhe
    }
  }

  // Fallback estruturado usando os dados reais retornados da Web (GitHub, Dev.to, HN)
  if (!Array.isArray(parsed) || parsed.length === 0) {
    const ghItem = webItems.find((w) => w.source === 'GitHub Open Source') || webItems[0];
    const artItem = webItems.find((w) => w.source !== 'GitHub Open Source') || webItems[1] || ghItem;

    const kindResolved =
      preferredKind ||
      (/schema|json-ld|banco|fluxo|webhook/i.test(topic)
        ? 'schema'
        : /princ[ií]pio|solid|clean|pattern|arquitetura/i.test(topic)
          ? 'principle'
          : /loja|store|ecommerce|checkout|convers/i.test(topic)
            ? 'store_pattern'
            : /prompt|agents|cursor|ia|llm/i.test(topic)
              ? 'ai_rule'
              : 'utility');

    const snippetByKind = {
      utility: {
        lang: 'typescript',
        code: `// Utilidade extraída para fetch resiliente com Retry & Timeout\nexport async function fetchWithRetry<T>(url: string, retries = 2, timeoutMs = 6000): Promise<T> {\n  for (let attempt = 0; attempt <= retries; attempt++) {\n    try {\n      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });\n      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n      return (await res.json()) as T;\n    } catch (err) {\n      if (attempt === retries) throw err;\n      await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));\n    }\n  }\n  throw new Error('Falha após retentativas');\n}`,
        problem: 'Chamadas HTTP sem timeout nem retry travam a interface ou perdem webhooks em redes instáveis.',
        draft: `Padrão absorvido de ${ghItem?.title || 'comunidade open-source'}: encapsular comunicação externa com AbortSignal.timeout e backoff exponencial leve.`,
      },
      schema: {
        lang: 'json',
        code: `{\n  "@context": "https://schema.org",\n  "@type": "Product",\n  "name": "Produto Referência",\n  "offers": {\n    "@type": "Offer",\n    "priceCurrency": "BRL",\n    "price": "1990.00",\n    "availability": "https://schema.org/InStock"\n  }\n}`,
        problem: 'Lojas sem Schema.org JSON-LD estruturado perdem Rich Snippets no Google Shopping e indexação semântica.',
        draft: `Esquema padrão extraído de grandes varejistas (${artItem?.title || 'Shopify/VTEX'}): injetar JSON-LD Product + Offer dinâmico no head de cada página de produto.`,
      },
      principle: {
        lang: 'typescript',
        code: `// Princípio: Inversão de Dependência + Early Return + Observable Store\nexport interface PaymentGateway {\n  createPixCharge(orderId: string, amountCents: number): Promise<{ qrCode: string; txId: string }>;\n}\n\nexport async function processCheckout(gateway: PaymentGateway, orderId: string, amount: number) {\n  if (amount <= 0) throw new Error('Valor inválido para checkout.'); // Early Return\n  return gateway.createPixCharge(orderId, amount);\n}`,
        problem: 'Acoplamento direto da UI com SDKs de pagamento dificulta trocar de gateway (Asaas/Stripe) e quebra testes.',
        draft: `Aplicação de Clean Architecture & SOLID (${ghItem?.title || 'engenharia de software'}): UI e regras de negócio dependem apenas da interface abstrata do gateway.`,
      },
      store_pattern: {
        lang: 'typescript',
        code: `// Padrão de Loja de Alta Conversão: Preload LCP + PIX Polling Idempotente\nexport function usePixStatusPolling(txId: string | null, onPaid: () => void) {\n  // Poll a cada 4000ms apenas enquanto modal PIX estiver visível (evita sobrecarga)\n  // Limpa intervalo imediatamente no unmount ou após confirmação.\n}`,
        problem: 'Lojas lentas ou sem confirmação em tempo real do PIX perdem vendas por abandono no checkout mobile.',
        draft: `Observado em ${artItem?.title || 'lojas líderes'}: combinar pré-carregamento da imagem principal (fetchpriority="high") com confirmação automática de pagamento.`,
      },
      ai_rule: {
        lang: 'markdown',
        code: `---\ndescription: Context Engineering & Boundaries\nglobs: "src/**/*.{ts,tsx}"\nalwaysApply: false\n---\n- ALWAYS: Tipagem estrita (tsc --noEmit 0 erros), Observable Services e Toast imperativo.\n- NEVER: Usar alert(), confirm() ou poluir UI com ícones Sparkles.`,
        problem: 'Prompts longos causam context drift e fazem agentes gerarem código fora dos padrões consolidados.',
        draft: `Baseado em ${ghItem?.title || 'regras modulares .mdc'}: carregar regras sob demanda por glob de arquivos.`,
      },
    };

    const chosen = snippetByKind[kindResolved] || snippetByKind.utility;
    parsed = [];

    if (ghItem) {
      parsed.push({
        title: `${ghItem.title} — Referência Extraída (${topic.split(',')[0].trim()})`,
        kind: kindResolved,
        category: kindResolved === 'ai_rule' ? 'ai_prompts' : kindResolved === 'store_pattern' ? 'commercial' : 'architecture',
        sourceTitle: `${ghItem.title} (${ghItem.source})`,
        sourceUrl: ghItem.url,
        problemSolved: chosen.problem,
        solutionDraft: `${ghItem.snippet}. ${chosen.draft}`,
        actionableSnippet: chosen.code,
        snippetLanguage: chosen.lang,
        applicableSegments: ['E-commerce & Lojas', 'Sistemas SaaS', 'Arquitetura Base'],
        relevanceScore: 95,
      });
    }

    if (artItem && artItem.url !== ghItem?.url) {
      parsed.push({
        title: `${artItem.title.slice(0, 68)}`,
        kind: kindResolved === 'utility' ? 'principle' : kindResolved,
        category: 'architecture',
        sourceTitle: `${artItem.source}`,
        sourceUrl: artItem.url,
        problemSolved: `Lacuna de padronização ou performance identificada em: ${artItem.title}`,
        solutionDraft: `${artItem.snippet}`,
        actionableSnippet: snippetByKind.principle.code,
        snippetLanguage: 'typescript',
        applicableSegments: ['Projetos Web', 'Engenharia de Software'],
        relevanceScore: 91,
      });
    }
  }

  const validKinds = ['utility', 'schema', 'principle', 'store_pattern', 'ai_rule'];
  const solutions = parsed.map((item, idx) => ({
    id: `sol-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
    title: item.title || `Solução de ${topic}`,
    kind: validKinds.includes(item.kind) ? item.kind : preferredKind || 'utility',
    category: ['architecture', 'ai_prompts', 'commercial', 'ux_dark', 'security'].includes(item.category)
      ? item.category
      : 'architecture',
    sourceTitle: item.sourceTitle || 'Web Research',
    sourceUrl: item.sourceUrl || 'https://news.ycombinator.com',
    problemSolved: item.problemSolved || 'Melhoria de arquitetura e processos do agente.',
    solutionDraft: item.solutionDraft || 'Implementação recomendada para o ecossistema.',
    actionableSnippet: item.actionableSnippet || '// Solução pronta para integração',
    snippetLanguage: item.snippetLanguage || 'typescript',
    applicableSegments: Array.isArray(item.applicableSegments) ? item.applicableSegments : ['Geral'],
    relevanceScore: typeof item.relevanceScore === 'number' ? Math.min(99, Math.max(70, item.relevanceScore)) : 92,
    discoveredAt: new Date().toISOString(),
    providerUsed: aiResult.providerName,
    incorporatedIntoCortex: false,
  }));

  return solutions;
}

function mergeSolutionsIntoState(state, solutions) {
  state.selfEvolution = state.selfEvolution || {
    autoResearchEnabled: true,
    lastResearchAt: null,
    totalSolutionsLearned: 0,
    activeTopic: 'Varredura Global da Internet',
    globalScanCursor: 0,
    learnedSolutions: [],
  };

  const existingKeys = new Set(
    (state.selfEvolution.learnedSolutions || []).map(
      (s) => `${String(s.sourceUrl || '').trim().toLowerCase()}::${String(s.title || '').trim().toLowerCase()}`
    )
  );
  const fresh = [];
  for (const s of solutions) {
    const key = `${String(s.sourceUrl || '').trim().toLowerCase()}::${String(s.title || '').trim().toLowerCase()}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      fresh.push(s);
    }
  }

  state.selfEvolution.lastResearchAt = new Date().toISOString();
  state.selfEvolution.learnedSolutions = [...fresh, ...(state.selfEvolution.learnedSolutions || [])].slice(0, 150);
  state.selfEvolution.totalSolutionsLearned = state.selfEvolution.learnedSolutions.length;

  const currentNeurons = state.discoveredNeurons || [];
  for (const sol of fresh) {
    const neuronId = `neuron-${sol.id}`;
    if (!currentNeurons.some((n) => n.id === neuronId)) {
      currentNeurons.unshift({
        id: neuronId,
        label: sol.title,
        category: sol.category === 'ai_prompts' || sol.category === 'security' ? 'governance' : 'architecture',
        subtitle: `${(sol.kind || 'utility').toUpperCase()} · Score ${sol.relevanceScore}/100 · ${sol.sourceTitle}`,
        description: `Gargalo: ${sol.problemSolved} | Solução: ${sol.solutionDraft}`,
        weight: Math.round(sol.relevanceScore / 10),
        tags: [sol.kind || 'utility', sol.category, 'Web Research', ...sol.applicableSegments.slice(0, 1)],
        sourcePaths: [sol.sourceUrl],
        codeSnippet: sol.actionableSnippet,
        snippetLanguage: sol.snippetLanguage,
        connectTo: ['gov-agents-arquitetura', 'arch-observable-services', 'proj-iv-relojoaria'],
        scannedAt: sol.discoveredAt,
      });
    }
  }
  state.discoveredNeurons = currentNeurons.slice(0, 180);
  return fresh;
}

export async function runAutoResearchCycle(topic = null, specificProviderId = null) {
  const state = loadScoutState();
  const searchTopic = (topic || state.selfEvolution?.activeTopic || 'Padrões de Engenharia Web, IA & E-commerce 2026').trim();

  appendLog(
    state,
    'info',
    `Pesquisando na internet sobre "${searchTopic}"${specificProviderId ? ` via ${specificProviderId}` : ''}...`
  );
  saveScoutState(state);

  const webItems = await fetchWebKnowledge(searchTopic);
  const solutions = await synthesizeSolutionsFromWeb(searchTopic, webItems, state.aiConfig, specificProviderId);

  state.selfEvolution = state.selfEvolution || {};
  state.selfEvolution.activeTopic = searchTopic;
  const added = mergeSolutionsIntoState(state, solutions);

  appendLog(
    state,
    'success',
    `Pesquisa concluída: ${added.length} utilidades/esquemas/princípios extraídos de "${searchTopic}" e enviados ao Córtex!`
  );
  saveScoutState(state);

  return { solutions: added, state };
}

const GLOBAL_DISCOVERY_TRACKS = [
  { topic: 'typescript react utility hooks validation', kind: 'utility' },
  { topic: 'ecommerce json-ld schema webhook idempotency', kind: 'schema' },
  { topic: 'clean architecture solid design patterns typescript', kind: 'principle' },
  { topic: 'shopify vtex checkout conversion core web vitals', kind: 'store_pattern' },
  { topic: 'zod trpc state management react performance', kind: 'utility' },
  { topic: 'payment gateway pix stripe webhook queue schema', kind: 'schema' },
  { topic: 'domain driven design hexagonal architecture node', kind: 'principle' },
  { topic: 'luxury ecommerce branding dark ui accessibility', kind: 'store_pattern' },
  { topic: 'llm context engineering cursor rules agents.md', kind: 'ai_rule' },
  { topic: 'nodejs express rate limiting cache security headers', kind: 'utility' },
  { topic: 'owasp api security lgpd compliance audit', kind: 'principle' },
  { topic: 'watchmaking luxury jewelry ecommerce storefront', kind: 'store_pattern' },
];

export async function runInternetWideDiscovery(specificProviderId = null, overrideModel = null) {
  const state = loadScoutState();
  const cursor = state.selfEvolution?.globalScanCursor || 0;
  const page = (Math.floor(cursor / GLOBAL_DISCOVERY_TRACKS.length) % 4) + 1;

  const selectedTracks = Array.from({ length: 4 }, (_, offset) => {
    const idx = (cursor + offset) % GLOBAL_DISCOVERY_TRACKS.length;
    return GLOBAL_DISCOVERY_TRACKS[idx];
  });

  const effectiveProvider =
    specificProviderId === 'auto-rotate'
      ? (await resolveEffectiveMiningProvider(state, { providerId: 'auto-rotate', cyclesCompleted: cursor })).providerId
      : specificProviderId;

  if (effectiveProvider === 'ollama') {
    await ensureOllamaRunning();
  }

  appendLog(
    state,
    'info',
    `Iniciando Varredura Global (página ${page}, trilhas ${selectedTracks.map((t) => t.kind).join('/')})${effectiveProvider ? ` via ${effectiveProvider}` : ''}...`
  );
  saveScoutState(state);

  const trackResults = await Promise.all(
    selectedTracks.map(async (track) => {
      const webItems = await fetchWebKnowledge(track.topic, page);
      return synthesizeSolutionsFromWeb(
        track.topic,
        webItems,
        state.aiConfig,
        effectiveProvider,
        track.kind,
        overrideModel
      );
    })
  );

  const allDiscovered = trackResults.flat();

  // Também inclui padrões extraídos de schemas reais dos relatórios de lojas/sistemas já auditados
  for (const rep of (state.reports || []).slice(0, 4)) {
    if (rep.audit?.schemaTypes?.length > 0 && rep.audit.jsonLdPreview) {
      allDiscovered.push({
        id: `sol-schema-${rep.targetId}-${Date.now()}`,
        title: `Esquema JSON-LD Real: ${rep.targetName}`,
        kind: 'schema',
        category: 'commercial',
        sourceTitle: rep.targetName,
        sourceUrl: rep.targetUrl,
        problemSolved: 'Falta de dados estruturados Schema.org reais em lojas e sistemas web.',
        solutionDraft: `Tipos extraídos diretamente de ${rep.targetUrl}: ${rep.audit.schemaTypes.join(', ')}.`,
        actionableSnippet: rep.audit.jsonLdPreview,
        snippetLanguage: 'json',
        applicableSegments: [rep.segment],
        relevanceScore: Math.max(85, rep.score),
        discoveredAt: new Date().toISOString(),
        providerUsed: rep.providerUsed || 'Web Extractor',
        incorporatedIntoCortex: true,
      });
    }
  }

  const freshState = loadScoutState();
  freshState.selfEvolution = freshState.selfEvolution || {
    autoResearchEnabled: true,
    lastResearchAt: null,
    totalSolutionsLearned: 0,
    activeTopic: 'Varredura Global da Internet',
    globalScanCursor: 0,
    learnedSolutions: [],
  };
  freshState.selfEvolution.globalScanCursor = cursor + 4;

  const added = mergeSolutionsIntoState(freshState, allDiscovered);
  appendLog(
    freshState,
    'success',
    `Varredura Global concluída: ${added.length} novos itens inéditos adicionados ao acervo (total: ${freshState.selfEvolution.totalSolutionsLearned}).`
  );
  saveScoutState(freshState);

  return { solutions: added, state: freshState };
}

export async function incorporateSolutionIntoCortex(solutionId) {
  const state = loadScoutState();
  if (!state.selfEvolution?.learnedSolutions) {
    throw new Error('Nenhuma solução encontrada no estado.');
  }

  const sol = state.selfEvolution.learnedSolutions.find((s) => s.id === solutionId);
  if (!sol) {
    throw new Error('Solução não encontrada.');
  }

  sol.incorporatedIntoCortex = true;
  appendLog(state, 'success', `Solução "${sol.title}" incorporada com sucesso ao Córtex Neural da Datechnologia.`);
  saveScoutState(state);

  return { sol, state };
}

// === MINERAÇÃO CONTÍNUA POR TEMPO INDETERMINADO (OLLAMA / LOCAL OU MULTI-LLM) ===

const MINING_QUEUE = [
  { topic: 'typescript react custom hooks utility library', kind: 'utility' },
  { topic: 'ecommerce json-ld schema.org checkout pix webhook', kind: 'schema' },
  { topic: 'clean architecture solid design patterns typescript', kind: 'principle' },
  { topic: 'web performance core web vitals prefetch preload', kind: 'store_pattern' },
  { topic: 'llm context engineering cursor rules agents.md', kind: 'ai_rule' },
  { topic: 'nodejs cache rate limiter idempotency validation', kind: 'utility' },
  { topic: 'tailwind css dark design system accessibility', kind: 'store_pattern' },
  { topic: 'lgpd security headers owasp api protection', kind: 'principle' },
];

async function resolveEffectiveMiningProvider(state, miningCfg) {
  const providers = state.aiConfig?.providers || [];

  if (miningCfg.providerId === 'auto-rotate') {
    const ollamaRuntime = await inspectOllamaRuntime();
    const ready = providers.filter((p) => {
      if (p.id === 'ollama') return ollamaRuntime.installed || ollamaRuntime.running;
      if (p.id === 'gemini') return Boolean((p.apiKey || process.env.GEMINI_API_KEY || '').trim());
      return Boolean((p.apiKey || '').trim());
    });
    if (ready.length === 0) {
      return { providerId: 'gemini', model: 'gemini-2.5-flash' };
    }
    const chosen = ready[(miningCfg.cyclesCompleted || 0) % ready.length];
    return { providerId: chosen.id, model: chosen.model };
  }

  const targetProv = providers.find((p) => p.id === miningCfg.providerId);
  if (!targetProv) {
    return { providerId: miningCfg.providerId, model: miningCfg.model };
  }

  // Evita enviar nome de modelo do Ollama (ex: qwen2.5-coder:7b) para OpenAI/Gemini/Claude/Groq
  const looksLikeOllamaModel = /:|\bqwen\b|\bllama3\.2\b/i.test(miningCfg.model || '');
  const resolvedModel =
    miningCfg.providerId !== 'ollama' && looksLikeOllamaModel
      ? targetProv.model
      : miningCfg.model || targetProv.model;

  return { providerId: targetProv.id, model: resolvedModel };
}

export async function updateMiningConfig(patch) {
  const state = loadScoutState();
  const prev = state.mining || defaultMiningState('qwen2.5-coder:7b');
  const nextInterval = Math.max(45, Math.min(3600, Number(patch.intervalSeconds ?? prev.intervalSeconds) || 180));
  const nextEnabled = typeof patch.enabled === 'boolean' ? patch.enabled : prev.enabled;
  const nextProviderId =
    typeof patch.providerId === 'string' && patch.providerId.trim()
      ? patch.providerId.trim()
      : prev.providerId;

  let nextModel =
    typeof patch.model === 'string' && patch.model.trim() ? patch.model.trim() : prev.model;

  if (nextProviderId !== prev.providerId && !patch.model) {
    if (nextProviderId === 'auto-rotate') {
      nextModel = 'Rotação Multi-IA';
    } else {
      const prov = (state.aiConfig?.providers || []).find((p) => p.id === nextProviderId);
      if (prov?.model) nextModel = prov.model;
    }
  }

  const autoStartOllama =
    typeof patch.autoStartOllama === 'boolean' ? patch.autoStartOllama : prev.autoStartOllama;

  state.mining = {
    ...prev,
    enabled: nextEnabled,
    providerId: nextProviderId,
    model: nextModel,
    intervalSeconds: nextInterval,
    autoStartOllama,
    nextCycleAt: nextEnabled
      ? new Date(Date.now() + (patch.runSoon ? 2000 : nextInterval * 1000)).toISOString()
      : null,
    currentTaskLabel: nextEnabled
      ? `Ativo via ${nextProviderId.toUpperCase()} (${nextModel}) · a cada ${nextInterval}s`
      : 'Mineração contínua pausada',
  };

  if (nextEnabled && (nextProviderId === 'ollama' || nextProviderId === 'auto-rotate') && autoStartOllama) {
    await ensureOllamaRunning();
  }

  appendLog(
    state,
    'info',
    nextEnabled
      ? `Mineração Contínua ATIVADA por tempo indeterminado via ${nextProviderId.toUpperCase()} (${nextModel}, a cada ${nextInterval}s).`
      : 'Mineração Contínua pausada pelo usuário.'
  );
  saveScoutState(state);
  return state;
}

export async function runSingleMiningStep(reason = 'manual') {
  const initialState = loadScoutState();
  if (initialState.mining?.isMiningNow) {
    return { skipped: true, state: initialState, minedItems: [] };
  }

  const miningCfg = initialState.mining || defaultMiningState('qwen2.5-coder:7b');
  const trackIdx = (miningCfg.currentTopicIndex || 0) % MINING_QUEUE.length;
  const track = MINING_QUEUE[trackIdx];
  const resolved = await resolveEffectiveMiningProvider(initialState, miningCfg);

  initialState.mining = {
    ...miningCfg,
    isMiningNow: true,
    currentTaskLabel: `Minerando [${track.kind.toUpperCase()}] via ${resolved.providerId.toUpperCase()} (${resolved.model}): ${track.topic}`,
  };
  saveScoutState(initialState);

  try {
    if (resolved.providerId === 'ollama' && miningCfg.autoStartOllama) {
      await ensureOllamaRunning();
    }

    const page = (Math.floor((miningCfg.cyclesCompleted || 0) / MINING_QUEUE.length) % 4) + 1;
    const webItems = await fetchWebKnowledge(track.topic, page);
    const minedSolutions = await synthesizeSolutionsFromWeb(
      track.topic,
      webItems,
      initialState.aiConfig,
      resolved.providerId,
      track.kind,
      resolved.model
    );

    const freshState = loadScoutState();
    const added = mergeSolutionsIntoState(freshState, minedSolutions);

    // Rotaciona também 1 loja/sistema alvo por ciclo para manter métricas sempre vivas sem pesar CPU
    if (Array.isArray(freshState.targets) && freshState.targets.length > 0) {
      const targetIdx = (miningCfg.cyclesCompleted || 0) % freshState.targets.length;
      const targetToRefresh = freshState.targets[targetIdx];
      try {
        const rep = await inspectSingleTarget(targetToRefresh, freshState.aiConfig, resolved.providerId);
        const repIdx = (freshState.reports || []).findIndex((r) => r.targetId === targetToRefresh.id);
        if (repIdx >= 0) freshState.reports[repIdx] = rep;
        else freshState.reports.unshift(rep);
        syncDiscoveredNeuronsFromReports(freshState);
      } catch {
        // segue normalmente se um alvo externo falhar
      }
    }

    const nextIdx = (trackIdx + 1) % MINING_QUEUE.length;
    const intervalMs = Math.max(45, miningCfg.intervalSeconds || 180) * 1000;

    freshState.mining = {
      ...miningCfg,
      isMiningNow: false,
      cyclesCompleted: (miningCfg.cyclesCompleted || 0) + 1,
      totalMinedItems: (miningCfg.totalMinedItems || 0) + added.length,
      currentTopicIndex: nextIdx,
      lastCycleAt: new Date().toISOString(),
      nextCycleAt: miningCfg.enabled ? new Date(Date.now() + intervalMs).toISOString() : null,
      currentTaskLabel: miningCfg.enabled
        ? `Último (${resolved.providerId.toUpperCase()}): ${track.topic} · Próximo: ${MINING_QUEUE[nextIdx].topic}`
        : `Ciclo concluído (${track.topic})`,
    };

    appendLog(
      freshState,
      'success',
      `[Mineração #${freshState.mining.cyclesCompleted} · ${reason}] +${added.length} itens de "${track.topic}" via ${resolved.providerId.toUpperCase()} (${resolved.model}).`
    );
    saveScoutState(freshState);
    return { skipped: false, state: freshState, minedItems: added };
  } catch (err) {
    const errState = loadScoutState();
    errState.mining = {
      ...(errState.mining || miningCfg),
      isMiningNow: false,
      currentTaskLabel: 'Erro recuperado no último ciclo; aguardando próximo',
    };
    appendLog(
      errState,
      'warning',
      `Ciclo de mineração encerrado com aviso: ${err instanceof Error ? err.message : 'erro desconhecido'}`
    );
    saveScoutState(errState);
    return { skipped: false, state: errState, minedItems: [] };
  }
}

// === AUDITORIA & AVALIAÇÃO SOB DEMANDA POR IA ===

function collectLocalProjectSummary(projectSlug) {
  const safeName = path.basename(String(projectSlug || '').trim());
  const projectDir = path.resolve(PROJECTS_ROOT, safeName);
  if (!safeName || !projectDir.startsWith(PROJECTS_ROOT + path.sep) || !fs.existsSync(projectDir)) {
    throw new Error(`Projeto "${safeName}" não localizado em ${PROJECTS_ROOT}.`);
  }

  const parts = [`Projeto local: ${safeName} (${projectDir})`];
  const filesToInspect = ['package.json', 'AGENTS.md', 'ARQUITETURA.md', 'GUIA_ESTILO_LUXO.md', 'PENDENCIAS.md'];
  for (const fname of filesToInspect) {
    const fpath = path.join(projectDir, fname);
    if (fs.existsSync(fpath)) {
      const content = fs.readFileSync(fpath, 'utf8').slice(0, 1400);
      parts.push(`--- ${fname} ---\n${content}`);
    }
  }

  const srcDir = path.join(projectDir, 'src');
  if (fs.existsSync(srcDir)) {
    try {
      const srcFiles = fs.readdirSync(srcDir, { recursive: true }).slice(0, 45);
      parts.push(`--- Estrutura src/ (${srcFiles.length} arquivos) ---\n${srcFiles.join(', ')}`);
    } catch {
      // ignore
    }
  }
  return { label: `Projeto: ${safeName}`, rawContext: parts.join('\n\n').slice(0, 6500) };
}

export async function runAiEvaluation({
  targetType = 'url',
  input = '',
  focus = 'Auditoria Completa (4 Lentes Datechnologia)',
  providerId = null,
  model = null,
}) {
  const trimmedInput = String(input || '').trim();
  if (!trimmedInput) {
    throw new Error('Informe uma URL, projeto local ou trecho de código para auditar.');
  }

  const state = loadScoutState();
  const chosenProviderId = providerId || state.aiConfig?.activeProviderId || 'ollama';

  if (chosenProviderId === 'ollama') {
    await ensureOllamaRunning();
  }

  let targetLabel = trimmedInput.slice(0, 80);
  let gatheredContext = '';
  let baselineScores = { engineering: 78, security: 75, commercial: 74, uxDark: 76 };
  const autoStrengths = [];
  const autoRisks = [];

  if (targetType === 'url') {
    const normalizedUrl = /^https?:\/\//i.test(trimmedInput) ? trimmedInput : `https://${trimmedInput}`;
    const rep = await inspectSingleTarget(
      {
        id: `eval-url-${Date.now()}`,
        name: normalizedUrl.replace(/^https?:\/\//, '').split('/')[0],
        url: normalizedUrl,
        segment: 'Auditoria Sob Demanda',
        role: 'benchmark',
        notes: focus,
      },
      state.aiConfig,
      null // coleta HTTP pura primeiro antes do prompt de avaliação detalhada
    );
    targetLabel = normalizedUrl;
    baselineScores = {
      engineering: rep.audit.responseTimeMs < 900 ? 88 : rep.audit.responseTimeMs > 2200 ? 60 : 76,
      security: rep.audit.isHttps && (rep.audit.securityHeadersPresent?.length || 0) >= 2 ? 86 : 64,
      commercial: rep.audit.hasWhatsAppLink || rep.audit.hasPixMention ? 84 : 62,
      uxDark: 75,
    };
    autoStrengths.push(...rep.insights.strengths);
    autoRisks.push(...rep.insights.gaps);
    gatheredContext = `URL Auditada: ${normalizedUrl}
Status HTTP: ${rep.audit.httpStatus} | Latência: ${rep.audit.responseTimeMs}ms
Stack Detectada: ${rep.audit.techStack.join(', ')}
Schemas JSON-LD: ${(rep.audit.schemaTypes || []).join(', ') || 'Nenhum'}
Security Headers: ${(rep.audit.securityHeadersPresent || []).join(', ') || 'Nenhum'}
Utilidades Extraídas: ${(rep.audit.extractedUtilities || []).join(', ') || 'Nenhuma'}
WhatsApp: ${rep.audit.hasWhatsAppLink} | PIX: ${rep.audit.hasPixMention} | LGPD: ${rep.audit.hasLgpdBanner} | CNPJ: ${rep.audit.hasCnpjInFooter}
Título: ${rep.audit.pageTitle}
Descrição: ${rep.audit.metaDescription}`;
  } else if (targetType === 'project') {
    const proj = collectLocalProjectSummary(trimmedInput);
    targetLabel = proj.label;
    gatheredContext = proj.rawContext;
    autoStrengths.push('Arquitetura local mapeada diretamente do diretório do projeto.');
  } else {
    targetLabel = `Código/Texto (${trimmedInput.split('\n')[0].slice(0, 42)}...)`;
    gatheredContext = trimmedInput.slice(0, 6500);
  }

  const evalPrompt = `Realize uma auditoria técnica e estratégica rigorosa sobre o alvo abaixo.
Tipo de alvo: ${targetType}
Foco solicitado pelo usuário: "${focus}"

Dados coletados para auditoria:
${gatheredContext}

Responda EXCLUSIVAMENTE em JSON válido com esta estrutura exata (sem markdown extra se possível):
{
  "overallScore": 85,
  "scores": { "engineering": 86, "security": 82, "commercial": 84, "uxDark": 88 },
  "verdict": "Resumo executivo claro da avaliação em 2 a 3 frases.",
  "strengths": ["Ponto forte 1", "Ponto forte 2"],
  "risks": ["Risco ou gargalo crítico 1", "Risco ou gargalo crítico 2"],
  "recommendations": ["Ação prática 1 para corrigir/melhorar", "Ação prática 2"],
  "commercialOpportunity": "Como a Datechnologia pode monetizar, evoluir ou aplicar padrões aqui."
}`;

  const aiResult = await callAiProvider(state.aiConfig, evalPrompt, chosenProviderId, model);

  let parsed = null;
  if (aiResult.text) {
    try {
      const jsonMatch = aiResult.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      }
    } catch {
      // usa texto bruto + fallback estruturado se JSON parcial
    }
  }

  const clamp = (v, fb) =>
    typeof v === 'number' && !Number.isNaN(v) ? Math.max(10, Math.min(99, Math.round(v))) : fb;

  const scores = {
    engineering: clamp(parsed?.scores?.engineering, baselineScores.engineering),
    security: clamp(parsed?.scores?.security, baselineScores.security),
    commercial: clamp(parsed?.scores?.commercial, baselineScores.commercial),
    uxDark: clamp(parsed?.scores?.uxDark, baselineScores.uxDark),
  };

  const avgScore = Math.round((scores.engineering + scores.security + scores.commercial + scores.uxDark) / 4);

  const evaluationRecord = {
    id: `eval-${Date.now()}`,
    targetType,
    targetLabel,
    focus,
    providerId: chosenProviderId,
    providerName: aiResult.providerName,
    usedAi: aiResult.usedAi,
    overallScore: clamp(parsed?.overallScore, avgScore),
    scores,
    verdict:
      parsed?.verdict ||
      (aiResult.text ? aiResult.text.slice(0, 420) : null) ||
      `Auditoria concluída sobre "${targetLabel}" sob foco "${focus}". Nota média calculada: ${avgScore}/100.`,
    strengths:
      Array.isArray(parsed?.strengths) && parsed.strengths.length > 0
        ? parsed.strengths.slice(0, 5)
        : autoStrengths.length > 0
          ? autoStrengths
          : ['Estrutura básica identificada e pronta para evolução no padrão Datechnologia.'],
    risks:
      Array.isArray(parsed?.risks) && parsed.risks.length > 0
        ? parsed.risks.slice(0, 5)
        : autoRisks.length > 0
          ? autoRisks
          : ['Verificar cobertura de ErrorBoundary, Toast imperativo e validações estritas.'],
    recommendations:
      Array.isArray(parsed?.recommendations) && parsed.recommendations.length > 0
        ? parsed.recommendations.slice(0, 5)
        : [
            'Aplicar arquitetura desacoplada (Observable Services) e tipagem TypeScript estrita (tsc --noEmit).',
            'Garantir LGPD, headers HTTP de segurança e identificação clara no rodapé.',
          ],
    commercialOpportunity:
      parsed?.commercialOpportunity ||
      'Propor modernização editorial Dark Luxury + Checkout PIX Asaas + Termo de Resguardo (entrega 7-10 dias úteis).',
    rawSummary: aiResult.text || '',
    createdAt: new Date().toISOString(),
  };

  state.evaluations = [evaluationRecord, ...(state.evaluations || [])].slice(0, 40);
  appendLog(
    state,
    'success',
    `Auditoria IA concluída (${targetLabel}) via ${aiResult.providerName} · Nota: ${evaluationRecord.overallScore}/100.`
  );
  saveScoutState(state);

  return { evaluation: evaluationRecord, state };
}

// === INTERMEDIAÇÃO INTELIGENTE DE ESQUELETOS DE PROJETOS ===

export async function architectProjectBlueprint({
  idea = '',
  providerId = null,
  model = null,
}) {
  const cleanIdea = String(idea || '').trim();
  if (!cleanIdea) {
    throw new Error('Descreva a ideia ou tipo de projeto que você deseja iniciar.');
  }

  const state = loadScoutState();
  const chosenProviderId = providerId || state.aiConfig?.activeProviderId || 'ollama';

  if (chosenProviderId === 'ollama') {
    await ensureOllamaRunning();
  }

  const prompt = `Você é o Arquiteto Intermediador da MinhaIA (Datechnologia).
O usuário quer iniciar um novo projeto e descreveu a ideia:
"${cleanIdea}"

Regras IMPORTANTES:
- NÃO escolha "dark-luxury" por padrão! Escolha a direção visual que REALMENTE combina com o negócio do usuário entre:
  - "minimal-light" (clínicas, escritórios, consultorias, arquitetura, educação, portais claros)
  - "bento-saas" (painéis, SaaS B2B, logística, ERPs, fintechs, plataformas de gestão)
  - "neo-brutalist" (streetwear, eventos, agências criativas, música, marcas jovens ousadas)
  - "organic-natural" (estética, bem-estar, gastronomia, cafés, cosméticos, saúde natural)
  - "dark-luxury" (apenas para alta relojoaria, joalheria, tattoo luxury ou nichos noturnos exclusivos)

Responda EXCLUSIVAMENTE em JSON válido:
{
  "projectName": "Nome curto e marcante do projeto",
  "clientName": "Nome sugerido da empresa/cliente",
  "cityState": "Cidade - UF (ou Brasil)",
  "archetype": "ecommerce-luxury" | "saas-cockpit" | "institutional-editorial" | "automation-custom",
  "designDirection": "minimal-light" | "bento-saas" | "neo-brutalist" | "organic-natural" | "dark-luxury",
  "accentColorHex": "#hex-harmonico-com-a-direcao",
  "accentName": "Nome da cor de acento",
  "heroHeadline": "Headline forte para a primeira dobra do site/sistema",
  "heroSubtitle": "Subtítulo objetivo explicando a proposta de valor",
  "rationale": "Explicação curta de por que essa direção visual e módulos foram escolhidos.",
  "modules": {
    "catalogAndStock": true,
    "cartAndCheckoutPix": false,
    "whatsappIntegration": true,
    "adminCockpit": true,
    "asaasPolling": false
  }
}`;

  const aiResult = await callAiProvider(state.aiConfig, prompt, chosenProviderId, model);

  let parsed = null;
  if (aiResult.text) {
    try {
      const jsonMatch = aiResult.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      }
    } catch {
      // usa classificador semântico local abaixo
    }
  }

  const lower = cleanIdea.toLowerCase();
  const isEcommerce = /loja|e-commerce|ecommerce|venda|comprar|cat[aá]logo|produto|checkout|pix|streetwear|roupa|joia|rel[oó]gio/i.test(lower);
  const isSaas = /saas|painel|gest[aã]o|erp|sistema|dashboard|frota|log[ií]stica|crm|b2b|plataforma|controle/i.test(lower);
  const isBrutalist = /streetwear|skate|m[uú]sica|festival|evento|ag[eê]ncia|ousad|brutal|criativ/i.test(lower);
  const isOrganic = /est[eé]tica|spa|caf[eé]|gastronomia|org[aâ]nico|cosm[eé]tico|bem-estar|pilates|yoga|natural/i.test(lower);
  const isLuxury = /luxo|relojoaria|joalheria|ouro|exclusive|high-end|tattoo/i.test(lower);

  const fallbackDirection = isLuxury
    ? 'dark-luxury'
    : isBrutalist
      ? 'neo-brutalist'
      : isOrganic
        ? 'organic-natural'
        : isSaas
          ? 'bento-saas'
          : 'minimal-light';

  const directionPalette = {
    'minimal-light': { hex: '#0F766E', name: 'Emerald Teal' },
    'bento-saas': { hex: '#2563EB', name: 'Cobalt Tech' },
    'neo-brutalist': { hex: '#FF5C00', name: 'Signal Orange' },
    'organic-natural': { hex: '#3F6212', name: 'Olive Moss' },
    'dark-luxury': { hex: '#c59b27', name: 'Royal Gold' },
  };

  const validDirs = ['minimal-light', 'bento-saas', 'neo-brutalist', 'organic-natural', 'dark-luxury'];
  const validArchs = ['ecommerce-luxury', 'saas-cockpit', 'institutional-editorial', 'automation-custom'];

  const chosenDir = validDirs.includes(parsed?.designDirection) ? parsed.designDirection : fallbackDirection;
  const chosenArch = validArchs.includes(parsed?.archetype)
    ? parsed.archetype
    : isEcommerce
      ? 'ecommerce-luxury'
      : isSaas
        ? 'saas-cockpit'
        : 'institutional-editorial';

  const proposal = {
    projectName: parsed?.projectName || cleanIdea.slice(0, 38),
    clientName: parsed?.clientName || 'Cliente Novo LTDA',
    cityState: parsed?.cityState || 'Brasil',
    archetype: chosenArch,
    designDirection: chosenDir,
    accentColorHex:
      typeof parsed?.accentColorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.accentColorHex)
        ? parsed.accentColorHex
        : directionPalette[chosenDir].hex,
    accentName: parsed?.accentName || directionPalette[chosenDir].name,
    heroHeadline: parsed?.heroHeadline || cleanIdea.slice(0, 64),
    heroSubtitle:
      parsed?.heroSubtitle ||
      `Solução projetada com direção visual ${chosenDir} e padrão Impeccable DESIGN.md.`,
    rationale:
      parsed?.rationale ||
      `Direção "${chosenDir}" selecionada para alinhar identidade visual ao nicho descrito, fugindo do padrão único Dark Luxury.`,
    providerName: aiResult.providerName,
    usedAi: aiResult.usedAi,
    modules: {
      catalogAndStock: typeof parsed?.modules?.catalogAndStock === 'boolean' ? parsed.modules.catalogAndStock : isEcommerce || isSaas,
      cartAndCheckoutPix: typeof parsed?.modules?.cartAndCheckoutPix === 'boolean' ? parsed.modules.cartAndCheckoutPix : isEcommerce,
      whatsappIntegration: typeof parsed?.modules?.whatsappIntegration === 'boolean' ? parsed.modules.whatsappIntegration : true,
      adminCockpit: typeof parsed?.modules?.adminCockpit === 'boolean' ? parsed.modules.adminCockpit : isEcommerce || isSaas,
      asaasPolling: typeof parsed?.modules?.asaasPolling === 'boolean' ? parsed.modules.asaasPolling : isEcommerce,
    },
  };

  appendLog(
    state,
    'success',
    `Intermediação de Esqueleto concluída ("${proposal.projectName}") · Direção: ${proposal.designDirection} via ${aiResult.providerName}.`
  );
  saveScoutState(state);

  return { proposal, state };
}
