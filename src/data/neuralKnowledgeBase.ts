import { DnaRuleCard, NeuralNode, NeuralSynapse } from '../types';

export const INITIAL_NEURAL_NODES: NeuralNode[] = [
  // === PROJETOS REAIS (11 REPOSITÓRIOS EM Desktop/Projetos) ===
  {
    id: 'proj-iv-relojoaria',
    label: 'Iv-Relojoalheria',
    category: 'project',
    subtitle: 'E-commerce Luxury + Firebase + Asaas + Express',
    description:
      'Referência máxima em arquitetura e produção: React 19, Vite, Tailwind v4, Express server.ts, Firebase Firestore Rules, Asaas PIX com polling a cada 4s, Melhor Envio, Resend e Auditoria LGPD/Decreto E-commerce.',
    weight: 10,
    tags: ['React 19', 'Firebase', 'Asaas PIX', 'Resend', 'LGPD'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\Iv-Relojoalheria'],
    x: 170,
    y: 120,
  },
  {
    id: 'proj-royal-tattoo',
    label: 'Royaltattoosuply',
    category: 'project',
    subtitle: 'Dark Luxury Realism + Portal B2B noindex + Contratos',
    description:
      'Evolução documental e editorial baseada na IV-Relojoaria. Consolida Observable Services em localStorage, Guia de Estilo Dark Luxury (Cinzel + #c59b27), Proposta Comercial e Termo de Resguardo de Prazos Datechnologia.',
    weight: 10,
    tags: ['Dark Luxury', 'Observable Services', 'noindex B2B', 'Resguardo'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\Royaltattoosuply'],
    x: 150,
    y: 260,
  },
  {
    id: 'proj-datechnologia',
    label: 'datechnologia',
    category: 'project',
    subtitle: 'Site Institucional + Firebase Hosting + Motion',
    description:
      'Site institucional da própria Datechnologia em React 19, Tailwind v4, Motion, partículas sutis, cards interativos e captação direta via WhatsApp.',
    weight: 8,
    tags: ['Institucional', 'Firebase Hosting', 'Motion', 'WhatsApp'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\datechnologia'],
    x: 140,
    y: 410,
  },
  {
    id: 'proj-datechnologia-gestao',
    label: 'datechnologia-gestao',
    category: 'project',
    subtitle: 'Cockpit Interno + Calculadora de Lucro + Planilha',
    description:
      'Sistema de gestão interna com DataContext, Views modulares (Clientes, Serviços, Despesas, Cronograma, Relatório Financeiro, Prontuário, Formula Engine e Calculadora de Lucro Dev).',
    weight: 9,
    tags: ['Cockpit', 'DataContext', 'FormulaEngine', 'Financeiro'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\datechnologia-gestao'],
    x: 240,
    y: 520,
  },
  {
    id: 'proj-gorunn-gestao',
    label: 'gorunn_gestao',
    category: 'project',
    subtitle: 'Painel Multi-Módulos + AGENTS.md + Axios api_medoo',
    description:
      'SPA em React 19 + Tailwind v4 + React Router v7 + Axios. Define regras rigorosas de AGENTS.md, áreas protegidas por CODEOWNERS, Toast imperativo sem alert(), @tanstack/react-table e menu MoreHorizontal.',
    weight: 10,
    tags: ['AGENTS.md', 'Axios Medoo', 'Toast', 'id/data-ref', 'Dark UI'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\gorunn_gestao'],
    x: 420,
    y: 540,
  },
  {
    id: 'proj-gorunn-web',
    label: 'gorunn_web',
    category: 'project',
    subtitle: 'Node Server + Cloudflare Worker + Governança MD',
    description:
      'Backend leve em Node/Cloudflare Worker (`wrangler.jsonc`) com governança completa em Markdown: API.md, CHECKLIST.md, PRODUTO.md, DEBATE.md e PENDENCIAS.md.',
    weight: 7,
    tags: ['Cloudflare Worker', 'Node.js', 'DEBATE.md', 'PENDENCIAS.md'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\gorunn_web'],
    x: 610,
    y: 540,
  },
  {
    id: 'proj-gorunn-flutter',
    label: 'projeto_gorunn',
    category: 'project',
    subtitle: 'App Mobile Flutter + Auth Module',
    description:
      'Aplicativo mobile em Flutter/Dart SDK ^3.13 com módulo dedicado de autenticação (`auth_app`) integrado ao ecossistema GoRunn.',
    weight: 6,
    tags: ['Flutter', 'Dart', 'Mobile'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\projeto_gorunn'],
    x: 780,
    y: 510,
  },
  {
    id: 'proj-araujo-pericia',
    label: 'araujo-pericia',
    category: 'project',
    subtitle: 'Landing Page Pericial + Tailwind + Vite',
    description:
      'Página de serviços técnicos periciais construída com React 19, Vite e Tailwind CSS focada em clareza institucional e conversão rápida.',
    weight: 6,
    tags: ['Landing Page', 'React 19', 'Tailwind'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\araujo-pericia'],
    x: 840,
    y: 390,
  },
  {
    id: 'proj-curriculium',
    label: 'Curriculium',
    category: 'project',
    subtitle: 'FastAPI Python + Automação + Skill Local .agents',
    description:
      'Ferramenta de automação em Python/FastAPI para scanner de vagas e geração de currículos em PDF sob medida, já utilizando `.agents/skills/candidatura-assistida`.',
    weight: 8,
    tags: ['Python', 'FastAPI', 'PDF', '.agents/skills'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\Curriculium'],
    x: 850,
    y: 250,
  },
  {
    id: 'proj-moodle-cco',
    label: 'Moodle_CCO',
    category: 'project',
    subtitle: 'Ecossistema Multi-Clientes Moodle + Dark Theme',
    description:
      'Central de trilhas corporativas CCO Globalweb (MPMA, CAOA, MEC, MCTI, COPASA) com `moodle_dark_theme`, assets globais e logs consolidados de migração.',
    weight: 8,
    tags: ['Moodle', 'Design System', 'Multi-Tenant', 'Vídeos IA'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\Moodle_CCO'],
    x: 830,
    y: 110,
  },
  {
    id: 'proj-moodle-copasa',
    label: 'moodle COPASA',
    category: 'project',
    subtitle: 'Onboarding COPASA + Scripts Vídeo + Banco GIFT',
    description:
      'Trilha completa com 11 roteiros de videoaulas IA, banco de 35 questões GIFT, guias rápidos de operador e scripts paralelos de geração de vídeo.',
    weight: 7,
    tags: ['COPASA', 'Scripts', 'GIFT', 'Documentação'],
    sourcePaths: ['C:\\Users\\Grimp\\Desktop\\Projetos\\moodle COPASA'],
    x: 680,
    y: 70,
  },

  // === ARQUITETURA (NÚCLEO DO MODO DE FAZER) ===
  {
    id: 'arch-observable-services',
    label: 'Observable Services (Pub/Sub)',
    category: 'architecture',
    subtitle: 'Singleton + subscribe() + localStorage Versionado',
    description:
      'Seu padrão assinatura de estado sem Redux: serviços desacoplados (`productsService`, `ordersService`, `authService`) com array de listeners, método `subscribe` retornando unsubscribe e persistência reativa em localStorage.',
    weight: 10,
    tags: ['Pub/Sub', 'localStorage', 'Zero Boilerplate'],
    sourcePaths: [
      'Royaltattoosuply/src/services/productsService.ts',
      'Iv-Relojoalheria/src/services/productsService.ts',
    ],
    snippetLanguage: 'typescript',
    codeSnippet: `type Listener<T> = (data: T) => void;

class DomainService<T extends { id: string }> {
  private listeners: Listener<T[]>[] = [];
  constructor(private storageKey: string, private fallback: T[]) {}

  getAll(): T[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : this.fallback;
    } catch {
      return this.fallback;
    }
  }

  save(item: T): void {
    const list = this.getAll();
    const idx = list.findIndex((x) => x.id === item.id);
    if (idx >= 0) list[idx] = item;
    else list.unshift(item);
    localStorage.setItem(this.storageKey, JSON.stringify(list));
    this.listeners.forEach((fn) => fn(list));
  }

  subscribe(listener: Listener<T[]>): () => void {
    this.listeners.push(listener);
    listener(this.getAll());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}`,
    x: 420,
    y: 230,
  },
  {
    id: 'arch-dark-editorial',
    label: 'Dark Luxury & Hairline UI',
    category: 'architecture',
    subtitle: '#08090c + #c59b27 + Cinzel + Zero Sparkles',
    description:
      'Identidade visual consolidada: fundo Obsidian (#08090c / #0F0F10), superfícies #0e1017 / #1A1A1D, divisórias hairline 1px, Cinzel uppercase com tracking amplo e eliminação total de ícones de estrelinhas ou pílulas genéricas de IA.',
    weight: 10,
    tags: ['Tailwind v4', 'Cinzel', 'Plus Jakarta Sans', 'Zero Sparkles'],
    sourcePaths: ['Royaltattoosuply/GUIA_ESTILO_LUXO.md', 'gorunn_gestao/AGENTS.md'],
    snippetLanguage: 'css',
    codeSnippet: `/* Paleta Oficial Datechnologia Dark Luxury */
:root {
  --bg-obsidian: #08090c;
  --bg-studio-dark: #050608;
  --bg-surface: #0e1017;
  --accent-gold: #c59b27;
  --accent-gold-glow: #d4af37;
  --border-hairline: rgba(255, 255, 255, 0.1);
}`,
    x: 390,
    y: 110,
  },
  {
    id: 'arch-error-toast',
    label: 'ErrorBoundary + Toast Imperativo',
    category: 'architecture',
    subtitle: 'Resiliência global + zero alert()/confirm()',
    description:
      'Todo app nasce blindado contra white screen via ErrorBoundary em main.tsx e usa ToastHost imperativo (`toast.success`, `toast.error`) sem precisar de Context Providers.',
    weight: 9,
    tags: ['ErrorBoundary', 'ToastHost', 'UX Limpa'],
    sourcePaths: [
      'Iv-Relojoalheria/src/components/ErrorBoundary.tsx',
      'gorunn_gestao/src/components/shared/Toast.tsx',
    ],
    snippetLanguage: 'typescript',
    codeSnippet: `// Importe e chame de qualquer componente ou serviço sem Context:
import { toast } from '@/components/Toast';

toast.success('Alterações salvas com segurança.');
toast.error('Falha de comunicação com o servidor.');`,
    x: 560,
    y: 350,
  },

  // === COMPONENTES REUTILIZÁVEIS ===
  {
    id: 'comp-smart-header',
    label: 'Header Smart Scroll',
    category: 'component',
    subtitle: 'Oculta descendo (>100px) / Revela subindo',
    description:
      'Cabeçalho inteligente originado na IV-Relojoalheria e refinado na Royal Tattoo Supply. Mantém o foco do usuário na leitura ao rolar para baixo e reaparece imediatamente ao menor movimento para cima.',
    weight: 9,
    tags: ['Scroll UX', 'Mobile-First', 'Search'],
    sourcePaths: [
      'Royaltattoosuply/src/components/Header.tsx',
      'Iv-Relojoalheria/src/components/Header.tsx',
    ],
    x: 340,
    y: 360,
  },
  {
    id: 'comp-admin-cockpit',
    label: 'Admin Cockpit Operacional',
    category: 'component',
    subtitle: 'KPIs + Estoque <= 3 + Controle +/- + Lockout Guard',
    description:
      'Painel de gestão com alertas automáticos de estoque baixo (<= 3), toggle rápido de anúncio, ajuste unitário (+/-), trava que impede o admin de remover o próprio acesso e ações agrupadas em menu MoreHorizontal (···).',
    weight: 10,
    tags: ['Cockpit', 'Estoque', 'Anti-Lockout', 'MoreHorizontal'],
    sourcePaths: [
      'Royaltattoosuply/src/components/AdminPanel.tsx',
      'Iv-Relojoalheria/src/components/AdminPanel.tsx',
      'datechnologia-gestao/src/components/views/OverviewView.tsx',
    ],
    x: 490,
    y: 430,
  },

  // === INTEGRAÇÕES ===
  {
    id: 'int-asaas-pix',
    label: 'Asaas PIX Polling 4s',
    category: 'integration',
    subtitle: 'QR Code + Copia e Cola + Contingência Sandbox',
    description:
      'Fluxo de pagamento PIX integrado ao Asaas que consulta o status automaticamente a cada 4 segundos e inclui contingência Sandbox para ambientes estáticos.',
    weight: 9,
    tags: ['PIX', 'Asaas', 'Polling 4s', 'Checkout'],
    sourcePaths: ['Iv-Relojoalheria/src/services/asaasService.ts'],
    snippetLanguage: 'typescript',
    codeSnippet: `// Polling automático a cada 4s no checkout PIX:
const timer = window.setInterval(async () => {
  const status = await asaasService.checkPaymentStatus(paymentId);
  if (status === 'RECEIVED' || status === 'CONFIRMED') {
    window.clearInterval(timer);
    onPaymentConfirmed();
  }
}, 4000);`,
    x: 640,
    y: 230,
  },
  {
    id: 'int-firebase-rules',
    label: 'Firebase Auth + Firestore Rules',
    category: 'integration',
    subtitle: 'isAdmin() + isOwner() + Blindagem de Role',
    description:
      'Regras granulares que separam leitura pública de catálogo, isolamento estrito de pedidos por UID/e-mail e bloqueio contra auto-promoção de cargo no Firestore.',
    weight: 9,
    tags: ['Firestore', 'Security Rules', 'RBAC'],
    sourcePaths: ['Iv-Relojoalheria/firestore.rules'],
    snippetLanguage: 'rules',
    codeSnippet: `function isOwner(userId) {
  return request.auth != null && request.auth.uid == userId;
}

match /users/{userId} {
  allow read: if isOwner(userId) || isAdmin();
  allow create: if isOwner(userId) && (request.resource.data.role == 'customer' || isAdmin());
  allow update: if (isOwner(userId) && (request.resource.data.role == resource.data.role || isAdmin())) || isAdmin();
}`,
    x: 680,
    y: 350,
  },
  {
    id: 'int-medoo-axios',
    label: 'Interceptor Axios api_medoo',
    category: 'integration',
    subtitle: 'Tratamento 401 + Preservação de Payload 422',
    description:
      'Padrão consolidado no gorunn_gestao: intercepta 401 para logout limpo e muta apenas `error.message` mantendo `error.response` intacto para que o UI leia detalhes de validação 422.',
    weight: 8,
    tags: ['Axios', '401/422', 'Bearer Token'],
    sourcePaths: ['gorunn_gestao/src/services/api.ts'],
    snippetLanguage: 'typescript',
    codeSnippet: `api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    const backendMsg = error.response?.data?.mensagem;
    if (backendMsg) error.message = backendMsg;
    return Promise.reject(error);
  }
);`,
    x: 560,
    y: 470,
  },

  // === GOVERNANÇA & DOCUMENTAÇÃO ===
  {
    id: 'gov-agents-arquitetura',
    label: 'AGENTS.md + ARQUITETURA.md',
    category: 'governance',
    subtitle: 'Diretrizes de IA + Diagrama Mermaid + Áreas Protegidas',
    description:
      'Manual técnico obrigatório na raiz de cada projeto para orientar qualquer LLM (Gemini/Antigravity) sobre stack, design system, áreas protegidas e fluxo de dados.',
    weight: 10,
    tags: ['AGENTS.md', 'Mermaid', 'Onboarding IA'],
    sourcePaths: ['gorunn_gestao/AGENTS.md', 'Royaltattoosuply/ARQUITETURA.md'],
    x: 520,
    y: 120,
  },
  {
    id: 'gov-comercial-resguardo',
    label: 'Orçamento + Termo de Resguardo',
    category: 'governance',
    subtitle: 'Prazo 7–10 dias + Co-responsabilidade 24–48h + Pausa Automática',
    description:
      'Blindagem contratual da Datechnologia: define entrega modular, prazo de retorno do cliente (24–48h úteis) e cláusula de suspensão automática de prazo caso falte acesso Google/PIX/DNS ou aprovação.',
    weight: 10,
    tags: ['Contrato', 'Datechnologia', 'Prazo Protegido'],
    sourcePaths: [
      'Royaltattoosuply/ORCAMENTO_COMERCIAL.md',
      'Royaltattoosuply/TERMO_DE_RESGUARDO_E_PRAZOS.md',
    ],
    x: 270,
    y: 180,
  },
  {
    id: 'gov-auditoria-lgpd',
    label: 'Auditoria Técnica & LGPD/E-commerce',
    category: 'governance',
    subtitle: 'Checklist Pré-Entrega + Decreto 7.962/2013 + Zero Mock',
    description:
      'Roteiro final de qualidade antes de colocar um cliente no ar: tsc 0 erros, CookieBanner LGPD, dados de identificação no rodapé e higienização de pedidos de teste.',
    weight: 9,
    tags: ['LGPD', 'QA', 'Decreto 7.962/2013'],
    sourcePaths: ['Iv-Relojoalheria/RELATORIO_GERAL_AUDITORIA_LEGISLACAO.md'],
    x: 740,
    y: 170,
  },

  // === INTELIGÊNCIA DE MERCADO & AVERIGUAÇÕES DO AGENTE (POPULADOS PELA BUSCA INICIAL) ===
  {
    id: 'mkt-iv-relojoaria-prod',
    label: 'Audit: IV Relojoaria (Render)',
    category: 'integration',
    subtitle: 'HTTP 200 · 733ms · Score 96/100 · Cloudflare + Express',
    description:
      'Averiguação em produção (iv-relojoalheria.onrender.com): resposta em 733ms via Cloudflare CDN + Render Cloud, SPA React 19 ativa, HTTPS, LGPD e GTM operacionais.',
    weight: 10,
    tags: ['Score 96/100', '733ms', 'Render Cloud', 'Produção'],
    sourcePaths: ['https://iv-relojoalheria.onrender.com'],
    x: 270,
    y: 65,
  },
  {
    id: 'mkt-caminito-anvisa',
    label: 'Benchmark: Caminito Tattoo Supply',
    category: 'governance',
    subtitle: 'HTTP 200 · 2082ms · Score 92/100 · Registro ANVISA',
    description:
      'Benchmark nacional de Tattoo Supply: forte destaque em tintas e cartuchos homologados ANVISA/MS e marca própria. Latência de 2082ms em WooCommerce/jQuery evidencia vantagem competitiva de performance do padrão React 19 + Vite da Royal Tattoo Supply.',
    weight: 9,
    tags: ['ANVISA/MS', 'Tattoo Supply', 'WooCommerce 2.0s', 'Benchmark B2B'],
    sourcePaths: ['https://www.caminitotattoosupply.com.br'],
    x: 65,
    y: 195,
  },
  {
    id: 'mkt-ticketsports-next',
    label: 'Benchmark: Ticket Sports Brasil',
    category: 'component',
    subtitle: 'HTTP 200 · 1047ms · Score 87/100 · Next.js + Vercel',
    description:
      'Referência nacional em endurance e corridas de rua: utiliza Cloudflare + Vercel + Next.js, estruturando jornada do atleta por distância (5k/10k/21k), lotes progressivos e retirada de kits.',
    weight: 9,
    tags: ['Ticket Sports', 'Next.js', 'Lotes & Kits', 'Endurance'],
    sourcePaths: ['https://www.ticketsports.com.br'],
    x: 330,
    y: 585,
  },
  {
    id: 'mkt-atletis-lotes',
    label: 'Benchmark: Atletis Competições',
    category: 'component',
    subtitle: 'HTTP 200 · 1361ms · Score 88/100 · Lotes & Assessorias',
    description:
      'Plataforma de gestão esportiva com foco em compra em grupo para assessorias, virada automática de lotes, ficha médica integrada e check-in QR Code mobile — insumo direto para evolução do GoRunn.',
    weight: 8,
    tags: ['Assessorias', 'QR Code Kit', 'Virada de Lote', 'GoRunn Ref'],
    sourcePaths: ['https://www.atletis.com.br'],
    x: 515,
    y: 590,
  },
  {
    id: 'mkt-etiqueta-unica-cosc',
    label: 'Benchmark: Etiqueta Única (Relógios)',
    category: 'governance',
    subtitle: 'HTTP 200 · 854ms · Score 99/100 · Curadoria & Swiss Made',
    description:
      'Referência de alta gama no mercado secundário certificado: foco em laudo físico de autenticidade, selo Swiss Made/COSC, documentação original (Papers) e seguro de transporte.',
    weight: 9,
    tags: ['Swiss Made', 'COSC', 'Curadoria Luxo', 'Score 99/100'],
    sourcePaths: ['https://www.etiquetaunica.com.br'],
    x: 75,
    y: 80,
  },
  {
    id: 'mkt-sistemando-medoo',
    label: 'Audit: Sistemando API (GoRunn)',
    category: 'integration',
    subtitle: 'HTTP 200 · 1203ms · Score 75/100 · Nginx + PHP Medoo',
    description:
      'Servidor backend em produção (sistemando.com) que hospeda a api_medoo e api_extrator consumidas pelo gorunn_gestao via Bearer Token e interceptores Axios 401/422.',
    weight: 8,
    tags: ['Nginx', 'PHP Medoo', '1203ms', 'GoRunn Backend'],
    sourcePaths: ['https://sistemando.com'],
    x: 700,
    y: 580,
  },

  // === ENGENHARIA DE IA, PROMPTS & BONS COSTUMES DE AGENTES ===
  {
    id: 'ai-agents-md-standard',
    label: 'Padrão AGENTS.md (6 Pilares)',
    category: 'governance',
    subtitle: 'Comandos Executáveis + Tríade Always/Ask/Never + <150 Linhas',
    description:
      'Consenso técnico consolidado no GitHub e fóruns de ponta: 1. Comandos executáveis no topo; 2. Exemplos de código > prosa; 3. Tríade Always/Ask/Never; 4. Stack com versões estritas; 5. Propósito claro; 6. Orçamento < 150 linhas para evitar context drift.',
    weight: 10,
    tags: ['AGENTS.md', '6 Pilares', 'Always/Ask/Never', 'Context Budget'],
    sourcePaths: ['gorunn_gestao/AGENTS.md', 'MinhaIA/AGENTS.md', 'https://github.com/anthropics'],
    snippetLanguage: 'markdown',
    codeSnippet: `# Diretrizes para Agentes de IA — Projeto X

## 1. Comandos de Verificação Rápida
- \`npm run lint\` (\`tsc --noEmit\`)
- \`npm run build\`

## 2. Limites de Autonomia
- ALWAYS: Seguir paleta Dark Luxury, usar toast.success/toast.error, validar tipagem estrita.
- ASK: Modificar schemas de banco, alterar credenciais de API, instalar pacotes pesados.
- NEVER: Usar alert()/confirm(), ícones Sparkles ✨, badges neon ou ignorar erros do TypeScript.`,
    x: 490,
    y: 30,
  },
  {
    id: 'ai-cursor-modular-rules',
    label: 'Regras Modulares (.cursor/rules/*.mdc)',
    category: 'governance',
    subtitle: 'Glob Scoping + Frontmatter YAML + Carregamento Sob Demanda',
    description:
      'Padrão moderno de regras de contexto: divide instruções monolíticas em arquivos .mdc focados com filtros de glob (ex: globs: "src/services/**"). O agente só carrega as regras daquele domínio quando os arquivos correspondentes são abertos ou editados.',
    weight: 9,
    tags: ['Cursor Rules', '.mdc', 'Glob Scoping', 'Economia de Tokens'],
    sourcePaths: ['https://github.com/awesome-cursorrules'],
    snippetLanguage: 'markdown',
    codeSnippet: `---
description: Regras para Serviços e Persistência Reativa
globs: "src/services/**/*.{ts,tsx}"
alwaysApply: false
---

# Regras de Serviços Observable
- Todo serviço deve exportar singleton com método .subscribe(listener).
- Utilize chaves versionadas no localStorage.`,
    x: 610,
    y: 30,
  },
  {
    id: 'ai-context-budgeting',
    label: 'Orçamento de Contexto & Anti-Drift',
    category: 'architecture',
    subtitle: 'Prevenção de Alucinação + Prompt < 150 Linhas',
    description:
      'Técnica recomendada pelos principais laboratórios de IA: manter prompts mestres enxutos (< 150 linhas), delegar detalhes para documentação modular sob demanda e manter âncoras inegociáveis para evitar degradação de raciocínio em tarefas longas.',
    weight: 9,
    tags: ['Context Budget', 'Anti-Drift', 'Token Guard', 'Alucinação Zero'],
    sourcePaths: ['https://github.com/anthropics', 'MinhaIA/cortex'],
    x: 730,
    y: 30,
  },
  {
    id: 'ai-multi-perspective-views',
    label: 'Lentes Multi-Perspectiva de Negócio',
    category: 'architecture',
    subtitle: 'Engenharia + Comercial + Jurídico + UX Dark',
    description:
      'Matriz analítica quádrupla da Datechnologia que examina negócios sob 4 ângulos simultâneos: 1. Engenharia (stack, latência, resiliência); 2. Comercial (PIX, WhatsApp, prazo 7-10d); 3. Jurídico (ANVISA, Swiss Made, LGPD, Decreto 7.962); 4. UX & Branding (Dark Editorial, Cinzel, zero sparkles).',
    weight: 10,
    tags: ['4 Visões', 'Engenharia', 'Comercial', 'Jurídico', 'Dark UX'],
    sourcePaths: ['server/scoutEngine.mjs', 'Royaltattoosuply', 'Iv-Relojoalheria'],
    x: 850,
    y: 80,
  },
];

export const INITIAL_NEURAL_SYNAPSES: NeuralSynapse[] = [
  // Conexões da IV-Relojoalheria
  { id: 's-1', source: 'proj-iv-relojoaria', target: 'arch-observable-services', strength: 1.0, label: 'origina padrão' },
  { id: 's-2', source: 'proj-iv-relojoaria', target: 'arch-dark-editorial', strength: 0.9, label: 'estética luxo' },
  { id: 's-3', source: 'proj-iv-relojoaria', target: 'int-asaas-pix', strength: 1.0, label: 'polling 4s' },
  { id: 's-4', source: 'proj-iv-relojoaria', target: 'int-firebase-rules', strength: 1.0, label: 'regras RBAC' },
  { id: 's-5', source: 'proj-iv-relojoaria', target: 'gov-auditoria-lgpd', strength: 1.0, label: 'auditoria final' },
  { id: 's-6', source: 'proj-iv-relojoaria', target: 'arch-error-toast', strength: 0.85, label: 'ErrorBoundary' },

  // Conexões da Royal Tattoo Supply
  { id: 's-7', source: 'proj-royal-tattoo', target: 'arch-observable-services', strength: 1.0, label: 'consolida Pub/Sub' },
  { id: 's-8', source: 'proj-royal-tattoo', target: 'arch-dark-editorial', strength: 1.0, label: 'GUIA_ESTILO_LUXO' },
  { id: 's-9', source: 'proj-royal-tattoo', target: 'comp-smart-header', strength: 1.0, label: 'Smart Scroll' },
  { id: 's-10', source: 'proj-royal-tattoo', target: 'comp-admin-cockpit', strength: 0.95, label: 'Cockpit + DANFE' },
  { id: 's-11', source: 'proj-royal-tattoo', target: 'gov-comercial-resguardo', strength: 1.0, label: 'Termo Datechnologia' },
  { id: 's-12', source: 'proj-royal-tattoo', target: 'gov-agents-arquitetura', strength: 0.9, label: 'ARQUITETURA.md' },

  // Conexões Datechnologia & Gestão
  { id: 's-13', source: 'proj-datechnologia', target: 'arch-dark-editorial', strength: 0.8, label: 'branding escuro' },
  { id: 's-14', source: 'proj-datechnologia', target: 'gov-comercial-resguardo', strength: 0.85, label: 'marca contratada' },
  { id: 's-15', source: 'proj-datechnologia-gestao', target: 'comp-admin-cockpit', strength: 0.95, label: 'cockpit financeiro' },
  { id: 's-16', source: 'proj-datechnologia-gestao', target: 'arch-observable-services', strength: 0.75, label: 'DataContext' },

  // Conexões GoRunn Ecossistema
  { id: 's-17', source: 'proj-gorunn-gestao', target: 'gov-agents-arquitetura', strength: 1.0, label: 'AGENTS.md rigoroso' },
  { id: 's-18', source: 'proj-gorunn-gestao', target: 'arch-error-toast', strength: 1.0, label: 'Toast imperativo' },
  { id: 's-19', source: 'proj-gorunn-gestao', target: 'int-medoo-axios', strength: 1.0, label: 'interceptor 401/422' },
  { id: 's-20', source: 'proj-gorunn-gestao', target: 'comp-admin-cockpit', strength: 0.9, label: 'tabelas MoreHorizontal' },
  { id: 's-21', source: 'proj-gorunn-web', target: 'int-medoo-axios', strength: 0.7, label: 'API & Worker' },
  { id: 's-22', source: 'proj-gorunn-web', target: 'gov-agents-arquitetura', strength: 0.8, label: 'PENDENCIAS.md' },
  { id: 's-23', source: 'proj-gorunn-flutter', target: 'proj-gorunn-web', strength: 0.7, label: 'ecossistema GoRunn' },

  // Demais projetos
  { id: 's-24', source: 'proj-araujo-pericia', target: 'arch-dark-editorial', strength: 0.65, label: 'React 19 + Tailwind' },
  { id: 's-25', source: 'proj-curriculium', target: 'gov-agents-arquitetura', strength: 0.8, label: '.agents/skills' },
  { id: 's-26', source: 'proj-moodle-cco', target: 'arch-dark-editorial', strength: 0.75, label: 'moodle_dark_theme' },
  { id: 's-27', source: 'proj-moodle-copasa', target: 'proj-moodle-cco', strength: 0.95, label: 'trilha unificada' },
  { id: 's-28', source: 'proj-moodle-cco', target: 'gov-auditoria-lgpd', strength: 0.7, label: 'logs consolidados' },

  // Sinapses da Averiguação Inicial do Agente Autônomo
  { id: 's-29', source: 'mkt-iv-relojoaria-prod', target: 'proj-iv-relojoaria', strength: 1.0, label: 'telemetria 733ms' },
  { id: 's-30', source: 'mkt-iv-relojoaria-prod', target: 'int-asaas-pix', strength: 0.9, label: 'produção ativa' },
  { id: 's-31', source: 'mkt-etiqueta-unica-cosc', target: 'proj-iv-relojoaria', strength: 0.95, label: 'padrão Swiss Made/COSC' },
  { id: 's-32', source: 'mkt-etiqueta-unica-cosc', target: 'gov-auditoria-lgpd', strength: 0.85, label: 'score 99/100' },
  { id: 's-33', source: 'mkt-caminito-anvisa', target: 'proj-royal-tattoo', strength: 1.0, label: 'benchmark ANVISA B2B' },
  { id: 's-34', source: 'mkt-caminito-anvisa', target: 'comp-smart-header', strength: 0.8, label: 'supera latência 2s' },
  { id: 's-35', source: 'mkt-ticketsports-next', target: 'proj-gorunn-gestao', strength: 0.95, label: 'benchmark lotes/kits' },
  { id: 's-36', source: 'mkt-ticketsports-next', target: 'proj-gorunn-web', strength: 0.85, label: 'jornada atleta' },
  { id: 's-37', source: 'mkt-atletis-lotes', target: 'proj-gorunn-gestao', strength: 0.95, label: 'assessorias & cupons' },
  { id: 's-38', source: 'mkt-atletis-lotes', target: 'proj-gorunn-flutter', strength: 0.9, label: 'check-in QR Code app' },
  { id: 's-39', source: 'mkt-sistemando-medoo', target: 'int-medoo-axios', strength: 1.0, label: 'host api_medoo' },
  { id: 's-40', source: 'mkt-sistemando-medoo', target: 'proj-gorunn-gestao', strength: 0.95, label: 'backend comercial' },

  // Sinapses de Engenharia de IA, Prompts & Multi-Perspectiva
  { id: 's-41', source: 'ai-agents-md-standard', target: 'gov-agents-arquitetura', strength: 1.0, label: '6 pilares' },
  { id: 's-42', source: 'ai-agents-md-standard', target: 'proj-gorunn-gestao', strength: 0.95, label: 'AGENTS.md prático' },
  { id: 's-43', source: 'ai-cursor-modular-rules', target: 'gov-agents-arquitetura', strength: 0.9, label: 'scoping por glob' },
  { id: 's-44', source: 'ai-context-budgeting', target: 'ai-agents-md-standard', strength: 0.95, label: 'anti-drift <150L' },
  { id: 's-45', source: 'ai-multi-perspective-views', target: 'arch-dark-editorial', strength: 0.9, label: 'lente visual' },
  { id: 's-46', source: 'ai-multi-perspective-views', target: 'gov-comercial-resguardo', strength: 0.95, label: 'lente comercial' },
  { id: 's-47', source: 'ai-multi-perspective-views', target: 'gov-auditoria-lgpd', strength: 0.95, label: 'lente jurídica' },
  { id: 's-48', source: 'ai-multi-perspective-views', target: 'arch-observable-services', strength: 0.9, label: 'lente técnica' },
];

export const DNA_RULES_CATALOG: DnaRuleCard[] = [
  {
    id: 'dna-observable',
    title: 'Estado Reativo sem Complexidade (Observable Services)',
    pillar: 'Arquitetura',
    summary:
      'Em vez de montar Redux ou bibliotecas pesadas de estado, você centraliza cada domínio em uma classe singleton com `subscribe()` e persistência automática em `localStorage`.',
    rules: [
      'Cada domínio (`authService`, `productsService`, `ordersService`) vive em `src/services/*.ts`.',
      'O método `subscribe(listener)` entrega imediatamente o snapshot atual e retorna uma função de limpeza.',
      'Chaves de storage sempre versionadas (`<projeto>_<entidade>_v1`) com `try/catch` defensivo.',
    ],
    originProjects: ['Iv-Relojoalheria', 'Royaltattoosuply'],
    snippetTitle: 'Template Observable Service (Pub/Sub)',
    snippetCode: `type Listener<T> = (data: T) => void;

export class ObservableStore<T> {
  private listeners: Listener<T>[] = [];
  constructor(private key: string, private fallback: T) {}

  get(): T {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? (JSON.parse(raw) as T) : this.fallback;
    } catch {
      return this.fallback;
    }
  }

  set(next: T): void {
    localStorage.setItem(this.key, JSON.stringify(next));
    this.listeners.forEach((fn) => fn(next));
  }

  subscribe(fn: Listener<T>): () => void {
    this.listeners.push(fn);
    fn(this.get());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }
}`,
  },
  {
    id: 'dna-visual-luxury',
    title: 'Estética Dark Editorial & Zero Vícios de IA',
    pillar: 'Design System',
    summary:
      'Seus projetos rejeitam o visual genérico de templates de IA. Você usa superfícies escuras profundas, divisórias hairline de 1px, tipografia clássica/técnica e identificadores rastreáveis.',
    rules: [
      'PROIBIDO: ícones de estrelinhas (Sparkles), badges neon roxo/azul em pílula ou Bootstrap/jQuery.',
      'PROIBIDO: `alert()` e `confirm()` nativos do navegador — usar sempre `toast.success()` / `toast.error()`.',
      'OBRIGATÓRIO: atributo `id` ou `data-ref` em todo botão, input e seção relevante.',
      'Tabelas de dados limitam a 1–2 ações rápidas visíveis por linha; o restante vai no dropdown `···` (`MoreHorizontal`).',
    ],
    originProjects: ['Royaltattoosuply', 'gorunn_gestao', 'Iv-Relojoalheria'],
    snippetTitle: 'Sistema Toast Imperativo (Zero Context)',
    snippetCode: `import { toast } from '@/components/Toast';

// Em qualquer lugar do código:
toast.success('Projeto materializado com sucesso!');
toast.warning('Estoque crítico: 2 unidades restantes.');
toast.error('Token expirado. Faça login novamente.');`,
  },
  {
    id: 'dna-resguardo',
    title: 'Blindagem Comercial & Pausa de Cronograma (Datechnologia)',
    pillar: 'Comercial & Resguardo',
    summary:
      'Todo orçamento que você entrega já nasce acompanhado do Anexo I de Resguardo, protegendo a Datechnologia contra atrasos causados por falta de acessos ou demora do cliente.',
    rules: [
      'Prazo padrão claro: 7 a 10 dias úteis após entrada/aceite, com 5 dias corridos de homologação.',
      'Co-responsabilidade explícita do cliente: envio de acessos (Google Meu Negócio, PIX/Asaas, DNS) e respostas em 24–48h úteis.',
      'Cláusula 3 de Pausa Automática: pendência exclusiva do cliente suspende a contagem do prazo sem configurar mora.',
      'Comunicações por WhatsApp oficial e e-mail servem como registro formal de datas.',
    ],
    originProjects: ['Royaltattoosuply', 'datechnologia'],
    snippetTitle: 'Cláusula Padrão de Resguardo (Cláusula 3.1)',
    snippetCode: `3.1. Pausa Automática da Contagem de Prazo:
Caso haja dependência exclusiva de ação por parte do Contratante (como criação de contas, fornecimento de senhas/acessos, respostas a itens obrigatórios ou aprovação de etapas), a contagem do prazo de entrega ficará automaticamente suspensa a partir da notificação até a efetiva regularização da pendência, não configurando mora ou atraso por parte da Datechnologia.`,
  },
  {
    id: 'dna-seguranca-qa',
    title: 'Segurança RBAC, PIX Polling & Auditoria Pré-Entrega',
    pillar: 'Segurança & API',
    summary:
      'Antes de liberar qualquer sistema para um cliente real, você aplica trava contra lockout de admin, valida Firestore Rules, ativa ErrorBoundary e audita LGPD/Decreto do E-commerce.',
    rules: [
      'AdminPanel impede que o administrador logado revogue o próprio cargo por acidente.',
      'Interceptor Axios preserva `error.response` (muta apenas `error.message`) e trata `401` limpando sessão.',
      'Auditoria final exige `tsc --noEmit` com 0 erros, `CookieBanner` LGPD, dados legais no rodapé e limpeza de dados de teste.',
    ],
    originProjects: ['Iv-Relojoalheria', 'gorunn_gestao'],
    snippetTitle: 'Bloqueio contra Auto-Revogação de Admin',
    snippetCode: `const handleToggleRole = (targetUser: User) => {
  if (currentUser && targetUser.id === currentUser.id) {
    toast.warning('Você não pode revogar seu próprio acesso administrativo.');
    return;
  }
  const nextRole = targetUser.role === 'admin' ? 'customer' : 'admin';
  authService.updateUserRole(targetUser.id, nextRole);
  toast.success(\`Perfil de \${targetUser.name} atualizado para \${nextRole}.\`);
};`,
  },
  {
    id: 'dna-agents-6-pillars',
    title: 'Engenharia de Contexto para Agentes de IA (Padrão 6 Pilares)',
    pillar: 'Engenharia de IA & Prompts',
    summary:
      'Padronização formal de instruções para agentes e LLMs baseada no consenso da comunidade (Anthropic, Cursor e ecossistemas open-source). Mantém IAs alinhadas sem alucinações ou context drift.',
    rules: [
      '1. Executable Commands First: liste os comandos de checagem imediata no topo do arquivo (`tsc --noEmit`, `npm run build`).',
      '2. Code Examples > Prosa: inclua snippets de código concretos e funcionais em vez de explicações conceituais abstratas.',
      '3. Tríade Always / Ask / Never: demarque o que o agente deve sempre fazer, o que exige confirmação e o que é terminantemente proibido.',
      '4. Explicit Tech Stack: declare versões exatas (React 19, Tailwind v4, TypeScript ~5.8) para evitar APIs legadas.',
      '5. Purpose-Driven Scope: indique a razão de existência do sistema e os limites arquiteturais.',
      '6. Context Budgeting (< 150 linhas): mantenha o arquivo conciso para preservar a janela de atenção e evitar degradação.',
    ],
    originProjects: ['gorunn_gestao', 'MinhaIA', 'GitHub Best Practices'],
    snippetTitle: 'Template Recomendado AGENTS.md (6 Pilares)',
    snippetCode: `# Diretrizes para Agentes de IA — Projeto X

## 1. Comandos de Verificação Rápida
- \`npm run lint\` (\`tsc --noEmit\`)
- \`npm run build\`

## 2. Limites de Autonomia
- ALWAYS: Seguir paleta Dark Luxury, usar toast imperativo, validar tipagem estrita.
- ASK: Modificar schemas de banco, alterar credenciais de API, instalar pacotes pesados.
- NEVER: Usar alert()/confirm(), ícones Sparkles ✨, badges neon ou ignorar erros do TypeScript.`,
  },
  {
    id: 'dna-cursor-mdc-modular',
    title: 'Regras Modulares por Arquivo (.cursor/rules/*.mdc)',
    pillar: 'Engenharia de IA & Prompts',
    summary:
      'Em vez de concentrar centenas de instruções em um único arquivo inchado, fragmente as diretrizes em regras .mdc com metadados YAML e filtros de glob para ativação condicional inteligente.',
    rules: [
      'Utilize frontmatter YAML com `description`, `globs` e `alwaysApply: false` para regras de domínio específico.',
      'Agrupe por especialidade: regras de UI/Tailwind aplicadas apenas em `src/components/**`, regras de dados em `src/services/**`.',
      'Evite colisões de instruções: cada arquivo .mdc possui escopo único e objetivo claro.',
      'Economia de tokens: o modelo não carrega regras de backend quando está editando CSS/Tailwind.',
    ],
    originProjects: ['MinhaIA', 'Curriculium', 'awesome-cursorrules'],
    snippetTitle: 'Exemplo de Regra .mdc com Glob Scoping',
    snippetCode: `---
description: Regras para Serviços e Persistência Reativa
globs: "src/services/**/*.{ts,tsx}"
alwaysApply: false
---

# Regras de Serviços Observable
- Todo serviço deve exportar singleton com método .subscribe(listener).
- Utilize chaves versionadas no localStorage.`,
  },
  {
    id: 'dna-multiperspective-audit',
    title: 'Auditoria Multi-Lente de Negócios e Sistemas',
    pillar: 'Engenharia de IA & Prompts',
    summary:
      'Matriz de 4 lentes analíticas da Datechnologia que permite a qualquer agente ou IA avaliar negócios de mercado de ponta a ponta: Engenharia, Comercial, Jurídico e UX.',
    rules: [
      'Lente 1 (Engenharia): Stack, latência de TTFB, arquitetura SPA/SSR e resiliência via Observable Services.',
      'Lente 2 (Comercial): Canal wa.me, checkout PIX instantâneo com desconto e entrega em 7–10 dias úteis.',
      'Lente 3 (Jurídico & Compliance): Identificação no rodapé (Decreto 7.962/2013), LGPD, homologações específicas (ANVISA para tattoo, Swiss Made/COSC para relojoaria) e Termo de Resguardo.',
      'Lente 4 (UX & Branding): Paleta Dark Luxury (#08090c, #c59b27), Cinzel nobre e zero vícios visuais de IA (zero sparkles).',
    ],
    originProjects: ['Royaltattoosuply', 'Iv-Relojoalheria', 'gorunn_gestao'],
    snippetTitle: 'Estrutura de Análise Quádrupla (ScoutViewsAnalysis)',
    snippetCode: `export interface ScoutViewsAnalysis {
  engineering: { stack: string[]; latencyGrade: string; recommendations: string[] };
  commercial: { pixAdopted: boolean; whatsappFound: boolean; proposalPoints: string[] };
  legal: { lgpdCompliant: boolean; decreeEcommerce: boolean; sectorSpecific: string };
  uxBranding: { darkPaletteGrade: string; typographyAudit: string; zeroSparkles: boolean };
}`,
  },
];
