# DESIGN.md — MinhaIA (Padrão Impeccable + Facilitadores Datechnologia)

Este documento define os trilhos determinísticos de interface da própria aplicação **MinhaIA**, aplicando o padrão **Impeccable** em conjunto com os facilitadores em `facilitators/`:
- `facilitators/DESIGN_AUDIT.md`
- `facilitators/COCKPIT_SYSTEMS.md`
- `facilitators/TOKENS_TAILWIND_V4.md`

---

## 1. Direção Visual: Modern Bento Cockpit (Dual-Theme)

A **MinhaIA** é uma central de engenharia, mineração neural e fábrica de projetos. Diferente de vitrines comerciais (*Dark Luxury* com `Cinzel` e ouro `#c59b27`), a interface do cockpit prioriza **legibilidade prolongada, densidade organizada e hierarquia funcional**:

- **Modo Escuro (Obsidian Cockpit)**: Fundo `#0B0D12`, superfícies `#12151E`, cards elevados `#181C28`, bordas `rgba(255, 255, 255, 0.09)`, texto primário `#F8FAFC`, texto secundário `#94A3B8`.
- **Modo Claro (Studio Light)**: Fundo `#F8FAFC`, superfícies `#FFFFFF`, cards elevados `#F1F5F9`, bordas `rgba(15, 23, 42, 0.10)`, texto primário `#0F172A`, texto secundário `#475569`.
- **Acentos Funcionais (`COCKPIT_SYSTEMS.md`)**:
  - Primário / Ação: `#3B82F6` (Dark) / `#2563EB` (Light)
  - Sucesso / Ativo: `#00E676` (Dark) / `#059669` (Light)
  - Alerta / Atenção: `#F59E0B` (Dark) / `#D97706` (Light)
  - Erro / Crítico: `#EF4444` (Dark) / `#DC2626` (Light)

---

## 2. Tipografia & Geometria

- **Interface & Títulos**: `Plus Jakarta Sans` / `Inter` (sem serifas ornamentais no cockpit).
- **Dados, Métricas, IDs, SKUs e Logs**: `JetBrains Mono` (`font-mono`).
- **Raio de Borda & Elevação**: Cards Bento em `12px` (`rounded-xl`), botões e inputs em `8px` (`rounded-lg`), divisórias hairline `1px`.

---

## 3. Regras Inegociáveis (`DESIGN_AUDIT.md`)

1. **Zero AI Slop**: Proibido `Sparkles` (`✨`), badges em pílula com gradiente roxo/neon e blocos soltos sem grid.
2. **Sem Cor Isolada**: Todo estado ativo ou status usa **ícone + texto ou indicador geométrico** (`border-l-2` / `border-b-2`), nunca apenas mudança de cor (WCAG 1.4.1).
3. **Sem Diálogos Nativos**: Nunca usar `alert()`, `confirm()` ou `prompt()`; utilizar `<ToastHost />`.
4. **Identificadores Obrigatórios**: Todo botão, input e card clicável relevante possui `id` único e `data-ref` semântico.
5. **Verificação Obrigatória**: `npx tsc --noEmit` com 0 erros e `npm run build` sem falhas.
