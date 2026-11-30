import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Locale, ServiceItem, ServiceRequestItem } from '../../types';
import { ALL_PROJECT_STATUSES } from '../../lib/adminTypes';
import { formatServiceLabel } from '../../lib/format';
import { t } from '../../i18n/translations';
import { TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface ClientRequestsTabProps {
  requests: ServiceRequestItem[];
  services?: ServiceItem[];
  locale?: Locale;
  busyAction: string | null;
  onCancelRequest: (id: string) => void;
  onNavigateQuote: () => void;
}

export function ClientRequestsTab({
  requests,
  services = [],
  locale = 'en',
  busyAction,
  onCancelRequest,
  onNavigateQuote,
}: ClientRequestsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [cancelTarget, setCancelTarget] = useState<ServiceRequestItem | null>(null);

  const q = search.trim().toLowerCase();
  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const svcName = formatServiceLabel(r.serviceSlug, services, locale);
    const matchesQuery =
      !q || `${r.referenceNumber} ${r.title} ${svcName}`.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className={`${UI.surfaceCard} overflow-hidden`}>
      <div className="border-b border-[var(--color-border)] px-5 sm:px-6 py-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-navy-900">{t(locale, 'portal.myRequests')}</h2>
          <div className="flex items-center gap-4">
            {requests.length > 0 && (
              <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums`}>
                {t(locale, 'common.showingCount')} {filteredRequests.length} / {requests.length}
              </span>
            )}
            <button
              type="button"
              onClick={onNavigateQuote}
              className="min-h-[36px] text-xs font-semibold text-blue-700 hover:underline"
            >
              + Submit Request
            </button>
          </div>
        </div>

        {requests.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(locale, 'common.searchRecords')}
                className={`${UI.input} ps-9 min-h-[40px]`}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${UI.select} sm:w-52 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allStatuses')}</option>
              {ALL_PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t(locale, `status.${st}`)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {requests.length === 0 ? (
        <div className="p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-navy-900">No Service Requests Yet</p>
          <p className={`mx-auto max-w-md ${TYPOGRAPHY.scale.body}`}>
            Submit a project scope or service request to receive an official quotation from AFRINOVERA Technologies.
          </p>
          <button type="button" onClick={onNavigateQuote} className={UI.btnPrimaryCompact}>
            Request a Quotation
          </button>
        </div>
      ) : filteredRequests.length === 0 ? (
        <p className={`p-6 ${TYPOGRAPHY.scale.body}`}>{t(locale, 'common.noMatches')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-semibold text-[var(--color-ink-muted)]">
              <tr>
                <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Reference</th>
                <th className="px-4 sm:px-5 py-3">Title</th>
                <th className="px-4 sm:px-5 py-3 whitespace-nowrap">{t(locale, 'nav.services')}</th>
                <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 sm:px-5 py-3 text-end whitespace-nowrap">{t(locale, 'common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequests.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--color-surface-muted)]">
                  <td dir="ltr" className={`px-4 sm:px-5 py-3 ${TYPOGRAPHY.scale.monoRef} text-blue-700 whitespace-nowrap`}>
                    {r.referenceNumber}
                  </td>
                  <td className="px-4 sm:px-5 py-3 font-medium text-navy-900 min-w-[180px]">{r.title}</td>
                  <td className="px-4 sm:px-5 py-3 text-xs text-[var(--color-ink-secondary)] whitespace-nowrap">
                    {formatServiceLabel(r.serviceSlug, services, locale)}
                  </td>
                  <td className="px-4 sm:px-5 py-3 whitespace-nowrap">
                    <StatusLabel status={r.status} locale={locale} />
                  </td>
                  <td className="px-4 sm:px-5 py-3 text-end whitespace-nowrap">
                    {['SUBMITTED', 'UNDER_REVIEW', 'QUOTATION_SENT'].includes(r.status) && (
                      <button
                        type="button"
                        disabled={busyAction === `cancel-${r.id}`}
                        onClick={() => setCancelTarget(r)}
                        className="min-h-[36px] px-2 text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                      >
                        {busyAction === `cancel-${r.id}` ? t(locale, 'common.loading') : 'Cancel Request'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={t(locale, 'portal.cancelRequestTitle')}
        description={
          cancelTarget
            ? `${t(locale, 'portal.cancelRequestDesc')} (${cancelTarget.referenceNumber})`
            : ''
        }
        confirmLabel={t(locale, 'common.confirm')}
        tone="danger"
        busy={Boolean(cancelTarget && busyAction === `cancel-${cancelTarget.id}`)}
        locale={locale}
        onConfirm={() => {
          if (cancelTarget) {
            onCancelRequest(cancelTarget.id);
          }
          setCancelTarget(null);
        }}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
