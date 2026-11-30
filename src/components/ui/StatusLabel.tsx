import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  FileEdit,
  PauseCircle,
  Send,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { Locale } from '../../types';
import { t } from '../../i18n/translations';
import { formatEnumLabel } from '../../lib/format';

type StatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger';

const STATUS_TONES: Record<string, StatusTone> = {
  // Positive / Terminal Success
  APPROVED: 'success',
  ACCEPTED: 'success',
  COMPLETED: 'success',
  RESOLVED: 'success',
  PUBLISHED: 'success',
  CONFIRMED: 'success',
  CONVERTED: 'success',
  SHORTLISTED: 'success',
  ACTIVE: 'success',

  // Active / In Flight / Sent
  QUOTATION_SENT: 'info',
  QUOTATION_PREPARED: 'info',
  PLANNING: 'info',
  IN_PROGRESS: 'info',
  TESTING: 'info',
  SENT: 'info',
  ASSIGNED: 'info',
  REVIEWED: 'info',
  UNDER_REVIEW: 'info',
  IN_REVIEW: 'info',
  SCHEDULED: 'info',
  RESCHEDULED: 'info',

  // Needs Action / Waiting / Draft
  SUBMITTED: 'neutral',
  DRAFT: 'neutral',
  OPEN: 'warning',
  NEW: 'warning',
  REQUESTED: 'warning',
  RECEIVED: 'warning',
  PENDING: 'warning',
  AWAITING_APPROVAL: 'warning',
  INFORMATION_REQUIRED: 'warning',
  REVISION_REQUESTED: 'warning',
  WAITING_ON_CLIENT: 'warning',
  ON_HOLD: 'warning',
  HIDDEN: 'neutral',
  ARCHIVED: 'neutral',
  CLOSED: 'neutral',

  // Negative / Blocked / Cancelled
  CANCELLED: 'danger',
  REJECTED: 'danger',
  DECLINED: 'danger',
  EXPIRED: 'danger',
  SUSPENDED: 'danger',
  URGENT: 'danger',
  HIGH: 'warning',
  MEDIUM: 'info',
  LOW: 'neutral',
};

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'border-slate-300 bg-slate-50 text-slate-700',
  info: 'border-blue-200 bg-blue-50 text-blue-800',
  warning: 'border-amber-300 bg-amber-50 text-amber-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  danger: 'border-red-200 bg-red-50 text-red-700',
};

function renderStatusIcon(status: string) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (status) {
    case 'APPROVED':
    case 'ACCEPTED':
    case 'COMPLETED':
    case 'RESOLVED':
    case 'PUBLISHED':
    case 'CONFIRMED':
    case 'CONVERTED':
    case 'SHORTLISTED':
    case 'ACTIVE':
      return <CheckCircle2 className={cls} aria-hidden="true" />;
    case 'CANCELLED':
    case 'REJECTED':
    case 'DECLINED':
    case 'EXPIRED':
      return <XCircle className={cls} aria-hidden="true" />;
    case 'SUSPENDED':
      return <Ban className={cls} aria-hidden="true" />;
    case 'URGENT':
    case 'INFORMATION_REQUIRED':
    case 'REVISION_REQUESTED':
    case 'WAITING_ON_CLIENT':
    case 'AWAITING_APPROVAL':
    case 'HIGH':
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case 'ON_HOLD':
      return <PauseCircle className={cls} aria-hidden="true" />;
    case 'SENT':
    case 'QUOTATION_SENT':
      return <Send className={cls} aria-hidden="true" />;
    case 'ASSIGNED':
      return <UserCheck className={cls} aria-hidden="true" />;
    case 'UNDER_REVIEW':
    case 'IN_REVIEW':
    case 'REVIEWED':
      return <Eye className={cls} aria-hidden="true" />;
    case 'DRAFT':
      return <FileEdit className={cls} aria-hidden="true" />;
    case 'SECURITY_INCIDENT':
      return <ShieldAlert className={cls} aria-hidden="true" />;
    default:
      return <Clock className={cls} aria-hidden="true" />;
  }
}

export function StatusLabel({
  status,
  locale = 'en',
  className = '',
}: {
  status: string;
  locale?: Locale;
  className?: string;
}) {
  const normalized = (status || '').toUpperCase();
  const tone = STATUS_TONES[normalized] || 'neutral';
  const key = `status.${normalized}`;
  const translated = t(locale, key);
  const label = translated === key ? formatEnumLabel(normalized) : translated;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {renderStatusIcon(normalized)}
      <span>{label}</span>
    </span>
  );
}
