import { useState } from 'react';
import { Download, Search } from 'lucide-react';
import type { Locale, QuotationItem } from '../../types';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface ClientQuotationsTabProps {
  quotations: QuotationItem[];
  locale?: Locale;
  clarifyDrafts: Record<string, string>;
  busyAction: string | null;
  onChangeClarifyDraft: (id: string, value: string) => void;
  onRespondQuotation: (id: string, decision: 'ACCEPTED' | 'REVISION_REQUESTED' | 'REJECTED') => void;
  onDownloadQuotation: (id: string, referenceNumber: string) => void;
  onNavigateQuote: () => void;
}

const QUOTE_FILTER_STATUSES = [
  'SENT',
  'ACCEPTED',
  'REVISION_REQUESTED',
  'REJECTED',
  'EXPIRED',
  'CLOSED',
] as const;

export function ClientQuotationsTab({
  quotations,
  locale = 'en',
  clarifyDrafts,
  busyAction,
  onChangeClarifyDraft,
  onRespondQuotation,
  onDownloadQuotation,
  onNavigateQuote,
}: ClientQuotationsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [declineTarget, setDeclineTarget] = useState<QuotationItem | null>(null);

  const sq = search.trim().toLowerCase();
  const filteredQuotes = quotations.filter((q) => {
    const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;
    const matchesQuery =
      !sq || `${q.referenceNumber} ${q.title} ${q.currency}`.toLowerCase().includes(sq);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-4">
      {quotations.length > 0 && (
        <div className={`${UI.surfaceCard} p-4 space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-navy-900">{t(locale, 'portal.myQuotations')}</h2>
            <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums`}>
              {t(locale, 'common.showingCount')} {filteredQuotes.length} / {quotations.length}
            </span>
          </div>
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
              {QUOTE_FILTER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t(locale, `status.${st}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {quotations.length === 0 ? (
        <div className={`${UI.surfaceCard} p-10 text-center space-y-3`}>
          <p className="text-sm font-semibold text-navy-900">No Quotations Issued Yet</p>
          <p className={`mx-auto max-w-md ${TYPOGRAPHY.scale.body}`}>
            When our team prepares an itemized proposal for one of your service requests, you will be able to review,
            download, and approve it right here.
          </p>
          <button type="button" onClick={onNavigateQuote} className={UI.btnPrimaryCompact}>
            Request a Quotation
          </button>
        </div>
      ) : filteredQuotes.length === 0 ? (
        <div className={`${UI.surfaceCard} p-6 ${TYPOGRAPHY.scale.body}`}>{t(locale, 'common.noMatches')}</div>
      ) : (
        filteredQuotes.map((q) => (
          <div key={q.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span dir="ltr" className="font-mono text-xs text-blue-700 font-semibold">
                    {q.referenceNumber}
                  </span>
                  <StatusLabel status={q.status} locale={locale} />
                  {q.validUntil && (
                    <span className={TYPOGRAPHY.scale.meta}>
                      Valid Until: <span dir="ltr">{q.validUntil}</span>
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-navy-900">{q.title}</h3>
                {q.acceptedAt && (
                  <p className="text-xs font-semibold text-emerald-700">
                    Accepted on <span dir="ltr">{new Date(q.acceptedAt).toLocaleString()}</span>
                  </p>
                )}
              </div>
              <div className="text-end">
                <p dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-xl text-navy-900`}>
                  {q.currency} {q.totalAmount.toFixed(2)}
                </p>
                <button
                  type="button"
                  onClick={() => onDownloadQuotation(q.id, q.referenceNumber)}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <Download className="h-3.5 w-3.5" /> Download Quotation
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-[var(--color-ink-muted)] border-b border-slate-100">
                    <th className="py-2 pe-4 text-start">Item</th>
                    <th className="py-2 px-3 text-end whitespace-nowrap">Qty</th>
                    <th className="py-2 px-3 text-end whitespace-nowrap">Unit Price</th>
                    <th className="py-2 ps-3 text-end whitespace-nowrap">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {q.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pe-4 text-slate-800 min-w-[180px]">{it.description}</td>
                      <td dir="ltr" className="py-2.5 px-3 text-end font-mono tabular-nums whitespace-nowrap">{it.quantity}</td>
                      <td dir="ltr" className="py-2.5 px-3 text-end font-mono tabular-nums whitespace-nowrap">
                        {it.unitPrice.toFixed(2)}
                      </td>
                      <td dir="ltr" className="py-2.5 ps-3 text-end font-mono font-semibold tabular-nums whitespace-nowrap">
                        {it.lineTotal.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {q.notes && (
              <p className="text-xs text-[var(--color-ink-secondary)]">
                <strong>Terms & Notes:</strong> {q.notes}
              </p>
            )}

            {q.status === 'SENT' && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <input
                  value={clarifyDrafts[q.id] || ''}
                  onChange={(e) => onChangeClarifyDraft(q.id, e.target.value)}
                  placeholder="Optional clarification note or revision request..."
                  className={UI.input}
                />
                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busyAction === `quote-${q.id}`}
                    onClick={() => onRespondQuotation(q.id, 'ACCEPTED')}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-control)] bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    Accept Quotation & Start Project
                  </button>
                  <button
                    type="button"
                    disabled={busyAction === `quote-${q.id}`}
                    onClick={() => onRespondQuotation(q.id, 'REVISION_REQUESTED')}
                    className={`${UI.btnSecondaryLight} text-xs disabled:opacity-60`}
                  >
                    Request Clarification / Revision
                  </button>
                  <button
                    type="button"
                    disabled={busyAction === `quote-${q.id}`}
                    onClick={() => setDeclineTarget(q)}
                    className="min-h-[44px] rounded-[var(--radius-control)] border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Decline Quotation
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}

      <ConfirmDialog
        open={Boolean(declineTarget)}
        title={t(locale, 'portal.declineQuoteTitle')}
        description={
          declineTarget
            ? `${t(locale, 'portal.declineQuoteDesc')} (${declineTarget.referenceNumber})`
            : ''
        }
        confirmLabel={t(locale, 'common.confirm')}
        tone="danger"
        busy={Boolean(declineTarget && busyAction === `quote-${declineTarget.id}`)}
        locale={locale}
        onConfirm={() => {
          if (declineTarget) {
            onRespondQuotation(declineTarget.id, 'REJECTED');
          }
          setDeclineTarget(null);
        }}
        onCancel={() => setDeclineTarget(null)}
      />
    </div>
  );
}
