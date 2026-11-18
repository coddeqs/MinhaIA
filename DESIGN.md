# DESIGN.md — MinhaIA (Padrão Impeccable: Nova Tech)

Este documento define a nova identidade visual determinística da aplicação **MinhaIA**, abandonando integralmente a estética legada *Dark Luxury* em favor do sistema **Nova Tech (Modern Slate & Electric Indigo)** com modo duplo nativo (**Midnight Slate** e **Studio Light**).

---

## 1. Filosofia de Design & Visualização

A **MinhaIA** é uma central neural de engenharia, mineração e fábrica de novos projetos. A interface foi desenhada para oferecer **máxima clareza cognitiva, excelente legibilidade e densidade moderna**:

- **Tipografia**: `Plus Jakarta Sans` e `Inter` para toda a interface e títulos (zero serifas ornamentais). Para código, métricas, telemetria e logs: `JetBrains Mono`.
- **Geometria Bento**: Cards amplos com cantos suaves de `16px` (`rounded-2xl` / `rounded-xl`), divisórias finas de 1px com transparência calibrada, e micro-interações sem ruído visual.
- **Hierarquia de Cores**:
  - **Fundo Escuro (Midnight Slate)**: `#080C14` — profundo, limpo, sem tons amarelados ou opacos.
  - **Superfície Escura (Slate 900)**: `#0F172A` / `#131D35` — camadas elevadas que destacam o conteúdo.
  - **Fundo Claro (Studio Light)**: `#F8FAFC` — limpo, elegante e de altíssimo contraste para ambientes diurnos.
  - **Superfície Clara**: `#FFFFFF` / `#F1F5F9`.
  - **Acento Primário**: `#6366F1` (Electric Indigo) — moderno, enérgico e com contraste AA/AAA.
  - **Acento Secundário**: `#06B6D4` (Neon Cyan) — para inteligência de rede, internet e mineração.
  - **Indicadores de Status**: `#10B981` (Emerald / Ativo), `#F59E0B` (Amber / Atenção), `#F43F5E` (Rose / Erro).

---

## 2. Regras Determinísticas de Interface (`DESIGN_AUDIT.md`)

1. **Zero Dark Luxury Clichés**: Sem `Cinzel`, sem ouro `#c59b27`, sem gradientes dourados ou pretos opacos.
2. **Zero AI Slop**: Sem ícones de estrelinhas brilhantes (`Sparkles` / `✨`), sem badges em pílula fluorescentes neon sem grid.
3. **Sem Cor Isolada (WCAG 1.4.1)**: Indicadores de estado sempre combinam **ícone + texto + indicador de borda**, nunca apenas cor.
4. **Sem Diálogos Nativos**: Uso exclusivo do sistema imperativo `<ToastHost />` (`toast.success`, `toast.error`, `toast.warning`).
5. **Identificadores Semânticos**: Atributos `id` únicos e `data-ref` em todos os elementos interativos.
6. **Integridade de Build**: 0 erros em `npx tsc --noEmit` e `npm run build`.
