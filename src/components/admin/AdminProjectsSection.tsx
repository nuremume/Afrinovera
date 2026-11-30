import { type FormEvent, useEffect, useState } from 'react';
import { MessageSquare, Plus, Search, Send, ShieldAlert } from 'lucide-react';
import type { Locale, ProjectItem, ProjectStatus, ProjectType, ServiceItem } from '../../types';
import { ALL_PROJECT_STATUSES } from '../../lib/adminTypes';
import { formatEnumLabel, formatServiceLabel } from '../../lib/format';
import { pickText, t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';

export interface CreateProjectPayload {
  title: string;
  summary: string;
  category: string;
  projectType: ProjectType;
  clientEmail?: string;
  deadline?: string;
}

interface AdminProjectsSectionProps {
  projects: ProjectItem[];
  services?: ServiceItem[];
  locale?: Locale;
  onCreateProject: (payload: CreateProjectPayload) => Promise<boolean>;
  onUpdateProjectStage: (project: ProjectItem, status: ProjectStatus, progressPercent: number) => void;
  onAddMilestone: (projectId: string, title: string, dueDate?: string) => Promise<boolean>;
  onToggleMilestone: (projectId: string, milestoneId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => void;
  onAddFile: (projectId: string, name: string, summary: string) => Promise<boolean>;
  onPostProjectMessage: (projectId: string, body: string, isInternalNote: boolean) => Promise<boolean>;
  onTogglePortfolio: (
    project: ProjectItem,
    isPublicPortfolio: boolean,
    clientDisplayConsent: boolean,
    projectType?: ProjectType
  ) => void;
}

export function AdminProjectsSection({
  projects,
  services = [],
  locale = 'en',
  onCreateProject,
  onUpdateProjectStage,
  onAddMilestone,
  onToggleMilestone,
  onAddFile,
  onPostProjectMessage,
  onTogglePortfolio,
}: AdminProjectsSectionProps) {
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjSummary, setNewProjSummary] = useState('');
  const [newProjCategory, setNewProjCategory] = useState('software-solutions');
  const [newProjType, setNewProjType] = useState<ProjectType>('CLIENT_PROJECT');
  const [newProjClientEmail, setNewProjClientEmail] = useState('');
  const [newProjDeadline, setNewProjDeadline] = useState('');
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, { title: string; dueDate: string }>>({});
  const [fileDrafts, setFileDrafts] = useState<Record<string, { name: string; summary: string }>>({});
  const [messageDrafts, setMessageDrafts] = useState<Record<string, string>>({});
  const [progressDrafts, setProgressDrafts] = useState<Record<string, string>>({});

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  useEffect(() => {
    const nextDrafts: Record<string, string> = {};
    for (const p of projects) {
      nextDrafts[p.id] = String(p.progressPercent);
    }
    setProgressDrafts(nextDrafts);
  }, [projects]);

  async function handleCreateSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = await onCreateProject({
      title: newProjTitle,
      summary: newProjSummary,
      category: newProjCategory,
      projectType: newProjType,
      clientEmail: newProjClientEmail.trim() || undefined,
      deadline: newProjDeadline || undefined,
    });
    if (ok) {
      setNewProjTitle('');
      setNewProjSummary('');
      setNewProjClientEmail('');
      setNewProjDeadline('');
    }
  }

  async function handleAddMilestone(projectId: string) {
    const draft = milestoneDrafts[projectId];
    if (!draft?.title?.trim()) return;
    const ok = await onAddMilestone(projectId, draft.title.trim(), draft.dueDate || undefined);
    if (ok) {
      setMilestoneDrafts((prev) => ({ ...prev, [projectId]: { title: '', dueDate: '' } }));
    }
  }

  async function handleAddFile(projectId: string) {
    const draft = fileDrafts[projectId];
    if (!draft?.name?.trim() || !draft?.summary?.trim()) return;
    const ok = await onAddFile(projectId, draft.name.trim(), draft.summary.trim());
    if (ok) {
      setFileDrafts((prev) => ({ ...prev, [projectId]: { name: '', summary: '' } }));
    }
  }

  async function handleSendProjectMessage(projectId: string, isInternalNote: boolean) {
    const body = messageDrafts[projectId]?.trim() || '';
    const ok = await onPostProjectMessage(projectId, body, isInternalNote);
    if (ok) {
      setMessageDrafts((prev) => ({ ...prev, [projectId]: '' }));
    }
  }

  const pq = search.trim().toLowerCase();
  const filteredProjects = projects.filter((p) => {
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || p.projectType === typeFilter;
    const titleStr = pickText(p.title, locale);
    const serviceStr = formatServiceLabel(p.category, services, locale);
    const matchesQuery =
      !pq ||
      `${p.referenceNumber} ${titleStr} ${p.title.en} ${p.clientName || ''} ${serviceStr}`.toLowerCase().includes(pq);
    return matchesStatus && matchesType && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateSubmit} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <h2 className="font-display text-base font-bold text-navy-900">Create New Project or Showcase</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            value={newProjTitle}
            onChange={(e) => setNewProjTitle(e.target.value)}
            placeholder="Project Title *"
            className={UI.input}
          />
          <select value={newProjCategory} onChange={(e) => setNewProjCategory(e.target.value)} className={UI.select}>
            <option value="web-development-design">{formatServiceLabel('web-development-design', services, locale)}</option>
            <option value="software-solutions">{formatServiceLabel('software-solutions', services, locale)}</option>
            <option value="cybersecurity-solutions">{formatServiceLabel('cybersecurity-solutions', services, locale)}</option>
            <option value="computer-system-repair">{formatServiceLabel('computer-system-repair', services, locale)}</option>
            <option value="it-infrastructure-networking">
              {formatServiceLabel('it-infrastructure-networking', services, locale)}
            </option>
            <option value="technology-consulting-support">
              {formatServiceLabel('technology-consulting-support', services, locale)}
            </option>
          </select>
          <select
            value={newProjType}
            onChange={(e) => setNewProjType(e.target.value as ProjectType)}
            className={UI.select}
          >
            <option value="CLIENT_PROJECT">{t(locale, 'projectType.client')}</option>
            <option value="DEMONSTRATION">{t(locale, 'projectType.demonstration')}</option>
            <option value="CONCEPT">{t(locale, 'projectType.concept')}</option>
          </select>
          <input
            type="email"
            dir="ltr"
            value={newProjClientEmail}
            onChange={(e) => setNewProjClientEmail(e.target.value)}
            placeholder="Client Email (Optional)"
            className={UI.input}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            required
            value={newProjSummary}
            onChange={(e) => setNewProjSummary(e.target.value)}
            placeholder="Scope summary (min 10 chars) *"
            className={`${UI.input} sm:col-span-2`}
          />
          <input type="date" dir="ltr" value={newProjDeadline} onChange={(e) => setNewProjDeadline(e.target.value)} className={UI.input} />
        </div>
        <button type="submit" className={UI.btnPrimaryCompact}>
          <Plus className="h-3.5 w-3.5" /> Create Project
        </button>
      </form>

      {/* Search & Filters */}
      {projects.length > 0 && (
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
              {ALL_PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t(locale, `status.${st}`)}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className={`${UI.select} sm:w-48 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'portfolio.typeFilterAll')}</option>
              <option value="CLIENT_PROJECT">{t(locale, 'projectType.client')}</option>
              <option value="DEMONSTRATION">{t(locale, 'projectType.demonstration')}</option>
              <option value="CONCEPT">{t(locale, 'projectType.concept')}</option>
            </select>
          </div>
          <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums shrink-0`}>
            {t(locale, 'common.showingCount')} {filteredProjects.length} / {projects.length}
          </span>
        </div>
      )}

      {filteredProjects.length === 0 ? (
        <div className={`${UI.surfaceCard} p-6 ${TYPOGRAPHY.scale.body}`}>{t(locale, 'common.noMatches')}</div>
      ) : (
        filteredProjects.map((p) => {
          const draftProgress = progressDrafts[p.id] ?? String(p.progressPercent);
          const parsedProgress = Math.min(100, Math.max(0, Number.parseInt(draftProgress, 10) || 0));
          const progressChanged = parsedProgress !== p.progressPercent;
          const msDraft = milestoneDrafts[p.id] || { title: '', dueDate: '' };
          const fileDraft = fileDrafts[p.id] || { name: '', summary: '' };
          const messages = p.messages || [];

          return (
            <div key={p.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-5`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span dir="ltr" className="font-mono text-xs text-blue-700 font-semibold">
                      {p.referenceNumber}
                    </span>
                    <StatusLabel status={p.status} locale={locale} />
                    <span className={TYPOGRAPHY.scale.meta}>
                      {formatEnumLabel(p.projectType)} · {formatServiceLabel(p.category, services, locale)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-900">{pickText(p.title, locale)}</h3>
                  {p.clientName && (
                    <p className={TYPOGRAPHY.scale.meta}>Client: {p.clientName}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={p.status}
                    onChange={(e) => onUpdateProjectStage(p, e.target.value as ProjectStatus, parsedProgress)}
                    className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] px-3 py-1.5 text-base sm:text-xs font-semibold bg-[var(--color-surface)]"
                  >
                    {ALL_PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {t(locale, `status.${st}`)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    max={100}
                    aria-label="Progress percentage"
                    value={draftProgress}
                    onChange={(e) => setProgressDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="w-20 min-h-[40px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] px-2.5 py-1.5 text-base sm:text-xs font-mono tabular-nums bg-[var(--color-surface)]"
                  />
                  {progressChanged && (
                    <button
                      type="button"
                      onClick={() => onUpdateProjectStage(p, p.status, parsedProgress)}
                      className={UI.btnPrimaryCompact}
                    >
                      Save %
                    </button>
                  )}
                </div>
              </div>

              {/* Project Communication Thread */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
                    <MessageSquare className="h-3.5 w-3.5 text-blue-700" />
                    {t(locale, 'admin.projectThread')} ({messages.length})
                  </p>
                </div>

                {messages.length === 0 ? (
                  <p className={TYPOGRAPHY.scale.meta}>{t(locale, 'admin.noProjectMessages')}</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pe-1">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-[var(--radius-control)] p-3 text-sm border ${
                          m.isInternalNote
                            ? 'bg-amber-50 border-amber-200'
                            : 'bg-[var(--color-surface-muted)] border-[var(--color-border)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-navy-900 inline-flex items-center gap-1.5">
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
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={messageDrafts[p.id] || ''}
                    onChange={(e) => setMessageDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    placeholder="Write a project update for the client or an internal team note..."
                    className={`${UI.input} flex-1 min-h-[42px]`}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSendProjectMessage(p.id, false)}
                      className={`${UI.btnPrimaryCompact} min-h-[42px] flex-1 sm:flex-none`}
                    >
                      <Send className="h-3.5 w-3.5" /> {t(locale, 'common.sendReply')}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSendProjectMessage(p.id, true)}
                      className="min-h-[42px] flex-1 sm:flex-none rounded-[var(--radius-control)] border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap transition-colors"
                    >
                      {t(locale, 'common.internalNote')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Milestones */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Milestones ({(p.milestones || []).length})</p>
                {(p.milestones || []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(p.milestones || []).map((ms) => (
                      <button
                        key={ms.id}
                        type="button"
                        onClick={() =>
                          onToggleMilestone(
                            p.id,
                            ms.id,
                            ms.status === 'PENDING' ? 'IN_PROGRESS' : ms.status === 'IN_PROGRESS' ? 'COMPLETED' : 'PENDING'
                          )
                        }
                        className="rounded border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-medium text-navy-900 inline-flex items-center gap-1.5"
                      >
                        <span>{ms.title}</span>
                        <span className="font-mono text-[11px] text-blue-700">({t(locale, `status.${ms.status}`)})</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <input
                    value={msDraft.title}
                    onChange={(e) =>
                      setMilestoneDrafts((prev) => ({ ...prev, [p.id]: { ...msDraft, title: e.target.value } }))
                    }
                    placeholder="New milestone title..."
                    className={`${UI.input} max-w-xs min-h-[38px]`}
                  />
                  <input
                    type="date"
                    dir="ltr"
                    value={msDraft.dueDate}
                    onChange={(e) =>
                      setMilestoneDrafts((prev) => ({ ...prev, [p.id]: { ...msDraft, dueDate: e.target.value } }))
                    }
                    className={`${UI.input} max-w-[160px] min-h-[38px]`}
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddMilestone(p.id)}
                    className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs`}
                  >
                    Add Milestone
                  </button>
                </div>
              </div>

              {/* Document Attach */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Attach Project File ({(p.files || []).length})</p>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={fileDraft.name}
                    onChange={(e) => setFileDrafts((prev) => ({ ...prev, [p.id]: { ...fileDraft, name: e.target.value } }))}
                    placeholder="Document name (e.g., Architecture-Spec.txt)"
                    className={`${UI.input} max-w-xs min-h-[38px]`}
                  />
                  <input
                    value={fileDraft.summary}
                    onChange={(e) =>
                      setFileDrafts((prev) => ({ ...prev, [p.id]: { ...fileDraft, summary: e.target.value } }))
                    }
                    placeholder="Document summary..."
                    className={`${UI.input} max-w-sm min-h-[38px]`}
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddFile(p.id)}
                    className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs`}
                  >
                    Attach File
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 pt-3 text-xs">
                <select
                  aria-label="Project showcase classification"
                  value={p.projectType}
                  onChange={(e) =>
                    onTogglePortfolio(p, p.isPublicPortfolio, p.clientDisplayConsent, e.target.value as ProjectType)
                  }
                  className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                >
                  <option value="DEMONSTRATION">{t(locale, 'projectType.demonstration')}</option>
                  <option value="CONCEPT">{t(locale, 'projectType.concept')}</option>
                  <option value="CLIENT_PROJECT">{t(locale, 'projectType.client')}</option>
                </select>
                <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={p.clientDisplayConsent}
                    onChange={(e) => onTogglePortfolio(p, p.isPublicPortfolio && e.target.checked, e.target.checked)}
                    className="h-4 w-4"
                  />
                  Display Authorization Granted
                </label>
                <label
                  className={`inline-flex min-h-[36px] items-center gap-2 font-medium ${
                    p.clientDisplayConsent ? 'cursor-pointer text-slate-700' : 'cursor-not-allowed text-slate-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={!p.clientDisplayConsent && !p.isPublicPortfolio}
                    checked={p.isPublicPortfolio}
                    onChange={(e) => onTogglePortfolio(p, e.target.checked, p.clientDisplayConsent)}
                    className="h-4 w-4"
                  />
                  Publish to Our Work
                </label>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
