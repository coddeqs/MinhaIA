import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Info, X, XCircle } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title?: string;
  message: string;
  duration: number;
}

type Listener = (items: ToastItem[]) => void;

let seq = 0;
let items: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) {
    listener([...items]);
  }
}

function dismiss(id: number): void {
  items = items.filter((item) => item.id !== id);
  emit();
}

function push(
  kind: ToastKind,
  message: string,
  opts?: { title?: string; duration?: number }
): number {
  const id = ++seq;
  const duration = opts?.duration ?? (kind === 'error' || kind === 'warning' ? 7500 : 4200);
  items = [...items, { id, kind, title: opts?.title, message, duration }];
  emit();
  if (duration > 0) {
    window.setTimeout(() => dismiss(id), duration);
  }
  return id;
}

export const toast = {
  success: (message: string, opts?: { title?: string; duration?: number }) =>
    push('success', message, opts),
  error: (message: string, opts?: { title?: string; duration?: number }) =>
    push('error', message, opts),
  warning: (message: string, opts?: { title?: string; duration?: number }) =>
    push('warning', message, opts),
  info: (message: string, opts?: { title?: string; duration?: number }) =>
    push('info', message, opts),
  dismiss,
};

const KIND_STYLE: Record<
  ToastKind,
  { border: string; color: string; Icon: typeof CheckCircle; defaultTitle: string }
> = {
  success: {
    border: 'border-l-emerald-500',
    color: 'text-emerald-500',
    Icon: CheckCircle,
    defaultTitle: 'Concluído',
  },
  error: {
    border: 'border-l-red-500',
    color: 'text-red-500',
    Icon: XCircle,
    defaultTitle: 'Erro',
  },
  warning: {
    border: 'border-l-amber-500',
    color: 'text-amber-500',
    Icon: AlertTriangle,
    defaultTitle: 'Atenção',
  },
  info: {
    border: 'border-l-blue-500',
    color: 'text-blue-500',
    Icon: Info,
    defaultTitle: 'MinhaIA',
  },
};

export function ToastHost() {
  const [list, setList] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener: Listener = setList;
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  if (list.length === 0) return null;

  return (
    <div
      id="minhaia-toast-host"
      data-ref="toast-host"
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {list.map((item) => {
        const cfg = KIND_STYLE[item.kind];
        const Icon = cfg.Icon;
        return (
          <div
            key={item.id}
            data-ref={`toast-${item.kind}`}
            className={`pointer-events-auto rounded-xl border border-[var(--border-hairline)] border-l-4 ${cfg.border} bg-[var(--bg-surface)] p-4 shadow-xl flex items-start gap-3`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.color}`} />
            <div className="flex-1 min-w-0">
              <p className={`text-[11px] font-mono font-semibold uppercase tracking-wider ${cfg.color}`}>
                {item.title ?? cfg.defaultTitle}
              </p>
              <p className="text-xs text-[var(--text-primary)] mt-1 leading-relaxed">{item.message}</p>
            </div>
            <button
              id={`btn-toast-close-${item.id}`}
              data-ref="toast-close"
              type="button"
              onClick={() => dismiss(item.id)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
              aria-label="Fechar notificação"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
