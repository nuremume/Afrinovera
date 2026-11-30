import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Locale } from '../../types';
import { t } from '../../i18n/translations';

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'danger',
  busy = false,
  locale = 'en',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning';
  busy?: boolean;
  locale?: Locale;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  const confirmBtnCls =
    tone === 'danger'
      ? 'bg-red-700 hover:bg-red-800 text-white'
      : 'bg-amber-700 hover:bg-amber-800 text-white';

  const iconBoxCls =
    tone === 'danger'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border ${iconBoxCls}`}>
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="confirm-dialog-title" className="font-display text-lg font-bold text-navy-900">
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label={t(locale, 'common.close')}
            className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-border)] text-slate-600 hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-border-strong)] px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
          >
            {cancelLabel || t(locale, 'common.cancel')}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-control)] px-5 py-2 text-sm font-semibold transition-colors disabled:opacity-60 ${confirmBtnCls}`}
          >
            {confirmLabel || t(locale, 'common.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
