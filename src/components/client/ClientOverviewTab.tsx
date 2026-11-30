import { CalendarClock, Clock, FileText, FolderKanban, LifeBuoy } from 'lucide-react';
import type {
  ActivityLogItem,
  ConsultationItem,
  Locale,
  ProjectItem,
  QuotationItem,
  ServiceRequestItem,
  SupportTicketItem,
} from '../../types';
import { pickText } from '../../i18n/translations';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { ProjectStepper } from './ProjectStepper';
import { StatusLabel } from '../ui/StatusLabel';

interface ClientOverviewTabProps {
  locale?: Locale;
  requests: ServiceRequestItem[];
  quotations: QuotationItem[];
  projects: ProjectItem[];
  tickets: SupportTicketItem[];
  consultations: ConsultationItem[];
  recentActivity: ActivityLogItem[];
  onNavigate: (path: string) => void;
}

export function ClientOverviewTab({
  locale = 'en',
  requests,
  quotations,
  projects,
  tickets,
  consultations,
  recentActivity,
  onNavigate,
}: ClientOverviewTabProps) {
  const kpis = [
    { label: 'Service Requests', val: requests.length, icon: Clock },
    { label: 'Pending Quotations', val: quotations.filter((q) => q.status === 'SENT').length, icon: FileText },
    { label: 'Active Projects', val: projects.length, icon: FolderKanban },
    {
      label: 'Open Tickets',
      val: tickets.filter((tk) => tk.status !== 'CLOSED' && tk.status !== 'RESOLVED').length,
      icon: LifeBuoy,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className={`${UI.surfaceCard} p-5 flex items-center justify-between`}>
              <div>
                <p className={`${TYPOGRAPHY.scale.meta} font-medium`}>{kpi.label}</p>
                <p dir="ltr" className={`mt-1.5 ${TYPOGRAPHY.scale.monoMetric} text-2xl text-navy-900 inline-block`}>{kpi.val}</p>
              </div>
              <Icon className="h-5 w-5 text-blue-700 shrink-0" />
            </div>
          );
        })}
      </div>

      {requests.length === 0 && projects.length === 0 && (
        <div
          className={`${UI.surfaceCard} ${SPACING.cardPad} flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-[var(--color-border-strong)]`}
        >
          <div className="space-y-1">
            <p className={TYPOGRAPHY.scale.eyebrowLight}>Getting Started</p>
            <h2 className="font-display text-base font-bold text-navy-900">
              Start Your First Engagement with AFRINOVERA
            </h2>
            <p className={TYPOGRAPHY.scale.body}>
              Submit a service request to receive an itemized quotation, or book a consultation to discuss scope,
              architecture, or advisory priorities with our team.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button type="button" onClick={() => onNavigate('/quote')} className={UI.btnPrimaryCompact}>
              Request a Quotation
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/consultation')}
              className={`${UI.btnSecondaryLight} min-h-[38px] px-3.5 py-2 text-xs`}
            >
              Book a Consultation
            </button>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className={`${UI.surfaceCard} p-8 text-center space-y-3`}>
          <p className="text-sm font-semibold text-navy-900">No Active Delivery Projects Yet</p>
          <p className={`mx-auto max-w-lg ${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)]`}>
            Once you submit a service request and approve your quotation, live milestone tracking, project messages,
            and deliverables will appear here.
          </p>
          <div className="pt-1 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={() => onNavigate('/quote')} className={UI.btnPrimaryCompact}>
              Submit Service Request
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className={`${UI.btnSecondaryLight} min-h-[38px] px-3.5 py-2 text-xs`}
            >
              Explore Services
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="font-display text-base font-bold text-navy-900">Active Project Tracking</h2>
          {projects.map((p) => (
            <div key={p.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p dir="ltr" className="font-mono text-xs text-[var(--color-ink-muted)] inline-block">
                      {p.referenceNumber}
                    </p>
                    <StatusLabel status={p.status} locale={locale} />
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-900">{pickText(p.title, locale)}</h3>
                </div>
                <span className={`${TYPOGRAPHY.scale.monoMetric} text-sm text-blue-700`}>
                  <span dir="ltr">{p.progressPercent}%</span> Complete
                </span>
              </div>
              <ProjectStepper status={p.status} locale={locale} />
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
              <CalendarClock className="h-4 w-4 text-blue-700" /> Scheduled Consultations
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/consultation')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              + Book Consultation
            </button>
          </div>
          {consultations.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>
              No consultations are scheduled under your account email yet. Book a session whenever you are ready to
              discuss a new initiative.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {consultations.map((c) => (
                <div key={c.id} className="py-2.5 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span dir="ltr" className="font-mono text-xs text-blue-700">
                      {c.referenceNumber}
                    </span>
                    <StatusLabel status={c.status} locale={locale} />
                  </div>
                  <p className="font-semibold text-navy-900">{c.topic}</p>
                  <p className={TYPOGRAPHY.scale.meta}>
                    <span dir="ltr">{c.preferredDate} ({c.timezone})</span> · {formatEnumLabel(c.meetingMode)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <h2 className="font-display text-base font-bold text-navy-900">Recent Account Activity</h2>
          {recentActivity.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>
              Activity events will appear automatically as requests, quotations, and milestones progress.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {recentActivity.slice(0, 6).map((act) => (
                <div key={act.id} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-700 truncate">{act.summary}</span>
                  <span dir="ltr" className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
