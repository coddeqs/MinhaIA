# Facilitador: Auditoria Determinística de UI (`DESIGN_AUDIT`)

Use este facilitador para revisar qualquer tela ou componente React + Tailwind v4 antes de considerar a entrega pronta.

## 1. Proibições Absolutas ("Zero AI Slop")
- [ ] **Sem ícones decorativos de IA:** Proibido `Sparkles` (`✨`) ou equivalentes. Use apenas `lucide-react` funcional.
- [ ] **Sem badges fluorescentes:** Proibido pílulas com gradientes roxos/azuis chamativos.
- [ ] **Sem diálogos nativos:** Proibido `alert()`, `confirm()` e `prompt()`. Use `<ToastHost />` (`toast.success`, `toast.error`) ou modal próprio.
- [ ] **Sem blocos soltos:** Todo conteúdo deve respeitar grid estruturado (`grid`, `flex` com `gap` consistente) e alinhamento claro.

## 2. Identificadores e Acessibilidade
- [ ] Todo botão, input, card clicável e seção relevante possui `id` único ou `data-ref` semântico.
- [ ] Contraste mínimo AA entre texto e fundo (`#ffffff`/`#F5F5F5` sobre `#08090c`/`#0F0F10`, `#a1a1aa` apenas para texto secundário).
- [ ] Estados de foco visíveis (`focus-visible:outline-none focus-visible:ring-1`).

## 3. Tipografia e Dados
- [ ] Dados numéricos, SKUs, preços, rastreios e métricas usam `font-mono`.
- [ ] Títulos seguem hierarquia clara sem múltiplos pesos competindo na mesma dobra.

## 4. Verificação Técnica Obrigatória
- [ ] `npx tsc --noEmit` com 0 erros.
- [ ] `npm run build` (`vite build`) concluído sem erros.
