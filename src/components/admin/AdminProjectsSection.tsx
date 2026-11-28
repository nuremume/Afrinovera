import { type FormEvent, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import type { ProjectItem, ProjectStatus, ProjectType } from '../../types';
import { ALL_PROJECT_STATUSES } from '../../lib/adminTypes';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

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
  onCreateProject: (payload: CreateProjectPayload) => Promise<boolean>;
  onUpdateProjectStage: (project: ProjectItem, status: ProjectStatus, progressPercent: number) => void;
  onAddMilestone: (projectId: string, title: string, dueDate?: string) => Promise<boolean>;
  onToggleMilestone: (projectId: string, milestoneId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => void;
  onAddFile: (projectId: string, name: string, summary: string) => Promise<boolean>;
  onTogglePortfolio: (
    project: ProjectItem,
    isPublicPortfolio: boolean,
    clientDisplayConsent: boolean,
    projectType?: ProjectType
  ) => void;
}

export function AdminProjectsSection({
  projects,
  onCreateProject,
  onUpdateProjectStage,
  onAddMilestone,
  onToggleMilestone,
  onAddFile,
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
  const [progressDrafts, setProgressDrafts] = useState<Record<string, string>>({});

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
            <option value="web-development-design">Web Development & Design</option>
            <option value="software-solutions">Software Solutions</option>
            <option value="cybersecurity-solutions">Cybersecurity</option>
            <option value="it-infrastructure-networking">IT Infrastructure</option>
            <option value="technology-consulting-support">Consulting</option>
          </select>
          <select
            value={newProjType}
            onChange={(e) => setNewProjType(e.target.value as ProjectType)}
            className={UI.select}
          >
            <option value="CLIENT_PROJECT">Client Project</option>
            <option value="DEMONSTRATION">Demonstration Showcase</option>
            <option value="CONCEPT">Concept Prototype</option>
          </select>
          <input
            type="email"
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
          <input type="date" value={newProjDeadline} onChange={(e) => setNewProjDeadline(e.target.value)} className={UI.input} />
        </div>
        <button type="submit" className={UI.btnPrimaryCompact}>
          <Plus className="h-3.5 w-3.5" /> Create Project
        </button>
      </form>

      {projects.map((p) => {
        const draftProgress = progressDrafts[p.id] ?? String(p.progressPercent);
        const parsedProgress = Math.min(100, Math.max(0, Number.parseInt(draftProgress, 10) || 0));
        const progressChanged = parsedProgress !== p.progressPercent;
        const msDraft = milestoneDrafts[p.id] || { title: '', dueDate: '' };
        const fileDraft = fileDrafts[p.id] || { name: '', summary: '' };

        return (
          <div key={p.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                  {p.referenceNumber} · {formatEnumLabel(p.projectType)} · {p.category}
                </p>
                <h3 className="font-display text-lg font-bold text-navy-900">{p.title.en}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={p.status}
                  onChange={(e) => onUpdateProjectStage(p, e.target.value as ProjectStatus, parsedProgress)}
                  className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] px-3 py-1.5 text-base sm:text-xs font-semibold bg-[var(--color-surface)]"
                >
                  {ALL_PROJECT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {formatEnumLabel(st)}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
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
                      className="rounded border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-medium text-navy-900"
                    >
                      {ms.title} ({ms.status})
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
                <option value="DEMONSTRATION">Demonstration</option>
                <option value="CONCEPT">Concept</option>
                <option value="CLIENT_PROJECT">Client Project</option>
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
      })}
    </div>
  );
}
