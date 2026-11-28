import { useEffect, useState } from 'react';
import { KeyRound, Loader2, Lock, MailCheck, ShieldCheck, UserPlus } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { COUNTRIES } from '../lib/countries';
import { SeoHead } from '../lib/seo';
import { useAuth, type AuthUser } from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';

type AuthMode = 'client' | 'register' | 'admin' | 'forgot-password' | 'reset-password' | 'verify-email';

export function AuthPage({ defaultMode = 'client' }: { defaultMode?: AuthMode }) {
  const { token, isStaff, setSession } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<AuthMode>(defaultMode);
  const [adminStatus, setAdminStatus] = useState<{
    claimed: boolean;
    envPasscodeActive: boolean;
    claimedEmailHint?: string;
  } | null>(null);
  const [adminStatusError, setAdminStatusError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Ethiopia');
  const [phone, setPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [password, setPassword] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [actionToken, setActionToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [issuedTokenHint, setIssuedTokenHint] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTab(defaultMode);
    setError(null);
    setInfoMessage(null);
  }, [defaultMode]);

  useEffect(() => {
    const qToken = searchParams.get('token');
    if (qToken) setActionToken(qToken);
  }, [searchParams]);

  useEffect(() => {
    if (token && tab !== 'verify-email' && tab !== 'reset-password') {
      navigate(isStaff ? '/admin' : '/client', { replace: true });
    }
  }, [token, isStaff, navigate, tab]);

  useEffect(() => {
    apiRequest<{ claimed: boolean; envPasscodeActive: boolean; claimedEmailHint?: string }>(
      '/api/v1/auth/admin-status'
    )
      .then((res) => {
        setAdminStatus(res);
        setAdminStatusError(null);
      })
      .catch((err: any) => {
        setAdminStatusError(err?.message || 'Unable to verify administrator configuration status.');
      });
  }, []);

  async function handleClientLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      setSession(res.token, res.user);
      navigate(res.user.roles.some((r) => r !== 'CLIENT') ? '/admin' : '/client');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleClientRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{
        token: string;
        verificationToken?: string;
        user: AuthUser;
      }>('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          country,
          phone: phone.trim() || undefined,
          organizationName: organizationName.trim() || undefined,
          password,
          consentAccepted,
        }),
      });
      setSession(res.token, res.user);
      if (res.verificationToken) {
        setActionToken(res.verificationToken);
        setIssuedTokenHint(res.verificationToken);
        setInfoMessage('Account created. You can verify your email immediately or proceed to your Client Portal.');
        setTab('verify-email');
      } else {
        navigate('/client');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!adminStatus) {
      setError('Verifying administrator setup status. Please try again in a moment.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const shouldClaim = !adminStatus.claimed && !adminStatus.envPasscodeActive;
      const endpoint = shouldClaim ? '/api/v1/auth/admin-claim' : '/api/v1/auth/admin-login';
      const body = shouldClaim
        ? { fullName: fullName.trim(), email: email.trim(), password }
        : { email: email.trim() || undefined, password };

      const res = await apiRequest<{ token: string; user: AuthUser }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setSession(res.token, res.user);
      navigate('/admin');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfoMessage(null);
    try {
      const res = await apiRequest<{ message: string; resetToken?: string }>('/api/v1/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });
      setInfoMessage(res.message);
      if (res.resetToken) {
        setIssuedTokenHint(res.resetToken);
        setActionToken(res.resetToken);
        setTab('reset-password');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiRequest('/api/v1/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: actionToken.trim(), newPassword }),
      });
      setInfoMessage('Password updated successfully. You may now sign in with your new password.');
      setNewPassword('');
      setIssuedTokenHint(null);
      setTab('client');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmail(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiRequest('/api/v1/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: actionToken.trim() }),
      });
      setInfoMessage('Email verified successfully.');
      setIssuedTokenHint(null);
      if (token) {
        navigate('/client');
      } else {
        setTab('client');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isFirstRunClaim =
    tab === 'admin' && adminStatus && !adminStatus.claimed && !adminStatus.envPasscodeActive;

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-[var(--color-surface-muted)] flex items-center justify-center px-4 py-10 sm:py-12">
      <SeoHead
        title="Portal & Account Access"
        description="Sign in or register for the AFRINOVERA Technologies Client Portal or Administration Console."
        path="/login"
      />
      <div className={`w-full max-w-md ${UI.surfaceCard} ${SPACING.cardPadLg} shadow-sm`}>
        <div className="mb-6">
          <p className={TYPOGRAPHY.scale.eyebrowLight}>Account Access</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-navy-900">
            {tab === 'client'
              ? 'Client Portal Sign In'
              : tab === 'register'
              ? 'Create Client Account'
              : tab === 'forgot-password'
              ? 'Recover Password'
              : tab === 'reset-password'
              ? 'Set New Password'
              : tab === 'verify-email'
              ? 'Verify Email Address'
              : isFirstRunClaim
              ? 'Set Up Administrator Account'
              : 'Administrator Sign In'}
          </h1>
          <p className={`mt-1.5 ${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)]`}>
            {tab === 'client'
              ? 'Access your service requests, quotations, project milestones, and support messages.'
              : tab === 'register'
              ? 'Register to track your quotations, project progress, and technical documents in one place.'
              : tab === 'forgot-password'
              ? 'Request a secure reset token to recover access to your account.'
              : tab === 'reset-password'
              ? 'Confirm your reset token and choose a strong new password.'
              : tab === 'verify-email'
              ? 'Confirm your email address to complete your AFRINOVERA portal setup.'
              : isFirstRunClaim
              ? 'Initialize your organization administrator account for the AFRINOVERA console.'
              : 'Sign in with your authorized staff or administrator credentials.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mb-6 grid grid-cols-3 gap-1 rounded-[var(--radius-control)] bg-[var(--color-surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('client');
              setError(null);
            }}
            className={`${UI.tabButtonBase} min-h-[40px] ${
              tab === 'client' ? UI.tabActive : UI.tabInactive
            }`}
          >
            Client Login
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`${UI.tabButtonBase} min-h-[40px] ${
              tab === 'register' ? UI.tabActive : UI.tabInactive
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('admin');
              setError(null);
            }}
            className={`${UI.tabButtonBase} min-h-[40px] ${
              tab === 'admin' ? UI.tabActive : UI.tabInactive
            }`}
          >
            Admin
          </button>
        </div>

        {error && <div className={`mb-5 ${UI.alertError}`}>{error}</div>}
        {infoMessage && <div className={`mb-5 ${UI.alertSuccess}`}>{infoMessage}</div>}

        {tab === 'client' && (
          <form onSubmit={handleClientLogin} className="space-y-4">
            <div>
              <label className={UI.label}>Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={UI.input} />
            </div>
            <div>
              <label className={UI.label}>Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={UI.input} />
            </div>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setTab('forgot-password');
                  setError(null);
                  setInfoMessage(null);
                }}
                className="font-semibold text-blue-700 hover:underline"
              >
                Forgot password?
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('verify-email');
                  setError(null);
                  setInfoMessage(null);
                }}
                className="font-semibold text-slate-600 hover:text-navy-900"
              >
                Verify email
              </button>
            </div>
            <button type="submit" disabled={loading} className={`${UI.btnPrimary} w-full`}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Sign In to Portal
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleClientRegister} className="space-y-4">
            <div>
              <label className={UI.label}>Full Name *</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={UI.input} />
            </div>
            <div>
              <label className={UI.label}>Email *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={UI.input} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={UI.label}>Country</label>
                <select value={country} onChange={(e) => setCountry(e.target.value)} className={UI.select}>
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={UI.label}>Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className={UI.input} />
              </div>
            </div>
            <div>
              <label className={UI.label}>Organization</label>
              <input value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} className={UI.input} />
            </div>
            <div>
              <label className={UI.label}>Password (min 8 chars) *</label>
              <input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={UI.input} />
            </div>
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span>I agree to AFRINOVERA processing my portal registration under the Privacy Policy.</span>
            </label>
            <button type="submit" disabled={loading} className={`${UI.btnPrimary} w-full`}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              Create Client Account
            </button>
          </form>
        )}

        {tab === 'forgot-password' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <p className={TYPOGRAPHY.scale.body}>
              Enter your registered email address to request a password reset token.
            </p>
            <div>
              <label className={UI.label}>Email *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={UI.input} />
            </div>
            <button type="submit" disabled={loading} className={`${UI.btnPrimary} w-full`}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Issue Reset Token
            </button>
            <button type="button" onClick={() => setTab('client')} className="w-full text-center text-xs font-semibold text-slate-600 hover:text-navy-900">
              Back to Sign In
            </button>
          </form>
        )}

        {tab === 'reset-password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {issuedTokenHint && (
              <div className="rounded-[var(--radius-control)] border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900 break-all">
                Local Preview Reset Token (direct email delivery will be connected in a later update):{' '}
                <span className="font-mono font-semibold">{issuedTokenHint}</span>
              </div>
            )}
            <div>
              <label className={UI.label}>Reset Token *</label>
              <input required value={actionToken} onChange={(e) => setActionToken(e.target.value)} className={`${UI.input} font-mono`} />
            </div>
            <div>
              <label className={UI.label}>New Password (min 8 chars) *</label>
              <input required minLength={8} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={UI.input} />
            </div>
            <button type="submit" disabled={loading} className={`${UI.btnPrimary} w-full`}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Update Password
            </button>
          </form>
        )}

        {tab === 'verify-email' && (
          <form onSubmit={handleVerifyEmail} className="space-y-4">
            {issuedTokenHint && (
              <div className="rounded-[var(--radius-control)] border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900 break-all">
                Local Preview Verification Token (direct email delivery will be connected in a later update):{' '}
                <span className="font-mono font-semibold">{issuedTokenHint}</span>
              </div>
            )}
            <div>
              <label className={UI.label}>Verification Token *</label>
              <input required value={actionToken} onChange={(e) => setActionToken(e.target.value)} className={`${UI.input} font-mono`} />
            </div>
            <button type="submit" disabled={loading} className={`${UI.btnPrimary} w-full`}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MailCheck className="h-4 w-4" />}
              Confirm Email Verification
            </button>
            {token && (
              <button type="button" onClick={() => navigate('/client')} className="w-full text-center text-xs font-semibold text-blue-700 hover:underline">
                Continue to Client Portal →
              </button>
            )}
          </form>
        )}

        {tab === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            {adminStatusError && (
              <div className={UI.alertError}>{adminStatusError}</div>
            )}
            {isFirstRunClaim ? (
              <div className="rounded-[var(--radius-control)] border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-900 leading-relaxed">
                <strong>First-Run Setup:</strong> No administrator password is set yet. Claim your Super Administrator credentials below to manage quotations, projects, clients, and CMS content.
              </div>
            ) : (
              adminStatus?.claimedEmailHint && (
                <p className={TYPOGRAPHY.scale.meta}>
                  Registered Admin: <span className="font-mono break-all">{adminStatus.claimedEmailHint}</span>
                </p>
              )
            )}

            {isFirstRunClaim && (
              <div>
                <label className={UI.label}>Administrator Name *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g., Nuur Tech" className={UI.input} />
              </div>
            )}

            {!adminStatus?.envPasscodeActive && (
              <div>
                <label className={UI.label}>Staff / Administrator Email *</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@afrinovera.com" className={UI.input} />
              </div>
            )}

            <div>
              <label className={UI.label}>
                {adminStatus?.envPasscodeActive ? 'Administrator Passcode *' : 'Password (min 8 chars) *'}
              </label>
              <input
                required
                minLength={adminStatus?.envPasscodeActive ? 1 : 8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={UI.input}
              />
            </div>

            <button type="submit" disabled={loading || !adminStatus} className={`${UI.btnNavy} w-full`}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {!adminStatus
                ? 'Checking Admin Setup...'
                : isFirstRunClaim
                ? 'Claim & Open Admin Console'
                : 'Sign In to Admin Console'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
