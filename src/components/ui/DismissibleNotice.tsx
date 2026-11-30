import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { Locale } from '../../types';
import { t } from '../../i18n/translations';

export function DismissibleNotice({
  variant = 'info',
  message,
  locale = 'en',
  onDismiss,
}: {
  variant?: 'success' | 'error' | 'info' | 'warning';
  message: string | null;
  locale?: Locale;
  onDismiss: () => void;
}) {
  if (!message) return null;

  const styles = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    error: 'border-red-200 bg-red-50 text-red-800',
    info: 'border-blue-200 bg-blue-50 text-blue-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
  }[variant];

  const Icon =
    variant === 'success' ? CheckCircle2 : variant === 'error' || variant === 'warning' ? AlertCircle : Info;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`mb-5 flex items-start justify-between gap-3 rounded-[var(--radius-control)] border p-3.5 text-sm ${styles}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="leading-snug font-medium">{message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t(locale, 'common.dismiss')}
        className="inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded border border-current/20 opacity-75 hover:opacity-100 transition-opacity"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
