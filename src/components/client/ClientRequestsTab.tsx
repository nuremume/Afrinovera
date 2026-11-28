import type { ServiceRequestItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { TYPOGRAPHY, UI } from '../../DesignSystem';

interface ClientRequestsTabProps {
  requests: ServiceRequestItem[];
  busyAction: string | null;
  onCancelRequest: (id: string) => void;
  onNavigateQuote: () => void;
}

export function ClientRequestsTab({
  requests,
  busyAction,
  onCancelRequest,
  onNavigateQuote,
}: ClientRequestsTabProps) {
  return (
    <div className={`${UI.surfaceCard} overflow-hidden`}>
      <div className="border-b border-[var(--color-border)] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-base font-bold text-navy-900">My Service Requests</h2>
        <button
          type="button"
          onClick={onNavigateQuote}
          className="min-h-[36px] text-xs font-semibold text-blue-700 hover:underline"
        >
          + Submit Request
        </button>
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
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-semibold text-[var(--color-ink-muted)]">
              <tr>
                <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Reference</th>
                <th className="px-4 sm:px-5 py-3">Title</th>
                <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Service</th>
                <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 sm:px-5 py-3 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--color-surface-muted)]">
                  <td className={`px-4 sm:px-5 py-3 ${TYPOGRAPHY.scale.monoRef} text-blue-700 whitespace-nowrap`}>
                    {r.referenceNumber}
                  </td>
                  <td className="px-4 sm:px-5 py-3 font-medium text-navy-900 min-w-[180px]">{r.title}</td>
                  <td className="px-4 sm:px-5 py-3 text-xs text-[var(--color-ink-secondary)] whitespace-nowrap">
                    {r.serviceSlug}
                  </td>
                  <td className="px-4 sm:px-5 py-3 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {formatEnumLabel(r.status)}
                  </td>
                  <td className="px-4 sm:px-5 py-3 text-right whitespace-nowrap">
                    {['SUBMITTED', 'UNDER_REVIEW', 'QUOTATION_SENT'].includes(r.status) && (
                      <button
                        type="button"
                        disabled={busyAction === `cancel-${r.id}`}
                        onClick={() => onCancelRequest(r.id)}
                        className="min-h-[36px] px-2 text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                      >
                        {busyAction === `cancel-${r.id}` ? 'Cancelling...' : 'Cancel Request'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
