import { useState } from 'react';
import { Search, Send, ShieldAlert } from 'lucide-react';
import type { Locale, SupportTicketItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';

interface AdminSupportSectionProps {
  tickets: SupportTicketItem[];
  staffOptions?: string[];
  locale?: Locale;
  onReplyTicket: (
    ticketId: string,
    body: string,
    isInternalNote: boolean,
    options?: { status?: SupportTicketItem['status']; assignedStaffName?: string }
  ) => Promise<boolean>;
}

const TICKET_STATUSES: SupportTicketItem['status'][] = [
  'OPEN',
  'ASSIGNED',
  'IN_PROGRESS',
  'WAITING_ON_CLIENT',
  'RESOLVED',
  'CLOSED',
];

const TICKET_PRIORITIES: SupportTicketItem['priority'][] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export function AdminSupportSection({
  tickets,
  staffOptions = [],
  locale = 'en',
  onReplyTicket,
}: AdminSupportSectionProps) {
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});
  const [statusOverrides, setStatusOverrides] = useState<Record<string, SupportTicketItem['status']>>({});
  const [staffOverrides, setStaffOverrides] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  async function handleReply(ticket: SupportTicketItem, isInternalNote: boolean) {
    const body = ticketReplies[ticket.id]?.trim() || '';
    const nextStatus = statusOverrides[ticket.id];
    const nextStaff = staffOverrides[ticket.id];
    const ok = await onReplyTicket(ticket.id, body, isInternalNote, {
      status: nextStatus || (isInternalNote ? undefined : 'WAITING_ON_CLIENT'),
      assignedStaffName: nextStaff !== undefined ? nextStaff : undefined,
    });
    if (ok) {
      setTicketReplies((prev) => ({ ...prev, [ticket.id]: '' }));
    }
  }

  const q = search.trim().toLowerCase();
  const filteredTickets = tickets.filter((tk) => {
    const matchesStatus = statusFilter === 'ALL' || tk.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || tk.priority === priorityFilter;
    const matchesQuery =
      !q ||
      `${tk.referenceNumber} ${tk.clientName} ${tk.subject} ${tk.category} ${tk.assignedStaffName || ''}`
        .toLowerCase()
        .includes(q);
    return matchesStatus && matchesPriority && matchesQuery;
  });

  return (
    <div className="space-y-4">
      {tickets.length > 0 && (
        <div className={`${UI.surfaceCard} p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between`}>
          <div className="flex flex-1 flex-col sm:flex-row gap-3">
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
              className={`${UI.select} sm:w-48 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allStatuses')}</option>
              {TICKET_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t(locale, `status.${st}`)}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className={`${UI.select} sm:w-40 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allCategories')}</option>
              {TICKET_PRIORITIES.map((pr) => (
                <option key={pr} value={pr}>
                  {t(locale, `status.${pr}`)}
                </option>
              ))}
            </select>
          </div>
          <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums shrink-0`}>
            {t(locale, 'common.showingCount')} {filteredTickets.length} / {tickets.length}
          </span>
        </div>
      )}

      {tickets.length === 0 ? (
        <div className={`${UI.surfaceCard} p-8 text-center ${TYPOGRAPHY.scale.body}`}>
          No client support tickets open.
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className={`${UI.surfaceCard} p-6 ${TYPOGRAPHY.scale.body}`}>{t(locale, 'common.noMatches')}</div>
      ) : (
        filteredTickets.map((tk) => (
          <div key={tk.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span dir="ltr" className="font-mono text-xs text-blue-700 font-semibold">
                    {tk.referenceNumber}
                  </span>
                  <StatusLabel status={tk.status} locale={locale} />
                  <StatusLabel status={tk.priority} locale={locale} />
                  <span className={TYPOGRAPHY.scale.meta}>
                    {tk.clientName} · {formatEnumLabel(tk.category)}
                    {tk.assignedStaffName ? ` · ${t(locale, 'common.assignedTo')}: ${tk.assignedStaffName}` : ''}
                  </span>
                </div>
                <h3 className="font-display font-bold text-navy-900">{tk.subject}</h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {staffOptions.length > 0 && (
                  <select
                    aria-label={t(locale, 'common.assignedTo')}
                    value={staffOverrides[tk.id] ?? tk.assignedStaffName ?? ''}
                    onChange={(e) => setStaffOverrides((prev) => ({ ...prev, [tk.id]: e.target.value }))}
                    className="min-h-[36px] rounded border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium"
                  >
                    <option value="">{t(locale, 'common.unassigned')}</option>
                    {staffOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                )}
                <select
                  aria-label="Next ticket status"
                  value={statusOverrides[tk.id] ?? tk.status}
                  onChange={(e) =>
                    setStatusOverrides((prev) => ({ ...prev, [tk.id]: e.target.value as SupportTicketItem['status'] }))
                  }
                  className="min-h-[36px] rounded border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium"
                >
                  {TICKET_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {t(locale, `status.${st}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              {tk.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-[var(--radius-control)] p-3 text-sm border ${
                    m.isInternalNote
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-[var(--color-surface-muted)] border-[var(--color-border)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`${TYPOGRAPHY.scale.meta} font-semibold inline-flex items-center gap-1.5`}>
                      {m.isInternalNote && <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />}
                      {m.senderName} ·{' '}
                      {m.isInternalNote ? t(locale, 'common.internalNote') : formatEnumLabel(m.senderRole)}
                    </span>
                    <span dir="ltr" className="font-mono text-[11px] tabular-nums text-slate-400">
                      {new Date(m.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-800 whitespace-pre-wrap break-words">{m.body}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={ticketReplies[tk.id] || ''}
                onChange={(e) => setTicketReplies((prev) => ({ ...prev, [tk.id]: e.target.value }))}
                placeholder="Reply to client or write internal note..."
                className={`${UI.input} flex-1`}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleReply(tk, false)}
                  className={`${UI.btnPrimaryCompact} min-h-[44px] flex-1 sm:flex-none whitespace-nowrap`}
                >
                  <Send className="h-3.5 w-3.5" /> {t(locale, 'common.sendReply')}
                </button>
                <button
                  type="button"
                  onClick={() => void handleReply(tk, true)}
                  className="min-h-[44px] flex-1 sm:flex-none rounded-[var(--radius-control)] border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap transition-colors"
                >
                  {t(locale, 'common.internalNote')}
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
