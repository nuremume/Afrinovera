import { Check } from 'lucide-react';
import type { Locale } from '../../types';
import { PROJECT_STAGES } from '../../lib/clientPortalTypes';
import { t } from '../../i18n/translations';
import { StatusLabel } from '../ui/StatusLabel';

export function ProjectStepper({ status, locale = 'en' }: { status: string; locale?: Locale }) {
  if (status === 'CANCELLED' || status === 'ON_HOLD') {
    return (
      <div className="py-1">
        <StatusLabel status={status} locale={locale} />
      </div>
    );
  }
  const currentIdx = (PROJECT_STAGES as readonly string[]).indexOf(status);

  return (
    <div className="flex items-center gap-2 overflow-x-auto py-2">
      {PROJECT_STAGES.map((stage, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        return (
          <div key={stage} className="flex items-center gap-1.5 shrink-0">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold tabular-nums ${
                done
                  ? 'bg-emerald-700 text-white'
                  : active
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
            </span>
            <span
              className={`text-xs whitespace-nowrap ${
                active ? 'font-bold text-navy-900' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              {t(locale, `status.${stage}`)}
            </span>
            {idx < PROJECT_STAGES.length - 1 && (
              <span className="h-px w-4 bg-slate-300" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </div>
  );
}
