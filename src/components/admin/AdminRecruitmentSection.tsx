import { type FormEvent, useState } from 'react';
import { ExternalLink, Eye, EyeOff, FileText, Search, Trash2 } from 'lucide-react';
import type {
  JobApplicationItem,
  JobVacancyItem,
  Locale,
  PartnershipApplicationItem,
} from '../../types';
import { formatEnumLabel, isSafeHttpUrl } from '../../lib/format';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';
import { InspectionDrawer } from '../ui/InspectionDrawer';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export interface PublishVacancyPayload {
  title: string;
  department: string;
  employmentType: JobVacancyItem['employmentType'];
  location: string;
  summary: string;
}

interface AdminRecruitmentSectionProps {
  vacancies?: JobVacancyItem[];
  jobApplications: JobApplicationItem[];
  partnershipApplications: PartnershipApplicationItem[];
  staffOptions?: string[];
  locale?: Locale;
  onPublishVacancy: (payload: PublishVacancyPayload) => Promise<boolean>;
  onUpdateVacancy?: (id: string, patch: { isPublished?: boolean }) => Promise<boolean>;
  onDeleteVacancy?: (id: string) => Promise<boolean>;
  onUpdateApplicationStatus: (
    id: string,
    status: JobApplicationItem['status'],
    internalNotes?: string
  ) => Promise<boolean>;
  onUpdatePartnershipStatus: (
    id: string,
    status: PartnershipApplicationItem['status'],
    patch?: { assignedStaffName?: string; internalNotes?: string }
  ) => Promise<boolean>;
}

export function AdminRecruitmentSection({
  vacancies = [],
  jobApplications,
  partnershipApplications,
  staffOptions = [],
  locale = 'en',
  onPublishVacancy,
  onUpdateVacancy,
  onDeleteVacancy,
  onUpdateApplicationStatus,
  onUpdatePartnershipStatus,
}: AdminRecruitmentSectionProps) {
  const [vacTitle, setVacTitle] = useState('');
  const [vacDept, setVacDept] = useState('Software Engineering');
  const [vacType, setVacType] = useState<JobVacancyItem['employmentType']>('FULL_TIME');
  const [vacLocation, setVacLocation] = useState('Addis Ababa / Remote');
  const [vacSummary, setVacSummary] = useState('');

  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('ALL');
  const [ptrSearch, setPtrSearch] = useState('');
  const [ptrStatusFilter, setPtrStatusFilter] = useState('ALL');

  const [inspectedApp, setInspectedApp] = useState<JobApplicationItem | null>(null);
  const [appDraftStatus, setAppDraftStatus] = useState<JobApplicationItem['status']>('SUBMITTED');
  const [appDraftNotes, setAppDraftNotes] = useState('');

  const [inspectedPartner, setInspectedPartner] = useState<PartnershipApplicationItem | null>(null);
  const [ptrDraftStatus, setPtrDraftStatus] = useState<PartnershipApplicationItem['status']>('SUBMITTED');
  const [ptrDraftStaff, setPtrDraftStaff] = useState('');
  const [ptrDraftNotes, setPtrDraftNotes] = useState('');

  const [deleteVacancyTarget, setDeleteVacancyTarget] = useState<JobVacancyItem | null>(null);
  const [saving, setSaving] = useState(false);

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

  function openAppViewer(app: JobApplicationItem) {
    setInspectedApp(app);
    setAppDraftStatus(app.status);
    setAppDraftNotes(app.internalNotes || '');
  }

  function openPartnerViewer(ptr: PartnershipApplicationItem) {
    setInspectedPartner(ptr);
    setPtrDraftStatus(ptr.status);
    setPtrDraftStaff(ptr.assignedStaffName || '');
    setPtrDraftNotes(ptr.internalNotes || '');
  }

  async function handleSaveApp() {
    if (!inspectedApp) return;
    setSaving(true);
    try {
      const ok = await onUpdateApplicationStatus(inspectedApp.id, appDraftStatus, appDraftNotes.trim());
      if (ok) setInspectedApp(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePartner() {
    if (!inspectedPartner) return;
    setSaving(true);
    try {
      const ok = await onUpdatePartnershipStatus(inspectedPartner.id, ptrDraftStatus, {
        assignedStaffName: ptrDraftStaff,
        internalNotes: ptrDraftNotes.trim(),
      });
      if (ok) setInspectedPartner(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDeleteVacancy() {
    if (!deleteVacancyTarget || !onDeleteVacancy) return;
    setSaving(true);
    try {
      await onDeleteVacancy(deleteVacancyTarget.id);
    } finally {
      setSaving(false);
      setDeleteVacancyTarget(null);
    }
  }

  const aq = appSearch.trim().toLowerCase();
  const filteredApps = jobApplications.filter((app) => {
    const matchesStatus = appStatusFilter === 'ALL' || app.status === appStatusFilter;
    const matchesQuery =
      !aq ||
      `${app.referenceNumber} ${app.fullName} ${app.email} ${app.vacancyTitle} ${app.country}`
        .toLowerCase()
        .includes(aq);
    return matchesStatus && matchesQuery;
  });

  const pq = ptrSearch.trim().toLowerCase();
  const filteredPartners = partnershipApplications.filter((ptr) => {
    const matchesStatus = ptrStatusFilter === 'ALL' || ptr.status === ptrStatusFilter;
    const matchesQuery =
      !pq ||
      `${ptr.referenceNumber} ${ptr.organizationName} ${ptr.contactName} ${ptr.email} ${ptr.partnershipType} ${ptr.country}`
        .toLowerCase()
        .includes(pq);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-8">
      {/* Publish Vacancy */}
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

      {/* Open Vacancies List */}
      {vacancies.length > 0 && (
        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <h3 className="font-display text-base font-bold text-navy-900">
            {t(locale, 'admin.recruitmentManageVacancies')} ({vacancies.length})
          </h3>
          <div className="divide-y divide-slate-100">
            {vacancies.map((vac) => (
              <div key={vac.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusLabel status={vac.isPublished ? 'PUBLISHED' : 'HIDDEN'} locale={locale} />
                    <span className="font-semibold text-navy-900">{vac.title}</span>
                  </div>
                  <p className={TYPOGRAPHY.scale.meta}>
                    {vac.department} · {formatEnumLabel(vac.employmentType)} · {vac.location}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onUpdateVacancy && (
                    <button
                      type="button"
                      onClick={() => void onUpdateVacancy(vac.id, { isPublished: !vac.isPublished })}
                      className={`${UI.btnSecondaryLight} min-h-[36px] px-3 py-1 text-xs`}
                    >
                      {vac.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {vac.isPublished ? t(locale, 'status.HIDDEN') : t(locale, 'status.PUBLISHED')}
                    </button>
                  )}
                  {onDeleteVacancy && (
                    <button
                      type="button"
                      onClick={() => setDeleteVacancyTarget(vac)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-control)] border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> {t(locale, 'common.delete')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Applications & Partnerships */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
          <h3 className="font-display text-base font-bold text-navy-900">
            Job Applications ({filteredApps.length}/{jobApplications.length})
          </h3>

          {jobApplications.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder={t(locale, 'common.searchRecords')}
                  className={`${UI.input} ps-8 min-h-[38px] text-xs`}
                />
              </div>
              <select
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value)}
                className={`${UI.select} sm:w-40 min-h-[38px] text-xs`}
              >
                <option value="ALL">{t(locale, 'common.allStatuses')}</option>
                <option value="SUBMITTED">{t(locale, 'status.SUBMITTED')}</option>
                <option value="UNDER_REVIEW">{t(locale, 'status.UNDER_REVIEW')}</option>
                <option value="SHORTLISTED">{t(locale, 'status.SHORTLISTED')}</option>
                <option value="ARCHIVED">{t(locale, 'status.ARCHIVED')}</option>
              </select>
            </div>
          )}

          {jobApplications.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No candidate applications submitted yet.</p>
          ) : filteredApps.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
          ) : (
            filteredApps.map((app) => (
              <div key={app.id} className="border-b border-slate-100 pb-3 last:border-0 text-sm space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="ltr" className="font-mono text-xs text-blue-700">
                    {app.referenceNumber}
                  </span>
                  <StatusLabel status={app.status} locale={locale} />
                </div>
                <p className="font-semibold text-navy-900">
                  {app.fullName} — {app.vacancyTitle}
                </p>
                <p className={TYPOGRAPHY.scale.meta}>
                  <span dir="ltr">{app.email}</span> · {app.country}
                  {app.attachmentName ? ` · ${app.attachmentName}` : ''}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <select
                    aria-label={`Status for ${app.referenceNumber}`}
                    value={app.status}
                    onChange={(e) =>
                      void onUpdateApplicationStatus(
                        app.id,
                        e.target.value as JobApplicationItem['status'],
                        app.internalNotes
                      )
                    }
                    className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                  >
                    <option value="SUBMITTED">{t(locale, 'status.SUBMITTED')}</option>
                    <option value="UNDER_REVIEW">{t(locale, 'status.UNDER_REVIEW')}</option>
                    <option value="SHORTLISTED">{t(locale, 'status.SHORTLISTED')}</option>
                    <option value="ARCHIVED">{t(locale, 'status.ARCHIVED')}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => openAppViewer(app)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" /> {t(locale, 'common.viewDetails')}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
          <h3 className="font-display text-base font-bold text-navy-900">
            Partnership Proposals ({filteredPartners.length}/{partnershipApplications.length})
          </h3>

          {partnershipApplications.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={ptrSearch}
                  onChange={(e) => setPtrSearch(e.target.value)}
                  placeholder={t(locale, 'common.searchRecords')}
                  className={`${UI.input} ps-8 min-h-[38px] text-xs`}
                />
              </div>
              <select
                value={ptrStatusFilter}
                onChange={(e) => setPtrStatusFilter(e.target.value)}
                className={`${UI.select} sm:w-40 min-h-[38px] text-xs`}
              >
                <option value="ALL">{t(locale, 'common.allStatuses')}</option>
                <option value="SUBMITTED">{t(locale, 'status.SUBMITTED')}</option>
                <option value="UNDER_REVIEW">{t(locale, 'status.UNDER_REVIEW')}</option>
                <option value="APPROVED">{t(locale, 'status.APPROVED')}</option>
                <option value="DECLINED">{t(locale, 'status.DECLINED')}</option>
              </select>
            </div>
          )}

          {partnershipApplications.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No partnership applications submitted yet.</p>
          ) : filteredPartners.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
          ) : (
            filteredPartners.map((ptr) => (
              <div key={ptr.id} className="border-b border-slate-100 pb-3 last:border-0 text-sm space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-blue-700">
                    <span dir="ltr">{ptr.referenceNumber}</span> · {formatEnumLabel(ptr.partnershipType)}
                  </span>
                  <StatusLabel status={ptr.status} locale={locale} />
                </div>
                <p className="font-semibold text-navy-900">{ptr.organizationName}</p>
                <p className={TYPOGRAPHY.scale.meta}>
                  {ptr.contactName} (<span dir="ltr">{ptr.email}</span>) · {ptr.country}
                  {ptr.assignedStaffName ? ` · ${ptr.assignedStaffName}` : ''}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <select
                    aria-label={`Status for ${ptr.referenceNumber}`}
                    value={ptr.status}
                    onChange={(e) =>
                      void onUpdatePartnershipStatus(
                        ptr.id,
                        e.target.value as PartnershipApplicationItem['status'],
                        {
                          assignedStaffName: ptr.assignedStaffName,
                          internalNotes: ptr.internalNotes,
                        }
                      )
                    }
                    className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                  >
                    <option value="SUBMITTED">{t(locale, 'status.SUBMITTED')}</option>
                    <option value="UNDER_REVIEW">{t(locale, 'status.UNDER_REVIEW')}</option>
                    <option value="APPROVED">{t(locale, 'status.APPROVED')}</option>
                    <option value="DECLINED">{t(locale, 'status.DECLINED')}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => openPartnerViewer(ptr)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" /> {t(locale, 'common.viewDetails')}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Candidate Application Viewer Drawer */}
      <InspectionDrawer
        open={Boolean(inspectedApp)}
        onClose={() => !saving && setInspectedApp(null)}
        title={inspectedApp ? `${inspectedApp.fullName} — ${inspectedApp.vacancyTitle}` : t(locale, 'admin.recruitmentInspectApp')}
        reference={inspectedApp?.referenceNumber}
        subtitle={inspectedApp ? `${inspectedApp.country} · ${inspectedApp.email}` : undefined}
        locale={locale}
        footer={
          inspectedApp ? (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => setInspectedApp(null)}
                className={`${UI.btnSecondaryLight} min-h-[42px]`}
              >
                {t(locale, 'common.cancel')}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveApp()}
                className={`${UI.btnPrimary} min-h-[42px] px-5 py-2`}
              >
                {t(locale, 'common.save')}
              </button>
            </div>
          ) : null
        }
      >
        {inspectedApp && (
          <>
            <section className={`${UI.surfaceCardMuted} p-4 grid gap-3 sm:grid-cols-2 text-sm`}>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Candidate Name</p>
                <p className="font-semibold text-navy-900">{inspectedApp.fullName}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Role Applied For</p>
                <p className="font-semibold text-navy-900">{inspectedApp.vacancyTitle}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Email</p>
                <p dir="ltr" className="font-mono text-xs text-blue-700 inline-block">
                  {inspectedApp.email}
                </p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Phone</p>
                <p dir="ltr" className="font-mono text-xs text-slate-800 inline-block">
                  {inspectedApp.phone || '—'}
                </p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Country</p>
                <p className="text-slate-800">{inspectedApp.country}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>{t(locale, 'common.createdAt')}</p>
                <p dir="ltr" className="font-mono text-xs tabular-nums text-slate-700 inline-block">
                  {new Date(inspectedApp.createdAt).toLocaleString()}
                </p>
              </div>
            </section>

            <section className={`${UI.surfaceCard} p-4 space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">Cover Note & Credentials</h4>
                <StatusLabel status={inspectedApp.status} locale={locale} />
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{inspectedApp.coverNote}</p>

              <div className="flex flex-wrap gap-3 pt-2">
                {inspectedApp.attachmentName && (
                  <span
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-mono text-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5 text-blue-700" />
                    {inspectedApp.attachmentName}
                  </span>
                )}
                {inspectedApp.portfolioUrl &&
                  (isSafeHttpUrl(inspectedApp.portfolioUrl) ? (
                    <a
                      href={inspectedApp.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Portfolio / GitHub
                    </a>
                  ) : (
                    <span dir="ltr" className="text-xs font-mono text-slate-500">
                      {inspectedApp.portfolioUrl}
                    </span>
                  ))}
              </div>
            </section>

            <section className={`${UI.surfaceCard} p-4 space-y-4`}>
              <div>
                <label className={UI.labelCompact}>Evaluation Status</label>
                <select
                  value={appDraftStatus}
                  onChange={(e) => setAppDraftStatus(e.target.value as JobApplicationItem['status'])}
                  className={UI.select}
                >
                  <option value="SUBMITTED">{t(locale, 'status.SUBMITTED')}</option>
                  <option value="UNDER_REVIEW">{t(locale, 'status.UNDER_REVIEW')}</option>
                  <option value="SHORTLISTED">{t(locale, 'status.SHORTLISTED')}</option>
                  <option value="ARCHIVED">{t(locale, 'status.ARCHIVED')}</option>
                </select>
              </div>
              <div>
                <label className={UI.labelCompact}>{t(locale, 'common.internalNotes')}</label>
                <textarea
                  rows={3}
                  value={appDraftNotes}
                  onChange={(e) => setAppDraftNotes(e.target.value)}
                  placeholder="Interview scoring, technical review observations..."
                  className={UI.textarea}
                />
              </div>
            </section>
          </>
        )}
      </InspectionDrawer>

      {/* Partnership Proposal Viewer Drawer */}
      <InspectionDrawer
        open={Boolean(inspectedPartner)}
        onClose={() => !saving && setInspectedPartner(null)}
        title={inspectedPartner?.organizationName || t(locale, 'admin.recruitmentInspectPartner')}
        reference={inspectedPartner?.referenceNumber}
        subtitle={
          inspectedPartner
            ? `${formatEnumLabel(inspectedPartner.partnershipType)} · ${inspectedPartner.country}`
            : undefined
        }
        locale={locale}
        footer={
          inspectedPartner ? (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => setInspectedPartner(null)}
                className={`${UI.btnSecondaryLight} min-h-[42px]`}
              >
                {t(locale, 'common.cancel')}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSavePartner()}
                className={`${UI.btnPrimary} min-h-[42px] px-5 py-2`}
              >
                {t(locale, 'common.save')}
              </button>
            </div>
          ) : null
        }
      >
        {inspectedPartner && (
          <>
            <section className={`${UI.surfaceCardMuted} p-4 grid gap-3 sm:grid-cols-2 text-sm`}>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Organization</p>
                <p className="font-semibold text-navy-900">{inspectedPartner.organizationName}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Primary Contact</p>
                <p className="font-semibold text-navy-900">{inspectedPartner.contactName}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Email</p>
                <p dir="ltr" className="font-mono text-xs text-blue-700 inline-block">
                  {inspectedPartner.email}
                </p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Phone</p>
                <p dir="ltr" className="font-mono text-xs text-slate-800 inline-block">
                  {inspectedPartner.phone}
                </p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Partnership Type</p>
                <p className="text-slate-800">{formatEnumLabel(inspectedPartner.partnershipType)}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>{t(locale, 'common.createdAt')}</p>
                <p dir="ltr" className="font-mono text-xs tabular-nums text-slate-700 inline-block">
                  {new Date(inspectedPartner.createdAt).toLocaleString()}
                </p>
              </div>
            </section>

            <section className={`${UI.surfaceCard} p-4 space-y-2`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">Proposal Summary</h4>
                <StatusLabel status={inspectedPartner.status} locale={locale} />
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {inspectedPartner.proposalSummary}
              </p>
            </section>

            <section className={`${UI.surfaceCard} p-4 space-y-4`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={UI.labelCompact}>{t(locale, 'common.assignedTo')}</label>
                  <select
                    value={ptrDraftStaff}
                    onChange={(e) => setPtrDraftStaff(e.target.value)}
                    className={UI.select}
                  >
                    <option value="">{t(locale, 'common.unassigned')}</option>
                    {staffOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={UI.labelCompact}>Review Status</label>
                  <select
                    value={ptrDraftStatus}
                    onChange={(e) => setPtrDraftStatus(e.target.value as PartnershipApplicationItem['status'])}
                    className={UI.select}
                  >
                    <option value="SUBMITTED">{t(locale, 'status.SUBMITTED')}</option>
                    <option value="UNDER_REVIEW">{t(locale, 'status.UNDER_REVIEW')}</option>
                    <option value="APPROVED">{t(locale, 'status.APPROVED')}</option>
                    <option value="DECLINED">{t(locale, 'status.DECLINED')}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={UI.labelCompact}>{t(locale, 'common.internalNotes')}</label>
                <textarea
                  rows={3}
                  value={ptrDraftNotes}
                  onChange={(e) => setPtrDraftNotes(e.target.value)}
                  placeholder="Due diligence notes, commercial terms, or alignment summary..."
                  className={UI.textarea}
                />
              </div>
            </section>
          </>
        )}
      </InspectionDrawer>

      <ConfirmDialog
        open={Boolean(deleteVacancyTarget)}
        title={t(locale, 'admin.recruitmentDeleteVacancyTitle')}
        description={t(locale, 'admin.recruitmentDeleteVacancyDesc')}
        confirmLabel={t(locale, 'common.delete')}
        tone="danger"
        busy={saving}
        locale={locale}
        onConfirm={() => void handleConfirmDeleteVacancy()}
        onCancel={() => setDeleteVacancyTarget(null)}
      />
    </div>
  );
}
