import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const STATE_FILE = path.join(DATA_DIR, 'scout-state.json');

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
];

function createDefaultState() {
  const googleAccount = detectLocalGoogleAccount();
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
          model: 'llama3.2',
          baseUrl: 'http://127.0.0.1:11434/v1',
          apiKey: 'ollama-local',
          enabled: false,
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
    return initial;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    raw.aiConfig = raw.aiConfig || createDefaultState().aiConfig;
    raw.aiConfig.googleAccount = detectLocalGoogleAccount();
    raw.selfEvolution = raw.selfEvolution || {
      autoResearchEnabled: true,
      lastResearchAt: null,
      totalSolutionsLearned: 0,
      activeTopic: 'Padrões de Engenharia Web, IA & E-commerce 2026',
      learnedSolutions: [],
    };
    raw.selfEvolution.learnedSolutions = raw.selfEvolution.learnedSolutions || [];
    // Mesclar novos alvos de mercado padrão se ainda não constarem
    raw.targets = raw.targets || [];
    const existingIds = new Set(raw.targets.map((t) => t.id));
    for (const defTarget of DEFAULT_TARGETS) {
      if (!existingIds.has(defTarget.id)) {
        raw.targets.push(defTarget);
      }
    }
    return raw;
  } catch {
    const fallback = createDefaultState();
    fs.writeFileSync(STATE_FILE, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

export function saveScoutState(state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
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

export async function callAiProvider(aiConfig, promptText, overrideProviderId = null) {
  const activeId = overrideProviderId || aiConfig.activeProviderId || 'gemini';
  const provider = (aiConfig.providers || []).find((p) => p.id === activeId);
  if (!provider) {
    return { usedAi: false, providerName: 'Motor Heurístico Datechnologia', text: null };
  }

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
      const url = `${provider.baseUrl.replace(/\/$/, '')}/models/${provider.model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 600 },
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
      return { usedAi: Boolean(text), providerName: `Google Gemini (${provider.model})`, text };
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
          model: provider.model,
          max_tokens: 600,
          messages: [{ role: 'user', content: promptText }],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const text = data?.content?.[0]?.text || null;
      return { usedAi: Boolean(text), providerName: provider.name, text };
    }

    // 3. OpenAI / Groq / OpenRouter / Ollama (OpenAI-compatible Chat Completions)
    const apiKey = (provider.apiKey || '').trim();
    if (!apiKey && provider.id !== 'ollama') {
      return { usedAi: false, providerName: provider.name, text: null };
    }
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

    const res = await fetch(`${provider.baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: provider.model,
        messages: [
          {
            role: 'system',
            content:
              'Você é o Agente Estrategista da Datechnologia. Analise tecnicamente, comercialmente, juridicamente e visualmente o negócio sob as 4 lentes da Datechnologia.',
          },
          { role: 'user', content: promptText },
        ],
        temperature: 0.3,
        max_tokens: 600,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || null;
    return { usedAi: Boolean(text), providerName: `${provider.name} (${provider.model})`, text };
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

  // Cálculo de Score (0 a 100)
  let score = 50;
  if (httpStatus >= 200 && httpStatus < 400) score += 15;
  else score -= 20;
  if (isHttps) score += 10;
  if (responseTimeMs < 900) score += 8;
  if (hasWhatsAppLink) score += 5;
  if (hasPixMention) score += 4;
  if (hasLgpdBanner) score += 4;
  if (hasCnpjInFooter) score += 4;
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

  state.discoveredNeurons = neurons;
}

export async function runFullScoutCycle(reason = 'manual', specificProviderId = null) {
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

  const reports = [];
  for (const target of state.targets) {
    const report = await inspectSingleTarget(target, state.aiConfig, specificProviderId);
    reports.push(report);
  }

  const updated = loadScoutState();
  updated.reports = reports;
  updated.scheduler.isRunning = false;
  updated.scheduler.lastRunAt = new Date().toISOString();
  updated.scheduler.lastProviderUsed = specificProviderId || updated.aiConfig?.activeProvider || 'gemini';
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
      if (!state.scheduler.enabled || state.scheduler.isRunning) return;
      const nextMs = state.scheduler.nextRunAt ? new Date(state.scheduler.nextRunAt).getTime() : 0;
      if (Date.now() >= nextMs) {
        await runFullScoutCycle('agendador-automatico');
      }
    } catch (err) {
      console.error('[Scout Scheduler Erro]:', err);
    }
  }, 30 * 1000);
}

// === MOTOR DE AUTO-EVOLUÇÃO & PESQUISA ATIVA NA INTERNET ===

export async function fetchWebKnowledge(topic) {
  const query = (topic || 'web engineering patterns e-commerce').trim();
  const results = [];

  // 1. Pesquisa em Hacker News Stories (Algolia Search API pública)
  try {
    const hnUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=5`;
    const res = await fetch(hnUrl, {
      signal: AbortSignal.timeout(6000),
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
    const ghUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=5`;
    const res = await fetch(ghUrl, {
      signal: AbortSignal.timeout(6000),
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
        });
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

export async function synthesizeSolutionsFromWeb(topic, webItems, aiConfig, specificProviderId = null) {
  const contextSummary = webItems
    .slice(0, 6)
    .map((w, idx) => `[Fonte ${idx + 1}] "${w.title}" (${w.source}): ${w.snippet} | Link: ${w.url}`)
    .join('\n');

  const prompt = `Você é o Agente de Auto-Evolução e Pesquisa da Datechnologia.
Tema pesquisado na internet: "${topic}"

Fontes reais encontradas:
${contextSummary}

Com base nessas descobertas da internet, gere 2 a 3 soluções ou ideias de engenharia/negócio altamente práticas e aplicáveis ao ecossistema da Datechnologia (projetos de e-commerce de luxo, tattoo supply, corridas, saas, ou engenharia de IA).
Responda EXCLUSIVAMENTE em formato JSON (um array de objetos válido), sem blocos de texto adicionais:
[
  {
    "title": "Título conciso da ideia/solução",
    "category": "architecture" | "ai_prompts" | "commercial" | "ux_dark" | "security",
    "sourceTitle": "Nome da fonte ou repo de inspiração",
    "sourceUrl": "URL de referência",
    "problemSolved": "Qual gargalo ou limitação essa ideia resolve",
    "solutionDraft": "Como aplicar a solução de forma prática",
    "actionableSnippet": "// Código TypeScript, regra .mdc ou CSS demonstrando a solução",
    "snippetLanguage": "typescript" | "markdown" | "css",
    "applicableSegments": ["Alta Relojoaria", "Tattoo Supply", "Corridas", "SaaS"],
    "relevanceScore": 95
  }
]`;

  const aiResult = await callAiProvider(aiConfig, prompt, specificProviderId);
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

  // Caso a IA não retorne JSON estruturado, geramos soluções enriquecidas heuristicamente com base nas fontes
  if (!Array.isArray(parsed) || parsed.length === 0) {
    const primary = webItems[0] || {
      title: 'Solução de Engenharia Moderna',
      url: 'https://github.com',
      source: 'Comunidade Web',
    };

    parsed = [
      {
        title: `Padrão de Resiliência & Micro-Otimização (${topic})`,
        category: 'architecture',
        sourceTitle: primary.title,
        sourceUrl: primary.url,
        problemSolved: 'Prevenção de gargalos de rede, concorrência e desperdício de tokens em chamadas assíncronas.',
        solutionDraft: 'Estruturar store observável com fila de requisições idempotentes e timeout defensivo de 6 segundos.',
        actionableSnippet: `export class ResilientStore<T> {\n  private abortCtrl: AbortController | null = null;\n  async fetchWithTimeout(url: string, ms = 6000): Promise<T> {\n    this.abortCtrl?.abort();\n    this.abortCtrl = new AbortController();\n    const res = await fetch(url, { signal: this.abortCtrl.signal });\n    return res.json() as Promise<T>;\n  }\n}`,
        snippetLanguage: 'typescript',
        applicableSegments: ['SaaS & Backends', 'Alta Relojoaria', 'Tattoo Supply'],
        relevanceScore: 94,
      },
      {
        title: `Governança de IA: Anti-Drift & Regras de Contexto (${topic})`,
        category: 'ai_prompts',
        sourceTitle: 'Anthropic & Cursor Best Practices',
        sourceUrl: 'https://github.com/awesome-cursorrules',
        problemSolved: 'IAs desobedecendo regras de design system e criando código prolixo fora do padrão da Datechnologia.',
        solutionDraft: 'Isolar instruções em arquivos modulares .mdc com delimitação Always / Ask / Never e limite de 120 linhas.',
        actionableSnippet: `---\ndescription: Regras Estritas de UI\nglobs: "src/components/**/*.tsx"\nalwaysApply: false\n---\n# Regras UI Datechnologia\n- ALWAYS: Paleta Dark Luxury (#08090c, #c59b27).\n- NEVER: Sparkles ✨, badges neon ou alert() nativo.`,
        snippetLanguage: 'markdown',
        applicableSegments: ['Engenharia de IA', 'Novos Projetos'],
        relevanceScore: 97,
      },
    ];
  }

  const solutions = parsed.map((item, idx) => ({
    id: `sol-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
    title: item.title || `Solução de ${topic}`,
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

export async function runAutoResearchCycle(topic = null, specificProviderId = null) {
  const state = loadScoutState();
  const searchTopic = (topic || state.selfEvolution?.activeTopic || 'Padrões de Engenharia Web, IA & E-commerce 2026').trim();

  appendLog(
    state,
    'info',
    `Iniciando Pesquisa na Web para Auto-Evolução do Agente sobre: "${searchTopic}"${specificProviderId ? ` via ${specificProviderId}` : ''}...`
  );
  saveScoutState(state);

  const webItems = await fetchWebKnowledge(searchTopic);
  const solutions = await synthesizeSolutionsFromWeb(searchTopic, webItems, state.aiConfig, specificProviderId);

  state.selfEvolution = state.selfEvolution || {
    autoResearchEnabled: true,
    lastResearchAt: null,
    totalSolutionsLearned: 0,
    activeTopic: searchTopic,
    learnedSolutions: [],
  };

  state.selfEvolution.activeTopic = searchTopic;
  state.selfEvolution.lastResearchAt = new Date().toISOString();
  state.selfEvolution.learnedSolutions = [...solutions, ...(state.selfEvolution.learnedSolutions || [])].slice(0, 50);
  state.selfEvolution.totalSolutionsLearned = state.selfEvolution.learnedSolutions.length;

  // Injetar cada solução aprendida como neurônio no Córtex Neural
  const currentNeurons = state.discoveredNeurons || [];
  for (const sol of solutions) {
    const neuronId = `neuron-${sol.id}`;
    if (!currentNeurons.some((n) => n.id === neuronId)) {
      currentNeurons.unshift({
        id: neuronId,
        label: `Solução: ${sol.title}`,
        category: sol.category === 'ai_prompts' || sol.category === 'security' ? 'governance' : 'architecture',
        subtitle: `${sol.category.toUpperCase()} · Score ${sol.relevanceScore}/100 · ${sol.providerUsed}`,
        description: `Gargalo resolvido: ${sol.problemSolved} | Solução: ${sol.solutionDraft} (Fonte: ${sol.sourceTitle})`,
        weight: Math.round(sol.relevanceScore / 10),
        tags: [sol.category, 'Auto-Evolução', 'Web Research', ...sol.applicableSegments.slice(0, 1)],
        sourcePaths: [sol.sourceUrl],
        codeSnippet: sol.actionableSnippet,
        snippetLanguage: sol.snippetLanguage,
        connectTo: ['gov-agents-arquitetura', 'arch-observable-services', 'proj-iv-relojoaria'],
        scannedAt: sol.discoveredAt,
      });
    }
  }
  state.discoveredNeurons = currentNeurons;

  appendLog(
    state,
    'success',
    `Auto-Evolução concluída: ${solutions.length} novas soluções e ideias extraídas da web sobre "${searchTopic}" e sincronizadas ao Córtex!`
  );
  saveScoutState(state);

  return { solutions, state };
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
