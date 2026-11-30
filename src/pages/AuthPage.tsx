import { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, MailCheck, ShieldCheck, UserPlus } from 'lucide-react';
import type { Locale } from '../types';
import { t } from '../i18n/translations';
import { apiRequest } from '../lib/api';
import { COUNTRIES } from '../lib/countries';
import { SeoHead } from '../lib/seo';
import { useAuth, type AuthUser } from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Alert, Button, FormField, SelectField, TextInput } from '../components/ui';

type AuthMode = 'client' | 'register' | 'admin' | 'forgot-password' | 'reset-password' | 'verify-email';

function PasswordInput({
  id,
  value,
  onChange,
  minLength,
  required = true,
  placeholder,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  minLength?: number;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <TextInput
        id={id}
        required={required}
        minLength={minLength}
        type={visible ? 'text' : 'password'}
        dir="ltr"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="pe-11"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute end-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-navy-900"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function AuthPage({
  defaultMode = 'client',
  locale = 'en',
}: {
  defaultMode?: AuthMode;
  locale?: Locale;
}) {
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
          <p className={TYPOGRAPHY.scale.eyebrowLight}>{t(locale, 'auth.portalTitle')}</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-navy-900">
            {tab === 'client'
              ? t(locale, 'auth.clientLogin')
              : tab === 'register'
              ? t(locale, 'auth.register')
              : tab === 'forgot-password'
              ? 'Recover Password'
              : tab === 'reset-password'
              ? 'Set New Password'
              : tab === 'verify-email'
              ? 'Verify Email Address'
              : isFirstRunClaim
              ? 'Set Up Administrator Account'
              : t(locale, 'auth.adminLogin')}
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
            {t(locale, 'auth.clientLogin')}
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
            {t(locale, 'auth.register')}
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
            {t(locale, 'auth.adminLogin')}
          </button>
        </div>

        {error && <Alert className="mb-5">{error}</Alert>}
        {infoMessage && <Alert variant="success" className="mb-5">{infoMessage}</Alert>}

        {tab === 'client' && (
          <form onSubmit={handleClientLogin} className="space-y-4">
            <FormField label="Email Address" required>
              {(id) => (
                <TextInput
                  id={id}
                  required
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
            </FormField>
            <FormField label="Password" required>
              {(id) => (
                <PasswordInput
                  id={id}
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                />
              )}
            </FormField>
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
            <Button type="submit" loading={loading} fullWidth>
              <Lock className="h-4 w-4" />
              {t(locale, 'auth.clientLogin')}
            </Button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleClientRegister} className="space-y-4">
            <FormField label="Full Name" required>
              {(id) => (
                <TextInput
                  id={id}
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              )}
            </FormField>
            <FormField label="Email Address" required>
              {(id) => (
                <TextInput
                  id={id}
                  required
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
            </FormField>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Country">
                {(id) => (
                  <SelectField id={id} value={country} onChange={(e) => setCountry(e.target.value)}>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name}>{c.name}</option>
                    ))}
                  </SelectField>
                )}
              </FormField>
              <FormField label="Phone">
                {(id) => (
                  <TextInput
                    id={id}
                    type="tel"
                    dir="ltr"
                    autoComplete="tel"
                    placeholder="Phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                )}
              </FormField>
            </div>
            <FormField label="Organization (Optional)">
              {(id) => (
                <TextInput
                  id={id}
                  autoComplete="organization"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                />
              )}
            </FormField>
            <FormField label="Password (min 8 characters)" required>
              {(id) => (
                <PasswordInput
                  id={id}
                  minLength={8}
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                />
              )}
            </FormField>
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
            <Button type="submit" loading={loading} fullWidth>
              <UserPlus className="h-4 w-4" />
              {t(locale, 'auth.register')}
            </Button>
          </form>
        )}

        {tab === 'forgot-password' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <p className={TYPOGRAPHY.scale.body}>
              Enter your registered email address to request a password reset token.
            </p>
            <FormField label="Email Address" required>
              {(id) => (
                <TextInput
                  id={id}
                  required
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
            </FormField>
            <Button type="submit" loading={loading} fullWidth>
              <KeyRound className="h-4 w-4" />
              Issue Reset Token
            </Button>
            <button
              type="button"
              onClick={() => setTab('client')}
              className="w-full text-center text-xs font-semibold text-slate-600 hover:text-navy-900"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {tab === 'reset-password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {issuedTokenHint && (
              <Alert variant="info" className="text-xs break-all">
                Password reset token issued for this session:{' '}
                <span dir="ltr" className="font-mono font-semibold">{issuedTokenHint}</span>
              </Alert>
            )}
            <FormField label="Reset Token" required>
              {(id) => (
                <TextInput
                  id={id}
                  required
                  dir="ltr"
                  value={actionToken}
                  onChange={(e) => setActionToken(e.target.value)}
                  className="font-mono"
                />
              )}
            </FormField>
            <FormField label="New Password (min 8 characters)" required>
              {(id) => (
                <PasswordInput
                  id={id}
                  minLength={8}
                  value={newPassword}
                  onChange={setNewPassword}
                  autoComplete="new-password"
                />
              )}
            </FormField>
            <Button type="submit" loading={loading} fullWidth>
              <KeyRound className="h-4 w-4" />
              Update Password
            </Button>
          </form>
        )}

        {tab === 'verify-email' && (
          <form onSubmit={handleVerifyEmail} className="space-y-4">
            {issuedTokenHint && (
              <Alert variant="info" className="text-xs break-all">
                Verification token issued for this session:{' '}
                <span dir="ltr" className="font-mono font-semibold">{issuedTokenHint}</span>
              </Alert>
            )}
            <FormField label="Verification Token" required>
              {(id) => (
                <TextInput
                  id={id}
                  required
                  dir="ltr"
                  value={actionToken}
                  onChange={(e) => setActionToken(e.target.value)}
                  className="font-mono"
                />
              )}
            </FormField>
            <Button type="submit" loading={loading} fullWidth>
              <MailCheck className="h-4 w-4" />
              Confirm Email Verification
            </Button>
            {token && (
              <button
                type="button"
                onClick={() => navigate('/client')}
                className="w-full inline-flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-blue-700 hover:underline"
              >
                <span>{t(locale, 'nav.portal')}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>
            )}
          </form>
        )}

        {tab === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            {adminStatusError && <Alert>{adminStatusError}</Alert>}
            {isFirstRunClaim ? (
              <Alert variant="info" className="text-xs leading-relaxed">
                <strong>First-Run Setup:</strong> No administrator password is set yet. Claim your Super Administrator credentials below to manage quotations, projects, clients, and CMS content.
              </Alert>
            ) : (
              adminStatus?.claimedEmailHint && (
                <p className={TYPOGRAPHY.scale.meta}>
                  Registered Admin: <span dir="ltr" className="font-mono break-all">{adminStatus.claimedEmailHint}</span>
                </p>
              )
            )}

            {isFirstRunClaim && (
              <FormField label="Administrator Name" required>
                {(id) => (
                  <TextInput
                    id={id}
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                  />
                )}
              </FormField>
            )}

            {!adminStatus?.envPasscodeActive && (
              <FormField label="Staff / Administrator Email" required>
                {(id) => (
                  <TextInput
                    id={id}
                    required
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@afrinovera.com"
                  />
                )}
              </FormField>
            )}

            <FormField label={adminStatus?.envPasscodeActive ? 'Administrator Passcode' : 'Password (min 8 characters)'} required>
              {(id) => (
                <PasswordInput
                  id={id}
                  minLength={adminStatus?.envPasscodeActive ? 1 : 8}
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                />
              )}
            </FormField>

            <Button type="submit" variant="navy" loading={loading} disabled={!adminStatus} fullWidth>
              <ShieldCheck className="h-4 w-4" />
              {!adminStatus
                ? 'Checking Admin Setup...'
                : isFirstRunClaim
                ? 'Claim & Open Admin Console'
                : 'Sign In to Admin Console'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
