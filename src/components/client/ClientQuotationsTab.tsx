import { Download } from 'lucide-react';
import type { QuotationItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface ClientQuotationsTabProps {
  quotations: QuotationItem[];
  clarifyDrafts: Record<string, string>;
  busyAction: string | null;
  onChangeClarifyDraft: (id: string, value: string) => void;
  onRespondQuotation: (id: string, decision: 'ACCEPTED' | 'REVISION_REQUESTED' | 'REJECTED') => void;
  onDownloadQuotation: (id: string, referenceNumber: string) => void;
  onNavigateQuote: () => void;
}

export function ClientQuotationsTab({
  quotations,
  clarifyDrafts,
  busyAction,
  onChangeClarifyDraft,
  onRespondQuotation,
  onDownloadQuotation,
  onNavigateQuote,
}: ClientQuotationsTabProps) {
  return (
    <div className="space-y-4">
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
      ) : (
        quotations.map((q) => (
          <div key={q.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                  {q.referenceNumber} · Status: {formatEnumLabel(q.status)}
                  {q.validUntil ? ` · Valid Until: ${q.validUntil}` : ''}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-navy-900">{q.title}</h3>
                {q.acceptedAt && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    Accepted on {new Date(q.acceptedAt).toLocaleString()}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className={`${TYPOGRAPHY.scale.monoMetric} text-xl text-navy-900`}>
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
                    <th className="py-2 pr-4 text-left">Item</th>
                    <th className="py-2 px-3 text-right whitespace-nowrap">Qty</th>
                    <th className="py-2 px-3 text-right whitespace-nowrap">Unit Price</th>
                    <th className="py-2 pl-3 text-right whitespace-nowrap">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {q.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-4 text-slate-800 min-w-[180px]">{it.description}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">{it.quantity}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {it.unitPrice.toFixed(2)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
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
                    onClick={() => onRespondQuotation(q.id, 'REJECTED')}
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
    </div>
  );
}
