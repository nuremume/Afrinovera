import { useState } from 'react';
import { Download, Search, Send } from 'lucide-react';
import type { Locale, ProjectItem, ServiceItem } from '../../types';
import { ALL_PROJECT_STATUSES } from '../../lib/adminTypes';
import { formatEnumLabel, formatServiceLabel } from '../../lib/format';
import { pickText, t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { ProjectStepper } from './ProjectStepper';
import { StatusLabel } from '../ui/StatusLabel';

interface ClientProjectsTabProps {
  projects: ProjectItem[];
  services?: ServiceItem[];
  locale?: Locale;
  projectMsgDrafts: Record<string, string>;
  busyAction: string | null;
  onChangeMessageDraft: (projectId: string, value: string) => void;
  onSendProjectMessage: (projectId: string) => void;
  onDownloadFile: (projectId: string, fileId: string, filename: string) => void;
  onViewRequests: () => void;
}

export function ClientProjectsTab({
  projects,
  services = [],
  locale = 'en',
  projectMsgDrafts,
  busyAction,
  onChangeMessageDraft,
  onSendProjectMessage,
  onDownloadFile,
  onViewRequests,
}: ClientProjectsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const pq = search.trim().toLowerCase();
  const filteredProjects = projects.filter((p) => {
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const titleStr = pickText(p.title, locale);
    const serviceStr = formatServiceLabel(p.category, services, locale);
    const matchesQuery =
      !pq || `${p.referenceNumber} ${titleStr} ${p.title.en} ${serviceStr}`.toLowerCase().includes(pq);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-5">
      {projects.length > 0 && (
        <div className={`${UI.surfaceCard} p-4 space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-navy-900">{t(locale, 'portal.myProjects')}</h2>
            <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums`}>
              {t(locale, 'common.showingCount')} {filteredProjects.length} / {projects.length}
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
              className={`${UI.select} sm:w-52 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allStatuses')}</option>
              {ALL_PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t(locale, `status.${st}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className={`${UI.surfaceCard} p-10 text-center space-y-3`}>
          <p className="text-sm font-semibold text-navy-900">No Active Projects Found</p>
          <p className={`mx-auto max-w-md ${TYPOGRAPHY.scale.body}`}>
            Projects appear here once a quotation is approved or when our engineering team initiates a workspace for
            your organization.
          </p>
          <button
            type="button"
            onClick={onViewRequests}
            className={`${UI.btnSecondaryLight} min-h-[38px] px-3.5 py-2 text-xs`}
          >
            View My Service Requests
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className={`${UI.surfaceCard} p-6 ${TYPOGRAPHY.scale.body}`}>{t(locale, 'common.noMatches')}</div>
      ) : (
        filteredProjects.map((p) => (
          <div key={p.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span dir="ltr" className="font-mono text-xs text-blue-700 font-semibold">
                    {p.referenceNumber}
                  </span>
                  <StatusLabel status={p.status} locale={locale} />
                  <span className={TYPOGRAPHY.scale.meta}>{formatServiceLabel(p.category, services, locale)}</span>
                  {p.deadline && (
                    <span className={TYPOGRAPHY.scale.meta}>
                      · Target: <span dir="ltr">{p.deadline}</span>
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-navy-900">{pickText(p.title, locale)}</h3>
              </div>
              <span className={`${TYPOGRAPHY.scale.monoMetric} text-sm text-blue-700`}>
                <span dir="ltr">{p.progressPercent}%</span> Complete
              </span>
            </div>

            <ProjectStepper status={p.status} locale={locale} />

            {p.milestones && p.milestones.length > 0 && (
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Project Milestones</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {p.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-xs space-y-1.5"
                    >
                      <p className="font-semibold text-navy-900">{ms.title}</p>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <StatusLabel status={ms.status} locale={locale} />
                        {ms.dueDate && (
                          <span dir="ltr" className="text-[var(--color-ink-muted)] font-mono">
                            {ms.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {p.updates.length > 0 && (
              <div className="border-t border-slate-100 pt-4 space-y-2.5">
                <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Delivery Updates</p>
                {p.updates.map((u) => (
                  <div key={u.id} className="text-sm text-slate-700">
                    <strong>{u.title}:</strong> {u.message}{' '}
                    <span className="text-xs text-slate-400">
                      — {u.authorName} · <span dir="ltr">{new Date(u.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}

            {p.files && p.files.length > 0 && (
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Authorized Project Files</p>
                <div className="flex flex-wrap gap-2">
                  {p.files.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onDownloadFile(p.id, f.id, f.name)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-200"
                    >
                      <Download className="h-3.5 w-3.5 text-blue-700" /> {f.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>{t(locale, 'admin.projectThread')}</p>
              {(p.messages || []).map((m) => (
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
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={projectMsgDrafts[p.id] || ''}
                  onChange={(e) => onChangeMessageDraft(p.id, e.target.value)}
                  placeholder="Send a project message or feedback..."
                  className={`${UI.input} flex-1`}
                />
                <button
                  type="button"
                  disabled={busyAction === `pmsg-${p.id}`}
                  onClick={() => onSendProjectMessage(p.id)}
                  className={`${UI.btnNavy} px-4 py-2 text-xs whitespace-nowrap`}
                >
                  <Send className="h-3.5 w-3.5" />{' '}
                  {busyAction === `pmsg-${p.id}` ? t(locale, 'common.loading') : t(locale, 'common.sendReply')}
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
