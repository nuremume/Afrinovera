import { useState } from 'react';
import { CheckCircle2, Eye, FileText, Inbox, Search, ShieldCheck, UserCheck } from 'lucide-react';
import type {
  ConsultationItem,
  InquiryItem,
  Locale,
  ProjectStatus,
  ServiceItem,
  ServiceRequestItem,
} from '../../types';
import { ALL_PROJECT_STATUSES } from '../../lib/adminTypes';
import { formatEnumLabel, formatServiceLabel } from '../../lib/format';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';
import { InspectionDrawer } from '../ui/InspectionDrawer';

export interface RequestAssignmentPayload {
  assignedStaffName: string;
  status: ProjectStatus;
  internalNotes?: string;
  followUpDate?: string;
}

export interface InquiryDetailsPayload {
  status: InquiryItem['status'];
  assignedStaffName?: string;
  internalNotes?: string;
  followUpDate?: string;
}

export interface ConsultationDetailsPayload {
  status: ConsultationItem['status'];
  assignedStaffName?: string;
  preferredDate?: string;
}

interface AdminRequestsSectionProps {
  requests: ServiceRequestItem[];
  inquiries: InquiryItem[];
  consultations: ConsultationItem[];
  services: ServiceItem[];
  staffOptions: string[];
  locale: Locale;
  onSaveRequestDetails: (id: string, payload: RequestAssignmentPayload) => Promise<boolean>;
  onUpdateRequestStatus: (id: string, status: ProjectStatus, assignedStaffName?: string) => void;
  onUpdateInquiryDetails: (id: string, payload: InquiryDetailsPayload) => Promise<boolean>;
  onUpdateConsultationDetails: (id: string, payload: ConsultationDetailsPayload) => Promise<boolean>;
  onPrepareQuote: (request: ServiceRequestItem) => void;
}

export function AdminRequestsSection({
  requests,
  inquiries,
  consultations,
  services,
  staffOptions,
  locale,
  onSaveRequestDetails,
  onUpdateRequestStatus,
  onUpdateInquiryDetails,
  onUpdateConsultationDetails,
  onPrepareQuote,
}: AdminRequestsSectionProps) {
  const [reqSearch, setReqSearch] = useState('');
  const [reqStatusFilter, setReqStatusFilter] = useState('ALL');
  const [inqSearch, setInqSearch] = useState('');
  const [inqStatusFilter, setInqStatusFilter] = useState('ALL');
  const [conSearch, setConSearch] = useState('');
  const [conStatusFilter, setConStatusFilter] = useState('ALL');

  const [inspectedRequest, setInspectedRequest] = useState<ServiceRequestItem | null>(null);
  const [draftStaff, setDraftStaff] = useState('');
  const [draftStatus, setDraftStatus] = useState<ProjectStatus>('SUBMITTED');
  const [draftFollowUp, setDraftFollowUp] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingDrawer, setSavingDrawer] = useState(false);

  const [inspectedInquiry, setInspectedInquiry] = useState<InquiryItem | null>(null);
  const [inqDraftStatus, setInqDraftStatus] = useState<InquiryItem['status']>('NEW');
  const [inqDraftStaff, setInqDraftStaff] = useState('');
  const [inqDraftFollowUp, setInqDraftFollowUp] = useState('');
  const [inqDraftNotes, setInqDraftNotes] = useState('');

  const [inspectedConsultation, setInspectedConsultation] = useState<ConsultationItem | null>(null);
  const [conDraftStatus, setConDraftStatus] = useState<ConsultationItem['status']>('REQUESTED');
  const [conDraftStaff, setConDraftStaff] = useState('');
  const [conDraftDate, setConDraftDate] = useState('');

  function openRequestInspector(req: ServiceRequestItem) {
    setInspectedRequest(req);
    setDraftStaff(req.assignedStaffName || '');
    setDraftStatus(req.status);
    setDraftFollowUp(req.followUpDate || '');
    setDraftNotes(req.internalNotes || '');
  }

  function openInquiryInspector(inq: InquiryItem) {
    setInspectedInquiry(inq);
    setInqDraftStatus(inq.status);
    setInqDraftStaff(inq.assignedStaffName || '');
    setInqDraftFollowUp(inq.followUpDate || '');
    setInqDraftNotes(inq.internalNotes || '');
  }

  function openConsultationInspector(con: ConsultationItem) {
    setInspectedConsultation(con);
    setConDraftStatus(con.status);
    setConDraftStaff(con.assignedStaffName || '');
    setConDraftDate(con.preferredDate || '');
  }

  async function handleSaveRequest() {
    if (!inspectedRequest) return;
    setSavingDrawer(true);
    try {
      const ok = await onSaveRequestDetails(inspectedRequest.id, {
        assignedStaffName: draftStaff,
        status: draftStatus,
        internalNotes: draftNotes.trim(),
        followUpDate: draftFollowUp.trim(),
      });
      if (ok) {
        setInspectedRequest(null);
      }
    } finally {
      setSavingDrawer(false);
    }
  }

  async function handleSaveInquiry() {
    if (!inspectedInquiry) return;
    setSavingDrawer(true);
    try {
      const ok = await onUpdateInquiryDetails(inspectedInquiry.id, {
        status: inqDraftStatus,
        assignedStaffName: inqDraftStaff,
        followUpDate: inqDraftFollowUp.trim(),
        internalNotes: inqDraftNotes.trim(),
      });
      if (ok) setInspectedInquiry(null);
    } finally {
      setSavingDrawer(false);
    }
  }

  async function handleSaveConsultation() {
    if (!inspectedConsultation) return;
    setSavingDrawer(true);
    try {
      const ok = await onUpdateConsultationDetails(inspectedConsultation.id, {
        status: conDraftStatus,
        assignedStaffName: conDraftStaff,
        preferredDate: conDraftDate.trim() || undefined,
      });
      if (ok) setInspectedConsultation(null);
    } finally {
      setSavingDrawer(false);
    }
  }

  const rq = reqSearch.trim().toLowerCase();
  const filteredRequests = requests.filter((r) => {
    const matchesStatus = reqStatusFilter === 'ALL' || r.status === reqStatusFilter;
    const svcName = formatServiceLabel(r.serviceSlug, services, locale);
    const matchesQuery =
      !rq ||
      `${r.referenceNumber} ${r.fullName} ${r.email} ${r.title} ${svcName} ${r.organizationName || ''} ${r.assignedStaffName || ''}`
        .toLowerCase()
        .includes(rq);
    return matchesStatus && matchesQuery;
  });

  const iq = inqSearch.trim().toLowerCase();
  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus = inqStatusFilter === 'ALL' || inq.status === inqStatusFilter;
    const matchesQuery =
      !iq ||
      `${inq.referenceNumber} ${inq.fullName} ${inq.email} ${inq.subject} ${inq.inquiryCategory || ''} ${inq.assignedStaffName || ''}`
        .toLowerCase()
        .includes(iq);
    return matchesStatus && matchesQuery;
  });

  const cq = conSearch.trim().toLowerCase();
  const filteredConsultations = consultations.filter((c) => {
    const matchesStatus = conStatusFilter === 'ALL' || c.status === conStatusFilter;
    const matchesQuery =
      !cq ||
      `${c.referenceNumber} ${c.fullName} ${c.email} ${c.topic} ${c.assignedStaffName || ''}`
        .toLowerCase()
        .includes(cq);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-8">
      {/* Service Requests Table */}
      <div className={`${UI.surfaceCard} overflow-hidden`}>
        <div className="border-b border-[var(--color-border)] px-5 sm:px-6 py-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">{t(locale, 'admin.requestsTitle')}</h2>
              <p className={`mt-1 ${TYPOGRAPHY.scale.meta}`}>{t(locale, 'admin.requestsSubtitle')}</p>
            </div>
            <span className={`${TYPOGRAPHY.scale.meta} font-mono tabular-nums`}>
              {t(locale, 'common.showingCount')} {filteredRequests.length} / {requests.length}
            </span>
          </div>

          {requests.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={reqSearch}
                  onChange={(e) => setReqSearch(e.target.value)}
                  placeholder={t(locale, 'common.searchRecords')}
                  className={`${UI.input} ps-9 min-h-[40px]`}
                />
              </div>
              <select
                value={reqStatusFilter}
                onChange={(e) => setReqStatusFilter(e.target.value)}
                aria-label={t(locale, 'common.allStatuses')}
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
          )}
        </div>

        {requests.length === 0 ? (
          <p className={`p-6 ${TYPOGRAPHY.scale.body}`}>No service requests submitted yet.</p>
        ) : filteredRequests.length === 0 ? (
          <p className={`p-6 ${TYPOGRAPHY.scale.body}`}>{t(locale, 'common.noMatches')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs text-[var(--color-ink-muted)]">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Ref</th>
                  <th className="px-4 py-3 whitespace-nowrap">Requester</th>
                  <th className="px-4 py-3">Project Title</th>
                  <th className="px-4 py-3 whitespace-nowrap">{t(locale, 'common.assignedTo')}</th>
                  <th className="px-4 py-3 whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 text-end whitespace-nowrap">{t(locale, 'common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--color-surface-muted)]/60">
                    <td dir="ltr" className={`px-4 py-3 ${TYPOGRAPHY.scale.monoRef} text-blue-700 whitespace-nowrap`}>
                      {r.referenceNumber}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-navy-900">{r.fullName}</p>
                      <p dir="ltr" className={`${TYPOGRAPHY.scale.meta} inline-block`}>{r.email}</p>
                    </td>
                    <td className="px-4 py-3 min-w-[200px]">
                      <p className="font-medium text-slate-900">{r.title}</p>
                      <p className={TYPOGRAPHY.scale.meta}>
                        {formatServiceLabel(r.serviceSlug, services, locale)}
                        {r.country ? ` · ${r.country}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      {r.assignedStaffName ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-navy-900">
                          <UserCheck className="h-3.5 w-3.5 text-blue-700 shrink-0" />
                          {r.assignedStaffName}
                        </span>
                      ) : (
                        <span className="text-[var(--color-ink-muted)]">{t(locale, 'common.unassigned')}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5 items-start">
                        <StatusLabel status={r.status} locale={locale} />
                        <select
                          aria-label={`Change status for ${r.referenceNumber}`}
                          value={r.status}
                          onChange={(e) =>
                            onUpdateRequestStatus(r.id, e.target.value as ProjectStatus, r.assignedStaffName)
                          }
                          className="min-h-[34px] rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-medium bg-[var(--color-surface)]"
                        >
                          {ALL_PROJECT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {t(locale, `status.${st}`)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openRequestInspector(r)}
                          className={`${UI.btnSecondaryLight} min-h-[36px] px-3 py-1 text-xs`}
                        >
                          <Eye className="h-3.5 w-3.5" /> {t(locale, 'common.inspect')}
                        </button>
                        <button
                          type="button"
                          onClick={() => onPrepareQuote(r)}
                          className={`${UI.btnPrimaryCompact} min-h-[36px]`}
                        >
                          {t(locale, 'admin.prepareQuote')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Contact Inquiries & Consultations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display font-bold text-navy-900">
              <Inbox className="h-4 w-4 text-blue-700 shrink-0" /> Contact Inquiries ({filteredInquiries.length}/
              {inquiries.length})
            </div>
          </div>

          {inquiries.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="search"
                value={inqSearch}
                onChange={(e) => setInqSearch(e.target.value)}
                placeholder={t(locale, 'common.searchRecords')}
                className={`${UI.input} flex-1 min-h-[38px] text-xs`}
              />
              <select
                value={inqStatusFilter}
                onChange={(e) => setInqStatusFilter(e.target.value)}
                className={`${UI.select} sm:w-40 min-h-[38px] text-xs`}
              >
                <option value="ALL">{t(locale, 'common.allStatuses')}</option>
                <option value="NEW">{t(locale, 'status.NEW')}</option>
                <option value="REVIEWED">{t(locale, 'status.REVIEWED')}</option>
                <option value="CONVERTED">{t(locale, 'status.CONVERTED')}</option>
                <option value="ARCHIVED">{t(locale, 'status.ARCHIVED')}</option>
              </select>
            </div>
          )}

          {inquiries.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No contact inquiries recorded yet.</p>
          ) : filteredInquiries.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
          ) : (
            <div className="space-y-3 text-sm">
              {filteredInquiries.map((inq) => (
                <div key={inq.id} className="border-b border-slate-100 pb-3 last:border-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-blue-700 break-all">
                      <span dir="ltr">{inq.referenceNumber}</span> · {inq.inquiryCategory || 'General'} ·{' '}
                      {inq.country || '—'}
                    </p>
                    <StatusLabel status={inq.status} locale={locale} />
                  </div>
                  <p className="font-semibold text-navy-900">{inq.subject}</p>
                  <p className={TYPOGRAPHY.scale.meta}>
                    {inq.fullName} (<span dir="ltr">{inq.email}</span>)
                    {inq.assignedStaffName ? ` · ${t(locale, 'common.assignedTo')}: ${inq.assignedStaffName}` : ''}
                  </p>
                  <p className={`${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)] break-words line-clamp-2`}>
                    {inq.message}
                  </p>
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => openInquiryInspector(inq)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" /> {t(locale, 'common.inspect')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
          <div className="flex items-center gap-2 font-display font-bold text-navy-900">
            <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0" /> Consultations & Appointments (
            {filteredConsultations.length}/{consultations.length})
          </div>

          {consultations.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="search"
                value={conSearch}
                onChange={(e) => setConSearch(e.target.value)}
                placeholder={t(locale, 'common.searchRecords')}
                className={`${UI.input} flex-1 min-h-[38px] text-xs`}
              />
              <select
                value={conStatusFilter}
                onChange={(e) => setConStatusFilter(e.target.value)}
                className={`${UI.select} sm:w-40 min-h-[38px] text-xs`}
              >
                <option value="ALL">{t(locale, 'common.allStatuses')}</option>
                <option value="REQUESTED">{t(locale, 'status.REQUESTED')}</option>
                <option value="CONFIRMED">{t(locale, 'status.CONFIRMED')}</option>
                <option value="RESCHEDULED">{t(locale, 'status.RESCHEDULED')}</option>
                <option value="COMPLETED">{t(locale, 'status.COMPLETED')}</option>
                <option value="CANCELLED">{t(locale, 'status.CANCELLED')}</option>
              </select>
            </div>
          )}

          {consultations.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No consultation bookings scheduled yet.</p>
          ) : filteredConsultations.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
          ) : (
            <div className="space-y-3 text-sm">
              {filteredConsultations.map((c) => (
                <div key={c.id} className="border-b border-slate-100 pb-3 last:border-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-blue-700">
                      <span dir="ltr">{c.referenceNumber}</span> · {formatEnumLabel(c.meetingMode)}
                    </p>
                    <StatusLabel status={c.status} locale={locale} />
                  </div>
                  <p className="font-semibold text-navy-900">{c.topic}</p>
                  <p className={`${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)] break-words`}>
                    {c.fullName} (<span dir="ltr">{c.email}</span>) ·{' '}
                    <span dir="ltr">
                      {c.preferredDate} ({c.timezone})
                    </span>
                    {c.assignedStaffName ? ` · ${c.assignedStaffName}` : ''}
                  </p>
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => openConsultationInspector(c)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" /> {t(locale, 'common.inspect')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Service Request Inspection & Staff Assignment Drawer */}
      <InspectionDrawer
        open={Boolean(inspectedRequest)}
        onClose={() => !savingDrawer && setInspectedRequest(null)}
        title={inspectedRequest?.title || t(locale, 'admin.requestInspector')}
        reference={inspectedRequest?.referenceNumber}
        subtitle={inspectedRequest ? formatServiceLabel(inspectedRequest.serviceSlug, services, locale) : undefined}
        locale={locale}
        footer={
          inspectedRequest ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const target = inspectedRequest;
                  setInspectedRequest(null);
                  onPrepareQuote(target);
                }}
                className={`${UI.btnSecondaryLight} min-h-[42px]`}
              >
                {t(locale, 'admin.prepareQuote')}
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={savingDrawer}
                  onClick={() => setInspectedRequest(null)}
                  className={`${UI.btnSecondaryLight} min-h-[42px]`}
                >
                  {t(locale, 'common.cancel')}
                </button>
                <button
                  type="button"
                  disabled={savingDrawer}
                  onClick={() => void handleSaveRequest()}
                  className={`${UI.btnPrimary} min-h-[42px] px-5 py-2`}
                >
                  {t(locale, 'common.save')}
                </button>
              </div>
            </div>
          ) : null
        }
      >
        {inspectedRequest && (
          <>
            <section className={`${UI.surfaceCardMuted} p-4 space-y-2.5`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                {t(locale, 'admin.requesterDetails')}
              </h3>
              <dl className="grid gap-2 sm:grid-cols-2 text-sm">
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>Name</dt>
                  <dd className="font-semibold text-navy-900">{inspectedRequest.fullName}</dd>
                </div>
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>Organization</dt>
                  <dd className="font-medium text-slate-800">{inspectedRequest.organizationName || '—'}</dd>
                </div>
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>Email</dt>
                  <dd dir="ltr" className="font-mono text-xs text-blue-700 inline-block">
                    {inspectedRequest.email}
                  </dd>
                </div>
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>Phone</dt>
                  <dd dir="ltr" className="font-mono text-xs text-slate-800 inline-block">
                    {inspectedRequest.phone || '—'}
                  </dd>
                </div>
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>Country</dt>
                  <dd className="text-slate-800">{inspectedRequest.country || '—'}</dd>
                </div>
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>{t(locale, 'common.createdAt')}</dt>
                  <dd dir="ltr" className="font-mono text-xs tabular-nums text-slate-700 inline-block">
                    {new Date(inspectedRequest.createdAt).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </section>

            <section className={`${UI.surfaceCard} p-4 space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  {t(locale, 'admin.projectScope')}
                </h3>
                <StatusLabel status={inspectedRequest.status} locale={locale} />
              </div>
              <dl className="grid gap-2 sm:grid-cols-2 text-sm">
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>{t(locale, 'nav.services')}</dt>
                  <dd className="font-semibold text-navy-900">
                    {formatServiceLabel(inspectedRequest.serviceSlug, services, locale)}
                  </dd>
                </div>
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>Estimated Budget</dt>
                  <dd dir="ltr" className="font-mono text-xs font-semibold text-navy-900 inline-block">
                    {inspectedRequest.estimatedBudget || 'Not specified'}
                  </dd>
                </div>
                <div>
                  <dt className={TYPOGRAPHY.scale.meta}>Desired Completion</dt>
                  <dd dir="ltr" className="font-mono text-xs text-slate-700 inline-block">
                    {inspectedRequest.desiredCompletionDate || 'Flexible'}
                  </dd>
                </div>
              </dl>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Project Brief</p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                  {inspectedRequest.description}
                </p>
              </div>
              {inspectedRequest.additionalRequirements && (
                <div>
                  <p className={TYPOGRAPHY.scale.meta}>Additional Requirements</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                    {inspectedRequest.additionalRequirements}
                  </p>
                </div>
              )}
              {inspectedRequest.attachmentNames && inspectedRequest.attachmentNames.length > 0 && (
                <div>
                  <p className={TYPOGRAPHY.scale.meta}>Attachments ({inspectedRequest.attachmentNames.length})</p>
                  <ul className="mt-1.5 flex flex-wrap gap-2">
                    {inspectedRequest.attachmentNames.map((fileName) => (
                      <li
                        key={fileName}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-mono text-slate-700"
                      >
                        <FileText className="h-3.5 w-3.5 text-blue-700" />
                        {fileName}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <section className={`${UI.surfaceCard} p-4 space-y-2`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                {t(locale, 'admin.securityConsent')}
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  Privacy Policy & Consent:{' '}
                  {inspectedRequest.consentAccepted ? 'Verified' : 'Recorded at submission'}
                </span>
                {inspectedRequest.serviceSlug === 'cybersecurity-solutions' && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-blue-800">
                    <ShieldCheck className="h-4 w-4 text-blue-700" />
                    Owner Authorization Confirmed
                  </span>
                )}
              </div>
            </section>

            <section className={`${UI.surfaceCard} p-4 space-y-4 border-blue-200 bg-blue-50/30`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                {t(locale, 'admin.staffAssignment')}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={UI.labelCompact}>{t(locale, 'common.assignedTo')}</label>
                  <select
                    value={draftStaff}
                    onChange={(e) => setDraftStaff(e.target.value)}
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
                  <label className={UI.labelCompact}>Status</label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as ProjectStatus)}
                    className={UI.select}
                  >
                    {ALL_PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {t(locale, `status.${st}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={UI.labelCompact}>{t(locale, 'common.followUpDate')}</label>
                <input
                  type="date"
                  dir="ltr"
                  value={draftFollowUp}
                  onChange={(e) => setDraftFollowUp(e.target.value)}
                  className={UI.input}
                />
              </div>
              <div>
                <label className={UI.labelCompact}>{t(locale, 'common.internalNotes')}</label>
                <textarea
                  rows={3}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Scope sizing, feasibility notes, or handoff guidance for staff..."
                  className={UI.textarea}
                />
              </div>
            </section>
          </>
        )}
      </InspectionDrawer>

      {/* Contact Inquiry Inspector Drawer */}
      <InspectionDrawer
        open={Boolean(inspectedInquiry)}
        onClose={() => !savingDrawer && setInspectedInquiry(null)}
        title={inspectedInquiry?.subject || ''}
        reference={inspectedInquiry?.referenceNumber}
        subtitle={inspectedInquiry ? `${inspectedInquiry.fullName} · ${inspectedInquiry.email}` : undefined}
        locale={locale}
        footer={
          inspectedInquiry ? (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={savingDrawer}
                onClick={() => setInspectedInquiry(null)}
                className={`${UI.btnSecondaryLight} min-h-[42px]`}
              >
                {t(locale, 'common.cancel')}
              </button>
              <button
                type="button"
                disabled={savingDrawer}
                onClick={() => void handleSaveInquiry()}
                className={`${UI.btnPrimary} min-h-[42px] px-5 py-2`}
              >
                {t(locale, 'common.save')}
              </button>
            </div>
          ) : null
        }
      >
        {inspectedInquiry && (
          <>
            <section className={`${UI.surfaceCardMuted} p-4 space-y-2 text-sm`}>
              <p className="whitespace-pre-wrap text-slate-800">{inspectedInquiry.message}</p>
              <p className={TYPOGRAPHY.scale.meta}>
                Organization: {inspectedInquiry.organizationName || '—'} · Country:{' '}
                {inspectedInquiry.country || '—'} · Phone:{' '}
                <span dir="ltr">{inspectedInquiry.phone || '—'}</span>
              </p>
            </section>
            <section className={`${UI.surfaceCard} p-4 space-y-4`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={UI.labelCompact}>{t(locale, 'common.assignedTo')}</label>
                  <select
                    value={inqDraftStaff}
                    onChange={(e) => setInqDraftStaff(e.target.value)}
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
                  <label className={UI.labelCompact}>Status</label>
                  <select
                    value={inqDraftStatus}
                    onChange={(e) => setInqDraftStatus(e.target.value as InquiryItem['status'])}
                    className={UI.select}
                  >
                    <option value="NEW">{t(locale, 'status.NEW')}</option>
                    <option value="REVIEWED">{t(locale, 'status.REVIEWED')}</option>
                    <option value="CONVERTED">{t(locale, 'status.CONVERTED')}</option>
                    <option value="ARCHIVED">{t(locale, 'status.ARCHIVED')}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={UI.labelCompact}>{t(locale, 'common.followUpDate')}</label>
                <input
                  type="date"
                  dir="ltr"
                  value={inqDraftFollowUp}
                  onChange={(e) => setInqDraftFollowUp(e.target.value)}
                  className={UI.input}
                />
              </div>
              <div>
                <label className={UI.labelCompact}>{t(locale, 'common.internalNotes')}</label>
                <textarea
                  rows={3}
                  value={inqDraftNotes}
                  onChange={(e) => setInqDraftNotes(e.target.value)}
                  className={UI.textarea}
                />
              </div>
            </section>
          </>
        )}
      </InspectionDrawer>

      {/* Consultation Inspector Drawer */}
      <InspectionDrawer
        open={Boolean(inspectedConsultation)}
        onClose={() => !savingDrawer && setInspectedConsultation(null)}
        title={inspectedConsultation?.topic || ''}
        reference={inspectedConsultation?.referenceNumber}
        subtitle={
          inspectedConsultation
            ? `${inspectedConsultation.fullName} · ${inspectedConsultation.preferredDate} (${inspectedConsultation.timezone})`
            : undefined
        }
        locale={locale}
        footer={
          inspectedConsultation ? (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={savingDrawer}
                onClick={() => setInspectedConsultation(null)}
                className={`${UI.btnSecondaryLight} min-h-[42px]`}
              >
                {t(locale, 'common.cancel')}
              </button>
              <button
                type="button"
                disabled={savingDrawer}
                onClick={() => void handleSaveConsultation()}
                className={`${UI.btnPrimary} min-h-[42px] px-5 py-2`}
              >
                {t(locale, 'common.save')}
              </button>
            </div>
          ) : null
        }
      >
        {inspectedConsultation && (
          <>
            <section className={`${UI.surfaceCardMuted} p-4 grid gap-2 sm:grid-cols-2 text-sm`}>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Mode</p>
                <p className="font-semibold text-navy-900">{formatEnumLabel(inspectedConsultation.meetingMode)}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Phone</p>
                <p dir="ltr" className="font-mono text-xs text-slate-800 inline-block">
                  {inspectedConsultation.phone}
                </p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Organization</p>
                <p className="text-slate-800">{inspectedConsultation.organizationName || '—'}</p>
              </div>
              <div>
                <p className={TYPOGRAPHY.scale.meta}>Country</p>
                <p className="text-slate-800">{inspectedConsultation.country || '—'}</p>
              </div>
              {inspectedConsultation.notes && (
                <div className="sm:col-span-2">
                  <p className={TYPOGRAPHY.scale.meta}>Client Notes</p>
                  <p className="mt-0.5 text-slate-800 whitespace-pre-wrap">{inspectedConsultation.notes}</p>
                </div>
              )}
            </section>
            <section className={`${UI.surfaceCard} p-4 space-y-4`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={UI.labelCompact}>{t(locale, 'common.assignedTo')}</label>
                  <select
                    value={conDraftStaff}
                    onChange={(e) => setConDraftStaff(e.target.value)}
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
                  <label className={UI.labelCompact}>Status</label>
                  <select
                    value={conDraftStatus}
                    onChange={(e) => setConDraftStatus(e.target.value as ConsultationItem['status'])}
                    className={UI.select}
                  >
                    <option value="REQUESTED">{t(locale, 'status.REQUESTED')}</option>
                    <option value="CONFIRMED">{t(locale, 'status.CONFIRMED')}</option>
                    <option value="RESCHEDULED">{t(locale, 'status.RESCHEDULED')}</option>
                    <option value="COMPLETED">{t(locale, 'status.COMPLETED')}</option>
                    <option value="CANCELLED">{t(locale, 'status.CANCELLED')}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={UI.labelCompact}>Preferred / Rescheduled Date</label>
                <input
                  type="text"
                  dir="ltr"
                  value={conDraftDate}
                  onChange={(e) => setConDraftDate(e.target.value)}
                  className={UI.input}
                />
              </div>
            </section>
          </>
        )}
      </InspectionDrawer>
    </div>
  );
}
