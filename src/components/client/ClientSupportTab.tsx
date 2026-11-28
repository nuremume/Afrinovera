import { type FormEvent } from 'react';
import { Send } from 'lucide-react';
import type { SupportTicketItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

type TicketCategory = SupportTicketItem['category'];
type TicketPriority = SupportTicketItem['priority'];

interface ClientSupportTabProps {
  tickets: SupportTicketItem[];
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

export function ClientSupportTab({
  tickets,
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
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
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
          {busyAction === 'create-ticket' ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        {tickets.length === 0 ? (
          <div className={`${UI.surfaceCard} p-8 text-center space-y-2`}>
            <p className="text-sm font-semibold text-navy-900">No Support Tickets Opened Yet</p>
            <p className={TYPOGRAPHY.scale.body}>
              Use the form on this page whenever you need technical assistance, billing clarification, or urgent security
              support.
            </p>
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                    {t.referenceNumber} · {formatEnumLabel(t.category)} · {formatEnumLabel(t.priority)} Priority
                  </p>
                  <h3 className="font-display font-bold text-navy-900">{t.subject}</h3>
                </div>
                <span className="text-xs font-semibold text-blue-700">{formatEnumLabel(t.status)}</span>
              </div>

              <div className="space-y-3">
                {t.messages.map((m) => (
                  <div key={m.id} className="rounded-[var(--radius-control)] bg-[var(--color-surface-muted)] p-3 text-sm">
                    <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>
                      {m.senderName} ({formatEnumLabel(m.senderRole)}) · {new Date(m.createdAt).toLocaleString()}
                    </p>
                    <p className="mt-1 text-slate-800 break-words">{m.body}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={replyDrafts[t.id] || ''}
                  onChange={(e) => onChangeReplyDraft(t.id, e.target.value)}
                  placeholder="Write a reply..."
                  className={`${UI.input} flex-1`}
                />
                <button
                  type="button"
                  disabled={busyAction === `reply-${t.id}`}
                  onClick={() => onSendTicketReply(t.id)}
                  className={`${UI.btnNavy} px-4 py-2 text-xs`}
                >
                  <Send className="h-3.5 w-3.5" /> {busyAction === `reply-${t.id}` ? 'Sending...' : 'Reply'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
