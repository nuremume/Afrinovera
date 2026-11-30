import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { Locale, ServiceItem } from '../../types';
import type { AdminOverviewResponse } from '../../lib/adminTypes';
import { formatServiceLabel } from '../../lib/format';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface AdminOverviewSectionProps {
  stats: AdminOverviewResponse['stats'];
  analytics: AdminOverviewResponse['analytics'];
  recentLogs: AdminOverviewResponse['recentLogs'];
  services?: ServiceItem[];
  locale?: Locale;
}

export function AdminOverviewSection({
  stats,
  analytics,
  recentLogs,
  services = [],
  locale = 'en',
}: AdminOverviewSectionProps) {
  const [logFilter, setLogFilter] = useState('');

  const statCards = [
    { label: 'Registered Clients', val: stats.totalClients },
    { label: 'Inquiries & Bookings', val: stats.totalInquiries },
    { label: 'New Quote Requests', val: stats.newQuoteRequests },
    { label: 'Pending Quotations', val: stats.pendingQuotations },
    { label: 'Active Projects', val: stats.activeProjects },
    { label: 'Completed Projects', val: stats.completedProjects },
    { label: 'Open Support Tickets', val: stats.openTickets },
    { label: 'Open Vacancies', val: stats.openVacancies },
  ];

  const q = logFilter.trim().toLowerCase();
  const filteredLogs = q
    ? recentLogs.filter((log) =>
        `${log.action} ${log.summary} ${log.actorName} ${log.entityType}`.toLowerCase().includes(q)
      )
    : recentLogs;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className={`${UI.surfaceCard} p-5`}>
            <p className={`${TYPOGRAPHY.scale.meta} font-medium`}>{card.label}</p>
            <p dir="ltr" className={`mt-2 ${TYPOGRAPHY.scale.monoMetric} text-3xl text-navy-900 inline-block`}>{card.val}</p>
          </div>
        ))}
      </div>

      {/* Real Database-Derived Analytics */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <div className="flex items-center gap-2 font-display font-bold text-navy-900">
            <BarChart3 className="h-4 w-4 text-blue-700" /> Quotation & Consent Metrics
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-secondary)]">Quotation Conversion</dt>
              <dd dir="ltr" className="font-mono font-bold tabular-nums text-navy-900">
                {analytics.quotationConversionPercent}% ({analytics.acceptedQuotations}/{analytics.sentQuotations})
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-secondary)]">Privacy Consents Logged</dt>
              <dd dir="ltr" className="font-mono font-bold tabular-nums text-navy-900">{analytics.consentRecordsCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-ink-secondary)]">Transactional Emails Logged</dt>
              <dd dir="ltr" className="font-mono font-bold tabular-nums text-navy-900">{analytics.emailsDispatchedCount}</dd>
            </div>
          </dl>
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <h2 className="font-display font-bold text-navy-900">Service Demand</h2>
          {analytics.serviceDemand.length === 0 ? (
            <p className={TYPOGRAPHY.scale.meta}>No quote requests submitted yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {analytics.serviceDemand.map((s) => (
                <li key={s.serviceSlug} className="flex justify-between gap-2">
                  <span className="truncate text-slate-700">{formatServiceLabel(s.serviceSlug, services, locale)}</span>
                  <span dir="ltr" className="font-mono font-semibold tabular-nums text-navy-900 shrink-0">{s.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <h2 className="font-display font-bold text-navy-900">Country Distribution</h2>
          {analytics.countryDistribution.length === 0 ? (
            <p className={TYPOGRAPHY.scale.meta}>No geographic submissions recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {analytics.countryDistribution.map((c) => (
                <li key={c.country} className="flex justify-between gap-2">
                  <span className="truncate text-slate-700">{c.country}</span>
                  <span dir="ltr" className="font-mono font-semibold tabular-nums text-navy-900 shrink-0">{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-base font-bold text-navy-900">Security & Audit Activity Log</h2>
          {recentLogs.length > 0 && (
            <input
              type="search"
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
              placeholder={t(locale, 'common.searchRecords')}
              aria-label="Filter audit activity logs"
              className="w-full sm:w-72 min-h-[38px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs text-[var(--color-ink-primary)] placeholder-slate-400 focus:border-blue-600 focus:bg-[var(--color-surface)] focus:outline-none"
            />
          )}
        </div>
        {recentLogs.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>No audit entries recorded yet.</p>
        ) : filteredLogs.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
        ) : (
          <div className="divide-y divide-slate-100 text-sm">
            {filteredLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <span
                    dir="ltr"
                    className={`${TYPOGRAPHY.scale.monoRef} inline-block ${
                      log.action.includes('FAILED') || log.action.includes('BLOCKED')
                        ? 'text-red-700'
                        : 'text-blue-700'
                    }`}
                  >
                    {log.action}
                  </span>
                  <span className="ms-2 text-slate-700 break-words">{log.summary}</span>
                  <span className="ms-2 text-xs text-slate-400">({log.actorName})</span>
                </div>
                <span dir="ltr" className="font-mono text-xs tabular-nums text-slate-400 whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
