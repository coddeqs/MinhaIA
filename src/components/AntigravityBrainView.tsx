import { useState } from 'react';
import { Check, Copy, Cpu, FileText, FolderOpen, Terminal } from 'lucide-react';
import { GeneratedProjectRecord } from '../types';
import { toast } from './Toast';

interface AntigravityBrainViewProps {
  history: GeneratedProjectRecord[];
}

const QUICK_PROMPTS = [
  {
    id: 'prompt-new-project',
    title: 'Iniciar Novo Projeto com Base Completa + Docs',
    prompt:
      'Use a skill iniciar-projeto-padrao para gerar um novo projeto chamado "[NOME]" para o cliente "[CLIENTE]" ([CIDADE]), com Observable Services, Dark Editorial, Admin Cockpit, ORCAMENTO_COMERCIAL.md e TERMO_DE_RESGUARDO_E_PRAZOS.md.',
  },
  {
    id: 'prompt-audit',
    title: 'Auditar Projeto Existente contra o Meu DNA',
    prompt:
      'Audite o repositório atual seguindo as regras globais do plugin minha-ia (zero sparkles, zero alert(), id/data-ref, MoreHorizontal nas tabelas, ErrorBoundary e conformidade LGPD/Decreto E-commerce).',
  },
  {
    id: 'prompt-docs',
    title: 'Gerar Apenas Pacote Comercial + Resguardo Datechnologia',
    prompt:
      'Use a skill proposta-e-resguardo-datechnologia para gerar ORCAMENTO_COMERCIAL.md, TERMO_DE_RESGUARDO_E_PRAZOS.md e PENDENCIAS.md personalizados para o cliente "[CLIENTE]".',
  },
];

export function AntigravityBrainView({ history }: AntigravityBrainViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success(`${label} copiado para a área de transferência.`);
      window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 2000);
    } catch {
      toast.error('Erro ao copiar texto.');
    }
  };

  return (
    <section
      id="antigravity-brain-section"
      data-ref="antigravity-brain-view"
      className="max-w-7xl mx-auto px-6 py-8 space-y-8"
    >
      <div className="border-b border-[var(--border-hairline)] pb-6 space-y-1.5">
        <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--accent-primary)]">
          Integração Nativa com o Agente
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Plugin Global &ldquo;minha-ia&rdquo; no Antigravity
        </h2>
        <p className="text-sm text-[var(--text-secondary)] max-w-3xl">
          Além desta aplicação web, seu padrão foi empacotado em um plugin global no Antigravity.
          Em qualquer nova conversa ou pasta que você abrir no futuro, o agente já conhece sua stack,
          suas restrições visuais e seus contratos da Datechnologia.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div
          id="plugin-card-rules"
          data-ref="plugin-component-card"
          className="bento-card p-6 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--accent-primary)]">
              Regra Global (Always On)
            </span>
            <Cpu className="w-4 h-4 text-[var(--accent-primary)]" />
          </div>
          <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            rules/AGENTS.md
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Injeta automaticamente em todas as conversas: React 19 + Vite + Tailwind v4, Observable
            Services, padrão de excelência de interface, proibição de sparkles e alert(), e obrigação de
            atributos id/data-ref.
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)] break-all">
            ~/.gemini/config/plugins/minha-ia/rules/AGENTS.md
          </p>
        </div>

        <div
          id="plugin-card-skill-scaffold"
          data-ref="plugin-component-card"
          className="bento-card p-6 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--accent-primary)] font-medium">
              Skill de Execução
            </span>
            <Terminal className="w-4 h-4 text-[var(--accent-primary)]" />
          </div>
          <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            iniciar-projeto-padrao
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Ensina o Antigravity a acionar a CLI da MinhaIA (`npm run scaffold`) ou montar a
            estrutura completa (`src/services`, `Header`, `AdminPanel`, `Toast`, `ErrorBoundary`) em
            qualquer novo projeto.
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)] break-all">
            ~/.gemini/config/plugins/minha-ia/skills/iniciar-projeto-padrao/SKILL.md
          </p>
        </div>

        <div
          id="plugin-card-skill-docs"
          data-ref="plugin-component-card"
          className="bento-card p-6 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--accent-primary)] font-medium">
              Skill Comercial &amp; QA
            </span>
            <FileText className="w-4 h-4 text-[var(--accent-primary)]" />
          </div>
          <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            proposta-e-resguardo-datechnologia
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Gera Orçamento Comercial modular, Termo de Resguardo (pausa automática em atrasos de
            acesso 24–48h) e Relatório de Auditoria LGPD / Decreto 7.962/2013.
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)] break-all">
            ~/.gemini/config/plugins/minha-ia/skills/proposta-e-resguardo-datechnologia/SKILL.md
          </p>
        </div>
      </div>

      <div className="bento-card p-6 space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
          Comandos Rápidos para Usar em Futuros Chats do Antigravity
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {QUICK_PROMPTS.map((item) => (
            <div
              key={item.id}
              id={item.id}
              data-ref="quick-prompt-card"
              className="bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-xl p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--accent-primary)] uppercase tracking-wider">
                  {item.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.prompt}</p>
              </div>
              <button
                id={`btn-copy-${item.id}`}
                data-ref="copy-quick-prompt"
                type="button"
                onClick={() => copyText(item.id, item.prompt, 'Prompt')}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition cursor-pointer"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar Prompt
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bento-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Memória de Projetos Materializados nesta Máquina
          </h3>
          <span className="text-xs font-mono text-[var(--text-muted)]">{history.length} registro(s)</span>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Nenhum projeto novo materializado ainda. Use a aba &ldquo;Fábrica Unificada&rdquo; para
            gerar seu próximo projeto em segundos.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
            {history.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <FolderOpen className="w-4 h-4 text-[var(--accent-primary)]" />
                  <div>
                    <p className="text-sm text-[var(--text-primary)] font-medium">{item.projectName}</p>
                    <p className="text-xs font-mono text-[var(--text-muted)]">{item.targetDir}</p>
                  </div>
                </div>
                <div className="text-xs font-mono text-[var(--text-muted)]">
                  {item.filesCount} arquivos · {new Date(item.createdAt).toLocaleString('pt-BR')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
