import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Locale } from '../../types';
import { t } from '../../i18n/translations';

export function InspectionDrawer({
  open,
  title,
  reference,
  subtitle,
  locale = 'en',
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  reference?: string;
  subtitle?: string;
  locale?: Locale;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspection-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col border-s border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-6 py-4">
          <div className="min-w-0">
            {reference && (
              <p dir="ltr" className="font-mono text-xs font-semibold tabular-nums text-blue-700">
                {reference}
              </p>
            )}
            <h2 id="inspection-drawer-title" className="mt-0.5 font-display text-lg font-bold text-navy-900">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(locale, 'common.close')}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-slate-700 hover:bg-[var(--color-surface-muted)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {children}
        </div>

        {footer && (
          <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-muted)] px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
