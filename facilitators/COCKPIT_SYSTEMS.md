# Facilitador: Cockpit & Sistemas Operacionais (`COCKPIT_SYSTEMS`)

Padrões estruturais para dashboards, painéis administrativos, ERPs e sistemas internos.

## 1. Paleta Funcional Sóbria
- **Fundo Principal:** `#0F0F10` ou `#08090c`
- **Superfícies / Cards:** `#141416` ou `#1A1A1D`
- **Bordas (Hairline):** `1px solid rgba(255, 255, 255, 0.1)` ou `#2A2A2E`
- **Acentos Funcionais:**
  - Sucesso: `#00E676`
  - Informação: `#3B82F6`
  - Alerta: `#F59E0B`
  - Erro: `#EF4444`

## 2. Tabelas de Dados Densas
- Máximo de **1 ou 2 botões rápidos** visíveis por linha.
- Ações secundárias agrupadas em menu dropdown `···` (`MoreHorizontal` do `lucide-react`).
- Colunas numéricas, datas, IDs e valores monetários alinhados com `font-mono`.
- Sempre prever estado vazio (*empty state*), estado de carregamento (*loading*) e estado de erro com ação de recuperação.

## 3. Fluxo e Resiliência
- Envolver a aplicação em `ErrorBoundary` global em `src/main.tsx`.
- Estado e persistência isolados em `src/services/` (padrão Publisher-Subscriber com `subscribe(listener)`).
- Feedback de mutações via `<ToastHost />`, nunca bloqueando a tela com `alert()`.
