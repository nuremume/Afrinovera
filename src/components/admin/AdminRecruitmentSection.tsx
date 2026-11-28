import { type FormEvent, useState } from 'react';
import type { JobApplicationItem, JobVacancyItem, PartnershipApplicationItem } from '../../types';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

export interface PublishVacancyPayload {
  title: string;
  department: string;
  employmentType: JobVacancyItem['employmentType'];
  location: string;
  summary: string;
}

interface AdminRecruitmentSectionProps {
  jobApplications: JobApplicationItem[];
  partnershipApplications: PartnershipApplicationItem[];
  onPublishVacancy: (payload: PublishVacancyPayload) => Promise<boolean>;
  onUpdateApplicationStatus: (id: string, status: JobApplicationItem['status']) => void;
  onUpdatePartnershipStatus: (id: string, status: PartnershipApplicationItem['status']) => void;
}

export function AdminRecruitmentSection({
  jobApplications,
  partnershipApplications,
  onPublishVacancy,
  onUpdateApplicationStatus,
  onUpdatePartnershipStatus,
}: AdminRecruitmentSectionProps) {
  const [vacTitle, setVacTitle] = useState('');
  const [vacDept, setVacDept] = useState('Software Engineering');
  const [vacType, setVacType] = useState<JobVacancyItem['employmentType']>('FULL_TIME');
  const [vacLocation, setVacLocation] = useState('Addis Ababa / Remote');
  const [vacSummary, setVacSummary] = useState('');

  async function handlePublishVacancy(e: FormEvent) {
    e.preventDefault();
    const ok = await onPublishVacancy({
      title: vacTitle,
      department: vacDept,
      employmentType: vacType,
      location: vacLocation,
      summary: vacSummary,
    });
    if (ok) {
      setVacTitle('');
      setVacSummary('');
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handlePublishVacancy} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4 max-w-3xl`}>
        <h2 className="font-display text-lg font-bold text-navy-900">Publish Job Vacancy / Internship</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            value={vacTitle}
            onChange={(e) => setVacTitle(e.target.value)}
            placeholder="Position Title *"
            className={UI.input}
          />
          <input
            required
            value={vacDept}
            onChange={(e) => setVacDept(e.target.value)}
            placeholder="Department *"
            className={UI.input}
          />
          <select
            value={vacType}
            onChange={(e) => setVacType(e.target.value as JobVacancyItem['employmentType'])}
            className={UI.select}
          >
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
          </select>
          <input
            required
            value={vacLocation}
            onChange={(e) => setVacLocation(e.target.value)}
            placeholder="Location *"
            className={UI.input}
          />
        </div>
        <textarea
          required
          minLength={10}
          rows={3}
          value={vacSummary}
          onChange={(e) => setVacSummary(e.target.value)}
          placeholder="Role summary & core responsibilities..."
          className={UI.textarea}
        />
        <button type="submit" className={UI.btnPrimaryCompact}>
          Publish Vacancy
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <h3 className="font-display text-base font-bold text-navy-900">
            Job Applications ({jobApplications.length})
          </h3>
          {jobApplications.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No candidate applications submitted yet.</p>
          ) : (
            jobApplications.map((app) => (
              <div key={app.id} className="border-b border-slate-100 pb-3 text-sm space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-blue-700">{app.referenceNumber}</span>
                  <select
                    value={app.status}
                    onChange={(e) => onUpdateApplicationStatus(app.id, e.target.value as JobApplicationItem['status'])}
                    className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                  >
                    <option value="SUBMITTED">Submitted</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="SHORTLISTED">Shortlisted</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
                <p className="font-semibold text-navy-900">
                  {app.fullName} — {app.vacancyTitle}
                </p>
                <p className={TYPOGRAPHY.scale.meta}>
                  {app.email} · {app.country}
                </p>
              </div>
            ))
          )}
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <h3 className="font-display text-base font-bold text-navy-900">
            Partnership Proposals ({partnershipApplications.length})
          </h3>
          {partnershipApplications.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No partnership applications submitted yet.</p>
          ) : (
            partnershipApplications.map((ptr) => (
              <div key={ptr.id} className="border-b border-slate-100 pb-3 text-sm space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-blue-700">
                    {ptr.referenceNumber} · {formatEnumLabel(ptr.partnershipType)}
                  </span>
                  <select
                    value={ptr.status}
                    onChange={(e) =>
                      onUpdatePartnershipStatus(ptr.id, e.target.value as PartnershipApplicationItem['status'])
                    }
                    className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                  >
                    <option value="SUBMITTED">Submitted</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="APPROVED">Approved</option>
                    <option value="DECLINED">Declined</option>
                  </select>
                </div>
                <p className="font-semibold text-navy-900">{ptr.organizationName}</p>
                <p className={TYPOGRAPHY.scale.meta}>
                  {ptr.contactName} ({ptr.email}) · {ptr.country}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
