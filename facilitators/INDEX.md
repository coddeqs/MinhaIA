# Facilitadores de Design — MinhaIA (Datechnologia)

Conjunto de facilitadores de design para desenvolvimento de sistemas (inspirados no modelo **Impeccable**: vocabulário compartilhado, tokens persistentes e auditoria determinística de antipadrões).

## Catálogo Disponível

| Facilitador | Arquivo | Uso Principal |
| :--- | :--- | :--- |
| **Auditoria de UI** | `DESIGN_AUDIT.md` | Checklist determinístico pré-entrega (contraste, semântica, zero "AI slop", IDs). |
| **Cockpit & Sistemas** | `COCKPIT_SYSTEMS.md` | Padrões para painéis admin, tabelas densas, KPIs, filtros e feedback imperativo. |
| **Editorial & Luxo** | `LUXURY_EDITORIAL.md` | Padrões para vitrines e portais Dark Editorial (`#08090c`, `#c59b27`, `Cinzel`). |
| **Tokens Tailwind v4** | `TOKENS_TAILWIND_V4.md` | Bloco `@theme` pronto para `src/index.css` (Editorial + Cockpit). |
| **Figma → Código** | `FIGMA_TO_CODE.md` | Protocolo de conversão de variáveis, espaçamentos e estados para React. |

## Como Usar em Projetos
1. Copie a pasta `facilitators/` para a raiz ou `docs/facilitators/` do projeto alvo.
2. Referencie o facilitador desejado no prompt do agente (ex.: *"Aplique `DESIGN_AUDIT.md` e `COCKPIT_SYSTEMS.md` nesta tela"*).
3. Valide sempre com `npx tsc --noEmit` e `npm run build` após as alterações.
