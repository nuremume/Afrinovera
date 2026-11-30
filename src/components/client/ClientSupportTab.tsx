import { type FormEvent, useState } from 'react';
import { Search, Send } from 'lucide-react';
import type { Locale, SupportTicketItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';

type TicketCategory = SupportTicketItem['category'];
type TicketPriority = SupportTicketItem['priority'];

interface ClientSupportTabProps {
  tickets: SupportTicketItem[];
  locale?: Locale;
  ticketCategory: TicketCategory;
  ticketPriority: TicketPriority;
  ticketSubject: string;
  ticketMessage: string;
  replyDrafts: Record<string, string>;
  busyAction: string | null;
  onChangeCategory: (category: TicketCategory) => void;
  onChangePriority: (priority: TicketPriority) => void;
  onChangeSubject: (subject: string) => void;
  onChangeMessage: (message: string) => void;
  onChangeReplyDraft: (ticketId: string, body: string) => void;
  onCreateTicket: (e: FormEvent) => void;
  onSendTicketReply: (ticketId: string) => void;
}

const TICKET_STATUS_FILTERS: SupportTicketItem['status'][] = [
  'OPEN',
  'ASSIGNED',
  'IN_PROGRESS',
  'WAITING_ON_CLIENT',
  'RESOLVED',
  'CLOSED',
];

export function ClientSupportTab({
  tickets,
  locale = 'en',
  ticketCategory,
  ticketPriority,
  ticketSubject,
  ticketMessage,
  replyDrafts,
  busyAction,
  onChangeCategory,
  onChangePriority,
  onChangeSubject,
  onChangeMessage,
  onChangeReplyDraft,
  onCreateTicket,
  onSendTicketReply,
}: ClientSupportTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const q = search.trim().toLowerCase();
  const filteredTickets = tickets.filter((tk) => {
    const matchesStatus = statusFilter === 'ALL' || tk.status === statusFilter;
    const matchesQuery =
      !q || `${tk.referenceNumber} ${tk.subject} ${tk.category} ${tk.priority}`.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="grid gap-6 lg:gap-8 lg:grid-cols-12">
      <form onSubmit={onCreateTicket} className={`lg:col-span-5 ${UI.surfaceCard} ${SPACING.cardPad} space-y-4 h-fit`}>
        <h2 className="font-display text-base font-bold text-navy-900">Open Support Ticket</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={UI.labelCompact}>Category</label>
            <select
              value={ticketCategory}
              onChange={(e) => onChangeCategory(e.target.value as TicketCategory)}
              className={UI.select}
            >
              <option value="TECHNICAL_ISSUE">Technical Issue</option>
              <option value="GENERAL">General</option>
              <option value="BILLING_QUOTATION">Billing & Quotation</option>
              <option value="SECURITY_INCIDENT">Security Incident</option>
              <option value="FEATURE_REQUEST">Feature Request</option>
            </select>
          </div>
          <div>
            <label className={UI.labelCompact}>Priority</label>
            <select
              value={ticketPriority}
              onChange={(e) => onChangePriority(e.target.value as TicketPriority)}
              className={UI.select}
            >
              <option value="LOW">{t(locale, 'status.LOW')}</option>
              <option value="MEDIUM">{t(locale, 'status.MEDIUM')}</option>
              <option value="HIGH">{t(locale, 'status.HIGH')}</option>
              <option value="URGENT">{t(locale, 'status.URGENT')}</option>
            </select>
          </div>
        </div>
        <div>
          <label className={UI.labelCompact}>Subject *</label>
          <input
            required
            minLength={4}
            value={ticketSubject}
            onChange={(e) => onChangeSubject(e.target.value)}
            className={UI.input}
          />
        </div>
        <div>
          <label className={UI.labelCompact}>Description *</label>
          <textarea
            required
            minLength={10}
            rows={4}
            value={ticketMessage}
            onChange={(e) => onChangeMessage(e.target.value)}
            className={UI.textarea}
          />
        </div>
        <button type="submit" disabled={busyAction === 'create-ticket'} className={`${UI.btnPrimary} w-full`}>
          {busyAction === 'create-ticket' ? t(locale, 'common.loading') : 'Submit Ticket'}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        {tickets.length > 0 && (
          <div className={`${UI.surfaceCard} p-4 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-navy-900">{t(locale, 'portal.mySupport')}</h2>
              <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums`}>
                {t(locale, 'common.showingCount')} {filteredTickets.length} / {tickets.length}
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
                className={`${UI.select} sm:w-48 min-h-[40px]`}
              >
                <option value="ALL">{t(locale, 'common.allStatuses')}</option>
                {TICKET_STATUS_FILTERS.map((st) => (
                  <option key={st} value={st}>
                    {t(locale, `status.${st}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {tickets.length === 0 ? (
          <div className={`${UI.surfaceCard} p-8 text-center space-y-2`}>
            <p className="text-sm font-semibold text-navy-900">No Support Tickets Opened Yet</p>
            <p className={TYPOGRAPHY.scale.body}>
              Use the form on this page whenever you need technical assistance, billing clarification, or urgent security
              support.
            </p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className={`${UI.surfaceCard} p-6 ${TYPOGRAPHY.scale.body}`}>{t(locale, 'common.noMatches')}</div>
        ) : (
          filteredTickets.map((tk) => (
            <div key={tk.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span dir="ltr" className="font-mono text-xs text-blue-700 font-semibold">
                      {tk.referenceNumber}
                    </span>
                    <StatusLabel status={tk.status} locale={locale} />
                    <StatusLabel status={tk.priority} locale={locale} />
                    <span className={TYPOGRAPHY.scale.meta}>{formatEnumLabel(tk.category)}</span>
                  </div>
                  <h3 className="font-display font-bold text-navy-900">{tk.subject}</h3>
                </div>
              </div>

              <div className="space-y-3">
                {tk.messages.map((m) => (
                  <div key={m.id} className="rounded-[var(--radius-control)] bg-[var(--color-surface-muted)] p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`${TYPOGRAPHY.scale.meta} font-semibold`}>
                        {m.senderName} ({formatEnumLabel(m.senderRole)})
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
                  value={replyDrafts[tk.id] || ''}
                  onChange={(e) => onChangeReplyDraft(tk.id, e.target.value)}
                  placeholder="Write a reply..."
                  className={`${UI.input} flex-1`}
                />
                <button
                  type="button"
                  disabled={busyAction === `reply-${tk.id}`}
                  onClick={() => onSendTicketReply(tk.id)}
                  className={`${UI.btnNavy} px-4 py-2 text-xs`}
                >
                  <Send className="h-3.5 w-3.5" />{' '}
                  {busyAction === `reply-${tk.id}` ? t(locale, 'common.loading') : t(locale, 'common.sendReply')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
