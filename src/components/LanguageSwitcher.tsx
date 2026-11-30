import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import type { Locale } from '../types';
import { getLocaleMeta, SUPPORTED_LOCALES } from '../lib/locale';
import { t } from '../i18n/translations';

export function LanguageSwitcher({
  locale,
  onLocaleChange,
  variant = 'light',
  align = 'end',
}: {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  variant?: 'light' | 'dark';
  align?: 'start' | 'end';
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const current = getLocaleMeta(locale);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const triggerClasses =
    variant === 'dark'
      ? 'border-navy-800 bg-navy-900 text-slate-100 hover:bg-navy-800 hover:text-white'
      : 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-navy-900 hover:bg-[var(--color-surface-muted)]';

  const menuClasses =
    variant === 'dark'
      ? 'border-navy-800 bg-navy-900 text-slate-100 shadow-2xl'
      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-navy-900 shadow-xl';

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t(locale, 'nav.language')}: ${current.nativeLabel}`}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${triggerClasses}`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
        <span className="font-mono tracking-tight" dir="ltr">
          {current.shortLabel}
        </span>
        <span className="hidden xl:inline max-w-[6.5rem] truncate font-medium">
          · {current.nativeLabel}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t(locale, 'nav.language')}
          className={`absolute ${align === 'start' ? 'start-0' : 'end-0'} top-full mt-1.5 z-50 w-52 rounded-[var(--radius-card)] border p-1.5 ${menuClasses}`}
        >
          {SUPPORTED_LOCALES.map((item) => {
            const isSelected = item.code === locale;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onLocaleChange(item.code);
                  setOpen(false);
                }}
                className={`flex w-full min-h-[40px] items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-start text-xs transition-colors ${
                  variant === 'dark'
                    ? isSelected
                      ? 'bg-blue-700 text-white font-semibold'
                      : 'text-slate-200 hover:bg-navy-800'
                    : isSelected
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-[var(--color-surface-muted)] hover:text-navy-900'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    dir="ltr"
                    className={`inline-flex w-7 justify-center rounded px-1 py-0.5 font-mono text-[11px] font-bold ${
                      variant === 'dark'
                        ? isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-navy-800 text-slate-300'
                        : isSelected
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                  <span className="truncate" dir={item.dir}>
                    {item.nativeLabel}
                  </span>
                </span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
