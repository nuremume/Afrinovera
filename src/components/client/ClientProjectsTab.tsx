import { Download, Send } from 'lucide-react';
import type { ProjectItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { ProjectStepper } from './ProjectStepper';

interface ClientProjectsTabProps {
  projects: ProjectItem[];
  projectMsgDrafts: Record<string, string>;
  busyAction: string | null;
  onChangeMessageDraft: (projectId: string, value: string) => void;
  onSendProjectMessage: (projectId: string) => void;
  onDownloadFile: (projectId: string, fileId: string, filename: string) => void;
  onViewRequests: () => void;
}

export function ClientProjectsTab({
  projects,
  projectMsgDrafts,
  busyAction,
  onChangeMessageDraft,
  onSendProjectMessage,
  onDownloadFile,
  onViewRequests,
}: ClientProjectsTabProps) {
  return (
    <div className="space-y-5">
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
      ) : (
        projects.map((p) => (
          <div key={p.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                  {p.referenceNumber} {p.deadline ? `· Target Deadline: ${p.deadline}` : ''}
                </p>
                <h3 className="font-display text-lg font-bold text-navy-900">{p.title.en}</h3>
              </div>
              <span className={`${TYPOGRAPHY.scale.monoMetric} text-sm text-blue-700`}>
                {p.progressPercent}% Complete
              </span>
            </div>

            <ProjectStepper status={p.status} />

            {p.milestones && p.milestones.length > 0 && (
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Project Milestones</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {p.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-xs"
                    >
                      <p className="font-semibold text-navy-900">{ms.title}</p>
                      <p className="mt-1 text-[var(--color-ink-muted)]">
                        {formatEnumLabel(ms.status)}
                        {ms.dueDate ? ` · Due ${ms.dueDate}` : ''}
                      </p>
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
                      — {u.authorName} · {new Date(u.createdAt).toLocaleDateString()}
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
              <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Project Communication</p>
              {(p.messages || []).map((m) => (
                <div key={m.id} className="rounded-[var(--radius-control)] bg-[var(--color-surface-muted)] p-3 text-sm">
                  <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>
                    {m.senderName} ({formatEnumLabel(m.senderRole)}) · {new Date(m.createdAt).toLocaleString()}
                  </p>
                  <p className="mt-1 text-slate-800 break-words">{m.body}</p>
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
                  <Send className="h-3.5 w-3.5" /> {busyAction === `pmsg-${p.id}` ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
