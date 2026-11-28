import { CheckCircle2, Inbox } from 'lucide-react';
import type { ConsultationItem, InquiryItem, ProjectStatus, ServiceRequestItem } from '../../types';
import { ALL_PROJECT_STATUSES } from '../../lib/adminTypes';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface AdminRequestsSectionProps {
  requests: ServiceRequestItem[];
  inquiries: InquiryItem[];
  consultations: ConsultationItem[];
  onUpdateRequestStatus: (id: string, status: ProjectStatus, assignedStaffName?: string) => void;
  onUpdateInquiryStatus: (id: string, status: InquiryItem['status']) => void;
  onUpdateConsultationStatus: (id: string, status: ConsultationItem['status']) => void;
  onPrepareQuote: (request: ServiceRequestItem) => void;
}

export function AdminRequestsSection({
  requests,
  inquiries,
  consultations,
  onUpdateRequestStatus,
  onUpdateInquiryStatus,
  onUpdateConsultationStatus,
  onPrepareQuote,
}: AdminRequestsSectionProps) {
  return (
    <div className="space-y-8">
      <div className={`${UI.surfaceCard} overflow-hidden`}>
        <div className="border-b border-[var(--color-border)] px-5 sm:px-6 py-4">
          <h2 className="font-display text-base font-bold text-navy-900">Incoming Quotation & Service Requests</h2>
          <p className={`mt-1 ${TYPOGRAPHY.scale.meta}`}>
            Review incoming client project briefs, update request workflow stages, or launch an itemized quotation.
          </p>
        </div>
        {requests.length === 0 ? (
          <p className={`p-6 ${TYPOGRAPHY.scale.body}`}>No service requests submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs text-[var(--color-ink-muted)]">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Ref</th>
                  <th className="px-4 py-3 whitespace-nowrap">Requester</th>
                  <th className="px-4 py-3">Project Title</th>
                  <th className="px-4 py-3 whitespace-nowrap">Country</th>
                  <th className="px-4 py-3 whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className={`px-4 py-3 ${TYPOGRAPHY.scale.monoRef} text-blue-700 whitespace-nowrap`}>
                      {r.referenceNumber}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-navy-900">{r.fullName}</p>
                      <p className={TYPOGRAPHY.scale.meta}>{r.email}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 min-w-[180px]">{r.title}</td>
                    <td className="px-4 py-3 text-xs text-[var(--color-ink-secondary)] whitespace-nowrap">
                      {r.country || '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <select
                        value={r.status}
                        onChange={(e) => onUpdateRequestStatus(r.id, e.target.value as ProjectStatus)}
                        className="min-h-[38px] rounded-md border border-[var(--color-border-strong)] px-2.5 py-1 text-base sm:text-xs font-semibold bg-[var(--color-surface)]"
                      >
                        {ALL_PROJECT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {formatEnumLabel(st)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onPrepareQuote(r)}
                        className="min-h-[36px] px-2 text-xs font-semibold text-blue-700 hover:underline"
                      >
                        Prepare Quote
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
          <div className="flex items-center gap-2 font-display font-bold text-navy-900 mb-3">
            <Inbox className="h-4 w-4 text-blue-700 shrink-0" /> Contact Inquiries ({inquiries.length})
          </div>
          {inquiries.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No contact inquiries recorded yet.</p>
          ) : (
            <div className="space-y-3 text-sm">
              {inquiries.map((inq) => (
                <div key={inq.id} className="border-b border-slate-100 pb-3 last:border-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-blue-700 break-all">
                      {inq.referenceNumber} · {inq.inquiryCategory || 'General'} · {inq.country || '—'}
                    </p>
                    <select
                      value={inq.status}
                      onChange={(e) => onUpdateInquiryStatus(inq.id, e.target.value as InquiryItem['status'])}
                      className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                    >
                      <option value="NEW">New</option>
                      <option value="REVIEWED">Reviewed</option>
                      <option value="CONVERTED">Converted</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                  <p className="font-semibold text-navy-900">{inq.subject}</p>
                  <p className={TYPOGRAPHY.scale.meta}>
                    {inq.fullName} ({inq.email})
                  </p>
                  <p className={`${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)] break-words`}>
                    {inq.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
          <div className="flex items-center gap-2 font-display font-bold text-navy-900 mb-3">
            <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0" /> Consultations & Appointments (
            {consultations.length})
          </div>
          {consultations.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No consultation bookings scheduled yet.</p>
          ) : (
            <div className="space-y-3 text-sm">
              {consultations.map((c) => (
                <div key={c.id} className="border-b border-slate-100 pb-3 last:border-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-blue-700">
                      {c.referenceNumber} · {formatEnumLabel(c.meetingMode)}
                    </p>
                    <select
                      value={c.status}
                      onChange={(e) =>
                        onUpdateConsultationStatus(c.id, e.target.value as ConsultationItem['status'])
                      }
                      className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                    >
                      <option value="REQUESTED">Requested</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="RESCHEDULED">Rescheduled</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  <p className="font-semibold text-navy-900">{c.topic}</p>
                  <p className={`${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)] break-words`}>
                    {c.fullName} ({c.email}) · {c.preferredDate} ({c.timezone})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
