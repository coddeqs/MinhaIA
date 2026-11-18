import { useState } from 'react';
import { Check, Copy, FileCode2, FolderGit2, ShieldCheck } from 'lucide-react';
import { DNA_RULES_CATALOG } from '../data/neuralKnowledgeBase';
import { DnaRuleCard } from '../types';
import { toast } from './Toast';

type PillarFilter = 'Todos' | DnaRuleCard['pillar'];

const PILLARS: PillarFilter[] = [
  'Todos',
  'Arquitetura',
  'Design System',
  'Comercial & Resguardo',
  'Segurança & API',
  'Engenharia de IA & Prompts',
];

export function DnaCatalogView() {
  const [pillar, setPillar] = useState<PillarFilter>('Todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleCards =
    pillar === 'Todos'
      ? DNA_RULES_CATALOG
      : DNA_RULES_CATALOG.filter((card) => card.pillar === pillar);

  const handleCopySnippet = async (card: DnaRuleCard) => {
    try {
      await navigator.clipboard.writeText(card.snippetCode);
      setCopiedId(card.id);
      toast.success(`Snippet "${card.snippetTitle}" copiado para a área de transferência.`);
      window.setTimeout(() => setCopiedId((curr) => (curr === card.id ? null : curr)), 2000);
    } catch {
      toast.error('Não foi possível acessar a área de transferência.');
    }
  };

  return (
    <section
      id="dna-catalog-section"
      data-ref="dna-catalog-view"
      className="max-w-7xl mx-auto px-6 py-8 space-y-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--accent-primary)]">
            Biblioteca do Seu Modo de Fazer
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            DNA Datechnologia &amp; Snippets Reutilizáveis
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            Regras de engenharia, padrões visuais e cláusulas contratuais extraídas diretamente dos
            seus 11 repositórios reais para copiar e aplicar em segundos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PILLARS.map((item) => {
            const active = pillar === item;
            return (
              <button
                key={item}
                id={`btn-filter-pillar-${item.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                data-ref="dna-pillar-filter"
                type="button"
                aria-pressed={active}
                onClick={() => setPillar(item)}
                className={`px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleCards.map((card) => {
          const isCopied = copiedId === card.id;
          return (
            <article
              key={card.id}
              id={`dna-card-${card.id}`}
              data-ref="dna-rule-card"
              className="bento-card flex flex-col justify-between overflow-hidden"
            >
              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-mono uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                      {card.pillar}
                    </span>
                    <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {card.title}
                    </h3>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{card.summary}</p>

                <ul className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
                  {card.rules.map((rule, index) => (
                    <li
                      key={index}
                      className="text-xs text-[var(--text-secondary)] flex items-start gap-2.5 leading-relaxed"
                    >
                      <span className="font-mono text-[var(--accent-primary)] font-semibold mt-0.5">0{index + 1}.</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

                <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                    <span className="text-[11px] font-mono text-[var(--text-primary)] font-medium flex items-center gap-2">
                      <FileCode2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      {card.snippetTitle}
                    </span>
                    <button
                      id={`btn-copy-snippet-${card.id}`}
                      data-ref="copy-dna-snippet"
                      type="button"
                      onClick={() => handleCopySnippet(card)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[var(--border-hairline)] text-[11px] font-mono text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copiar
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 text-[11px] font-mono text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                    <code>{card.snippetCode}</code>
                  </pre>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-[var(--bg-card)] border-t border-[var(--border-hairline)] flex items-center gap-2 flex-wrap">
                <FolderGit2 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span className="text-[11px] font-mono text-[var(--text-muted)]">Consolidado em:</span>
                {card.originProjects.map((proj) => (
                  <span
                    key={proj}
                    className="text-[11px] font-mono text-[var(--text-secondary)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 rounded"
                  >
                    {proj}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
