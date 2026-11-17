# Diretrizes para Agentes de IA — MinhaIA

> **LEITURA MANDATÓRIA:** Leia este arquivo antes de sugerir, planejar ou editar qualquer código neste repositório.

A **MinhaIA** é a rede neural pessoal e fábrica unificada de projetos do usuário (`C:\Users\Grimp\Desktop\Projetos\MinhaIA`), construída em **React 19 + Vite 6 + TypeScript + Tailwind CSS v4** seguindo o padrão consolidado da Datechnologia.

## 1. Estrutura & Responsabilidades
- `src/data/neuralKnowledgeBase.ts`: Mapeamento factual dos projetos reais em `Desktop/Projetos` (`Iv-Relojoalheria`, `Royaltattoosuply`, `datechnologia`, `datechnologia-gestao`, `gorunn_gestao`, `gorunn_web`, `projeto_gorunn`, `araujo-pericia`, `Curriculium`, `Moodle_CCO`, `moodle COPASA`) e catálogo de snippets.
- `src/services/neuralGraphService.ts`: Serviço observável (`subscribe`) que persiste neurônios aprendidos e histórico de materializações em `localStorage`.
- `src/services/projectFactoryService.ts`: Motor puro (isomórfico Web + CLI) que gera código base + documentação comercial/técnica (`AGENTS.md`, `ARQUITETURA.md`, `ORCAMENTO_COMERCIAL.md`, `TERMO_DE_RESGUARDO_E_PRAZOS.md`, etc.).
- `vite.config.ts`: Plugin `minhaIaLocalBridge` que expõe `GET /api/projects-scan` e `POST /api/scaffold-project` no servidor local de desenvolvimento.
- `cli/scaffold.ts`: CLI (`npm run scaffold`) para geração direta via terminal.

## 2. Regras de UI & Qualidade
- Utilize apenas `lucide-react` para ícones.
- Nunca use `alert()` ou `confirm()` (use `toast` de `src/components/Toast.tsx`).
- Mantenha `id` ou `data-ref` em botões e inputs principais.
- Proibido usar ícones de estrelinhas (`Sparkles`) ou badges neon genéricos.
- Sempre valide alterações com `npm run lint` (`tsc --noEmit`) e `npm run build`.
