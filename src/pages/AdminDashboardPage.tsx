import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  FileEdit,
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Settings,
  UserCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type {
  DataSubjectRequestItem,
  JobApplicationItem,
  Locale,
  PartnershipApplicationItem,
  ProjectItem,
  ProjectStatus,
  ProjectType,
  QuotationItem,
  QuotationStatus,
  SupportTicketItem,
} from '../types';
import { t } from '../i18n/translations';
import { apiRequest } from '../lib/api';
import type { AdminOverviewResponse, AdminSection } from '../lib/adminTypes';
import { formatEnumLabel, getErrorMessage } from '../lib/format';
import { SeoHead } from '../lib/seo';
import { useAuth } from '../context/AuthContext';
import { UI } from '../DesignSystem';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { DismissibleNotice } from '../components/ui/DismissibleNotice';
import { AdminOverviewSection } from '../components/admin/AdminOverviewSection';
import {
  AdminRequestsSection,
  type ConsultationDetailsPayload,
  type InquiryDetailsPayload,
  type RequestAssignmentPayload,
} from '../components/admin/AdminRequestsSection';
import {
  AdminQuotationsSection,
  type CreateQuotationPayload,
  type QuotationPrefill,
} from '../components/admin/AdminQuotationsSection';
import { AdminProjectsSection, type CreateProjectPayload } from '../components/admin/AdminProjectsSection';
import { AdminSupportSection } from '../components/admin/AdminSupportSection';
import {
  AdminCmsSection,
  type AddFaqPayload,
  type PublishBlogPostPayload,
  type UpdateFaqPayload,
} from '../components/admin/AdminCmsSection';
import { AdminRecruitmentSection, type PublishVacancyPayload } from '../components/admin/AdminRecruitmentSection';
import {
  AdminSettingsSection,
  type CreateStaffUserPayload,
  type SaveSettingsPayload,
} from '../components/admin/AdminSettingsSection';

export function AdminDashboardPage({
  onSettingsChanged,
  locale = 'en',
  onLocaleChange,
}: {
  onSettingsChanged: () => void;
  locale?: Locale;
  onLocaleChange?: (next: Locale) => void;
}) {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [section, setSection] = useState<AdminSection>('overview');
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [quotePrefill, setQuotePrefill] = useState<QuotationPrefill | null>(null);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AdminOverviewResponse>('/api/v1/admin/overview', { token });
      setData(res);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to load administration overview.'));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const staffOptions = useMemo(() => {
    const names = new Set<string>();
    if (user?.fullName) {
      names.add(user.fullName);
    }
    for (const account of data?.clients || []) {
      const isStaff = account.roles.some((r) => r !== 'CLIENT');
      if (isStaff && account.status === 'ACTIVE' && account.fullName) {
        names.add(account.fullName);
      }
    }
    return Array.from(names);
  }, [data?.clients, user?.fullName]);

  function flash(msg: string) {
    setNotice(msg);
  }

  async function downloadQuotationDoc(id: string, ref: string) {
    if (!token) return;
    try {
      const response = await fetch(`/api/v1/client/quotations/${id}/document`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Unable to export quotation document');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ref}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to download quotation document.'));
    }
  }

  async function updateRequestStatus(id: string, status: ProjectStatus, assignedStaffName?: string) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/requests/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status, assignedStaffName }),
      });
      flash('Request updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update request status.'));
    }
  }

  async function saveRequestDetails(id: string, payload: RequestAssignmentPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/requests/${id}/assign`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      });
      flash('Request details and staff assignment saved.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to save request assignment.'));
      return false;
    }
  }

  async function updateInquiryDetails(id: string, payload: InquiryDetailsPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/inquiries/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      });
      flash('Inquiry updated.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update inquiry status.'));
      return false;
    }
  }

  async function updateConsultationDetails(id: string, payload: ConsultationDetailsPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/consultations/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      });
      flash('Appointment updated.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update appointment status.'));
      return false;
    }
  }

  async function createQuotation(payload: CreateQuotationPayload): Promise<boolean> {
    setError(null);
    try {
      const res = await apiRequest<{ quotation: QuotationItem }>('/api/v1/admin/quotations', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      flash(`Quotation ${res.quotation.referenceNumber} sent.`);
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to create quotation.'));
      return false;
    }
  }

  async function updateQuotationStatus(id: string, status: QuotationStatus) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/quotations/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Quotation status updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update quotation status.'));
    }
  }

  async function createManualProject(payload: CreateProjectPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest('/api/v1/admin/projects', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      flash('Project created.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to create project.'));
      return false;
    }
  }

  async function updateProjectStage(project: ProjectItem, status: ProjectStatus, progressPercent: number) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${project.id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          status,
          progressPercent,
          updateMessage: `Project moved to ${status.replace(/_/g, ' ')} (${progressPercent}%).`,
        }),
      });
      flash(`Updated ${project.referenceNumber}.`);
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update project progress.'));
    }
  }

  async function postProjectMessage(projectId: string, body: string, isInternalNote: boolean): Promise<boolean> {
    if (!body || body.length < 2) {
      setError('Please enter at least 2 characters before sending a project message or note.');
      return false;
    }
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${projectId}/messages`, {
        method: 'POST',
        token,
        body: JSON.stringify({ body, isInternalNote }),
      });
      flash(isInternalNote ? 'Internal project note saved.' : 'Project message sent to client.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to send project message.'));
      return false;
    }
  }

  async function addProjectMilestone(projectId: string, title: string, dueDate?: string): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${projectId}/milestones`, {
        method: 'POST',
        token,
        body: JSON.stringify({ title, dueDate }),
      });
      flash('Milestone added.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to add milestone.'));
      return false;
    }
  }

  async function toggleMilestoneStatus(
    projectId: string,
    milestoneId: string,
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  ) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${projectId}/milestones/${milestoneId}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update milestone status.'));
    }
  }

  async function addProjectFile(projectId: string, name: string, summary: string): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${projectId}/files`, {
        method: 'POST',
        token,
        body: JSON.stringify({
          name,
          category: 'DELIVERABLE',
          summary,
        }),
      });
      flash('Project document attached.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to attach project document.'));
      return false;
    }
  }

  async function togglePortfolio(
    project: ProjectItem,
    isPublicPortfolio: boolean,
    clientDisplayConsent: boolean,
    projectType?: ProjectType
  ) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${project.id}/portfolio`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          isPublicPortfolio,
          clientDisplayConsent,
          projectType: projectType || project.projectType,
        }),
      });
      flash(`Showcase settings updated for ${project.referenceNumber}.`);
      await loadOverview();
      onSettingsChanged();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update showcase settings.'));
    }
  }

  async function replyTicket(
    ticketId: string,
    body: string,
    isInternalNote: boolean,
    options?: { status?: SupportTicketItem['status']; assignedStaffName?: string }
  ): Promise<boolean> {
    if (!body || body.length < 2) {
      setError('Please enter at least 2 characters before sending a reply or internal note.');
      return false;
    }
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/support/${ticketId}/reply`, {
        method: 'POST',
        token,
        body: JSON.stringify({
          body,
          isInternalNote,
          status: options?.status ?? (isInternalNote ? undefined : 'WAITING_ON_CLIENT'),
          assignedStaffName: options?.assignedStaffName,
        }),
      });
      flash('Support ticket updated.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to post ticket update.'));
      return false;
    }
  }

  async function publishBlogPost(payload: PublishBlogPostPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest('/api/v1/admin/cms/blog-posts', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      flash(`Article saved (${payload.status}).`);
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to save article.'));
      return false;
    }
  }

  async function updateBlogPost(id: string, payload: Partial<PublishBlogPostPayload>): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/cms/blog-posts/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      });
      flash('Article updated.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update article.'));
      return false;
    }
  }

  async function deleteBlogPost(id: string): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/cms/blog-posts/${id}`, {
        method: 'DELETE',
        token,
      });
      flash('Article deleted.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to delete article.'));
      return false;
    }
  }

  async function setPostStatus(id: string, status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED') {
    await updateBlogPost(id, { status });
  }

  async function addFaq(payload: AddFaqPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest('/api/v1/admin/cms/faqs', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      flash('FAQ added to Knowledge Center.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to add FAQ.'));
      return false;
    }
  }

  async function updateFaq(id: string, payload: UpdateFaqPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/cms/faqs/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      });
      flash('FAQ updated.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update FAQ.'));
      return false;
    }
  }

  async function deleteFaq(id: string): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/cms/faqs/${id}`, {
        method: 'DELETE',
        token,
      });
      flash('FAQ deleted.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to delete FAQ.'));
      return false;
    }
  }

  async function publishVacancy(payload: PublishVacancyPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest('/api/v1/admin/recruitment/vacancies', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      flash('Job vacancy published.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to publish vacancy.'));
      return false;
    }
  }

  async function updateVacancy(id: string, patch: { isPublished?: boolean }): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/recruitment/vacancies/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(patch),
      });
      flash('Vacancy updated.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update vacancy.'));
      return false;
    }
  }

  async function deleteVacancy(id: string): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/recruitment/vacancies/${id}`, {
        method: 'DELETE',
        token,
      });
      flash('Vacancy removed.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to delete vacancy.'));
      return false;
    }
  }

  async function updateApplicationStatus(
    id: string,
    status: JobApplicationItem['status'],
    internalNotes?: string
  ): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/recruitment/applications/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status, internalNotes }),
      });
      flash('Application updated.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update application status.'));
      return false;
    }
  }

  async function updatePartnershipStatus(
    id: string,
    status: PartnershipApplicationItem['status'],
    patch?: { assignedStaffName?: string; internalNotes?: string }
  ): Promise<boolean> {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/partnerships/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          status,
          assignedStaffName: patch?.assignedStaffName,
          internalNotes: patch?.internalNotes,
        }),
      });
      flash('Partnership application updated.');
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update partnership application.'));
      return false;
    }
  }

  async function createStaffUser(payload: CreateStaffUserPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest('/api/v1/admin/users', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      flash(`Created ${payload.role} account.`);
      await loadOverview();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to create user account.'));
      return false;
    }
  }

  async function updateUserAccount(id: string, payload: { role?: string; status?: 'ACTIVE' | 'SUSPENDED' }) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/users/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      });
      flash('User access updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update user access.'));
    }
  }

  async function updatePrivacyRequest(id: string, status: DataSubjectRequestItem['status']) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/privacy-requests/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Privacy request status updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update privacy request status.'));
    }
  }

  async function saveSettings(payload: SaveSettingsPayload): Promise<boolean> {
    setError(null);
    try {
      await apiRequest('/api/v1/admin/settings', {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      });
      flash('Company settings updated.');
      await loadOverview();
      onSettingsChanged();
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to save settings.'));
      return false;
    }
  }

  const sidebarItems = [
    { id: 'overview', label: t(locale, 'admin.overview'), icon: LayoutDashboard },
    { id: 'requests', label: t(locale, 'admin.inquiries'), icon: Briefcase },
    { id: 'quotations', label: t(locale, 'admin.quotations'), icon: FileSpreadsheet },
    { id: 'projects', label: t(locale, 'admin.projects'), icon: FolderKanban },
    { id: 'support', label: t(locale, 'admin.support'), icon: LifeBuoy },
    { id: 'cms', label: t(locale, 'admin.cms'), icon: FileEdit },
    { id: 'recruitment', label: t(locale, 'careers.eyebrow'), icon: UserCheck },
    { id: 'settings', label: t(locale, 'admin.settings'), icon: Settings },
  ] as const;

  return (
    <div className={`flex ${UI.pageShell}`}>
      <SeoHead
        title="Administration & Business Management"
        description="AFRINOVERA Technologies Administration Console"
        path="/admin"
      />

      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-navy-950 text-slate-300 border-e border-navy-800 shrink-0">
        <div className="px-5 py-5 border-b border-navy-800">
          <div dir="ltr" className="inline-block">
            <img src="/brand/logo-dark.svg" alt="AFRINOVERA Admin" className="h-9 w-auto" referrerPolicy="no-referrer" />
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-[var(--radius-control)] px-3.5 py-2.5 text-start text-sm font-medium transition-colors ${
                  active ? 'bg-blue-700 text-white' : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="border-t border-navy-800 p-4 text-xs">
          <p className="font-semibold text-white truncate">{user?.fullName}</p>
          <p className="text-slate-400 truncate">{user?.roles.map((role) => formatEnumLabel(role)).join(', ')}</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-[var(--color-ink-muted)]">{t(locale, 'admin.title')}</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-navy-900">
              {sidebarItems.find((item) => item.id === section)?.label || section}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {onLocaleChange && (
              <LanguageSwitcher
                locale={locale}
                onLocaleChange={onLocaleChange}
                variant="light"
                align="end"
              />
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-[36px] text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
            >
              {t(locale, 'nav.home')}
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs whitespace-nowrap`}
            >
              <LogOut className="h-3.5 w-3.5" /> {t(locale, 'common.signOut')}
            </button>
          </div>
        </header>

        {/* Mobile Nav Bar */}
        <div className="lg:hidden border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 overflow-x-auto flex gap-1.5">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`${UI.tabButtonBase} ${section === item.id ? 'bg-navy-900 text-white' : UI.tabInactive}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          <DismissibleNotice
            variant="success"
            message={notice}
            locale={locale}
            onDismiss={() => setNotice(null)}
          />
          <DismissibleNotice
            variant="error"
            message={error}
            locale={locale}
            onDismiss={() => setError(null)}
          />

          {loading || !data ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 rounded-[var(--radius-card)] bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {section === 'overview' && (
                <AdminOverviewSection
                  stats={data.stats}
                  analytics={data.analytics}
                  recentLogs={data.recentLogs}
                  services={data.services}
                  locale={locale}
                />
              )}

              {section === 'requests' && (
                <AdminRequestsSection
                  requests={data.requests}
                  inquiries={data.inquiries}
                  consultations={data.consultations}
                  services={data.services}
                  staffOptions={staffOptions}
                  locale={locale}
                  onSaveRequestDetails={saveRequestDetails}
                  onUpdateRequestStatus={(id, status, staff) => void updateRequestStatus(id, status, staff)}
                  onUpdateInquiryDetails={updateInquiryDetails}
                  onUpdateConsultationDetails={updateConsultationDetails}
                  onPrepareQuote={(req) => {
                    setQuotePrefill({
                      serviceRequestId: req.id,
                      clientEmail: req.email,
                      title: req.title,
                      nonce: Date.now(),
                    });
                    setSection('quotations');
                  }}
                />
              )}

              {section === 'quotations' && (
                <AdminQuotationsSection
                  quotations={data.quotations}
                  prefill={quotePrefill}
                  locale={locale}
                  onValidationError={(msg) => setError(msg)}
                  onCreateQuotation={createQuotation}
                  onUpdateQuotationStatus={(id, status) => void updateQuotationStatus(id, status)}
                  onDownloadQuotationDoc={(id, ref) => void downloadQuotationDoc(id, ref)}
                />
              )}

              {section === 'projects' && (
                <AdminProjectsSection
                  projects={data.projects}
                  services={data.services}
                  locale={locale}
                  onCreateProject={createManualProject}
                  onUpdateProjectStage={(p, status, progress) => void updateProjectStage(p, status, progress)}
                  onAddMilestone={addProjectMilestone}
                  onToggleMilestone={(pid, mid, status) => void toggleMilestoneStatus(pid, mid, status)}
                  onAddFile={addProjectFile}
                  onPostProjectMessage={postProjectMessage}
                  onTogglePortfolio={(p, pub, consent, type) => void togglePortfolio(p, pub, consent, type)}
                />
              )}

              {section === 'support' && (
                <AdminSupportSection
                  tickets={data.tickets}
                  staffOptions={staffOptions}
                  locale={locale}
                  onReplyTicket={replyTicket}
                />
              )}

              {section === 'cms' && (
                <AdminCmsSection
                  blogPosts={data.blogPosts}
                  faqs={data.faqs}
                  locale={locale}
                  onPublishBlogPost={publishBlogPost}
                  onUpdateBlogPost={updateBlogPost}
                  onDeleteBlogPost={deleteBlogPost}
                  onSetPostStatus={(id, status) => void setPostStatus(id, status)}
                  onAddFaq={addFaq}
                  onUpdateFaq={updateFaq}
                  onDeleteFaq={deleteFaq}
                />
              )}

              {section === 'recruitment' && (
                <AdminRecruitmentSection
                  vacancies={data.vacancies}
                  jobApplications={data.jobApplications}
                  partnershipApplications={data.partnershipApplications}
                  staffOptions={staffOptions}
                  locale={locale}
                  onPublishVacancy={publishVacancy}
                  onUpdateVacancy={updateVacancy}
                  onDeleteVacancy={deleteVacancy}
                  onUpdateApplicationStatus={updateApplicationStatus}
                  onUpdatePartnershipStatus={updatePartnershipStatus}
                />
              )}

              {section === 'settings' && (
                <AdminSettingsSection
                  settings={data.settings}
                  clients={data.clients}
                  dataSubjectRequests={data.dataSubjectRequests}
                  emailLogs={data.emailLogs}
                  locale={locale}
                  onSaveSettings={saveSettings}
                  onCreateStaffUser={createStaffUser}
                  onUpdateUserAccount={(id, payload) => void updateUserAccount(id, payload)}
                  onUpdatePrivacyRequest={(id, status) => void updatePrivacyRequest(id, status)}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
