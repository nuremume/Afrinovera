import { Bell } from 'lucide-react';
import type { NotificationItem } from '../../types';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface ClientNotificationsTabProps {
  notifications: NotificationItem[];
  unreadCount: number;
  busyAction: string | null;
  onMarkAllRead: () => void;
}

export function ClientNotificationsTab({
  notifications,
  unreadCount,
  busyAction,
  onMarkAllRead,
}: ClientNotificationsTabProps) {
  return (
    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 font-display font-bold text-navy-900">
          <Bell className="h-4 w-4 text-blue-700" /> Portal Notifications
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={busyAction === 'read-notif'}
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            Mark All Read
          </button>
        )}
      </div>
      {notifications.length === 0 ? (
        <p className={TYPOGRAPHY.scale.body}>
          You are all caught up. Updates about quotations, consultations, project milestones, and ticket replies will
          appear here.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {notifications.map((n) => (
            <div key={n.id} className="py-3 flex items-start justify-between gap-3 text-sm">
              <div>
                <p className="font-semibold text-navy-900">
                  {n.title} {!n.isRead && <span className="ms-2 text-xs text-blue-700">(Unread)</span>}
                </p>
                <p className="text-[var(--color-ink-secondary)]">{n.message}</p>
              </div>
              <span dir="ltr" className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                {new Date(n.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
