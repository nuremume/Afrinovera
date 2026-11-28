import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Download,
  FileEdit,
  FileSpreadsheet,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Plus,
  Send,
  Settings,
  Shield,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type {
  ActivityLogItem,
  BlogPostItem,
  CompanySettings,
  ConsultationItem,
  DataSubjectRequestItem,
  FaqItem,
  InquiryItem,
  JobApplicationItem,
  JobVacancyItem,
  NotificationItem,
  PartnershipApplicationItem,
  ProjectItem,
  ProjectStatus,
  QuotationItem,
  QuotationStatus,
  ServiceRequestItem,
  SupportTicketItem,
} from '../types';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../lib/seo';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  country?: string;
  organizationName?: string;
  department?: string;
  roles: string[];
  status: 'ACTIVE' | 'SUSPENDED';
  emailVerified: boolean;
}

interface AdminOverviewResponse {
  stats: {
    totalClients: number;
    totalInquiries: number;
    newQuoteRequests: number;
    pendingQuotations: number;
    activeProjects: number;
    completedProjects: number;
    openTickets: number;
    upcomingAppointments: number;
    openVacancies: number;
    pendingApplications: number;
    pendingPartnerships: number;
  };
  analytics: {
    serviceDemand: Array<{ serviceSlug: string; count: number }>;
    countryDistribution: Array<{ country: string; count: number }>;
    quotationConversionPercent: number;
    sentQuotations: number;
    acceptedQuotations: number;
    consentRecordsCount: number;
    emailsDispatchedCount: number;
  };
  requests: ServiceRequestItem[];
  inquiries: InquiryItem[];
  consultations: ConsultationItem[];
  quotations: QuotationItem[];
  projects: ProjectItem[];
  tickets: SupportTicketItem[];
  clients: AdminUserRow[];
  blogPosts: BlogPostItem[];
  faqs: FaqItem[];
  vacancies: JobVacancyItem[];
  jobApplications: JobApplicationItem[];
  partnershipApplications: PartnershipApplicationItem[];
  dataSubjectRequests: DataSubjectRequestItem[];
  notifications: NotificationItem[];
  emailLogs: Array<{ id: string; to: string; subject: string; template: string; status: string; createdAt: string }>;
  settings: CompanySettings;
  recentLogs: ActivityLogItem[];
}

const ALL_PROJECT_STATUSES: ProjectStatus[] = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'QUOTATION_SENT',
  'AWAITING_APPROVAL',
  'APPROVED',
  'PLANNING',
  'IN_PROGRESS',
  'TESTING',
  'COMPLETED',
  'ON_HOLD',
  'CANCELLED',
];

const STAFF_ROLES = [
  'CEO_EXECUTIVE',
  'OPERATIONS_MANAGER',
  'PROJECT_MANAGER',
  'SALES_BD',
  'TECHNICAL_STAFF',
  'SUPPORT_STAFF',
  'CONTENT_EDITOR',
  'CLIENT',
] as const;

export function AdminDashboardPage({ onSettingsChanged }: { onSettingsChanged: () => void }) {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [section, setSection] = useState<
    'overview' | 'requests' | 'quotations' | 'projects' | 'support' | 'cms' | 'recruitment' | 'settings'
  >('overview');
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Quotation Builder
  const [qtRequestId, setQtRequestId] = useState('');
  const [qtClientEmail, setQtClientEmail] = useState('');
  const [qtTitle, setQtTitle] = useState('');
  const [qtCurrency, setQtCurrency] = useState<'USD' | 'ETB' | 'EUR'>('USD');
  const [qtTax, setQtTax] = useState(0);
  const [qtDiscount, setQtDiscount] = useState(0);
  const [qtValidUntil, setQtValidUntil] = useState('');
  const [qtNotes, setQtNotes] = useState('');
  const [qtInternalNotes, setQtInternalNotes] = useState('');
  const [qtItems, setQtItems] = useState([{ description: 'Architecture & Core Development', quantity: 1, unitPrice: 1200 }]);

  // Project Manual Create + Milestones + Files
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjSummary, setNewProjSummary] = useState('');
  const [newProjCategory, setNewProjCategory] = useState('software-solutions');
  const [newProjType, setNewProjType] = useState<'CLIENT_PROJECT' | 'DEMONSTRATION' | 'CONCEPT'>('CLIENT_PROJECT');
  const [newProjClientEmail, setNewProjClientEmail] = useState('');
  const [newProjDeadline, setNewProjDeadline] = useState('');
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, { title: string; dueDate: string }>>({});
  const [fileDrafts, setFileDrafts] = useState<Record<string, { name: string; summary: string }>>({});
  const [progressDrafts, setProgressDrafts] = useState<Record<string, string>>({});

  // CMS Blog & FAQ Forms
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSlug, setBlogSlug] = useState('');
  const [blogCategory, setBlogCategory] = useState('software-engineering');
  const [blogStatus, setBlogStatus] = useState<'PUBLISHED' | 'DRAFT' | 'SCHEDULED'>('PUBLISHED');
  const [blogSeoTitle, setBlogSeoTitle] = useState('');
  const [blogSeoDesc, setBlogSeoDesc] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [slugEditedManually, setSlugEditedManually] = useState(false);

  const [faqCategory, setFaqCategory] = useState('General');
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  // Recruitment Form
  const [vacTitle, setVacTitle] = useState('');
  const [vacDept, setVacDept] = useState('Software Engineering');
  const [vacType, setVacType] = useState<'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP'>('FULL_TIME');
  const [vacLocation, setVacLocation] = useState('Addis Ababa / Remote');
  const [vacSummary, setVacSummary] = useState('');

  // Staff/User Form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<(typeof STAFF_ROLES)[number]>('PROJECT_MANAGER');
  const [newUserDept, setNewUserDept] = useState('');

  // Settings Form
  const [primaryEmail, setPrimaryEmail] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [quotesEmail, setQuotesEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [showStatsOnHome, setShowStatsOnHome] = useState(false);

  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});
  const [logFilter, setLogFilter] = useState('');

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AdminOverviewResponse>('/api/v1/admin/overview', { token });
      setData(res);
      setPrimaryEmail(res.settings.primaryEmail);
      setSupportEmail(res.settings.supportEmail);
      setQuotesEmail(res.settings.quotesEmail);
      setPhone(res.settings.phone || '');
      setOfficeAddress(res.settings.officeAddress || '');
      setShowStatsOnHome(res.settings.showStatsOnHome);
      const nextDrafts: Record<string, string> = {};
      for (const p of res.projects) {
        nextDrafts[p.id] = String(p.progressPercent);
      }
      setProgressDrafts(nextDrafts);
    } catch (err: any) {
      setError(err.message);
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
    } catch (err: any) {
      setError(err.message);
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
    } catch (err: any) {
      setError(err?.message || 'Unable to update request status.');
    }
  }

  async function updateInquiryStatus(id: string, status: 'NEW' | 'REVIEWED' | 'CONVERTED' | 'ARCHIVED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/inquiries/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Inquiry updated.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function updateConsultationStatus(id: string, status: 'REQUESTED' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/consultations/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Appointment updated.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function createQuotation(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!qtClientEmail.trim() && !qtRequestId.trim()) {
      setError('Please enter a Client Email or a Linked Request ID so the client can access this quotation.');
      return;
    }
    try {
      const res = await apiRequest<{ quotation: QuotationItem }>('/api/v1/admin/quotations', {
        method: 'POST',
        token,
        body: JSON.stringify({
          serviceRequestId: qtRequestId.trim() || undefined,
          clientEmail: qtClientEmail.trim() || undefined,
          title: qtTitle,
          currency: qtCurrency,
          taxAmount: Number(qtTax),
          discountAmount: Number(qtDiscount),
          validUntil: qtValidUntil || undefined,
          notes: qtNotes || undefined,
          internalNotes: qtInternalNotes || undefined,
          sendImmediately: true,
          items: qtItems,
        }),
      });
      flash(`Quotation ${res.quotation.referenceNumber} sent.`);
      setQtRequestId('');
      setQtClientEmail('');
      setQtTitle('');
      setQtValidUntil('');
      setQtNotes('');
      setQtInternalNotes('');
      setQtTax(0);
      setQtDiscount(0);
      setQtItems([{ description: 'Architecture & Core Development', quantity: 1, unitPrice: 1200 }]);
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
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
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function createManualProject(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/v1/admin/projects', {
        method: 'POST',
        token,
        body: JSON.stringify({
          title: newProjTitle,
          summary: newProjSummary,
          category: newProjCategory,
          projectType: newProjType,
          clientEmail: newProjClientEmail.trim() || undefined,
          deadline: newProjDeadline || undefined,
        }),
      });
      flash('Project created.');
      setNewProjTitle('');
      setNewProjSummary('');
      setNewProjClientEmail('');
      setNewProjDeadline('');
      await loadOverview();
      onSettingsChanged();
    } catch (err: any) {
      setError(err.message);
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
    } catch (err: any) {
      setError(err?.message || 'Unable to update project progress.');
    }
  }

  async function addProjectMilestone(projectId: string) {
    const draft = milestoneDrafts[projectId];
    if (!draft?.title?.trim()) return;
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${projectId}/milestones`, {
        method: 'POST',
        token,
        body: JSON.stringify({ title: draft.title.trim(), dueDate: draft.dueDate || undefined }),
      });
      setMilestoneDrafts((prev) => ({ ...prev, [projectId]: { title: '', dueDate: '' } }));
      flash('Milestone added.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function toggleMilestoneStatus(projectId: string, milestoneId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${projectId}/milestones/${milestoneId}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function addProjectFile(projectId: string) {
    const draft = fileDrafts[projectId];
    if (!draft?.name?.trim() || !draft?.summary?.trim()) return;
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/projects/${projectId}/files`, {
        method: 'POST',
        token,
        body: JSON.stringify({
          name: draft.name.trim(),
          category: 'DELIVERABLE',
          summary: draft.summary.trim(),
        }),
      });
      setFileDrafts((prev) => ({ ...prev, [projectId]: { name: '', summary: '' } }));
      flash('Project document attached.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function togglePortfolio(
    project: ProjectItem,
    isPublicPortfolio: boolean,
    clientDisplayConsent: boolean,
    projectType?: ProjectItem['projectType']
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
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function replyTicket(ticketId: string, isInternalNote: boolean) {
    const body = ticketReplies[ticketId]?.trim();
    if (!body || body.length < 2) {
      setError('Please enter at least 2 characters before sending a reply or internal note.');
      return;
    }
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/support/${ticketId}/reply`, {
        method: 'POST',
        token,
        body: JSON.stringify({ body, isInternalNote, status: isInternalNote ? undefined : 'WAITING_ON_CLIENT' }),
      });
      setTicketReplies((prev) => ({ ...prev, [ticketId]: '' }));
      flash('Support ticket updated.');
      await loadOverview();
    } catch (err: any) {
      setError(err?.message || 'Unable to post ticket update.');
    }
  }

  async function publishBlogPost(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/v1/admin/cms/blog-posts', {
        method: 'POST',
        token,
        body: JSON.stringify({
          slug: blogSlug,
          categorySlug: blogCategory,
          titleEn: blogTitle,
          excerptEn: blogExcerpt,
          contentEn: blogContent,
          status: blogStatus,
          seoTitle: blogSeoTitle || undefined,
          seoDescription: blogSeoDesc || undefined,
        }),
      });
      flash(`Article saved (${blogStatus}).`);
      setBlogTitle('');
      setBlogSlug('');
      setSlugEditedManually(false);
      setBlogExcerpt('');
      setBlogContent('');
      setBlogSeoTitle('');
      setBlogSeoDesc('');
      await loadOverview();
      onSettingsChanged();
    } catch (err: any) {
      setError(err.message);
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
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/v1/admin/cms/faqs', {
        method: 'POST',
        token,
        body: JSON.stringify({ category: faqCategory, questionEn: faqQ, answerEn: faqA }),
      });
      flash('FAQ added to Knowledge Center.');
      setFaqQ('');
      setFaqA('');
      await loadOverview();
      onSettingsChanged();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function publishVacancy(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/v1/admin/recruitment/vacancies', {
        method: 'POST',
        token,
        body: JSON.stringify({
          title: vacTitle,
          department: vacDept,
          employmentType: vacType,
          location: vacLocation,
          summary: vacSummary,
        }),
      });
      flash('Job vacancy published.');
      setVacTitle('');
      setVacSummary('');
      await loadOverview();
      onSettingsChanged();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function updateApplicationStatus(id: string, status: 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'ARCHIVED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/recruitment/applications/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Application status updated.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function updatePartnershipStatus(id: string, status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'DECLINED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/partnerships/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Partnership application updated.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function createStaffUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/v1/admin/users', {
        method: 'POST',
        token,
        body: JSON.stringify({
          fullName: newUserName,
          email: newUserEmail,
          password: newUserPass,
          role: newUserRole,
          department: newUserDept || undefined,
        }),
      });
      flash(`Created ${newUserRole} account.`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPass('');
      setNewUserDept('');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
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
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function updatePrivacyRequest(id: string, status: 'RECEIVED' | 'IN_REVIEW' | 'COMPLETED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/privacy-requests/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      flash('Privacy request status updated.');
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/v1/admin/settings', {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          primaryEmail,
          supportEmail,
          quotesEmail,
          phone,
          officeAddress,
          showStatsOnHome,
        }),
      });
      flash('Company settings updated.');
      await loadOverview();
      onSettingsChanged();
    } catch (err: any) {
      setError(err?.message || 'Unable to save settings.');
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

  const subtotal = qtItems.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
  const total = Math.max(0, subtotal + qtTax - qtDiscount);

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
          <p className="text-slate-400 truncate">{user?.roles.join(', ')}</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-[var(--color-ink-muted)]">Administration</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-navy-900 capitalize">{section}</span>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate('/')} className="min-h-[36px] text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap">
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
              className={`${UI.tabButtonBase} ${
                section === item.id ? 'bg-navy-900 text-white' : UI.tabInactive
              }`}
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
                <div className="space-y-8">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { label: 'Registered Clients', val: data.stats.totalClients },
                      { label: 'Inquiries & Bookings', val: data.stats.totalInquiries },
                      { label: 'New Quote Requests', val: data.stats.newQuoteRequests },
                      { label: 'Pending Quotations', val: data.stats.pendingQuotations },
                      { label: 'Active Projects', val: data.stats.activeProjects },
                      { label: 'Completed Projects', val: data.stats.completedProjects },
                      { label: 'Open Support Tickets', val: data.stats.openTickets },
                      { label: 'Open Vacancies', val: data.stats.openVacancies },
                    ].map((card) => (
                      <div key={card.label} className={`${UI.surfaceCard} p-5`}>
                        <p className={`${TYPOGRAPHY.scale.meta} font-medium`}>{card.label}</p>
                        <p className={`mt-2 ${TYPOGRAPHY.scale.monoMetric} text-3xl text-navy-900`}>
                          {card.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Real Database-Derived Analytics */}
                  <div className="grid gap-6 lg:grid-cols-3">
                    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                      <div className="flex items-center gap-2 font-display font-bold text-navy-900">
                        <BarChart3 className="h-4 w-4 text-blue-700" /> Quotation & Consent Metrics
                      </div>
                      <dl className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <dt className="text-[var(--color-ink-secondary)]">Quotation Conversion</dt>
                          <dd className="font-mono font-bold tabular-nums text-navy-900">
                            {data.analytics.quotationConversionPercent}% ({data.analytics.acceptedQuotations}/{data.analytics.sentQuotations})
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[var(--color-ink-secondary)]">Privacy Consents Logged</dt>
                          <dd className="font-mono font-bold tabular-nums text-navy-900">
                            {data.analytics.consentRecordsCount}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[var(--color-ink-secondary)]">Transactional Emails Logged</dt>
                          <dd className="font-mono font-bold tabular-nums text-navy-900">
                            {data.analytics.emailsDispatchedCount}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                      <h2 className="font-display font-bold text-navy-900">Service Demand</h2>
                      {data.analytics.serviceDemand.length === 0 ? (
                        <p className={TYPOGRAPHY.scale.meta}>No quote requests submitted yet.</p>
                      ) : (
                        <ul className="space-y-2 text-sm">
                          {data.analytics.serviceDemand.map((s) => (
                            <li key={s.serviceSlug} className="flex justify-between">
                              <span className="truncate text-slate-700">{s.serviceSlug}</span>
                              <span className="font-mono font-semibold tabular-nums text-navy-900">{s.count}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                      <h2 className="font-display font-bold text-navy-900">Country Distribution</h2>
                      {data.analytics.countryDistribution.length === 0 ? (
                        <p className={TYPOGRAPHY.scale.meta}>No geographic submissions recorded yet.</p>
                      ) : (
                        <ul className="space-y-2 text-sm">
                          {data.analytics.countryDistribution.map((c) => (
                            <li key={c.country} className="flex justify-between">
                              <span className="truncate text-slate-700">{c.country}</span>
                              <span className="font-mono font-semibold tabular-nums text-navy-900">{c.count}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <h2 className="font-display text-base font-bold text-navy-900">Security & Audit Activity Log</h2>
                      {data.recentLogs.length > 0 && (
                        <input
                          type="search"
                          value={logFilter}
                          onChange={(e) => setLogFilter(e.target.value)}
                          placeholder="Filter by action, actor, or summary..."
                          aria-label="Filter audit activity logs"
                          className="w-full sm:w-72 min-h-[38px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs text-[var(--color-ink-primary)] placeholder-slate-400 focus:border-blue-600 focus:bg-[var(--color-surface)] focus:outline-none"
                        />
                      )}
                    </div>
                    {data.recentLogs.length === 0 ? (
                      <p className={TYPOGRAPHY.scale.body}>No audit entries recorded yet.</p>
                    ) : (() => {
                      const q = logFilter.trim().toLowerCase();
                      const filteredLogs = q
                        ? data.recentLogs.filter((log) =>
                            `${log.action} ${log.summary} ${log.actorName} ${log.entityType}`
                              .toLowerCase()
                              .includes(q)
                          )
                        : data.recentLogs;
                      return filteredLogs.length === 0 ? (
                        <p className={TYPOGRAPHY.scale.body}>No log entries match “{logFilter.trim()}”.</p>
                      ) : (
                        <div className="divide-y divide-slate-100 text-sm">
                          {filteredLogs.map((log) => (
                            <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span
                                  className={`${TYPOGRAPHY.scale.monoRef} ${
                                    log.action.includes('FAILED') || log.action.includes('BLOCKED')
                                      ? 'text-red-700'
                                      : 'text-blue-700'
                                  }`}
                                >
                                  {log.action}
                                </span>
                                <span className="ml-2 text-slate-700 break-words">{log.summary}</span>
                                <span className="ml-2 text-xs text-slate-400">by {log.actorName}</span>
                              </div>
                              <span className="font-mono text-xs tabular-nums text-slate-400 whitespace-nowrap">
                                {new Date(log.createdAt).toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {section === 'requests' && (
                <div className="space-y-8">
                  <div className={`${UI.surfaceCard} overflow-hidden`}>
                    <div className="border-b border-[var(--color-border)] px-5 sm:px-6 py-4">
                      <h2 className="font-display text-base font-bold text-navy-900">Incoming Quotation & Service Requests</h2>
                    </div>
                    {data.requests.length === 0 ? (
                      <p className={`p-6 ${TYPOGRAPHY.scale.body}`}>No service requests yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs text-[var(--color-ink-muted)]">
                            <tr>
                              <th className="px-4 py-3 whitespace-nowrap">Ref</th>
                              <th className="px-4 py-3 whitespace-nowrap">Requester</th>
                              <th className="px-4 py-3">Project Title</th>
                              <th className="px-4 py-3 whitespace-nowrap">Country</th>
                              <th className="px-4 py-3 whitespace-nowrap">Status</th>
                              <th className="px-4 py-3 text-right whitespace-nowrap">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {data.requests.map((r) => (
                              <tr key={r.id}>
                                <td className={`px-4 py-3 ${TYPOGRAPHY.scale.monoRef} text-blue-700 whitespace-nowrap`}>{r.referenceNumber}</td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <p className="font-medium text-navy-900">{r.fullName}</p>
                                  <p className={TYPOGRAPHY.scale.meta}>{r.email}</p>
                                </td>
                                <td className="px-4 py-3 font-medium text-slate-800 min-w-[180px]">{r.title}</td>
                                <td className="px-4 py-3 text-xs text-[var(--color-ink-secondary)] whitespace-nowrap">{r.country || '—'}</td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <select
                                    value={r.status}
                                    onChange={(e) => updateRequestStatus(r.id, e.target.value as ProjectStatus)}
                                    className="min-h-[38px] rounded-md border border-[var(--color-border-strong)] px-2.5 py-1 text-base sm:text-xs font-semibold bg-[var(--color-surface)]"
                                  >
                                    {ALL_PROJECT_STATUSES.map((st) => (
                                      <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setQtRequestId(r.id);
                                      setQtClientEmail(r.email);
                                      setQtTitle(r.title);
                                      setSection('quotations');
                                    }}
                                    className="min-h-[36px] px-2 text-xs font-semibold text-blue-700 hover:underline"
                                  >
                                    Prepare Quote
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
                      <div className="flex items-center gap-2 font-display font-bold text-navy-900 mb-3">
                        <Inbox className="h-4 w-4 text-blue-700 shrink-0" /> Contact Inquiries ({data.inquiries.length})
                      </div>
                      <div className="space-y-3 text-sm">
                        {data.inquiries.map((inq) => (
                          <div key={inq.id} className="border-b border-slate-100 pb-3 last:border-0 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-mono text-xs text-blue-700 break-all">
                                {inq.referenceNumber} · {inq.inquiryCategory || 'General'} · {inq.country || '—'}
                              </p>
                              <select
                                value={inq.status}
                                onChange={(e) => updateInquiryStatus(inq.id, e.target.value as any)}
                                className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                              >
                                <option value="NEW">NEW</option>
                                <option value="REVIEWED">REVIEWED</option>
                                <option value="CONVERTED">CONVERTED</option>
                                <option value="ARCHIVED">ARCHIVED</option>
                              </select>
                            </div>
                            <p className="font-semibold text-navy-900">{inq.subject}</p>
                            <p className={TYPOGRAPHY.scale.meta}>{inq.fullName} ({inq.email})</p>
                            <p className={`${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)] break-words`}>{inq.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
                      <div className="flex items-center gap-2 font-display font-bold text-navy-900 mb-3">
                        <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0" /> Consultations & Appointments ({data.consultations.length})
                      </div>
                      <div className="space-y-3 text-sm">
                        {data.consultations.map((c) => (
                          <div key={c.id} className="border-b border-slate-100 pb-3 last:border-0 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-mono text-xs text-blue-700">{c.referenceNumber} · {c.meetingMode}</p>
                              <select
                                value={c.status}
                                onChange={(e) => updateConsultationStatus(c.id, e.target.value as any)}
                                className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                              >
                                <option value="REQUESTED">REQUESTED</option>
                                <option value="CONFIRMED">CONFIRMED</option>
                                <option value="RESCHEDULED">RESCHEDULED</option>
                                <option value="COMPLETED">COMPLETED</option>
                                <option value="CANCELLED">CANCELLED</option>
                              </select>
                            </div>
                            <p className="font-semibold text-navy-900">{c.topic}</p>
                            <p className={`${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)] break-words`}>
                              {c.fullName} ({c.email}) · {c.preferredDate} ({c.timezone})
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {section === 'quotations' && (
                <div className="space-y-8 max-w-4xl">
                  <form onSubmit={createQuotation} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-5`}>
                    <h2 className="font-display text-lg font-bold text-navy-900">Prepare & Send Quotation</h2>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className={UI.labelCompact}>Quotation Title *</label>
                        <input required value={qtTitle} onChange={(e) => setQtTitle(e.target.value)} placeholder="e.g., Enterprise Web & Inventory Platform" className={UI.input} />
                      </div>
                      <div>
                        <label className={UI.labelCompact}>Currency</label>
                        <select value={qtCurrency} onChange={(e) => setQtCurrency(e.target.value as any)} className={UI.select}>
                          <option value="USD">USD ($)</option>
                          <option value="ETB">ETB (Birr)</option>
                          <option value="EUR">EUR (€)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={UI.labelCompact}>Client Email</label>
                        <input type="email" value={qtClientEmail} onChange={(e) => setQtClientEmail(e.target.value)} placeholder="client@organization.com" className={UI.input} />
                      </div>
                      <div>
                        <label className={UI.labelCompact}>Linked Request ID (Optional)</label>
                        <input value={qtRequestId} onChange={(e) => setQtRequestId(e.target.value)} className={`${UI.input} font-mono`} />
                      </div>
                      <div>
                        <label className={UI.labelCompact}>Valid Until (Optional)</label>
                        <input type="date" value={qtValidUntil} onChange={(e) => setQtValidUntil(e.target.value)} className={UI.input} />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--color-ink-secondary)]">Deliverable Line Items</span>
                        <button
                          type="button"
                          onClick={() => setQtItems([...qtItems, { description: '', quantity: 1, unitPrice: 0 }])}
                          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Item
                        </button>
                      </div>

                      {qtItems.map((it, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-2 items-center rounded-[var(--radius-control)] border border-[var(--color-border)] sm:border-0 bg-[var(--color-surface-muted)] sm:bg-transparent p-3 sm:p-0">
                          <div className="sm:col-span-6">
                            <input
                              required
                              placeholder="Deliverable description"
                              value={it.description}
                              onChange={(e) => setQtItems((prev) => prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))}
                              className={`${UI.input} min-h-[42px]`}
                            />
                          </div>
                          <div className="grid grid-cols-12 sm:contents gap-2 items-center">
                            <div className="col-span-4 sm:col-span-2">
                              <input
                                type="number"
                                min={1}
                                value={it.quantity}
                                onChange={(e) => setQtItems((prev) => prev.map((r, i) => (i === idx ? { ...r, quantity: Number(e.target.value) || 1 } : r)))}
                                className={`${UI.input} min-h-[42px] px-2.5 font-mono tabular-nums`}
                              />
                            </div>
                            <div className="col-span-4 sm:col-span-2">
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                value={it.unitPrice}
                                onChange={(e) => setQtItems((prev) => prev.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) || 0 } : r)))}
                                className={`${UI.input} min-h-[42px] px-2.5 font-mono tabular-nums`}
                              />
                            </div>
                            <div className="col-span-3 sm:col-span-1 text-right font-mono text-xs font-semibold tabular-nums">
                              {(it.quantity * it.unitPrice).toFixed(0)}
                            </div>
                            <button
                              type="button"
                              disabled={qtItems.length === 1}
                              onClick={() => setQtItems((prev) => prev.filter((_, i) => i !== idx))}
                              aria-label="Remove line item"
                              className="col-span-1 flex h-10 items-center justify-center text-slate-400 hover:text-red-600 disabled:opacity-30"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-100 pt-4">
                      <div className="space-y-2">
                        <textarea rows={2} value={qtNotes} onChange={(e) => setQtNotes(e.target.value)} placeholder="Client-visible payment schedule & terms..." className={UI.textarea} />
                        <textarea rows={2} value={qtInternalNotes} onChange={(e) => setQtInternalNotes(e.target.value)} placeholder="Internal staff pricing notes (never visible to client)..." className={UI.textarea} />
                      </div>
                      <div className="rounded-[var(--radius-control)] bg-[var(--color-surface-muted)] p-3.5 text-sm space-y-2 h-fit">
                        <div className="flex justify-between">
                          <span className="text-[var(--color-ink-secondary)]">Subtotal</span>
                          <span className="font-mono tabular-nums">{qtCurrency} {subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-[var(--color-ink-secondary)] text-xs sm:text-sm">Tax / Discount</span>
                          <div className="flex gap-2">
                            <input type="number" min={0} aria-label="Tax amount" value={qtTax} onChange={(e) => setQtTax(Number(e.target.value) || 0)} className="w-20 min-h-[36px] rounded border border-[var(--color-border-strong)] bg-white px-2 py-0.5 text-right font-mono text-base sm:text-xs" />
                            <input type="number" min={0} aria-label="Discount amount" value={qtDiscount} onChange={(e) => setQtDiscount(Number(e.target.value) || 0)} className="w-20 min-h-[36px] rounded border border-[var(--color-border-strong)] bg-white px-2 py-0.5 text-right font-mono text-base sm:text-xs" />
                          </div>
                        </div>
                        <div className="flex justify-between border-t border-[var(--color-border)] pt-1.5 font-bold text-navy-900">
                          <span>Total</span>
                          <span className="font-mono tabular-nums">{qtCurrency} {total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <button type="submit" className={`${UI.btnPrimary} w-full sm:w-auto`}>
                      <Send className="h-4 w-4" /> Send Quotation to Client
                    </button>
                  </form>

                  <div className={`${UI.surfaceCard} ${SPACING.cardPad}`}>
                    <h3 className="font-display text-base font-bold text-navy-900 mb-3">Issued Quotations</h3>
                    <div className="space-y-3 text-sm">
                      {data.quotations.map((q) => (
                        <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-2.5">
                          <div>
                            <span className="font-mono text-xs text-blue-700">{q.referenceNumber}</span>
                            <span className="ml-2 font-semibold text-navy-900">{q.title}</span>
                            {q.clientEmail && <p className={TYPOGRAPHY.scale.meta}>{q.clientEmail}</p>}
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono text-xs font-semibold tabular-nums">
                              {q.currency} {q.totalAmount.toFixed(2)}
                            </span>
                            <select
                              value={q.status}
                              onChange={(e) => updateQuotationStatus(q.id, e.target.value as QuotationStatus)}
                              className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                            >
                              {['DRAFT', 'INFORMATION_REQUIRED', 'QUOTATION_PREPARED', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CLOSED'].map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => downloadQuotationDoc(q.id, q.referenceNumber)}
                              className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1"
                            >
                              <Download className="h-3.5 w-3.5" /> HTML
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {section === 'projects' && (
                <div className="space-y-6">
                  <form onSubmit={createManualProject} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                    <h2 className="font-display text-base font-bold text-navy-900">Create New Project or Showcase</h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <input required value={newProjTitle} onChange={(e) => setNewProjTitle(e.target.value)} placeholder="Project Title *" className={UI.input} />
                      <select value={newProjCategory} onChange={(e) => setNewProjCategory(e.target.value)} className={UI.select}>
                        <option value="web-development-design">Web Development & Design</option>
                        <option value="software-solutions">Software Solutions</option>
                        <option value="cybersecurity-solutions">Cybersecurity</option>
                        <option value="it-infrastructure-networking">IT Infrastructure</option>
                        <option value="technology-consulting-support">Consulting</option>
                      </select>
                      <select value={newProjType} onChange={(e) => setNewProjType(e.target.value as any)} className={UI.select}>
                        <option value="CLIENT_PROJECT">Client Project</option>
                        <option value="DEMONSTRATION">Demonstration Showcase</option>
                        <option value="CONCEPT">Concept Prototype</option>
                      </select>
                      <input type="email" value={newProjClientEmail} onChange={(e) => setNewProjClientEmail(e.target.value)} placeholder="Client Email (Optional)" className={UI.input} />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <input required value={newProjSummary} onChange={(e) => setNewProjSummary(e.target.value)} placeholder="Scope summary (min 10 chars) *" className={`${UI.input} sm:col-span-2`} />
                      <input type="date" value={newProjDeadline} onChange={(e) => setNewProjDeadline(e.target.value)} className={UI.input} />
                    </div>
                    <button type="submit" className={UI.btnPrimaryCompact}>
                      <Plus className="h-3.5 w-3.5" /> Create Project
                    </button>
                  </form>

                  {data.projects.map((p) => {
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
                              {p.referenceNumber} · {p.projectType} · {p.category}
                            </p>
                            <h3 className="font-display text-lg font-bold text-navy-900">{p.title.en}</h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={p.status}
                              onChange={(e) => updateProjectStage(p, e.target.value as ProjectStatus, parsedProgress)}
                              className="min-h-[40px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] px-3 py-1.5 text-base sm:text-xs font-semibold bg-[var(--color-surface)]"
                            >
                              {ALL_PROJECT_STATUSES.map((st) => (
                                <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              aria-label="Progress percentage"
                              value={draftProgress}
                              onChange={(e) =>
                                setProgressDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              className="w-20 min-h-[40px] rounded-[var(--radius-control)] border border-[var(--color-border-strong)] px-2.5 py-1.5 text-base sm:text-xs font-mono tabular-nums bg-[var(--color-surface)]"
                            />
                            {progressChanged && (
                              <button
                                type="button"
                                onClick={() => updateProjectStage(p, p.status, parsedProgress)}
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
                                    toggleMilestoneStatus(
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
                              onChange={(e) => setMilestoneDrafts((prev) => ({ ...prev, [p.id]: { ...msDraft, title: e.target.value } }))}
                              placeholder="New milestone title..."
                              className={`${UI.input} max-w-xs min-h-[38px]`}
                            />
                            <input
                              type="date"
                              value={msDraft.dueDate}
                              onChange={(e) => setMilestoneDrafts((prev) => ({ ...prev, [p.id]: { ...msDraft, dueDate: e.target.value } }))}
                              className={`${UI.input} max-w-[160px] min-h-[38px]`}
                            />
                            <button type="button" onClick={() => addProjectMilestone(p.id)} className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs`}>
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
                              onChange={(e) => setFileDrafts((prev) => ({ ...prev, [p.id]: { ...fileDraft, summary: e.target.value } }))}
                              placeholder="Document summary..."
                              className={`${UI.input} max-w-sm min-h-[38px]`}
                            />
                            <button type="button" onClick={() => addProjectFile(p.id)} className={`${UI.btnSecondaryLight} min-h-[38px] px-3 py-1.5 text-xs`}>
                              Attach File
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 pt-3 text-xs">
                          <select
                            aria-label="Project showcase classification"
                            value={p.projectType}
                            onChange={(e) => togglePortfolio(p, p.isPublicPortfolio, p.clientDisplayConsent, e.target.value as any)}
                            className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                          >
                            <option value="DEMONSTRATION">DEMONSTRATION</option>
                            <option value="CONCEPT">CONCEPT</option>
                            <option value="CLIENT_PROJECT">CLIENT PROJECT</option>
                          </select>
                          <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer font-medium text-slate-700">
                            <input
                              type="checkbox"
                              checked={p.clientDisplayConsent}
                              onChange={(e) => togglePortfolio(p, p.isPublicPortfolio && e.target.checked, e.target.checked)}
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
                              onChange={(e) => togglePortfolio(p, e.target.checked, p.clientDisplayConsent)}
                              className="h-4 w-4"
                            />
                            Publish to Our Work
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {section === 'support' && (
                <div className="space-y-4">
                  {data.tickets.length === 0 ? (
                    <div className={`${UI.surfaceCard} p-8 text-center ${TYPOGRAPHY.scale.body}`}>
                      No client support tickets open.
                    </div>
                  ) : (
                    data.tickets.map((t) => (
                      <div key={t.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs text-blue-700">
                              {t.referenceNumber} · {t.clientName} · {t.priority}
                            </p>
                            <h3 className="font-display font-bold text-navy-900">{t.subject}</h3>
                          </div>
                          <span className="text-xs font-semibold text-[var(--color-ink-secondary)]">{t.status.replace(/_/g, ' ')}</span>
                        </div>
                        <div className="space-y-2">
                          {t.messages.map((m) => (
                            <div
                              key={m.id}
                              className={`rounded-[var(--radius-control)] p-3 text-sm ${
                                m.isInternalNote ? 'bg-amber-50 border border-amber-200' : 'bg-[var(--color-surface-muted)]'
                              }`}
                            >
                              <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>
                                {m.senderName} · {m.isInternalNote ? 'Internal Staff Note' : m.senderRole}
                              </p>
                              <p className="mt-1 text-slate-800 break-words">{m.body}</p>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={ticketReplies[t.id] || ''}
                            onChange={(e) => setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))}
                            placeholder="Reply to client or write internal note..."
                            className={`${UI.input} flex-1`}
                          />
                          <div className="flex gap-2">
                            <button type="button" onClick={() => replyTicket(t.id, false)} className={`${UI.btnPrimaryCompact} min-h-[44px] flex-1 sm:flex-none whitespace-nowrap`}>
                              Send Reply
                            </button>
                            <button type="button" onClick={() => replyTicket(t.id, true)} className="min-h-[44px] flex-1 sm:flex-none rounded-[var(--radius-control)] border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap transition-colors">
                              Internal Note
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {section === 'cms' && (
                <div className="space-y-8 max-w-4xl">
                  <form onSubmit={publishBlogPost} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                    <h2 className="font-display text-lg font-bold text-navy-900">Create Knowledge Center Article</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        required
                        value={blogTitle}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBlogTitle(val);
                          if (!slugEditedManually) {
                            setBlogSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''));
                          }
                        }}
                        placeholder="Article Title (English)"
                        className={UI.input}
                      />
                      <input
                        required
                        pattern="^[a-z0-9-]+$"
                        value={blogSlug}
                        onChange={(e) => {
                          setSlugEditedManually(true);
                          setBlogSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                        }}
                        placeholder="url-slug-lowercase"
                        className={`${UI.input} font-mono`}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <select value={blogCategory} onChange={(e) => setBlogCategory(e.target.value)} className={UI.select}>
                        <option value="software-engineering">Software Development</option>
                        <option value="cybersecurity">Cybersecurity Awareness</option>
                        <option value="infrastructure">IT Infrastructure</option>
                        <option value="digital-transformation">Digital Transformation</option>
                        <option value="company-news">Company News</option>
                      </select>
                      <select value={blogStatus} onChange={(e) => setBlogStatus(e.target.value as any)} className={UI.select}>
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="DRAFT">DRAFT</option>
                        <option value="SCHEDULED">SCHEDULED</option>
                      </select>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input value={blogSeoTitle} onChange={(e) => setBlogSeoTitle(e.target.value)} placeholder="SEO Meta Title (Optional)" className={UI.input} />
                      <input value={blogSeoDesc} onChange={(e) => setBlogSeoDesc(e.target.value)} placeholder="SEO Meta Description (Optional)" className={UI.input} />
                    </div>
                    <textarea required minLength={10} rows={2} value={blogExcerpt} onChange={(e) => setBlogExcerpt(e.target.value)} placeholder="Short article summary..." className={UI.textarea} />
                    <textarea required minLength={20} rows={5} value={blogContent} onChange={(e) => setBlogContent(e.target.value)} placeholder="Full article content..." className={UI.textarea} />
                    <button type="submit" className={`${UI.btnPrimary} w-full sm:w-auto`}>
                      Save Article
                    </button>
                  </form>

                  <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                    <h3 className="font-display text-base font-bold text-navy-900">Manage Articles ({data.blogPosts.length})</h3>
                    {data.blogPosts.map((post) => (
                      <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-2.5 text-sm">
                        <div>
                          <p className="font-semibold text-navy-900">{post.title.en}</p>
                          <p className={TYPOGRAPHY.scale.meta}>{post.categorySlug} · /{post.slug}</p>
                        </div>
                        <select
                          value={post.status || (post.isPublished ? 'PUBLISHED' : 'DRAFT')}
                          onChange={(e) => setPostStatus(post.id, e.target.value as any)}
                          className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                        >
                          <option value="PUBLISHED">PUBLISHED</option>
                          <option value="DRAFT">DRAFT</option>
                          <option value="SCHEDULED">SCHEDULED</option>
                        </select>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={addFaq} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                    <h3 className="font-display text-base font-bold text-navy-900">Add Knowledge Center FAQ</h3>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <input required value={faqCategory} onChange={(e) => setFaqCategory(e.target.value)} placeholder="Category" className={UI.input} />
                      <input required minLength={5} value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="Question *" className={`${UI.input} sm:col-span-2`} />
                    </div>
                    <textarea required minLength={10} rows={3} value={faqA} onChange={(e) => setFaqA(e.target.value)} placeholder="Answer *" className={UI.textarea} />
                    <button type="submit" className={UI.btnPrimaryCompact}>Add FAQ</button>
                  </form>
                </div>
              )}

              {section === 'recruitment' && (
                <div className="space-y-8">
                  <form onSubmit={publishVacancy} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4 max-w-3xl`}>
                    <h2 className="font-display text-lg font-bold text-navy-900">Publish Job Vacancy / Internship</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input required value={vacTitle} onChange={(e) => setVacTitle(e.target.value)} placeholder="Position Title *" className={UI.input} />
                      <input required value={vacDept} onChange={(e) => setVacDept(e.target.value)} placeholder="Department *" className={UI.input} />
                      <select value={vacType} onChange={(e) => setVacType(e.target.value as any)} className={UI.select}>
                        <option value="FULL_TIME">Full Time</option>
                        <option value="PART_TIME">Part Time</option>
                        <option value="CONTRACT">Contract</option>
                        <option value="INTERNSHIP">Internship</option>
                      </select>
                      <input required value={vacLocation} onChange={(e) => setVacLocation(e.target.value)} placeholder="Location *" className={UI.input} />
                    </div>
                    <textarea required minLength={10} rows={3} value={vacSummary} onChange={(e) => setVacSummary(e.target.value)} placeholder="Role summary & core responsibilities..." className={UI.textarea} />
                    <button type="submit" className={UI.btnPrimaryCompact}>Publish Vacancy</button>
                  </form>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                      <h3 className="font-display text-base font-bold text-navy-900">Job Applications ({data.jobApplications.length})</h3>
                      {data.jobApplications.length === 0 ? (
                        <p className={TYPOGRAPHY.scale.body}>No candidate applications submitted yet.</p>
                      ) : (
                        data.jobApplications.map((app) => (
                          <div key={app.id} className="border-b border-slate-100 pb-3 text-sm space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs text-blue-700">{app.referenceNumber}</span>
                              <select
                                value={app.status}
                                onChange={(e) => updateApplicationStatus(app.id, e.target.value as any)}
                                className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                              >
                                <option value="SUBMITTED">SUBMITTED</option>
                                <option value="UNDER_REVIEW">UNDER REVIEW</option>
                                <option value="SHORTLISTED">SHORTLISTED</option>
                                <option value="ARCHIVED">ARCHIVED</option>
                              </select>
                            </div>
                            <p className="font-semibold text-navy-900">{app.fullName} — {app.vacancyTitle}</p>
                            <p className={TYPOGRAPHY.scale.meta}>{app.email} · {app.country}</p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                      <h3 className="font-display text-base font-bold text-navy-900">Partnership Proposals ({data.partnershipApplications.length})</h3>
                      {data.partnershipApplications.length === 0 ? (
                        <p className={TYPOGRAPHY.scale.body}>No partnership applications submitted yet.</p>
                      ) : (
                        data.partnershipApplications.map((ptr) => (
                          <div key={ptr.id} className="border-b border-slate-100 pb-3 text-sm space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs text-blue-700">{ptr.referenceNumber} · {ptr.partnershipType}</span>
                              <select
                                value={ptr.status}
                                onChange={(e) => updatePartnershipStatus(ptr.id, e.target.value as any)}
                                className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                              >
                                <option value="SUBMITTED">SUBMITTED</option>
                                <option value="UNDER_REVIEW">UNDER REVIEW</option>
                                <option value="APPROVED">APPROVED</option>
                                <option value="DECLINED">DECLINED</option>
                              </select>
                            </div>
                            <p className="font-semibold text-navy-900">{ptr.organizationName}</p>
                            <p className={TYPOGRAPHY.scale.meta}>{ptr.contactName} ({ptr.email}) · {ptr.country}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {section === 'settings' && (
                <div className="space-y-8">
                  <div className="grid gap-6 lg:gap-8 lg:grid-cols-2">
                    <form onSubmit={saveSettings} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                      <h2 className="font-display text-lg font-bold text-navy-900">Company & Visibility Settings</h2>
                      <div>
                        <label className={UI.labelCompact}>Primary Email</label>
                        <input type="email" value={primaryEmail} onChange={(e) => setPrimaryEmail(e.target.value)} className={UI.input} />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className={UI.labelCompact}>Support Email</label>
                          <input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className={UI.input} />
                        </div>
                        <div>
                          <label className={UI.labelCompact}>Quotes Email</label>
                          <input type="email" value={quotesEmail} onChange={(e) => setQuotesEmail(e.target.value)} className={UI.input} />
                        </div>
                      </div>
                      <div>
                        <label className={UI.labelCompact}>Phone</label>
                        <input value={phone} onChange={(e) => setPhone(e.target.value)} className={UI.input} />
                      </div>
                      <div>
                        <label className={UI.labelCompact}>Office Address</label>
                        <input value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} className={UI.input} />
                      </div>
                      <label className="flex min-h-[40px] items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={showStatsOnHome} onChange={(e) => setShowStatsOnHome(e.target.checked)} className="h-4 w-4 shrink-0" />
                        Display Verified Metrics Band on Home Page
                      </label>
                      <button type="submit" className={`${UI.btnPrimary} w-full sm:w-auto px-5 py-2.5`}>
                        Save Settings
                      </button>
                    </form>

                    <form onSubmit={createStaffUser} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                      <div className="flex items-center gap-2 font-display font-bold text-navy-900">
                        <Shield className="h-5 w-5 text-blue-700 shrink-0" /> Create Staff or Client User
                      </div>
                      <input required value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="Full Name *" className={UI.input} />
                      <input required type="email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} placeholder="Email Address *" className={UI.input} />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <select value={newUserRole} onChange={(e) => setNewUserRole(e.target.value as any)} className={UI.select}>
                          {STAFF_ROLES.map((r) => (
                            <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                        <input value={newUserDept} onChange={(e) => setNewUserDept(e.target.value)} placeholder="Department (Optional)" className={UI.input} />
                      </div>
                      <input required minLength={8} type="password" value={newUserPass} onChange={(e) => setNewUserPass(e.target.value)} placeholder="Temporary Password (min 8 chars) *" className={UI.input} />
                      <button type="submit" className={UI.btnNavy}>
                        Create User Account
                      </button>
                    </form>
                  </div>

                  <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                    <h3 className="font-display text-base font-bold text-navy-900">User Directory & Role Access ({data.clients.length})</h3>
                    {data.clients.length === 0 ? (
                      <p className={TYPOGRAPHY.scale.body}>No registered client or staff accounts yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs text-[var(--color-ink-muted)]">
                            <tr>
                              <th className="px-3 py-2.5">Name & Email</th>
                              <th className="px-3 py-2.5">Role</th>
                              <th className="px-3 py-2.5">Status</th>
                              <th className="px-3 py-2.5 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {data.clients.map((u) => (
                              <tr key={u.id}>
                                <td className="px-3 py-2.5">
                                  <p className="font-semibold text-navy-900">{u.fullName}</p>
                                  <p className={TYPOGRAPHY.scale.meta}>{u.email}</p>
                                </td>
                                <td className="px-3 py-2.5">
                                  <select
                                    value={u.roles[0] || 'CLIENT'}
                                    onChange={(e) => updateUserAccount(u.id, { role: e.target.value })}
                                    className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                                  >
                                    {STAFF_ROLES.map((r) => (
                                      <option key={r} value={r}>{r}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-3 py-2.5 text-xs font-semibold">{u.status}</td>
                                <td className="px-3 py-2.5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => updateUserAccount(u.id, { status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' })}
                                    className="text-xs font-semibold text-blue-700 hover:underline"
                                  >
                                    {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                      <h3 className="font-display text-base font-bold text-navy-900">
                        Data Privacy Requests ({data.dataSubjectRequests.length})
                      </h3>
                      {data.dataSubjectRequests.length === 0 ? (
                        <p className={TYPOGRAPHY.scale.body}>No data subject privacy requests submitted.</p>
                      ) : (
                        data.dataSubjectRequests.map((dsr) => (
                          <div key={dsr.id} className="border-b border-slate-100 pb-2.5 text-sm flex items-center justify-between gap-2">
                            <div>
                              <p className="font-mono text-xs text-blue-700">{dsr.referenceNumber} · {dsr.requestType}</p>
                              <p className="font-semibold text-navy-900">{dsr.fullName} ({dsr.email})</p>
                            </div>
                            <select
                              value={dsr.status}
                              onChange={(e) => updatePrivacyRequest(dsr.id, e.target.value as any)}
                              className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                            >
                              <option value="RECEIVED">RECEIVED</option>
                              <option value="IN_REVIEW">IN REVIEW</option>
                              <option value="COMPLETED">COMPLETED</option>
                            </select>
                          </div>
                        ))
                      )}
                    </div>

                    <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                      <h3 className="font-display text-base font-bold text-navy-900">
                        Transactional Email Log ({data.emailLogs.length})
                      </h3>
                      {data.emailLogs.length === 0 ? (
                        <p className={TYPOGRAPHY.scale.body}>No automated emails dispatched yet.</p>
                      ) : (
                        <div className="space-y-2 text-xs">
                          {data.emailLogs.slice(0, 10).map((eml) => (
                            <div key={eml.id} className="border-b border-slate-100 pb-2 flex justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-semibold text-navy-900 truncate">{eml.subject}</p>
                                <p className="text-[var(--color-ink-muted)] truncate">To: {eml.to} ({eml.template})</p>
                              </div>
                              <span className="font-mono tabular-nums text-slate-400 shrink-0">
                                {new Date(eml.createdAt).toLocaleTimeString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
