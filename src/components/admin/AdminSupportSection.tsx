import { useState } from 'react';
import type { SupportTicketItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface AdminSupportSectionProps {
  tickets: SupportTicketItem[];
  onReplyTicket: (ticketId: string, body: string, isInternalNote: boolean) => Promise<boolean>;
}

export function AdminSupportSection({ tickets, onReplyTicket }: AdminSupportSectionProps) {
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  async function handleReply(ticketId: string, isInternalNote: boolean) {
    const body = ticketReplies[ticketId]?.trim() || '';
    const ok = await onReplyTicket(ticketId, body, isInternalNote);
    if (ok) {
      setTicketReplies((prev) => ({ ...prev, [ticketId]: '' }));
    }
  }

  return (
    <div className="space-y-4">
      {tickets.length === 0 ? (
        <div className={`${UI.surfaceCard} p-8 text-center ${TYPOGRAPHY.scale.body}`}>
          No client support tickets open.
        </div>
      ) : (
        tickets.map((t) => (
          <div key={t.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-blue-700">
                  {t.referenceNumber} · {t.clientName} · {formatEnumLabel(t.priority)} Priority
                </p>
                <h3 className="font-display font-bold text-navy-900">{t.subject}</h3>
              </div>
              <span className="text-xs font-semibold text-[var(--color-ink-secondary)]">{formatEnumLabel(t.status)}</span>
            </div>
            <div className="space-y-2">
              {t.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-[var(--radius-control)] p-3 text-sm ${
                    m.isInternalNote ? 'bg-amber-50 border border-amber-200' : 'bg-[var(--color-surface-muted)]'
                  }`}
                >
                  <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>
                    {m.senderName} · {m.isInternalNote ? 'Internal Staff Note' : formatEnumLabel(m.senderRole)}
                  </p>
                  <p className="mt-1 text-slate-800 break-words">{m.body}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={ticketReplies[t.id] || ''}
                onChange={(e) => setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))}
                placeholder="Reply to client or write internal note..."
                className={`${UI.input} flex-1`}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleReply(t.id, false)}
                  className={`${UI.btnPrimaryCompact} min-h-[44px] flex-1 sm:flex-none whitespace-nowrap`}
                >
                  Send Reply
                </button>
                <button
                  type="button"
                  onClick={() => void handleReply(t.id, true)}
                  className="min-h-[44px] flex-1 sm:flex-none rounded-[var(--radius-control)] border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap transition-colors"
                >
                  Internal Note
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
