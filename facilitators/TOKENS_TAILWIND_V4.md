# Facilitador: Tokens Tailwind v4 (`TOKENS_TAILWIND_V4`)

Cole este bloco `@theme` no `src/index.css` para padronizar cores e fontes no Tailwind CSS v4 (`@tailwindcss/vite`).

```css
@import "tailwindcss";

@theme {
  /* Fundos */
  --color-bg-primary: #08090c;
  --color-bg-cockpit: #0f0f10;
  --color-bg-footer: #050608;
  --color-surface-elevated: #0e1017;
  --color-surface-card: #141416;

  /* Bordas */
  --color-border-hairline: rgba(255, 255, 255, 0.1);
  --color-border-subtle: #2a2a2e;

  /* Acentos */
  --color-accent-gold: #c59b27;
  --color-accent-gold-hover: #d4af37;
  --color-status-success: #00e676;
  --color-status-info: #3b82f6;
  --color-status-warning: #f59e0b;

  /* Texto */
  --color-text-primary: #ffffff;
  --color-text-secondary: #a1a1aa;

  /* Tipografia */
  --font-display: "Cinzel", serif;
  --font-sans: "Plus Jakarta Sans", "Inter", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
```
