import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  CalendarClock,
  Check,
  Clock,
  Download,
  FileText,
  FolderKanban,
  LifeBuoy,
  LogOut,
  MailCheck,
  Plus,
  Send,
  Shield,
  User,
} from 'lucide-react';
import type {
  ActivityLogItem,
  ConsultationItem,
  NotificationItem,
  ProjectItem,
  QuotationItem,
  ServiceRequestItem,
  SupportTicketItem,
} from '../types';
import { apiRequest } from '../lib/api';
import { COUNTRIES } from '../lib/countries';
import { SeoHead } from '../lib/seo';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';

const PROJECT_STAGES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'QUOTATION_SENT',
  'AWAITING_APPROVAL',
  'APPROVED',
  'PLANNING',
  'IN_PROGRESS',
  'TESTING',
  'COMPLETED',
] as const;

interface ClientDocumentItem {
  id: string;
  projectId?: string;
  quotationId?: string;
  projectTitle: string;
  referenceNumber: string;
  name: string;
  category: string;
  sizeLabel: string;
  summary: string;
  createdAt: string;
}

function ProjectStepper({ status }: { status: string }) {
  if (status === 'CANCELLED') {
    return <p className="text-xs font-semibold text-red-700">Status: Cancelled</p>;
  }
  if (status === 'ON_HOLD') {
    return <p className="text-xs font-semibold text-amber-700">Status: On Hold</p>;
  }
  const currentIdx = PROJECT_STAGES.indexOf(status as any);
  return (
    <div className="flex items-center gap-2 overflow-x-auto py-2">
      {PROJECT_STAGES.map((stage, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        return (
          <div key={stage} className="flex items-center gap-1.5 shrink-0">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold tabular-nums ${
                done
                  ? 'bg-emerald-700 text-white'
                  : active
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
            </span>
            <span
              className={`text-xs whitespace-nowrap ${
                active ? 'font-bold text-navy-900' : 'text-[var(--color-ink-muted)]'
              }`}
            >
              {stage.replace(/_/g, ' ')}
            </span>
            {idx < PROJECT_STAGES.length - 1 && (
              <span className="h-px w-4 bg-slate-300" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ClientPortalPage() {
  const { token, user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<
    'overview' | 'requests' | 'quotations' | 'projects' | 'documents' | 'support' | 'notifications' | 'profile'
  >('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [emailVerified, setEmailVerified] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [verifyTokenInput, setVerifyTokenInput] = useState('');
  const [verifyTokenHint, setVerifyTokenHint] = useState<string | null>(null);

  const [requests, setRequests] = useState<ServiceRequestItem[]>([]);
  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [consultations, setConsultations] = useState<ConsultationItem[]>([]);
  const [documents, setDocuments] = useState<ClientDocumentItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityLogItem[]>([]);

  // Forms & Drafts
  const [clarifyDrafts, setClarifyDrafts] = useState<Record<string, string>>({});
  const [projectMsgDrafts, setProjectMsgDrafts] = useState<Record<string, string>>({});
  const [ticketCategory, setTicketCategory] = useState<
    'GENERAL' | 'TECHNICAL_ISSUE' | 'BILLING_QUOTATION' | 'SECURITY_INCIDENT' | 'FEATURE_REQUEST'
  >('TECHNICAL_ISSUE');
  const [ticketPriority, setTicketPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Profile Form
  const [profName, setProfName] = useState(user?.fullName || '');
  const [profPhone, setProfPhone] = useState(user?.phone || '');
  const [profCountry, setProfCountry] = useState(user?.country || 'Ethiopia');
  const [profOrg, setProfOrg] = useState(user?.organizationName || '');
  const [profMfa, setProfMfa] = useState(Boolean(user?.mfaEnabled));
  const [profSaved, setProfSaved] = useState(false);

  useEffect(() => {
    setProfName(user?.fullName || '');
    setProfPhone(user?.phone || '');
    setProfCountry(user?.country || 'Ethiopia');
    setProfOrg(user?.organizationName || '');
    setProfMfa(Boolean(user?.mfaEnabled));
  }, [user]);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{
        emailVerified: boolean;
        mfaEnabled: boolean;
        requests: ServiceRequestItem[];
        quotations: QuotationItem[];
        projects: ProjectItem[];
        tickets: SupportTicketItem[];
        consultations: ConsultationItem[];
        documents: ClientDocumentItem[];
        notifications: NotificationItem[];
        recentActivity: ActivityLogItem[];
      }>('/api/v1/client/dashboard', { token });
      setEmailVerified(data.emailVerified);
      setMfaEnabled(data.mfaEnabled);
      setProfMfa(data.mfaEnabled);
      setRequests(data.requests);
      setQuotations(data.quotations);
      setProjects(data.projects);
      setTickets(data.tickets);
      setConsultations(data.consultations || []);
      setDocuments(data.documents || []);
      setNotifications(data.notifications || []);
      setRecentActivity(data.recentActivity || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  }

  async function authorizedDownload(path: string, filename: string) {
    if (!token) return;
    setError(null);
    try {
      const response = await fetch(path, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `Download failed (${response.status})`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err?.message || 'Unable to download document.');
    }
  }

  async function resendVerification() {
    setError(null);
    setBusyAction('resend-verify');
    try {
      const res = await apiRequest<{ verificationToken?: string }>('/api/v1/auth/resend-verification', {
        method: 'POST',
        token,
      });
      if (res.verificationToken) {
        setVerifyTokenHint(res.verificationToken);
        setVerifyTokenInput(res.verificationToken);
      }
      flash('Verification token issued.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  }

  async function submitVerificationToken(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusyAction('confirm-verify');
    try {
      await apiRequest('/api/v1/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: verifyTokenInput.trim() }),
      });
      setVerifyTokenHint(null);
      setVerifyTokenInput('');
      flash('Email address verified.');
      await loadDashboard();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  }

  async function cancelRequest(id: string) {
    setError(null);
    setBusyAction(`cancel-${id}`);
    try {
      await apiRequest(`/api/v1/client/requests/${id}/cancel`, { method: 'PATCH', token });
      await loadDashboard();
    } catch (err: any) {
      setError(err?.message || 'Unable to cancel request.');
    } finally {
      setBusyAction(null);
    }
  }

  async function respondQuotation(id: string, decision: 'ACCEPTED' | 'REVISION_REQUESTED' | 'REJECTED') {
    setError(null);
    setBusyAction(`quote-${id}`);
    try {
      await apiRequest(`/api/v1/client/quotations/${id}/respond`, {
        method: 'POST',
        token,
        body: JSON.stringify({
          decision,
          clarificationNote: clarifyDrafts[id]?.trim() || undefined,
        }),
      });
      flash(`Quotation marked ${decision.replace(/_/g, ' ')}.`);
      await loadDashboard();
    } catch (err: any) {
      setError(err?.message || 'Unable to update quotation response.');
    } finally {
      setBusyAction(null);
    }
  }

  async function sendProjectMessage(projectId: string) {
    const body = projectMsgDrafts[projectId]?.trim();
    if (!body || body.length < 2) {
      setError('Please write at least 2 characters for your project message.');
      return;
    }
    setError(null);
    setBusyAction(`pmsg-${projectId}`);
    try {
      await apiRequest(`/api/v1/client/projects/${projectId}/messages`, {
        method: 'POST',
        token,
        body: JSON.stringify({ body }),
      });
      setProjectMsgDrafts((prev) => ({ ...prev, [projectId]: '' }));
      flash('Project message sent.');
      await loadDashboard();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  }

  async function createTicket(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusyAction('create-ticket');
    try {
      await apiRequest('/api/v1/client/tickets', {
        method: 'POST',
        token,
        body: JSON.stringify({
          category: ticketCategory,
          priority: ticketPriority,
          subject: ticketSubject,
          message: ticketMessage,
        }),
      });
      setTicketSubject('');
      setTicketMessage('');
      flash('Support ticket created.');
      await loadDashboard();
    } catch (err: any) {
      setError(err?.message || 'Unable to create support ticket.');
    } finally {
      setBusyAction(null);
    }
  }

  async function sendTicketReply(ticketId: string) {
    const body = replyDrafts[ticketId]?.trim();
    if (!body || body.length < 2) {
      setError('Please enter at least 2 characters for your ticket reply.');
      return;
    }
    setError(null);
    setBusyAction(`reply-${ticketId}`);
    try {
      await apiRequest(`/api/v1/client/tickets/${ticketId}/messages`, {
        method: 'POST',
        token,
        body: JSON.stringify({ body }),
      });
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
      await loadDashboard();
    } catch (err: any) {
      setError(err?.message || 'Unable to send reply.');
    } finally {
      setBusyAction(null);
    }
  }

  async function markNotificationsRead() {
    setBusyAction('read-notif');
    try {
      await apiRequest('/api/v1/client/notifications/read', { method: 'PATCH', token });
      await loadDashboard();
    } finally {
      setBusyAction(null);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusyAction('save-profile');
    try {
      const res = await apiRequest<{ user: any }>('/api/v1/client/profile', {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          fullName: profName,
          phone: profPhone || undefined,
          country: profCountry,
          organizationName: profOrg || undefined,
          mfaEnabled: profMfa,
        }),
      });
      updateUser(res.user);
      setMfaEnabled(Boolean(res.user.mfaEnabled));
      setProfSaved(true);
      setTimeout(() => setProfSaved(false), 2500);
    } catch (err: any) {
      setError(err?.message || 'Unable to save profile.');
    } finally {
      setBusyAction(null);
    }
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navTabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'requests', label: 'Requests' },
    { id: 'quotations', label: 'Quotations' },
    { id: 'projects', label: 'Projects' },
    { id: 'documents', label: 'Documents' },
    { id: 'support', label: 'Support' },
    { id: 'notifications', label: unreadCount > 0 ? `Notifications (${unreadCount})` : 'Notifications' },
    { id: 'profile', label: 'Profile & Security' },
  ] as const;

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Client Portal"
        description="AFRINOVERA Technologies Customer Portal for requests, quotations, active projects, documents, and support."
        path="/client"
      />

      {/* Portal Top Bar */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className={`${SPACING.container} py-4 flex flex-wrap items-center justify-between gap-4`}>
          <div className="min-w-0">
            <p className={`${TYPOGRAPHY.scale.meta} truncate`}>
              Client Portal · {user?.email} · {emailVerified ? 'Verified Account' : 'Verification Pending'}
            </p>
            <h1 className="font-display text-xl font-bold text-navy-900 truncate">
              Welcome, {user?.fullName}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate('/quote')}
              className={UI.btnPrimaryCompact}
            >
              <Plus className="h-3.5 w-3.5" /> New Request
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className={`${UI.btnSecondaryLight} min-h-[40px] px-3.5 py-2 text-xs`}
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Sub-Nav Tabs */}
        <div className={`${SPACING.container} pb-3`}>
          <div className={UI.tabList}>
            {navTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`${UI.tabButtonBase} ${
                  tab === item.id ? UI.tabActive : UI.tabInactive
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`${SPACING.container} py-6 sm:py-8 space-y-6`}>
        {!emailVerified && (
          <div className="rounded-[var(--radius-card)] border border-amber-300 bg-amber-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-amber-950">
              <div className="flex items-center gap-2">
                <MailCheck className="h-4 w-4 text-amber-700 shrink-0" />
                <span>Verify your email address to complete portal account confirmation.</span>
              </div>
              <button
                type="button"
                onClick={resendVerification}
                disabled={busyAction === 'resend-verify'}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                {busyAction === 'resend-verify' ? 'Sending...' : 'Issue Verification Token'}
              </button>
            </div>
            {verifyTokenHint && (
              <p className="text-xs text-amber-900 font-mono break-all">
                Token preview: {verifyTokenHint}
              </p>
            )}
            <form onSubmit={submitVerificationToken} className="flex flex-wrap gap-2">
              <input
                value={verifyTokenInput}
                onChange={(e) => setVerifyTokenInput(e.target.value)}
                placeholder="Paste verification token..."
                className={`${UI.input} max-w-xs min-h-[38px] bg-white`}
              />
              <button type="submit" disabled={busyAction === 'confirm-verify'} className={UI.btnPrimaryCompact}>
                Verify Email
              </button>
            </form>
          </div>
        )}

        {notice && <div className={UI.alertSuccess}>{notice}</div>}
        {error && <div className={UI.alertError}>{error}</div>}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 rounded-[var(--radius-card)] bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Service Requests', val: requests.length, icon: Clock },
                    { label: 'Pending Quotations', val: quotations.filter((q) => q.status === 'SENT').length, icon: FileText },
                    { label: 'Active Projects', val: projects.length, icon: FolderKanban },
                    { label: 'Open Tickets', val: tickets.filter((t) => t.status !== 'CLOSED' && t.status !== 'RESOLVED').length, icon: LifeBuoy },
                  ].map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                      <div key={kpi.label} className={`${UI.surfaceCard} p-5 flex items-center justify-between`}>
                        <div>
                          <p className={`${TYPOGRAPHY.scale.meta} font-medium`}>{kpi.label}</p>
                          <p className={`mt-1.5 ${TYPOGRAPHY.scale.monoMetric} text-2xl text-navy-900`}>
                            {kpi.val}
                          </p>
                        </div>
                        <Icon className="h-5 w-5 text-blue-700 shrink-0" />
                      </div>
                    );
                  })}
                </div>

                {projects.length === 0 ? (
                  <div className={`${UI.surfaceCard} p-8 text-center`}>
                    <p className="text-sm font-semibold text-navy-900">No Active Delivery Projects Yet</p>
                    <p className={`mt-1 ${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)]`}>
                      Submit a service request and accept a quotation to begin live milestone tracking.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h2 className="font-display text-base font-bold text-navy-900">Active Project Tracking</h2>
                    {projects.map((p) => (
                      <div key={p.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs text-[var(--color-ink-muted)]">{p.referenceNumber}</p>
                            <h3 className="font-display text-lg font-bold text-navy-900">{p.title.en}</h3>
                          </div>
                          <span className={`${TYPOGRAPHY.scale.monoMetric} text-sm text-blue-700`}>
                            {p.progressPercent}% Complete
                          </span>
                        </div>
                        <ProjectStepper status={p.status} />
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                    <div className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
                      <CalendarClock className="h-4 w-4 text-blue-700" /> Scheduled Consultations
                    </div>
                    {consultations.length === 0 ? (
                      <p className={TYPOGRAPHY.scale.body}>No consultations booked under your account email.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 text-sm">
                        {consultations.map((c) => (
                          <div key={c.id} className="py-2.5">
                            <p className="font-mono text-xs text-blue-700">{c.referenceNumber} · {c.status}</p>
                            <p className="font-semibold text-navy-900">{c.topic}</p>
                            <p className={TYPOGRAPHY.scale.meta}>{c.preferredDate} ({c.timezone}) · {c.meetingMode}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
                    <h2 className="font-display text-base font-bold text-navy-900">Recent Account Activity</h2>
                    {recentActivity.length === 0 ? (
                      <p className={TYPOGRAPHY.scale.body}>Activity events will appear as requests and milestones progress.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 text-sm">
                        {recentActivity.slice(0, 6).map((act) => (
                          <div key={act.id} className="py-2.5 flex items-center justify-between gap-2">
                            <span className="text-slate-700 truncate">{act.summary}</span>
                            <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                              {new Date(act.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === 'requests' && (
              <div className={`${UI.surfaceCard} overflow-hidden`}>
                <div className="border-b border-[var(--color-border)] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-base font-bold text-navy-900">My Service Requests</h2>
                  <button
                    type="button"
                    onClick={() => navigate('/quote')}
                    className="min-h-[36px] text-xs font-semibold text-blue-700 hover:underline"
                  >
                    + Submit Request
                  </button>
                </div>
                {requests.length === 0 ? (
                  <div className={`p-8 text-center ${TYPOGRAPHY.scale.body}`}>
                    No service requests submitted under your email yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs font-semibold text-[var(--color-ink-muted)]">
                        <tr>
                          <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Reference</th>
                          <th className="px-4 sm:px-5 py-3">Title</th>
                          <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Service</th>
                          <th className="px-4 sm:px-5 py-3 whitespace-nowrap">Status</th>
                          <th className="px-4 sm:px-5 py-3 text-right whitespace-nowrap">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {requests.map((r) => (
                          <tr key={r.id} className="hover:bg-[var(--color-surface-muted)]">
                            <td className={`px-4 sm:px-5 py-3 ${TYPOGRAPHY.scale.monoRef} text-blue-700 whitespace-nowrap`}>{r.referenceNumber}</td>
                            <td className="px-4 sm:px-5 py-3 font-medium text-navy-900 min-w-[180px]">{r.title}</td>
                            <td className="px-4 sm:px-5 py-3 text-xs text-[var(--color-ink-secondary)] whitespace-nowrap">{r.serviceSlug}</td>
                            <td className="px-4 sm:px-5 py-3 text-xs font-semibold text-slate-700 whitespace-nowrap">{r.status.replace(/_/g, ' ')}</td>
                            <td className="px-4 sm:px-5 py-3 text-right whitespace-nowrap">
                              {['SUBMITTED', 'UNDER_REVIEW', 'QUOTATION_SENT'].includes(r.status) && (
                                <button
                                  type="button"
                                  disabled={busyAction === `cancel-${r.id}`}
                                  onClick={() => cancelRequest(r.id)}
                                  className="min-h-[36px] px-2 text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                                >
                                  {busyAction === `cancel-${r.id}` ? 'Cancelling...' : 'Cancel Request'}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'quotations' && (
              <div className="space-y-4">
                {quotations.length === 0 ? (
                  <div className={`${UI.surfaceCard} p-10 text-center ${TYPOGRAPHY.scale.body}`}>
                    No quotations received yet.
                  </div>
                ) : (
                  quotations.map((q) => (
                    <div key={q.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                        <div>
                          <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                            {q.referenceNumber} · Status: {q.status.replace(/_/g, ' ')}
                            {q.validUntil ? ` · Valid Until: ${q.validUntil}` : ''}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-bold text-navy-900">{q.title}</h3>
                          {q.acceptedAt && (
                            <p className="mt-1 text-xs font-semibold text-emerald-700">
                              Accepted on {new Date(q.acceptedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className={`${TYPOGRAPHY.scale.monoMetric} text-xl text-navy-900`}>
                            {q.currency} {q.totalAmount.toFixed(2)}
                          </p>
                          <button
                            type="button"
                            onClick={() => authorizedDownload(`/api/v1/client/quotations/${q.id}/document`, `${q.referenceNumber}.html`)}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                          >
                            <Download className="h-3.5 w-3.5" /> Download Quotation
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-xs text-[var(--color-ink-muted)] border-b border-slate-100">
                              <th className="py-2 pr-4 text-left">Item</th>
                              <th className="py-2 px-3 text-right whitespace-nowrap">Qty</th>
                              <th className="py-2 px-3 text-right whitespace-nowrap">Unit Price</th>
                              <th className="py-2 pl-3 text-right whitespace-nowrap">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {q.items.map((it, idx) => (
                              <tr key={idx}>
                                <td className="py-2.5 pr-4 text-slate-800 min-w-[180px]">{it.description}</td>
                                <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">{it.quantity}</td>
                                <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">{it.unitPrice.toFixed(2)}</td>
                                <td className="py-2.5 pl-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">{it.lineTotal.toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {q.notes && (
                        <p className="text-xs text-[var(--color-ink-secondary)]">
                          <strong>Terms & Notes:</strong> {q.notes}
                        </p>
                      )}

                      {q.status === 'SENT' && (
                        <div className="space-y-3 pt-2 border-t border-slate-100">
                          <input
                            value={clarifyDrafts[q.id] || ''}
                            onChange={(e) => setClarifyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                            placeholder="Optional clarification note or revision request..."
                            className={UI.input}
                          />
                          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                            <button
                              type="button"
                              disabled={busyAction === `quote-${q.id}`}
                              onClick={() => respondQuotation(q.id, 'ACCEPTED')}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-control)] bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors disabled:opacity-60 whitespace-nowrap"
                            >
                              Accept Quotation & Start Project
                            </button>
                            <button
                              type="button"
                              disabled={busyAction === `quote-${q.id}`}
                              onClick={() => respondQuotation(q.id, 'REVISION_REQUESTED')}
                              className={`${UI.btnSecondaryLight} text-xs disabled:opacity-60`}
                            >
                              Request Clarification / Revision
                            </button>
                            <button
                              type="button"
                              disabled={busyAction === `quote-${q.id}`}
                              onClick={() => respondQuotation(q.id, 'REJECTED')}
                              className="min-h-[44px] rounded-[var(--radius-control)] border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              Decline Quotation
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'projects' && (
              <div className="space-y-5">
                {projects.length === 0 ? (
                  <div className={`${UI.surfaceCard} p-10 text-center ${TYPOGRAPHY.scale.body}`}>
                    No active projects found.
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
                              <div key={ms.id} className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-xs">
                                <p className="font-semibold text-navy-900">{ms.title}</p>
                                <p className="mt-1 text-[var(--color-ink-muted)]">
                                  {ms.status.replace(/_/g, ' ')}{ms.dueDate ? ` · Due ${ms.dueDate}` : ''}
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
                                onClick={() => authorizedDownload(`/api/v1/client/documents/${p.id}/${f.id}/download`, f.name)}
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
                              {m.senderName} ({m.senderRole}) · {new Date(m.createdAt).toLocaleString()}
                            </p>
                            <p className="mt-1 text-slate-800 break-words">{m.body}</p>
                          </div>
                        ))}
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={projectMsgDrafts[p.id] || ''}
                            onChange={(e) => setProjectMsgDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                            placeholder="Send a project message or feedback..."
                            className={`${UI.input} flex-1`}
                          />
                          <button
                            type="button"
                            disabled={busyAction === `pmsg-${p.id}`}
                            onClick={() => sendProjectMessage(p.id)}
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
            )}

            {tab === 'documents' && (
              <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                <h2 className="font-display text-base font-bold text-navy-900">Proposals, Quotations & Technical Deliverables</h2>
                {documents.length === 0 ? (
                  <p className={TYPOGRAPHY.scale.body}>Authorized project documents and quotations will appear here.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {documents.map((doc) => (
                      <div key={doc.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className={TYPOGRAPHY.scale.meta}>
                            {doc.referenceNumber} · {doc.category} · {doc.projectTitle}
                          </p>
                          <p className="font-semibold text-navy-900 truncate">{doc.name}</p>
                          <p className="text-xs text-[var(--color-ink-secondary)]">{doc.summary}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            doc.quotationId
                              ? authorizedDownload(`/api/v1/client/quotations/${doc.quotationId}/document`, doc.name)
                              : authorizedDownload(`/api/v1/client/documents/${doc.projectId}/${doc.id}/download`, doc.name)
                          }
                          className={`${UI.btnSecondaryLight} min-h-[40px] px-3 py-1.5 text-xs shrink-0`}
                        >
                          <Download className="h-3.5 w-3.5" /> Download
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'support' && (
              <div className="grid gap-6 lg:gap-8 lg:grid-cols-12">
                <form onSubmit={createTicket} className={`lg:col-span-5 ${UI.surfaceCard} ${SPACING.cardPad} space-y-4 h-fit`}>
                  <h2 className="font-display text-base font-bold text-navy-900">Open Support Ticket</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={UI.labelCompact}>Category</label>
                      <select value={ticketCategory} onChange={(e) => setTicketCategory(e.target.value as any)} className={UI.select}>
                        <option value="TECHNICAL_ISSUE">Technical Issue</option>
                        <option value="GENERAL">General</option>
                        <option value="BILLING_QUOTATION">Billing & Quotation</option>
                        <option value="SECURITY_INCIDENT">Security Incident</option>
                        <option value="FEATURE_REQUEST">Feature Request</option>
                      </select>
                    </div>
                    <div>
                      <label className={UI.labelCompact}>Priority</label>
                      <select value={ticketPriority} onChange={(e) => setTicketPriority(e.target.value as any)} className={UI.select}>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={UI.labelCompact}>Subject *</label>
                    <input required minLength={4} value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} className={UI.input} />
                  </div>
                  <div>
                    <label className={UI.labelCompact}>Description *</label>
                    <textarea required minLength={10} rows={4} value={ticketMessage} onChange={(e) => setTicketMessage(e.target.value)} className={UI.textarea} />
                  </div>
                  <button type="submit" disabled={busyAction === 'create-ticket'} className={`${UI.btnPrimary} w-full`}>
                    {busyAction === 'create-ticket' ? 'Submitting...' : 'Submit Ticket'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  {tickets.length === 0 ? (
                    <div className={`${UI.surfaceCard} p-8 text-center ${TYPOGRAPHY.scale.body}`}>
                      No support tickets opened yet.
                    </div>
                  ) : (
                    tickets.map((t) => (
                      <div key={t.id} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                          <div>
                            <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                              {t.referenceNumber} · {t.category.replace(/_/g, ' ')} · {t.priority}
                            </p>
                            <h3 className="font-display font-bold text-navy-900">{t.subject}</h3>
                          </div>
                          <span className="text-xs font-semibold text-blue-700">{t.status.replace(/_/g, ' ')}</span>
                        </div>

                        <div className="space-y-3">
                          {t.messages.map((m) => (
                            <div key={m.id} className="rounded-[var(--radius-control)] bg-[var(--color-surface-muted)] p-3 text-sm">
                              <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>
                                {m.senderName} ({m.senderRole}) · {new Date(m.createdAt).toLocaleString()}
                              </p>
                              <p className="mt-1 text-slate-800 break-words">{m.body}</p>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={replyDrafts[t.id] || ''}
                            onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))}
                            placeholder="Write a reply..."
                            className={`${UI.input} flex-1`}
                          />
                          <button
                            type="button"
                            disabled={busyAction === `reply-${t.id}`}
                            onClick={() => sendTicketReply(t.id)}
                            className={`${UI.btnNavy} px-4 py-2 text-xs`}
                          >
                            <Send className="h-3.5 w-3.5" /> {busyAction === `reply-${t.id}` ? 'Sending...' : 'Reply'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === 'notifications' && (
              <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 font-display font-bold text-navy-900">
                    <Bell className="h-4 w-4 text-blue-700" /> Portal Notifications
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markNotificationsRead}
                      disabled={busyAction === 'read-notif'}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Mark All Read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className={TYPOGRAPHY.scale.body}>No notifications yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {notifications.map((n) => (
                      <div key={n.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                        <div>
                          <p className="font-semibold text-navy-900">
                            {n.title} {!n.isRead && <span className="ml-2 text-xs text-blue-700">(Unread)</span>}
                          </p>
                          <p className="text-[var(--color-ink-secondary)]">{n.message}</p>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
                          {new Date(n.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form onSubmit={saveProfile} className={`max-w-lg ${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
                <div className="flex items-center gap-2 text-navy-900 font-display font-bold">
                  <User className="h-5 w-5 text-blue-700" /> Account & Security Settings
                </div>
                {profSaved && (
                  <p className="text-xs font-semibold text-emerald-700">Profile and security preferences saved.</p>
                )}
                <div>
                  <label className={UI.labelCompact}>Full Name *</label>
                  <input required value={profName} onChange={(e) => setProfName(e.target.value)} className={UI.input} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={UI.labelCompact}>Country</label>
                    <select value={profCountry} onChange={(e) => setProfCountry(e.target.value)} className={UI.select}>
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={UI.labelCompact}>Phone</label>
                    <input value={profPhone} onChange={(e) => setProfPhone(e.target.value)} className={UI.input} />
                  </div>
                </div>
                <div>
                  <label className={UI.labelCompact}>Organization</label>
                  <input value={profOrg} onChange={(e) => setProfOrg(e.target.value)} className={UI.input} />
                </div>

                <div className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                    <Shield className="h-4 w-4 text-blue-700" /> Security Status
                  </div>
                  <p className={TYPOGRAPHY.scale.meta}>
                    Email Verification: {emailVerified ? 'Verified' : 'Pending'} · MFA Protection: {mfaEnabled ? 'Enabled' : 'Disabled'}
                  </p>
                  <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={profMfa}
                      onChange={(e) => setProfMfa(e.target.checked)}
                      className="h-4 w-4 shrink-0"
                    />
                    <span>Enable multi-factor verification preference on this account</span>
                  </label>
                </div>

                <button type="submit" disabled={busyAction === 'save-profile'} className={`${UI.btnPrimary} w-full sm:w-auto px-5 py-2.5`}>
                  {busyAction === 'save-profile' ? 'Saving...' : 'Save Profile & Settings'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
