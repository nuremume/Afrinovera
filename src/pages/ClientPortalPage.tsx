import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { MailCheck, Plus, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Locale, ServiceItem, SupportTicketItem } from '../types';
import { t } from '../i18n/translations';
import { apiRequest } from '../lib/api';
import type { ClientDashboardData, ClientDocumentItem, ClientPortalTab } from '../lib/clientPortalTypes';
import { formatEnumLabel, getErrorMessage } from '../lib/format';
import { SeoHead } from '../lib/seo';
import { useAuth, type AuthUser } from '../context/AuthContext';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { DismissibleNotice } from '../components/ui/DismissibleNotice';
import { ClientOverviewTab } from '../components/client/ClientOverviewTab';
import { ClientRequestsTab } from '../components/client/ClientRequestsTab';
import { ClientQuotationsTab } from '../components/client/ClientQuotationsTab';
import { ClientProjectsTab } from '../components/client/ClientProjectsTab';
import { ClientDocumentsTab } from '../components/client/ClientDocumentsTab';
import { ClientSupportTab } from '../components/client/ClientSupportTab';
import { ClientNotificationsTab } from '../components/client/ClientNotificationsTab';
import { ClientProfileTab } from '../components/client/ClientProfileTab';

export function ClientPortalPage({
  locale = 'en',
  services = [],
}: {
  locale?: Locale;
  services?: ServiceItem[];
}) {
  const { token, user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ClientPortalTab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [emailVerified, setEmailVerified] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [verifyTokenInput, setVerifyTokenInput] = useState('');
  const [verifyTokenHint, setVerifyTokenHint] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<ClientDashboardData>({
    emailVerified: true,
    mfaEnabled: false,
    requests: [],
    quotations: [],
    projects: [],
    tickets: [],
    consultations: [],
    documents: [],
    notifications: [],
    recentActivity: [],
  });

  // Forms & Drafts
  const [clarifyDrafts, setClarifyDrafts] = useState<Record<string, string>>({});
  const [projectMsgDrafts, setProjectMsgDrafts] = useState<Record<string, string>>({});
  const [ticketCategory, setTicketCategory] = useState<SupportTicketItem['category']>('TECHNICAL_ISSUE');
  const [ticketPriority, setTicketPriority] = useState<SupportTicketItem['priority']>('MEDIUM');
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
      const data = await apiRequest<ClientDashboardData>('/api/v1/client/dashboard', { token });
      setEmailVerified(data.emailVerified);
      setMfaEnabled(data.mfaEnabled);
      setProfMfa(data.mfaEnabled);
      setDashboard({
        emailVerified: data.emailVerified,
        mfaEnabled: data.mfaEnabled,
        requests: data.requests,
        quotations: data.quotations,
        projects: data.projects,
        tickets: data.tickets,
        consultations: data.consultations || [],
        documents: data.documents || [],
        notifications: data.notifications || [],
        recentActivity: data.recentActivity || [],
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to load portal dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function flash(msg: string) {
    setNotice(msg);
  }

  async function authorizedDownload(path: string, filename: string) {
    if (!token) return;
    setError(null);
    try {
      const response = await fetch(path, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to download document.'));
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to issue verification token.'));
    } finally {
      setBusyAction(null);
    }
  }

  async function submitVerificationToken(e: FormEvent) {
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to verify email token.'));
    } finally {
      setBusyAction(null);
    }
  }

  async function cancelRequest(id: string) {
    setError(null);
    setBusyAction(`cancel-${id}`);
    try {
      await apiRequest(`/api/v1/client/requests/${id}/cancel`, { method: 'PATCH', token });
      flash('Service request cancelled.');
      await loadDashboard();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to cancel request.'));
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
      flash(`Quotation updated: ${formatEnumLabel(decision)}.`);
      await loadDashboard();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update quotation response.'));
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to send project message.'));
    } finally {
      setBusyAction(null);
    }
  }

  async function createTicket(e: FormEvent) {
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to create support ticket.'));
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
      flash('Ticket reply sent.');
      await loadDashboard();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to send reply.'));
    } finally {
      setBusyAction(null);
    }
  }

  async function markNotificationsRead() {
    setBusyAction('read-notif');
    try {
      await apiRequest('/api/v1/client/notifications/read', { method: 'PATCH', token });
      await loadDashboard();
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update notifications.'));
    } finally {
      setBusyAction(null);
    }
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusyAction('save-profile');
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/v1/client/profile', {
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
      flash('Profile preferences saved.');
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to save profile.'));
    } finally {
      setBusyAction(null);
    }
  }

  function toPrintableHtmlFilename(name: string) {
    const clean = name.replace(/\.[^.]+$/, '').trim() || 'AFRINOVERA-Deliverable';
    return `${clean}.html`;
  }

  function handleDownloadDocument(doc: ClientDocumentItem) {
    if (doc.quotationId) {
      void authorizedDownload(`/api/v1/client/quotations/${doc.quotationId}/document`, toPrintableHtmlFilename(doc.name));
    } else if (doc.projectId) {
      void authorizedDownload(
        `/api/v1/client/documents/${doc.projectId}/${doc.id}/download`,
        toPrintableHtmlFilename(doc.name)
      );
    }
  }

  const unreadCount = dashboard.notifications.filter((n) => !n.isRead).length;

  const navTabs: ReadonlyArray<{ id: ClientPortalTab; label: string }> = [
    { id: 'overview', label: t(locale, 'portal.overview') },
    { id: 'requests', label: t(locale, 'portal.requests') },
    { id: 'quotations', label: t(locale, 'portal.quotations') },
    { id: 'projects', label: t(locale, 'portal.projects') },
    { id: 'documents', label: t(locale, 'portal.files') },
    { id: 'support', label: t(locale, 'portal.tickets') },
    { id: 'notifications', label: unreadCount > 0 ? `${t(locale, 'portal.messages')} (${unreadCount})` : t(locale, 'portal.messages') },
    { id: 'profile', label: t(locale, 'portal.profile') },
  ];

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
              {t(locale, 'portal.title')} · <span dir="ltr" className="inline-block">{user?.email}</span> ·{' '}
              {emailVerified ? 'Verified Account' : 'Verification Pending'}
            </p>
            <h1 className="font-display text-xl font-bold text-navy-900 truncate">Welcome, {user?.fullName}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button type="button" onClick={() => navigate('/quote')} className={UI.btnPrimaryCompact}>
              <Plus className="h-3.5 w-3.5" /> {t(locale, 'nav.quote')}
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className={`${UI.btnSecondaryLight} min-h-[40px] px-3.5 py-2 text-xs`}
            >
              <LogOut className="h-3.5 w-3.5" /> {t(locale, 'common.signOut')}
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
                className={`${UI.tabButtonBase} ${tab === item.id ? UI.tabActive : UI.tabInactive}`}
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
                {busyAction === 'resend-verify' ? t(locale, 'common.loading') : 'Issue Verification Token'}
              </button>
            </div>
            {verifyTokenHint && (
              <p className="text-xs text-amber-900 font-mono break-all">
                Verification token issued for this session: <span dir="ltr">{verifyTokenHint}</span>
              </p>
            )}
            <form onSubmit={submitVerificationToken} className="flex flex-wrap gap-2">
              <input
                dir="ltr"
                value={verifyTokenInput}
                onChange={(e) => setVerifyTokenInput(e.target.value)}
                placeholder="Paste verification token..."
                className={`${UI.input} max-w-xs min-h-[38px] bg-white font-mono`}
              />
              <button type="submit" disabled={busyAction === 'confirm-verify'} className={UI.btnPrimaryCompact}>
                Verify Email
              </button>
            </form>
          </div>
        )}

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

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 rounded-[var(--radius-card)] bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <ClientOverviewTab
                locale={locale}
                requests={dashboard.requests}
                quotations={dashboard.quotations}
                projects={dashboard.projects}
                tickets={dashboard.tickets}
                consultations={dashboard.consultations}
                recentActivity={dashboard.recentActivity}
                onNavigate={(path) => navigate(path)}
              />
            )}

            {tab === 'requests' && (
              <ClientRequestsTab
                requests={dashboard.requests}
                services={services}
                locale={locale}
                busyAction={busyAction}
                onCancelRequest={cancelRequest}
                onNavigateQuote={() => navigate('/quote')}
              />
            )}

            {tab === 'quotations' && (
              <ClientQuotationsTab
                quotations={dashboard.quotations}
                locale={locale}
                clarifyDrafts={clarifyDrafts}
                busyAction={busyAction}
                onChangeClarifyDraft={(id, value) => setClarifyDrafts((prev) => ({ ...prev, [id]: value }))}
                onRespondQuotation={respondQuotation}
                onDownloadQuotation={(id, ref) => void authorizedDownload(`/api/v1/client/quotations/${id}/document`, `${ref}.html`)}
                onNavigateQuote={() => navigate('/quote')}
              />
            )}

            {tab === 'projects' && (
              <ClientProjectsTab
                projects={dashboard.projects}
                services={services}
                locale={locale}
                projectMsgDrafts={projectMsgDrafts}
                busyAction={busyAction}
                onChangeMessageDraft={(id, value) => setProjectMsgDrafts((prev) => ({ ...prev, [id]: value }))}
                onSendProjectMessage={sendProjectMessage}
                onDownloadFile={(projectId, fileId, filename) =>
                  void authorizedDownload(
                    `/api/v1/client/documents/${projectId}/${fileId}/download`,
                    toPrintableHtmlFilename(filename)
                  )
                }
                onViewRequests={() => setTab('requests')}
              />
            )}

            {tab === 'documents' && (
              <ClientDocumentsTab
                documents={dashboard.documents}
                locale={locale}
                onDownloadDocument={handleDownloadDocument}
              />
            )}

            {tab === 'support' && (
              <ClientSupportTab
                tickets={dashboard.tickets}
                locale={locale}
                ticketCategory={ticketCategory}
                ticketPriority={ticketPriority}
                ticketSubject={ticketSubject}
                ticketMessage={ticketMessage}
                replyDrafts={replyDrafts}
                busyAction={busyAction}
                onChangeCategory={setTicketCategory}
                onChangePriority={setTicketPriority}
                onChangeSubject={setTicketSubject}
                onChangeMessage={setTicketMessage}
                onChangeReplyDraft={(id, value) => setReplyDrafts((prev) => ({ ...prev, [id]: value }))}
                onCreateTicket={createTicket}
                onSendTicketReply={sendTicketReply}
              />
            )}

            {tab === 'notifications' && (
              <ClientNotificationsTab
                notifications={dashboard.notifications}
                unreadCount={unreadCount}
                busyAction={busyAction}
                onMarkAllRead={markNotificationsRead}
              />
            )}

            {tab === 'profile' && (
              <ClientProfileTab
                emailVerified={emailVerified}
                mfaEnabled={mfaEnabled}
                profName={profName}
                profPhone={profPhone}
                profCountry={profCountry}
                profOrg={profOrg}
                profMfa={profMfa}
                profSaved={profSaved}
                busyAction={busyAction}
                onChangeName={setProfName}
                onChangePhone={setProfPhone}
                onChangeCountry={setProfCountry}
                onChangeOrg={setProfOrg}
                onChangeMfa={setProfMfa}
                onSaveProfile={saveProfile}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
