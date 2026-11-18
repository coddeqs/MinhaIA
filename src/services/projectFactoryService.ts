import {
  DesignDirection,
  GeneratedFile,
  ProjectArchetype,
  ProjectBlueprintConfig,
} from '../types';

export interface DesignDirectionMeta {
  id: DesignDirection;
  label: string;
  subtitle: string;
  isDark: boolean;
  bg: string;
  surface: string;
  footerBg: string;
  textPrimary: string;
  textMuted: string;
  borderColor: string;
  cardShadow: string;
  radiusClass: string;
  buttonTextHex: string;
  defaultAccent: string;
  defaultAccentName: string;
  fontDisplay: string;
  fontSans: string;
  googleFontsUrl: string;
}

export const DESIGN_DIRECTIONS_META: Record<DesignDirection, DesignDirectionMeta> = {
  'minimal-light': {
    id: 'minimal-light',
    label: 'Editorial Clean Light',
    subtitle: 'Alabaster claro, tipografia serifada refinada e respiro amplo',
    isDark: false,
    bg: '#FAFAF9',
    surface: '#FFFFFF',
    footerBg: '#F5F5F4',
    textPrimary: '#1C1917',
    textMuted: '#57534E',
    borderColor: '#E7E5E4',
    cardShadow: 'shadow-sm',
    radiusClass: 'rounded-sm',
    buttonTextHex: '#FFFFFF',
    defaultAccent: '#0F766E',
    defaultAccentName: 'Emerald Teal',
    fontDisplay: '"Instrument Serif", Georgia, serif',
    fontSans: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
  },
  'bento-saas': {
    id: 'bento-saas',
    label: 'SaaS Moderno & Bento Grid',
    subtitle: 'Slate limpo, cards modulares de alta legibilidade e foco em produto',
    isDark: false,
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    footerBg: '#F1F5F9',
    textPrimary: '#0F172A',
    textMuted: '#475569',
    borderColor: '#E2E8F0',
    cardShadow: 'shadow-sm',
    radiusClass: 'rounded-2xl',
    buttonTextHex: '#FFFFFF',
    defaultAccent: '#2563EB',
    defaultAccentName: 'Cobalt Tech',
    fontDisplay: '"Space Grotesk", -apple-system, sans-serif',
    fontSans: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap',
  },
  'neo-brutalist': {
    id: 'neo-brutalist',
    label: 'Neo-Brutalismo Expressivo',
    subtitle: 'Alto contraste, bordas sólidas marcadas, sombras duras e energia jovem',
    isDark: false,
    bg: '#F4F4F0',
    surface: '#FFFFFF',
    footerBg: '#EAEAE4',
    textPrimary: '#111111',
    textMuted: '#3F3F46',
    borderColor: '#111111',
    cardShadow: 'shadow-[4px_4px_0px_#111111]',
    radiusClass: 'rounded-none',
    buttonTextHex: '#111111',
    defaultAccent: '#FF5C00',
    defaultAccentName: 'Signal Orange',
    fontDisplay: '"Syne", sans-serif',
    fontSans: '"DM Sans", -apple-system, sans-serif',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@500&family=Syne:wght@600;700;800&display=swap',
  },
  'organic-natural': {
    id: 'organic-natural',
    label: 'Orgânico & Bem-Estar',
    subtitle: 'Tons terrosos suaves, areia quente e estética acolhedora',
    isDark: false,
    bg: '#F5F2EB',
    surface: '#FFFDF9',
    footerBg: '#ECE7DC',
    textPrimary: '#292524',
    textMuted: '#57534E',
    borderColor: '#D6D3CD',
    cardShadow: 'shadow-sm',
    radiusClass: 'rounded-xl',
    buttonTextHex: '#FFFFFF',
    defaultAccent: '#3F6212',
    defaultAccentName: 'Olive Moss',
    fontDisplay: '"Cormorant Garamond", Georgia, serif',
    fontSans: '"DM Sans", -apple-system, sans-serif',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap',
  },
  'dark-luxury': {
    id: 'dark-luxury',
    label: 'Dark Luxury Editorial',
    subtitle: 'Obsidian profundo (#08090c), divisórias hairline 1px e acento metálico',
    isDark: true,
    bg: '#08090c',
    surface: '#0e1017',
    footerBg: '#050608',
    textPrimary: '#F5F5F5',
    textMuted: '#A1A1AA',
    borderColor: 'rgba(255, 255, 255, 0.12)',
    cardShadow: 'shadow-none',
    radiusClass: 'rounded-none',
    buttonTextHex: '#08090c',
    defaultAccent: '#c59b27',
    defaultAccentName: 'Royal Gold',
    fontDisplay: '"Cinzel", Georgia, serif',
    fontSans: '"Plus Jakarta Sans", -apple-system, sans-serif',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap',
  },
  'none': {
    id: 'none',
    label: 'Sem Direção Predefinida (Branco / Neutro)',
    subtitle: 'Base limpa sem regras estilísticas prévias, ideal para prototipagem livre',
    isDark: false,
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    footerBg: '#F8FAFC',
    textPrimary: '#0F172A',
    textMuted: '#64748B',
    borderColor: '#E2E8F0',
    cardShadow: 'shadow-sm',
    radiusClass: 'rounded-lg',
    buttonTextHex: '#FFFFFF',
    defaultAccent: '#3B82F6',
    defaultAccentName: 'Blue Standard',
    fontDisplay: '"Inter", -apple-system, sans-serif',
    fontSans: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap',
  },
  'custom': {
    id: 'custom',
    label: 'Direção Personalizada',
    subtitle: 'Estilo livre orientado por prompt descritivo',
    isDark: false,
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    footerBg: '#F1F5F9',
    textPrimary: '#0F172A',
    textMuted: '#64748B',
    borderColor: '#E2E8F0',
    cardShadow: 'shadow-sm',
    radiusClass: 'rounded-xl',
    buttonTextHex: '#FFFFFF',
    defaultAccent: '#6366F1',
    defaultAccentName: 'Electric Indigo',
    fontDisplay: '"Plus Jakarta Sans", -apple-system, sans-serif',
    fontSans: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap',
  },
};

export function resolveDesignTheme(cfg: ProjectBlueprintConfig): DesignDirectionMeta {
  if (cfg.designDirection === 'custom' && cfg.customDesignPrompt) {
    const isDark = /dark|escuro|preto|noite|black|noturno/i.test(cfg.customDesignPrompt);
    return {
      id: 'custom',
      label: 'Direção Personalizada',
      subtitle: cfg.customDesignPrompt,
      isDark,
      bg: isDark ? '#090D16' : '#F8FAFC',
      surface: isDark ? '#111827' : '#FFFFFF',
      footerBg: isDark ? '#060910' : '#F1F5F9',
      textPrimary: isDark ? '#F8FAFC' : '#0F172A',
      textMuted: isDark ? '#94A3B8' : '#64748B',
      borderColor: isDark ? 'rgba(148, 163, 184, 0.16)' : '#E2E8F0',
      cardShadow: 'shadow-sm',
      radiusClass: /brutal|quadrad|reto/i.test(cfg.customDesignPrompt) ? 'rounded-none' : 'rounded-xl',
      buttonTextHex: '#FFFFFF',
      defaultAccent: cfg.accentColorHex || '#6366F1',
      defaultAccentName: cfg.accentName || 'Custom Accent',
      fontDisplay: '"Plus Jakarta Sans", "Inter", sans-serif',
      fontSans: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      googleFontsUrl:
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap',
    };
  }

  const dir = cfg.designDirection ?? 'minimal-light';
  return DESIGN_DIRECTIONS_META[dir] || DESIGN_DIRECTIONS_META['minimal-light'];
}

export function slugifyProjectName(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'novo-projeto';
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function createDefaultBlueprint(
  archetype: ProjectArchetype = 'ecommerce-luxury'
): ProjectBlueprintConfig {
  const isCockpit = archetype === 'saas-cockpit';
  const isInstitutional = archetype === 'institutional-editorial';
  const defaultDirection: DesignDirection = isCockpit
    ? 'bento-saas'
    : isInstitutional
      ? 'minimal-light'
      : 'organic-natural';
  const theme = DESIGN_DIRECTIONS_META[defaultDirection];

  return {
    projectName: isCockpit
      ? 'Painel Operacional Cliente'
      : isInstitutional
        ? 'Portal Editorial Moderno'
        : 'Loja & Studio Exclusive',
    projectSlug: isCockpit
      ? 'painel-operacional-cliente'
      : isInstitutional
        ? 'portal-editorial-moderno'
        : 'loja-studio-exclusive',
    clientName: 'Cliente Exemplo LTDA',
    cityState: 'Brasília - DF',
    contractorName: 'Datechnologia',
    whatsappNumber: '5561999999999',
    archetype,
    designDirection: defaultDirection,
    beautification: {
      impeccableDesignMd: true,
      motionAnimations: true,
      shadcnUtils: true,
      bentoAndPatterns: true,
    },
    accentColorHex: theme.defaultAccent,
    accentName: theme.defaultAccentName,
    deliveryDaysMin: 7,
    deliveryDaysMax: 10,
    totalValueBRL: isCockpit ? 4800 : isInstitutional ? 2400 : 3800,
    pixDiscountPercent: 5,
    includeNoIndexB2B: archetype === 'ecommerce-luxury',
    modules: {
      authObservable: true,
      catalogAndStock: !isInstitutional,
      cartAndCheckoutPix: archetype === 'ecommerce-luxury',
      whatsappIntegration: true,
      adminCockpit: !isInstitutional,
      asaasPolling: archetype === 'ecommerce-luxury',
      firestoreRules: archetype !== 'institutional-editorial',
      errorBoundaryAndToast: true,
    },
    docs: {
      agentsMd: true,
      arquiteturaMd: true,
      guiaEstiloMd: true,
      painelAdminMd: !isInstitutional,
      orcamentoComercialMd: true,
      termoResguardoMd: true,
      pendenciasMd: true,
      auditoriaLegislacaoMd: true,
    },
  };
}

function buildConfigFiles(cfg: ProjectBlueprintConfig): GeneratedFile[] {
  const theme = resolveDesignTheme(cfg);
  const beautify = cfg.beautification ?? {
    impeccableDesignMd: true,
    motionAnimations: true,
    shadcnUtils: true,
    bentoAndPatterns: true,
  };

  const dependencies: Record<string, string> = {
    'lucide-react': '^0.546.0',
    react: '^19.0.1',
    'react-dom': '^19.0.1',
  };

  if (beautify.shadcnUtils) {
    dependencies.clsx = '^2.1.1';
    dependencies['tailwind-merge'] = '^3.0.2';
  }
  if (beautify.motionAnimations) {
    dependencies.motion = '^12.0.0';
  }

  const pkgJson = {
    name: cfg.projectSlug,
    private: true,
    version: '1.0.0',
    type: 'module',
    scripts: {
      dev: 'vite --port=3000',
      build: 'tsc --noEmit && vite build',
      preview: 'vite preview',
      lint: 'tsc --noEmit',
    },
    dependencies,
    devDependencies: {
      '@tailwindcss/vite': '^4.1.14',
      '@types/node': '^22.14.0',
      '@types/react': '^19.0.10',
      '@types/react-dom': '^19.0.4',
      '@vitejs/plugin-react': '^5.0.4',
      tailwindcss: '^4.1.14',
      typescript: '~5.8.2',
      vite: '^6.2.3',
    },
  };

  const viteConfig = `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: false,
  },
});
`;

  const tsConfig = `{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "strict": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "include": ["src"]
}
`;

  const robotsMeta = cfg.includeNoIndexB2B
    ? '\n    <meta name="robots" content="noindex, nofollow" />'
    : '';

  const indexHtml = `<!doctype html>
<html lang="pt-BR" class="${theme.isDark ? 'dark' : 'light'}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />${robotsMeta}
    <title>${cfg.projectName} — ${cfg.clientName}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="${theme.googleFontsUrl}"
      rel="stylesheet"
    />
  </head>
  <body class="antialiased" style="background-color: ${theme.bg}; color: ${theme.textPrimary}">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

  const gitignore = `node_modules
dist
.env
.env.local
.env.production
.firebase
*.log
`;

  const envExample = `# Credenciais & Integrações — ${cfg.projectName}
VITE_APP_NAME="${cfg.projectName}"
VITE_WHATSAPP_NUMBER="${cfg.whatsappNumber}"
VITE_ASAAS_ENV="sandbox"
VITE_API_BASE_URL="http://localhost:3001"
`;

  return [
    {
      path: 'package.json',
      category: 'config',
      description: 'Dependências padrão React 19 + Vite 6 + Tailwind v4 + Lucide',
      content: JSON.stringify(pkgJson, null, 2) + '\n',
    },
    {
      path: 'vite.config.ts',
      category: 'config',
      description: 'Configuração Vite com Tailwind v4 e alias @/*',
      content: viteConfig,
    },
    {
      path: 'tsconfig.json',
      category: 'config',
      description: 'TypeScript estrito padrão Datechnologia',
      content: tsConfig,
    },
    {
      path: 'index.html',
      category: 'config',
      description: 'HTML base com Google Fonts (Cinzel, Plus Jakarta Sans, JetBrains Mono)',
      content: indexHtml,
    },
    {
      path: '.gitignore',
      category: 'config',
      description: 'Ignora build, env e caches locais',
      content: gitignore,
    },
    {
      path: '.env.example',
      category: 'config',
      description: 'Variáveis de ambiente esperadas para integrações',
      content: envExample,
    },
  ];
}

function buildCoreSourceFiles(cfg: ProjectBlueprintConfig): GeneratedFile[] {
  const storagePrefix = cfg.projectSlug.replace(/-/g, '_');
  const theme = resolveDesignTheme(cfg);
  const beautify = cfg.beautification ?? {
    impeccableDesignMd: true,
    motionAnimations: true,
    shadcnUtils: true,
    bentoAndPatterns: true,
  };

  const indexCss = `@import "tailwindcss";

@theme {
  --font-display: ${theme.fontDisplay};
  --font-sans: ${theme.fontSans};
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

:root {
  color-scheme: ${theme.isDark ? 'dark' : 'light'};
  --bg-app: ${theme.bg};
  --bg-surface: ${theme.surface};
  --bg-footer: ${theme.footerBg};
  --text-primary: ${theme.textPrimary};
  --text-muted: ${theme.textMuted};
  --accent-primary: ${cfg.accentColorHex};
  --border-subtle: ${theme.borderColor};
}

body {
  background-color: var(--bg-app);
  color: var(--text-primary);
  font-family: var(--font-sans);
}
`;

  const typesTs = `export type UserRole = 'admin' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  stock: number;
  active: boolean;
  description: string;
  imageUrl?: string;
}

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  code: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  discountPix: number;
  total: number;
  paymentMethod: 'pix' | 'credit_card' | 'whatsapp';
  status: OrderStatus;
  trackingCode?: string;
  createdAt: string;
}
`;

  const errorBoundaryTsx = `import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Erro capturado pelo ErrorBoundary:', error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          id="error-boundary-fallback"
          className="min-h-screen bg-[#08090c] text-[#F5F5F5] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#0e1017] border border-white/10 p-8 text-center space-y-4">
            <div className="w-12 h-12 mx-auto border border-[#c59b27]/40 bg-[#c59b27]/10 flex items-center justify-center text-[#c59b27]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-display uppercase tracking-[0.15em] text-white">
              Recuperação de Estabilidade
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Ocorreu uma oscilação pontual na interface. Seus dados locais permanecem preservados.
            </p>
            <button
              id="btn-error-boundary-reload"
              data-ref="error-boundary-reload"
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#c59b27] text-black text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Recarregar Aplicação
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
`;

  const toastTsx = `import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Info, X, XCircle } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title?: string;
  message: string;
  duration: number;
}

type Listener = (items: ToastItem[]) => void;

let seq = 0;
let items: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) {
    listener([...items]);
  }
}

function dismiss(id: number): void {
  items = items.filter((item) => item.id !== id);
  emit();
}

function push(kind: ToastKind, message: string, opts?: { title?: string; duration?: number }): number {
  const id = ++seq;
  const duration = opts?.duration ?? (kind === 'error' || kind === 'warning' ? 7000 : 4000);
  items = [...items, { id, kind, title: opts?.title, message, duration }];
  emit();
  if (duration > 0) {
    window.setTimeout(() => dismiss(id), duration);
  }
  return id;
}

export const toast = {
  success: (message: string, opts?: { title?: string; duration?: number }) =>
    push('success', message, opts),
  error: (message: string, opts?: { title?: string; duration?: number }) =>
    push('error', message, opts),
  warning: (message: string, opts?: { title?: string; duration?: number }) =>
    push('warning', message, opts),
  info: (message: string, opts?: { title?: string; duration?: number }) =>
    push('info', message, opts),
  dismiss,
};

const STYLE_MAP: Record<ToastKind, { border: string; bg: string; color: string; Icon: typeof CheckCircle; label: string }> = {
  success: { border: 'border-emerald-500/30', bg: 'bg-[#0b1612]', color: 'text-emerald-400', Icon: CheckCircle, label: 'Sucesso' },
  error: { border: 'border-red-500/30', bg: 'bg-[#180c0d]', color: 'text-red-400', Icon: XCircle, label: 'Erro' },
  warning: { border: 'border-amber-500/30', bg: 'bg-[#171209]', color: 'text-amber-400', Icon: AlertTriangle, label: 'Atenção' },
  info: { border: 'border-blue-500/30', bg: 'bg-[#0b121c]', color: 'text-blue-400', Icon: Info, label: 'Info' },
};

export function ToastHost() {
  const [list, setList] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener: Listener = setList;
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  if (list.length === 0) return null;

  return (
    <div
      id="toast-host"
      data-ref="toast-host"
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {list.map((item) => {
        const cfg = STYLE_MAP[item.kind];
        const Icon = cfg.Icon;
        return (
          <div
            key={item.id}
            data-ref={\`toast-item-\${item.kind}\`}
            className={\`pointer-events-auto border \${cfg.border} \${cfg.bg} p-3.5 shadow-2xl flex items-start gap-3\`}
          >
            <Icon className={\`w-4 h-4 mt-0.5 shrink-0 \${cfg.color}\`} />
            <div className="flex-1 min-w-0">
              <p className={\`text-xs font-semibold uppercase tracking-wider \${cfg.color}\`}>
                {item.title ?? cfg.label}
              </p>
              <p className="text-xs text-zinc-200 mt-0.5 leading-relaxed">{item.message}</p>
            </div>
            <button
              id={\`btn-dismiss-toast-\${item.id}\`}
              data-ref="toast-dismiss"
              type="button"
              onClick={() => dismiss(item.id)}
              className="text-zinc-400 hover:text-white transition cursor-pointer"
              aria-label="Fechar notificação"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
`;

  const mainTsx = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
`;

  const authServiceTs = `import { User, UserRole } from '../types';

interface StoredUser extends User {
  passwordHash: string;
}

const USERS_KEY = '${storagePrefix}_users_v1';
const ACTIVE_USER_KEY = '${storagePrefix}_active_user_v1';

const DEFAULT_USERS: StoredUser[] = [
  {
    id: 'user-admin-1',
    name: 'Administrador Principal',
    email: 'admin@${cfg.projectSlug}.com.br',
    phone: '${cfg.whatsappNumber}',
    role: 'admin',
    createdAt: '${new Date().toISOString()}',
    passwordHash: 'admin123',
  },
  {
    id: 'user-customer-1',
    name: 'Cliente Demonstração',
    email: 'cliente@exemplo.com.br',
    role: 'customer',
    createdAt: '${new Date().toISOString()}',
    passwordHash: '123456',
  },
];

type Listener = (user: User | null) => void;

class AuthService {
  private listeners: Listener[] = [];

  constructor() {
    if (typeof window !== 'undefined' && !localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    }
  }

  getAllUsers(): User[] {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const list: StoredUser[] = raw ? JSON.parse(raw) : DEFAULT_USERS;
      return list.map(({ passwordHash: _ignored, ...safe }) => safe);
    } catch {
      return [];
    }
  }

  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(ACTIVE_USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  loginDemoAdmin(): User {
    const admin = this.getAllUsers().find((u) => u.role === 'admin') ?? {
      id: DEFAULT_USERS[0].id,
      name: DEFAULT_USERS[0].name,
      email: DEFAULT_USERS[0].email,
      role: 'admin' as UserRole,
      createdAt: DEFAULT_USERS[0].createdAt,
    };
    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(admin));
    this.emit(admin);
    return admin;
  }

  logout(): void {
    localStorage.removeItem(ACTIVE_USER_KEY);
    this.emit(null);
  }

  updateUserRole(userId: string, nextRole: UserRole): { ok: boolean; error?: string } {
    const active = this.getCurrentUser();
    if (active && active.id === userId && nextRole !== 'admin') {
      return { ok: false, error: 'Você não pode revogar seus próprios privilégios de admin.' };
    }
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const list: StoredUser[] = raw ? JSON.parse(raw) : DEFAULT_USERS;
      const updated = list.map((u) => (u.id === userId ? { ...u, role: nextRole } : u));
      localStorage.setItem(USERS_KEY, JSON.stringify(updated));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Falha ao atualizar perfil.' };
    }
  }

  private emit(user: User | null): void {
    this.listeners.forEach((fn) => fn(user));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    listener(this.getCurrentUser());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const authService = new AuthService();
`;

  const productsServiceTs = `import { ProductItem } from '../types';

const PRODUCTS_KEY = '${storagePrefix}_products_v1';

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-1',
    sku: 'SKU-001',
    name: 'Item Principal Linha Signature',
    category: 'Destaques',
    price: 450,
    originalPrice: 520,
    stock: 8,
    active: true,
    description: 'Item inicial configurado pelo gerador MinhaIA.',
  },
  {
    id: 'prod-2',
    sku: 'SKU-002',
    name: 'Edição Especial Estoque Crítico',
    category: 'Coleção',
    price: 890,
    stock: 2,
    active: true,
    description: 'Item de demonstração para disparo de alerta de estoque <= 3.',
  },
];

type Listener = (items: ProductItem[]) => void;

class ProductsService {
  private listeners: Listener[] = [];

  constructor() {
    if (typeof window !== 'undefined' && !localStorage.getItem(PRODUCTS_KEY)) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
    }
  }

  getAll(): ProductItem[] {
    try {
      const raw = localStorage.getItem(PRODUCTS_KEY);
      return raw ? (JSON.parse(raw) as ProductItem[]) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  }

  save(product: ProductItem): void {
    const list = this.getAll();
    const idx = list.findIndex((p) => p.id === product.id);
    if (idx >= 0) list[idx] = product;
    else list.unshift(product);
    this.saveAll(list);
  }

  adjustStock(productId: string, delta: number): void {
    const list = this.getAll().map((p) =>
      p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
    );
    this.saveAll(list);
  }

  toggleActive(productId: string): void {
    const list = this.getAll().map((p) =>
      p.id === productId ? { ...p, active: !p.active } : p
    );
    this.saveAll(list);
  }

  private saveAll(list: ProductItem[]): void {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));
    this.listeners.forEach((fn) => fn(list));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    listener(this.getAll());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const productsService = new ProductsService();
`;

  const ordersServiceTs = `import { Order, OrderItem, OrderStatus } from '../types';

const ORDERS_KEY = '${storagePrefix}_orders_v1';
const PIX_DISCOUNT_RATE = ${cfg.pixDiscountPercent / 100};

type Listener = (orders: Order[]) => void;

class OrdersService {
  private listeners: Listener[] = [];

  getAll(): Order[] {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      return raw ? (JSON.parse(raw) as Order[]) : [];
    } catch {
      return [];
    }
  }

  createOrder(input: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    items: OrderItem[];
    paymentMethod: 'pix' | 'credit_card' | 'whatsapp';
  }): Order {
    const subtotal = input.items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
    const discountPix = input.paymentMethod === 'pix' ? Number((subtotal * PIX_DISCOUNT_RATE).toFixed(2)) : 0;
    const total = Number((subtotal - discountPix).toFixed(2));
    const code = \`${cfg.projectSlug.slice(0, 5).toUpperCase()}-\${Math.floor(100000 + Math.random() * 900000)}\`;

    const order: Order = {
      id: \`ord-\${Date.now()}\`,
      code,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      items: input.items,
      subtotal,
      discountPix,
      total,
      paymentMethod: input.paymentMethod,
      status: 'pending_payment',
      createdAt: new Date().toISOString(),
    };

    const next = [order, ...this.getAll()];
    this.saveAll(next);
    return order;
  }

  updateStatus(orderId: string, status: OrderStatus): void {
    const next = this.getAll().map((o) => (o.id === orderId ? { ...o, status } : o));
    this.saveAll(next);
  }

  private saveAll(list: Order[]): void {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
    this.listeners.forEach((fn) => fn(list));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    listener(this.getAll());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const ordersService = new OrdersService();
`;

  const asaasServiceTs = `export interface PixChargeResponse {
  success: boolean;
  paymentId: string;
  payload: string;
  qrCodeUrl: string;
  status: 'PENDING' | 'RECEIVED' | 'CONFIRMED';
}

export const asaasService = {
  async createPixCharge(value: number, description: string): Promise<PixChargeResponse> {
    const paymentId = \`pay_sbx_\${Date.now()}\`;
    const cleanVal = Number(value.toFixed(2)).toFixed(2);
    const brCode = \`00020101021226840014br.gov.bcb.pix2562qrcodes-pix.asaas.com/qr/stat/\${paymentId}520400005303986540\${cleanVal}5802BR5913${cfg.projectSlug.toUpperCase().slice(0, 13)}6008BRASILIA62070503***6304\`;

    return {
      success: true,
      paymentId,
      payload: brCode,
      qrCodeUrl: \`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=\${encodeURIComponent(brCode)}\`,
      status: 'PENDING',
    };
  },

  async checkPaymentStatus(paymentId: string): Promise<'PENDING' | 'RECEIVED' | 'CONFIRMED'> {
    // Em produção, chamar endpoint Node/Express /api/asaas/status/:id a cada 4 segundos
    void paymentId;
    return 'PENDING';
  },
};
`;

  const headerTsx = `import { useEffect, useRef, useState } from 'react';
import { Shield, ShoppingBag, User as UserIcon, LogOut } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  projectName: string;
  cartCount: number;
  currentUser: User | null;
  onLoginAdmin: () => void;
  onLogout: () => void;
  onToggleAdminView: () => void;
  isAdminOpen: boolean;
}

export function Header({
  projectName,
  cartCount,
  currentUser,
  onLoginAdmin,
  onLogout,
  onToggleAdminView,
  isAdminOpen,
}: HeaderProps) {
  const [showFloating, setShowFloating] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const diff = y - lastY.current;
      if (y < 90) setShowFloating(false);
      else if (diff > 6 && y > 100) setShowFloating(false);
      else if (diff < -4) setShowFloating(true);
      lastY.current = y;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navContent = (
    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <a
        id="header-brand-link"
        data-ref="header-brand"
        href="#top"
        className="font-display text-sm sm:text-base uppercase tracking-[0.16em] text-[var(--text-primary)]"
      >
        {projectName}
      </a>
      <div className="flex items-center gap-3">
        {currentUser?.role === 'admin' ? (
          <>
            <button
              id="btn-toggle-admin-cockpit"
              data-ref="toggle-admin-cockpit"
              type="button"
              onClick={onToggleAdminView}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 ${theme.radiusClass} border text-xs uppercase tracking-wider transition cursor-pointer"
              style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}
            >
              <Shield className="w-3.5 h-3.5" />
              {isAdminOpen ? 'Ver Vitrine' : 'Admin Cockpit'}
            </button>
            <button
              id="btn-logout-user"
              data-ref="logout-user"
              type="button"
              onClick={onLogout}
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
              aria-label="Sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            id="btn-demo-admin-login"
            data-ref="demo-admin-login"
            type="button"
            onClick={onLoginAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 ${theme.radiusClass} border text-[var(--text-primary)] text-xs uppercase tracking-wider transition cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <UserIcon className="w-3.5 h-3.5" />
            Acesso Admin
          </button>
        )}
        <div
          id="header-cart-badge"
          data-ref="cart-badge"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 ${theme.radiusClass} border text-xs font-mono text-[var(--text-primary)]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <ShoppingBag className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>{cartCount}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <header
        id="header-static"
        className="border-b"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        {navContent}
      </header>
      <header
        id="header-smart-floating"
        className={\`fixed top-0 left-0 right-0 z-50 border-b backdrop-blur transition-transform duration-300 \${
          showFloating ? 'translate-y-0' : '-translate-y-full'
        }\`}
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        {navContent}
      </header>
    </>
  );
}
`;

  const adminPanelTsx = `import { useState } from 'react';
import { AlertTriangle, Minus, MoreHorizontal, Package, Plus } from 'lucide-react';
import { Order, ProductItem } from '../types';
import { productsService } from '../services/productsService';
import { toast } from './Toast';

interface AdminPanelProps {
  products: ProductItem[];
  orders: Order[];
}

export function AdminPanel({ products, orders }: AdminPanelProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const lowStock = products.filter((p) => p.stock <= 3);
  const revenue = orders.reduce((acc, o) => acc + o.total, 0);

  return (
    <section id="admin-cockpit-section" data-ref="admin-cockpit" className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#c59b27]">
            Cockpit Operacional
          </p>
          <h2 className="text-2xl font-display uppercase tracking-[0.12em] text-white mt-1">
            Gestão de Catálogo &amp; Pedidos
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div id="kpi-revenue" className="bg-[#0e1017] border border-white/10 p-5">
          <p className="text-xs text-zinc-400 uppercase tracking-wider">Faturamento Registrado</p>
          <p className="text-2xl font-mono text-white mt-2">R$ {revenue.toFixed(2)}</p>
        </div>
        <div id="kpi-products" className="bg-[#0e1017] border border-white/10 p-5">
          <p className="text-xs text-zinc-400 uppercase tracking-wider">Itens no Catálogo</p>
          <p className="text-2xl font-mono text-white mt-2">{products.length}</p>
        </div>
        <div id="kpi-low-stock" className="bg-[#0e1017] border border-amber-500/30 p-5">
          <p className="text-xs text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Alerta Estoque (&le; 3)
          </p>
          <p className="text-2xl font-mono text-amber-300 mt-2">{lowStock.length}</p>
        </div>
      </div>

      <div className="bg-[#0e1017] border border-white/10 overflow-x-auto">
        <table id="admin-products-table" className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              <th className="py-3.5 px-4">SKU</th>
              <th className="py-3.5 px-4">Produto</th>
              <th className="py-3.5 px-4">Preço</th>
              <th className="py-3.5 px-4">Estoque</th>
              <th className="py-3.5 px-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {products.map((item) => (
              <tr key={item.id} className="hover:bg-white/[0.02]">
                <td className="py-3.5 px-4 font-mono text-xs text-zinc-400">{item.sku}</td>
                <td className="py-3.5 px-4 text-white">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#c59b27]" />
                    <span>{item.name}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 font-mono text-zinc-200">R$ {item.price.toFixed(2)}</td>
                <td className="py-3.5 px-4 font-mono">
                  <span className={item.stock <= 3 ? 'text-amber-400' : 'text-emerald-400'}>
                    {item.stock} un.
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex items-center gap-1 relative">
                    <button
                      id={\`btn-stock-dec-\${item.id}\`}
                      data-ref="stock-dec"
                      type="button"
                      onClick={() => {
                        productsService.adjustStock(item.id, -1);
                        toast.info(\`Estoque de \${item.sku} atualizado.\`);
                      }}
                      className="p-1.5 border border-white/10 text-zinc-300 hover:border-white/30 cursor-pointer"
                      aria-label="Diminuir estoque"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={\`btn-stock-inc-\${item.id}\`}
                      data-ref="stock-inc"
                      type="button"
                      onClick={() => {
                        productsService.adjustStock(item.id, 1);
                        toast.success(\`Estoque de \${item.sku} incrementado.\`);
                      }}
                      className="p-1.5 border border-white/10 text-zinc-300 hover:border-white/30 cursor-pointer"
                      aria-label="Aumentar estoque"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={\`btn-more-\${item.id}\`}
                      data-ref="row-more"
                      type="button"
                      onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                      className="p-1.5 border border-white/10 text-zinc-400 hover:text-white cursor-pointer"
                      aria-label="Mais ações"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>
                    {openMenuId === item.id && (
                      <div className="absolute right-0 top-9 z-20 w-44 bg-[#141416] border border-white/15 py-1 text-left shadow-xl">
                        <button
                          id={\`btn-toggle-active-\${item.id}\`}
                          type="button"
                          onClick={() => {
                            productsService.toggleActive(item.id);
                            setOpenMenuId(null);
                            toast.info(item.active ? 'Anúncio pausado.' : 'Anúncio reativado.');
                          }}
                          className="w-full px-3 py-2 text-xs text-zinc-200 hover:bg-white/5 text-left cursor-pointer"
                        >
                          {item.active ? 'Pausar anúncio' : 'Reativar anúncio'}
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
`;

  const whatsappFloatTsx = `import { MessageCircle } from 'lucide-react';

export function WhatsAppFloat() {
  return (
    <a
      id="btn-whatsapp-float"
      data-ref="whatsapp-float"
      href="https://wa.me/${cfg.whatsappNumber}"
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 ${theme.radiusClass} ${theme.cardShadow} border border-emerald-600/40 text-emerald-600 text-xs font-medium uppercase tracking-wider hover:opacity-90 transition"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <MessageCircle className="w-4 h-4" />
      Atendimento
    </a>
  );
}
`;

  const cookieBannerTsx = `import { useState } from 'react';

const CONSENT_KEY = '${storagePrefix}_lgpd_consent_v1';

export function CookieBanner() {
  const [accepted, setAccepted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CONSENT_KEY) === 'accepted';
    } catch {
      return false;
    }
  });

  if (accepted) return null;

  return (
    <div
      id="lgpd-cookie-banner"
      data-ref="lgpd-cookie-banner"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-2xl w-[92%] ${theme.radiusClass} border p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        Este site utiliza armazenamento local essencial para preservar seu carrinho e sessão, em
        conformidade com a LGPD (Lei nº 13.709/2018).
      </p>
      <button
        id="btn-accept-lgpd"
        data-ref="accept-lgpd"
        type="button"
        onClick={() => {
          localStorage.setItem(CONSENT_KEY, 'accepted');
          setAccepted(true);
        }}
        className="shrink-0 px-4 py-2 ${theme.radiusClass} text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition cursor-pointer"
        style={{ backgroundColor: 'var(--accent-primary)', color: '${theme.buttonTextHex}' }}
      >
        Concordar
      </button>
    </div>
  );
}
`;

  const heroTitleText = cfg.heroHeadline?.trim() || cfg.projectName;
  const heroSubText =
    cfg.heroSubtitle?.trim() ||
    `Arquitetura ${theme.label} gerada com Serviços Observáveis, ${
      beautify.impeccableDesignMd ? 'padrão Impeccable DESIGN.md,' : ''
    } e governança ${cfg.contractorName}.`;

  const motionImport = beautify.motionAnimations ? "import { motion } from 'motion/react';\n" : '';
  const heroWrapOpen = beautify.motionAnimations
    ? '<motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="border-b pb-10 space-y-4" style={{ borderColor: \'var(--border-subtle)\' }}>'
    : '<div className="border-b pb-10 space-y-4" style={{ borderColor: \'var(--border-subtle)\' }}>';
  const heroWrapClose = beautify.motionAnimations ? '</motion.div>' : '</div>';

  const appTsx = `import { useEffect, useState } from 'react';
${motionImport}import { AdminPanel } from './components/AdminPanel';
import { CookieBanner } from './components/CookieBanner';
import { Header } from './components/Header';
import { ToastHost, toast } from './components/Toast';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { authService } from './services/authService';
import { ordersService } from './services/ordersService';
import { productsService } from './services/productsService';
import { Order, ProductItem, User } from './types';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    const unsubAuth = authService.subscribe(setCurrentUser);
    const unsubProd = productsService.subscribe(setProducts);
    const unsubOrd = ordersService.subscribe(setOrders);
    return () => {
      unsubAuth();
      unsubProd();
      unsubOrd();
    };
  }, []);

  const handleQuickOrder = (product: ProductItem) => {
    ordersService.createOrder({
      customerName: currentUser?.name ?? 'Cliente Visitante',
      customerEmail: currentUser?.email ?? 'cliente@exemplo.com',
      customerPhone: '${cfg.whatsappNumber}',
      items: [{ productId: product.id, name: product.name, quantity: 1, unitPrice: product.price }],
      paymentMethod: 'pix',
    });
    setCartCount((c) => c + 1);
    toast.success(\`Pedido PIX registrado com \${${cfg.pixDiscountPercent}}% de desconto.\`);
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      <Header
        projectName="${cfg.projectName}"
        cartCount={cartCount}
        currentUser={currentUser}
        onLoginAdmin={() => {
          authService.loginDemoAdmin();
          setShowAdmin(true);
          toast.success('Sessão administrativa iniciada.');
        }}
        onLogout={() => {
          authService.logout();
          setShowAdmin(false);
          toast.info('Sessão encerrada.');
        }}
        onToggleAdminView={() => setShowAdmin((v) => !v)}
        isAdminOpen={showAdmin}
      />

      <main className="flex-1">
        {showAdmin && currentUser?.role === 'admin' ? (
          <AdminPanel products={products} orders={orders} />
        ) : (
          <section id="hero-vitrine" className="max-w-7xl mx-auto px-6 py-16 space-y-12">
            ${heroWrapOpen}
              <p
                className="text-xs font-mono uppercase tracking-[0.22em]"
                style={{ color: 'var(--accent-primary)' }}
              >
                ${cfg.clientName} · ${cfg.cityState}
              </p>
              <h1 className="text-3xl sm:text-5xl font-display tracking-tight text-[var(--text-primary)]">
                ${heroTitleText}
              </h1>
              <p className="max-w-2xl text-sm text-[var(--text-muted)] leading-relaxed">
                ${heroSubText}
              </p>
            ${heroWrapClose}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {products
                .filter((p) => p.active)
                .map((product) => (
                  <article
                    key={product.id}
                    id={\`product-card-\${product.id}\`}
                    data-ref="product-card"
                    className="${theme.radiusClass} ${theme.cardShadow} border p-6 flex flex-col justify-between gap-4"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="space-y-2">
                      <span
                        className="text-[11px] font-mono uppercase tracking-widest"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {product.sku} · {product.category}
                      </span>
                      <h2 className="text-lg font-display text-[var(--text-primary)]">
                        {product.name}
                      </h2>
                      <p className="text-sm text-[var(--text-muted)]">{product.description}</p>
                    </div>
                    <div
                      className="flex items-center justify-between pt-4 border-t"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <span className="font-mono text-lg text-[var(--text-primary)]">
                        R$ {product.price.toFixed(2)}
                      </span>
                      <button
                        id={\`btn-buy-\${product.id}\`}
                        data-ref="buy-product"
                        type="button"
                        onClick={() => handleQuickOrder(product)}
                        className="px-4 py-2 ${theme.radiusClass} text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition cursor-pointer"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: '${theme.buttonTextHex}',
                        }}
                      >
                        Simular Pedido PIX
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        )}
      </main>

      <footer
        className="border-t py-8 px-6"
        style={{ backgroundColor: 'var(--bg-footer)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between gap-4 text-xs text-[var(--text-muted)]">
          <span>${cfg.clientName} — ${cfg.cityState}</span>
          <span>Engenharia &amp; Arquitetura: ${cfg.contractorName}</span>
        </div>
      </footer>

      <WhatsAppFloat />
      <CookieBanner />
      <ToastHost />
    </div>
  );
}
`;

  const firestoreRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null && (
        exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
      );
    }

    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }

    match /products/{productId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /users/{userId} {
      allow read: if isOwner(userId) || isAdmin();
      allow create: if isOwner(userId) && (request.resource.data.role == 'customer' || isAdmin());
      allow update: if (isOwner(userId) && (request.resource.data.role == resource.data.role || isAdmin())) || isAdmin();
      allow delete: if isAdmin();
    }

    match /orders/{orderId} {
      allow read: if (request.auth != null && resource.data.userId == request.auth.uid) || isAdmin();
      allow create: if request.auth != null && (request.resource.data.userId == request.auth.uid || isAdmin());
      allow update, delete: if isAdmin();
    }
  }
}
`;

  const files: GeneratedFile[] = [
    { path: 'src/index.css', category: 'code', description: `Tema ${theme.label} Tailwind v4`, content: indexCss },
    { path: 'src/types.ts', category: 'code', description: 'Contratos TypeScript de domínio', content: typesTs },
    { path: 'src/main.tsx', category: 'code', description: 'Bootstrap React 19 com ErrorBoundary', content: mainTsx },
    { path: 'src/App.tsx', category: 'code', description: 'Aplicação principal conectada aos Observable Services', content: appTsx },
  ];

  if (beautify.shadcnUtils) {
    files.push({
      path: 'src/lib/cn.ts',
      category: 'code',
      description: 'Utilitário cn() (clsx + tailwind-merge) padrão shadcn/ui',
      content: `import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`,
    });
  }

  if (cfg.modules.errorBoundaryAndToast) {
    files.push(
      { path: 'src/components/ErrorBoundary.tsx', category: 'code', description: 'Recuperação global contra white screen', content: errorBoundaryTsx },
      { path: 'src/components/Toast.tsx', category: 'code', description: 'Toast imperativo oficial (substitui alert/confirm)', content: toastTsx }
    );
  }

  if (cfg.modules.authObservable) {
    files.push({
      path: 'src/services/authService.ts',
      category: 'code',
      description: 'Serviço observável de autenticação e trava anti-lockout admin',
      content: authServiceTs,
    });
  }

  if (cfg.modules.catalogAndStock) {
    files.push({
      path: 'src/services/productsService.ts',
      category: 'code',
      description: 'Serviço observável de catálogo e estoque rápido (+/-)',
      content: productsServiceTs,
    });
  }

  if (cfg.modules.cartAndCheckoutPix) {
    files.push({
      path: 'src/services/ordersService.ts',
      category: 'code',
      description: 'Serviço observável de pedidos com desconto PIX automático',
      content: ordersServiceTs,
    });
  }

  if (cfg.modules.asaasPolling) {
    files.push({
      path: 'src/services/asaasService.ts',
      category: 'code',
      description: 'Integração PIX Asaas + contingência Sandbox',
      content: asaasServiceTs,
    });
  }

  files.push({
    path: 'src/components/Header.tsx',
    category: 'code',
    description: 'Header com comportamento Smart Scroll consolidado',
    content: headerTsx,
  });

  if (cfg.modules.adminCockpit) {
    files.push({
      path: 'src/components/AdminPanel.tsx',
      category: 'code',
      description: 'Cockpit administrativo com KPIs, alerta estoque <= 3 e MoreHorizontal',
      content: adminPanelTsx,
    });
  }

  if (cfg.modules.whatsappIntegration) {
    files.push({
      path: 'src/components/WhatsAppFloat.tsx',
      category: 'code',
      description: 'Botão flutuante discreto de atendimento WhatsApp',
      content: whatsappFloatTsx,
    });
  }

  files.push({
    path: 'src/components/CookieBanner.tsx',
    category: 'code',
    description: 'Banner de consentimento LGPD para rodapé',
    content: cookieBannerTsx,
  });

  if (cfg.modules.firestoreRules) {
    files.push({
      path: 'firestore.rules',
      category: 'config',
      description: 'Regras de segurança Firestore isAdmin() / isOwner()',
      content: firestoreRules,
    });
  }

  return files;
}

function buildDocumentationFiles(cfg: ProjectBlueprintConfig): GeneratedFile[] {
  const today = new Date().toLocaleDateString('pt-BR');
  const pixPrice = cfg.totalValueBRL * (1 - cfg.pixDiscountPercent / 100);
  const theme = resolveDesignTheme(cfg);
  const beautify = cfg.beautification ?? {
    impeccableDesignMd: true,
    motionAnimations: true,
    shadcnUtils: true,
    bentoAndPatterns: true,
  };
  const docs: GeneratedFile[] = [];

  if (beautify.impeccableDesignMd) {
    docs.push({
      path: 'DESIGN.md',
      category: 'doc',
      description: 'Especificação determinística padrão Impeccable (tokens, tipografia e anti-padrões)',
      content: `# DESIGN.md — ${cfg.projectName} (Padrão Impeccable)

> Direção Visual Selecionada: **${theme.label}** — ${theme.subtitle}

## 1. Tokens Cromáticos (\`src/index.css\`)
| Token | Valor | Uso |
| :--- | :--- | :--- |
| \`--bg-app\` | \`${theme.bg}\` | Fundo principal |
| \`--bg-surface\` | \`${theme.surface}\` | Cards, painéis e modais |
| \`--bg-footer\` | \`${theme.footerBg}\` | Rodapé e barras secundárias |
| \`--text-primary\` | \`${theme.textPrimary}\` | Títulos e leitura principal |
| \`--text-muted\` | \`${theme.textMuted}\` | Descrições e metadados |
| \`--accent-primary\` | \`${cfg.accentColorHex}\` | Ações principais (${cfg.accentName}) |
| \`--border-subtle\` | \`${theme.borderColor}\` | Bordas estruturais |

## 2. Tipografia & Ritmo
- **Display / Títulos**: ${theme.fontDisplay}
- **Corpo / Interface**: ${theme.fontSans}
- **Dados Numéricos & Códigos**: \`JetBrains Mono\` (\`font-mono\`)
- **Bordas & Raio**: \`${theme.radiusClass}\` (${theme.cardShadow})

## 3. Regras Anti-AI-Slop (Impeccable Rails)
- Proibido usar gradientes roxo/azul genéricos ou glassmorphism sem propósito funcional.
- Proibido aninhar cards dentro de cards sem hierarquia clara.
- Proibido usar \`Sparkles\` (estrelinhas) ou badges neon flutuantes.
- Sempre respeitar contraste mínimo WCAG AA entre \`--text-primary\` e \`--bg-surface\`.
- ${beautify.shadcnUtils ? 'Use `cn()` de `src/lib/cn.ts` para compor variantes de classe sem conflitos.' : 'Mantenha classes utilitárias Tailwind v4 limpas e diretas.'}
- ${beautify.motionAnimations ? 'Use `motion/react` com transições sutis (<= 450ms) para entradas e micro-interações.' : 'Prefira transições CSS objetivas.'}
`,
    });
  }

  if (cfg.docs.agentsMd) {
    docs.push({
      path: 'AGENTS.md',
      category: 'doc',
      description: 'Diretrizes obrigatórias para IAs e engenheiros neste repositório',
      content: `# Diretrizes para Agentes de IA & Engenharia — ${cfg.projectName}

> **LEITURA MANDATÓRIA:** Leia este arquivo${beautify.impeccableDesignMd ? ' e `DESIGN.md`' : ''} antes de sugerir, planejar ou gerar código neste repositório.

Este projeto (**${cfg.clientName}** — ${cfg.cityState}) foi estruturado sobre o padrão **${cfg.contractorName}**: **React 19 + Vite + TypeScript + Tailwind CSS v4** com direção visual **${theme.label}**.

## 1. Arquitetura em Camadas
- **UI (\`src/components/\`)**: Componentes desacoplados usando exclusivamente ícones \`lucide-react\`.
- **Serviços Observáveis (\`src/services/\`)**: Padrão Publisher-Subscriber (\`subscribe()\`) com persistência em \`localStorage\`.
- **Contratos (\`src/types.ts\`)**: Tipagem estrita.

## 2. Regras Inegociáveis de UI (${theme.label})
1. **Zero Bootstrap / Zero jQuery**: Utilize apenas Tailwind CSS v4 e as variáveis de \`src/index.css\`.
2. **Identidade Própria (Anti-AI-Slop)**: Respeite \`DESIGN.md\` e a paleta **${theme.label}** (\`${theme.bg}\` / \`${cfg.accentColorHex}\`). Proibido usar \`Sparkles\` ou badges neon genéricos.
3. **Notificações**: Nunca use \`alert()\` ou \`confirm()\`. Importe \`toast\` de \`@/components/Toast\`.
4. **Identificadores**: Todo botão, input e card relevante deve possuir \`id\` único ou \`data-ref\`.
5. **Tabelas**: Máximo de 2 ações rápidas visíveis por linha; ações secundárias vão no menu \`MoreHorizontal\` (\`···\`).

## 3. Verificação Obrigatória
Execute \`npm run lint\` (\`tsc --noEmit\`) e \`npm run build\` antes de concluir qualquer entrega.
`,
    });
  }

  if (cfg.docs.arquiteturaMd) {
    docs.push({
      path: 'ARQUITETURA.md',
      category: 'doc',
      description: 'Diagrama Mermaid e arquitetura em camadas do projeto',
      content: `# Arquitetura do Sistema — ${cfg.projectName}

**Cliente:** ${cfg.clientName} (${cfg.cityState})  
**Responsável Técnico:** ${cfg.contractorName}

## 1. Visão Geral (Observable Services Pattern)

\`\`\`mermaid
flowchart TD
    subgraph UI ["Camada de Apresentação (React 19 + Tailwind v4)"]
        Header["Header (Smart Scroll)"]
        Main["Vitrine / Catálogo"]
        Admin["AdminPanel (Cockpit)"]
        Toast["ToastHost & ErrorBoundary"]
    end

    subgraph Services ["Camada de Serviços (Pub/Sub)"]
        AuthSvc["authService"]
        ProdSvc["productsService"]
        OrdSvc["ordersService"]
    end

    subgraph Storage ["Persistência"]
        LS[("localStorage / Firebase")]
    end

    UI --> Services
    Services --> Storage
\`\`\`

## 2. Estrutura de Pastas
- \`src/components/\`: Interface desacoplada, Header Smart Scroll, Cockpit Admin, Banner LGPD.
- \`src/services/\`: Singletons observáveis com \`subscribe()\` e proteção anti-lockout de admin.
- \`src/types.ts\`: Interfaces estritas de produtos, pedidos e usuários.
`,
    });
  }

  if (cfg.docs.guiaEstiloMd) {
    docs.push({
      path: 'GUIA_ESTILO_LUXO.md',
      category: 'doc',
      description: 'Identidade visual, paleta hex e tipografia oficial',
      content: `# Guia de Estilo & Identidade Visual — ${cfg.projectName}

## 1. Paleta Cromática Oficial

| Token | Hex | Aplicação |
| :--- | :--- | :--- |
| **Obsidian Base** | \`#08090c\` | Fundo principal da aplicação |
| **Studio Dark** | \`#050608\` | Rodapé e barras utilitárias |
| **Surface Elevada** | \`#0e1017\` | Cards, tabelas e painéis |
| **Acento (${cfg.accentName})** | \`${cfg.accentColorHex}\` | Botões primários, destaques e métricas |
| **Hairline Border** | \`rgba(255,255,255,0.1)\` | Divisórias finas de 1px |

## 2. Tipografia
- **Títulos**: \`Cinzel\` em \`uppercase\` com tracking \`0.12em\` a \`0.2em\`.
- **Corpo e UI**: \`Plus Jakarta Sans\`.
- **Preços, SKUs e Códigos**: \`JetBrains Mono\` (\`font-mono\`).
`,
    });
  }

  if (cfg.docs.painelAdminMd) {
    docs.push({
      path: 'PAINEL_ADMIN.md',
      category: 'doc',
      description: 'Manual operacional do Painel Administrativo para o cliente',
      content: `# Manual do Painel Administrativo — ${cfg.projectName}

## Acesso ao Cockpit
1. Clique em **Acesso Admin** no cabeçalho superior.
2. O botão **Admin Cockpit** alterna entre a visão do cliente e a gestão interna.

## Recursos Disponíveis
- **KPIs em Tempo Real**: Faturamento registrado, volume de itens e contador de **Estoque Crítico (<= 3 unidades)**.
- **Controle Rápido de Estoque**: Use os botões \`-\` e \`+\` diretamente na tabela para atualizar o saldo unitário.
- **Ações Secundárias (\`···\`)**: Pause ou reative anúncios sem excluir o cadastro do item.
- **Proteção Anti-Lockout**: O sistema impede que o administrador logado remova o próprio acesso por engano.
`,
    });
  }

  if (cfg.docs.orcamentoComercialMd) {
    docs.push({
      path: 'ORCAMENTO_COMERCIAL.md',
      category: 'doc',
      description: 'Proposta Comercial oficial no padrão Datechnologia',
      content: `# PROPOSTA COMERCIAL & ORÇAMENTO DE SERVIÇOS

**Cliente:** ${cfg.clientName} (${cfg.cityState})  
**Responsável Técnico:** ${cfg.contractorName}  
**Data da Proposta:** ${today}  
**Validade da Proposta:** 10 dias corridos

---

## 1. OBJETIVO DO PROJETO
Desenvolvimento e implantação da plataforma digital **${cfg.projectName}**, contemplando arquitetura responsiva de alto padrão, gerenciamento operacional e conformidade técnica.

## 2. ESCOPO DETALHADO DOS SERVIÇOS
${cfg.modules.catalogAndStock ? '- **Módulo Catálogo & Vitrine**: Apresentação estruturada de itens, busca e exibição de especificações.\n' : ''}${cfg.modules.cartAndCheckoutPix ? '- **Módulo Checkout & PIX**: Fluxo de pedido com cálculo automático de ' + String(cfg.pixDiscountPercent) + '% de desconto no PIX e integração assistida.\n' : ''}${cfg.modules.adminCockpit ? '- **Módulo Painel Admin Cockpit**: Gestão de produtos, controle de estoque (+/-) com alertas <= 3 unidades e acompanhamento de pedidos.\n' : ''}${cfg.includeNoIndexB2B ? '- **Privacidade B2B (noindex)**: Diretivas técnicas para impedir indexação pública de tabelas restritas em motores de busca.\n' : ''}- **Conformidade & Estabilidade**: Banner LGPD, ErrorBoundary global e otimização mobile-first.

## 3. INVESTIMENTO E CONDIÇÕES

| Modalidade | Valor | Condição |
| :--- | :--- | :--- |
| **Investimento Padrão** | **${formatBRL(cfg.totalValueBRL)}** | 50% na aprovação + 50% na entrega |
| **À Vista no PIX (${cfg.pixDiscountPercent}% OFF)** | **${formatBRL(pixPrice)}** | Pagamento único na aprovação |

## 4. PRAZO DE ENTREGA
Prazo estimado de **${cfg.deliveryDaysMin} a ${cfg.deliveryDaysMax} dias úteis**, regido pelas cláusulas de co-responsabilidade descritas no **Anexo I (\`TERMO_DE_RESGUARDO_E_PRAZOS.md\`)**.
`,
    });
  }

  if (cfg.docs.termoResguardoMd) {
    docs.push({
      path: 'TERMO_DE_RESGUARDO_E_PRAZOS.md',
      category: 'doc',
      description: 'Anexo I de Resguardo de Cronograma e Co-responsabilidades',
      content: `# ANEXO I — TERMO DE ALINHAMENTO DE PRAZOS, RESPONSABILIDADES E RESGUARDO DE CRONOGRAMA

**Contratada / Responsável Técnico:** ${cfg.contractorName}  
**Contratante:** ${cfg.clientName}  
**Projeto:** ${cfg.projectName}  
**Data:** ${today}

---

## 1. PREVISÃO PADRÃO DE ENTREGA
1.1. O prazo estimado para o desenvolvimento, configuração, homologação e entrega final é de **${cfg.deliveryDaysMin} a ${cfg.deliveryDaysMax} dias úteis**, contados a partir da confirmação da entrada ou aceite formal desta proposta.

## 2. DAS OBRIGAÇÕES E CO-RESPONSABILIDADES DO CONTRATANTE
2.1. **Liberação de Contas e Acessos**: Conceder os acessos necessários (Google Meu Negócio, credenciais PIX/gateway, domínio/DNS e hospedagem) quando aplicável.  
2.2. **Envio de Conteúdo e Validações**: Responder dúvidas técnicas e enviar fotos/preços/aprovações em até **24 (vinte e quatro) a 48 (quarenta e oito) horas úteis** após a solicitação.

## 3. DO RESGUARDO DE CRONOGRAMA E PAUSA AUTOMÁTICA DE PRAZO
3.1. **Pausa Automática**: Caso haja dependência exclusiva de ação por parte do Contratante (envio de acessos, senhas, materiais ou aprovações), a contagem do prazo de entrega ficará **automaticamente suspensa** a partir da notificação até a regularização da pendência.  
3.2. **Inexistência de Mora**: Atrasos decorrentes de demora do Contratante ou solicitação de funcionalidades fora do escopo aprovado **não configurarão atraso ou mora** por parte da **${cfg.contractorName}**, prorrogando-se o cronograma proporcionalmente.  
3.3. **Retomada Imediata**: Regularizada a pendência, o prazo retoma no dia útil subsequente.

## 4. CANAIS OFICIAIS & HOMOLOGAÇÃO
4.1. Alinhamentos via WhatsApp oficial e e-mail têm validade para registro de datas.  
4.2. Após a entrega, o Contratante dispõe de **5 (cinco) dias corridos** para homologação e ajustes finais pontuais.
`,
    });
  }

  if (cfg.docs.pendenciasMd) {
    docs.push({
      path: 'PENDENCIAS.md',
      category: 'doc',
      description: 'Checklist vivo de acessos do cliente e tarefas técnicas',
      content: `# Pendências — ${cfg.projectName}

Itens pendentes de execução técnica ou fornecimento pelo cliente (${cfg.clientName}). Ao concluir, mova para o \`CHANGELOG.md\`.

## Acessos & Materiais do Cliente (Prazo esperado: 24–48h úteis)
- [ ] Logotipo oficial em alta resolução (PNG/SVG)
- [ ] Tabela inicial de produtos/serviços com preços e fotos
- [ ] Chave PIX / credenciais de gateway (Asaas) para recebimentos
- [ ] Acesso ao domínio (Registro.br / Cloudflare) e Google Meu Negócio

## Tarefas Técnicas Iniciais
- [ ] Executar \`npm install\` e validar \`npm run build\`
- [ ] Substituir dados de demonstração pelos itens reais do cliente
- [ ] Executar auditoria final descrita em \`RELATORIO_GERAL_AUDITORIA_LEGISLACAO.md\`
`,
    });
  }

  if (cfg.docs.auditoriaLegislacaoMd) {
    docs.push({
      path: 'RELATORIO_GERAL_AUDITORIA_LEGISLACAO.md',
      category: 'doc',
      description: 'Checklist de QA, Build, Segurança, LGPD e Decreto do E-commerce',
      content: `# Relatório de Auditoria Técnica & Conformidade Legal — ${cfg.projectName}

## 1. Integridade de Build & Estabilidade
- [ ] \`npx tsc --noEmit\` executado com **0 erros**
- [ ] \`npm run build\` executado com **0 erros**
- [ ] \`ErrorBoundary\` ativo em \`src/main.tsx\`
- [ ] Zero usos de \`alert()\` ou \`confirm()\` nativos

## 2. Segurança & Permissões
- [ ] Regras de acesso validadas (usuários comuns isolados; proteção anti-lockout no Admin)
- [ ] Chaves sensíveis exclusivamente em variáveis de ambiente (\`.env\`), nunca expostas no frontend

## 3. Legislação Brasileira (LGPD & Decreto nº 7.962/2013)
- [ ] Banner de consentimento LGPD (\`CookieBanner\`) visível e funcional
- [ ] Identificação do responsável (${cfg.clientName}) e canal de atendimento visíveis no rodapé
- [ ] Pedidos e registros de teste higienizados antes do go-live
`,
    });
  }

  return docs;
}

export function generateProjectPackage(cfg: ProjectBlueprintConfig): GeneratedFile[] {
  const safeCfg: ProjectBlueprintConfig = {
    ...cfg,
    projectSlug: slugifyProjectName(cfg.projectSlug || cfg.projectName),
  };

  return [
    ...buildConfigFiles(safeCfg),
    ...buildCoreSourceFiles(safeCfg),
    ...buildDocumentationFiles(safeCfg),
  ];
}
