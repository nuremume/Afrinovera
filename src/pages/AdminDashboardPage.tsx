import { useCallback, useEffect, useState } from 'react';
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
  ConsultationItem,
  DataSubjectRequestItem,
  InquiryItem,
  JobApplicationItem,
  PartnershipApplicationItem,
  ProjectItem,
  ProjectStatus,
  ProjectType,
  QuotationItem,
  QuotationStatus,
} from '../types';
import { apiRequest } from '../lib/api';
import type { AdminOverviewResponse, AdminSection } from '../lib/adminTypes';
import { formatEnumLabel, getErrorMessage } from '../lib/format';
import { SeoHead } from '../lib/seo';
import { useAuth } from '../context/AuthContext';
import { UI } from '../DesignSystem';
import { AdminOverviewSection } from '../components/admin/AdminOverviewSection';
import { AdminRequestsSection } from '../components/admin/AdminRequestsSection';
import {
  AdminQuotationsSection,
  type CreateQuotationPayload,
  type QuotationPrefill,
} from '../components/admin/AdminQuotationsSection';
import { AdminProjectsSection, type CreateProjectPayload } from '../components/admin/AdminProjectsSection';
import { AdminSupportSection } from '../components/admin/AdminSupportSection';
import { AdminCmsSection, type AddFaqPayload, type PublishBlogPostPayload } from '../components/admin/AdminCmsSection';
import { AdminRecruitmentSection, type PublishVacancyPayload } from '../components/admin/AdminRecruitmentSection';
import {
  AdminSettingsSection,
  type CreateStaffUserPayload,
  type SaveSettingsPayload,
} from '../components/admin/AdminSettingsSection';

export function AdminDashboardPage({ onSettingsChanged }: { onSettingsChanged: () => void }) {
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

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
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

  async function updateInquiryStatus(id: string, status: InquiryItem['status']) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/inquiries/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Inquiry updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update inquiry status.'));
    }
  }

  async function updateConsultationStatus(id: string, status: ConsultationItem['status']) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/consultations/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Appointment updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update appointment status.'));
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

  async function replyTicket(ticketId: string, body: string, isInternalNote: boolean): Promise<boolean> {
    if (!body || body.length < 2) {
      setError('Please enter at least 2 characters before sending a reply or internal note.');
      return false;
    }
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/support/${ticketId}/reply`, {
        method: 'POST',
        token,
        body: JSON.stringify({ body, isInternalNote, status: isInternalNote ? undefined : 'WAITING_ON_CLIENT' }),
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

  async function setPostStatus(id: string, status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/cms/blog-posts/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Article status updated.');
      await loadOverview();
      onSettingsChanged();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update article status.'));
    }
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

  async function updateApplicationStatus(id: string, status: JobApplicationItem['status']) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/recruitment/applications/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Application status updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update application status.'));
    }
  }

  async function updatePartnershipStatus(id: string, status: PartnershipApplicationItem['status']) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/partnerships/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Partnership application updated.');
      await loadOverview();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update partnership application.'));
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
    { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
    { id: 'requests', label: 'CRM, Leads & Bookings', icon: Briefcase },
    { id: 'quotations', label: 'Quotations', icon: FileSpreadsheet },
    { id: 'projects', label: 'Projects & Showcases', icon: FolderKanban },
    { id: 'support', label: 'Support Desk', icon: LifeBuoy },
    { id: 'cms', label: 'CMS & Knowledge', icon: FileEdit },
    { id: 'recruitment', label: 'Careers & Partners', icon: UserCheck },
    { id: 'settings', label: 'Team, Privacy & Settings', icon: Settings },
  ] as const;

  return (
    <div className={`flex ${UI.pageShell}`}>
      <SeoHead
        title="Administration & Business Management"
        description="AFRINOVERA Technologies Administration Console"
        path="/admin"
      />

      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-navy-950 text-slate-300 border-r border-navy-800 shrink-0">
        <div className="px-5 py-5 border-b border-navy-800">
          <img src="/brand/logo-dark.svg" alt="AFRINOVERA Admin" className="h-9 w-auto" referrerPolicy="no-referrer" />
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
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-[var(--radius-control)] px-3.5 py-2.5 text-sm font-medium transition-colors ${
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
            <span className="text-[var(--color-ink-muted)]">Administration</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-navy-900">
              {sidebarItems.find((item) => item.id === section)?.label || section}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-[36px] text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs whitespace-nowrap`}
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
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
          {notice && <div className={UI.alertSuccess}>{notice}</div>}
          {error && <div className={UI.alertError}>{error}</div>}

          {loading || !data ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 rounded-[var(--radius-card)] bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {section === 'overview' && (
                <AdminOverviewSection stats={data.stats} analytics={data.analytics} recentLogs={data.recentLogs} />
              )}

              {section === 'requests' && (
                <AdminRequestsSection
                  requests={data.requests}
                  inquiries={data.inquiries}
                  consultations={data.consultations}
                  onUpdateRequestStatus={(id, status, staff) => void updateRequestStatus(id, status, staff)}
                  onUpdateInquiryStatus={(id, status) => void updateInquiryStatus(id, status)}
                  onUpdateConsultationStatus={(id, status) => void updateConsultationStatus(id, status)}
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
                  onValidationError={(msg) => setError(msg)}
                  onCreateQuotation={createQuotation}
                  onUpdateQuotationStatus={(id, status) => void updateQuotationStatus(id, status)}
                  onDownloadQuotationDoc={(id, ref) => void downloadQuotationDoc(id, ref)}
                />
              )}

              {section === 'projects' && (
                <AdminProjectsSection
                  projects={data.projects}
                  onCreateProject={createManualProject}
                  onUpdateProjectStage={(p, status, progress) => void updateProjectStage(p, status, progress)}
                  onAddMilestone={addProjectMilestone}
                  onToggleMilestone={(pid, mid, status) => void toggleMilestoneStatus(pid, mid, status)}
                  onAddFile={addProjectFile}
                  onTogglePortfolio={(p, pub, consent, type) => void togglePortfolio(p, pub, consent, type)}
                />
              )}

              {section === 'support' && <AdminSupportSection tickets={data.tickets} onReplyTicket={replyTicket} />}

              {section === 'cms' && (
                <AdminCmsSection
                  blogPosts={data.blogPosts}
                  faqs={data.faqs}
                  onPublishBlogPost={publishBlogPost}
                  onSetPostStatus={(id, status) => void setPostStatus(id, status)}
                  onAddFaq={addFaq}
                />
              )}

              {section === 'recruitment' && (
                <AdminRecruitmentSection
                  jobApplications={data.jobApplications}
                  partnershipApplications={data.partnershipApplications}
                  onPublishVacancy={publishVacancy}
                  onUpdateApplicationStatus={(id, status) => void updateApplicationStatus(id, status)}
                  onUpdatePartnershipStatus={(id, status) => void updatePartnershipStatus(id, status)}
                />
              )}

              {section === 'settings' && (
                <AdminSettingsSection
                  settings={data.settings}
                  clients={data.clients}
                  dataSubjectRequests={data.dataSubjectRequests}
                  emailLogs={data.emailLogs}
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
