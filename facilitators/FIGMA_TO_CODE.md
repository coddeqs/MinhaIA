# Facilitador: Figma → Código (`FIGMA_TO_CODE`)

Protocolo rápido para converter layouts do Figma em componentes React + Tailwind v4 sem perda de fidelidade.

1. **Mapeamento de Tokens Primeiro:** Converta cores, raios e tipografia do Figma para variáveis em `src/index.css` (`@theme`) antes de escrever JSX.
2. **Hierarquia de Layout:** Traduza *Auto Layout* diretamente para `flex` / `grid` com `gap-*` explícito; evite posicionamento `absolute` para estrutura principal.
3. **Estados Obrigatórios:** Além do estado padrão do Figma, implemente sempre `:hover`, `:focus-visible`, `disabled`, `loading` e `empty`.
4. **Ícones:** Substitua SVGs exportados manualmente por equivalentes do `lucide-react` sempre que possível.
5. **Contratos:** Extraia tipos de dados para `src/types.ts` e mantenha o componente desacoplado de chamadas diretas de API/storage.
