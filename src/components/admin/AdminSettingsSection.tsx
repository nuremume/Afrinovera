import { type FormEvent, useEffect, useState } from 'react';
import { Search, Shield } from 'lucide-react';
import type { CompanySettings, DataSubjectRequestItem, Locale } from '../../types';
import { STAFF_ROLES, type AdminUserRow, type EmailLogItem, type StaffRole } from '../../lib/adminTypes';
import { formatEnumLabel } from '../../lib/format';
import { t } from '../../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';
import { StatusLabel } from '../ui/StatusLabel';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export interface SaveSettingsPayload {
  primaryEmail: string;
  supportEmail: string;
  quotesEmail: string;
  phone: string;
  officeAddress: string;
  showStatsOnHome: boolean;
}

export interface CreateStaffUserPayload {
  fullName: string;
  email: string;
  password: string;
  role: StaffRole;
  department?: string;
}

interface AdminSettingsSectionProps {
  settings: CompanySettings;
  clients: AdminUserRow[];
  dataSubjectRequests: DataSubjectRequestItem[];
  emailLogs: EmailLogItem[];
  locale?: Locale;
  onSaveSettings: (payload: SaveSettingsPayload) => Promise<boolean>;
  onCreateStaffUser: (payload: CreateStaffUserPayload) => Promise<boolean>;
  onUpdateUserAccount: (id: string, payload: { role?: string; status?: 'ACTIVE' | 'SUSPENDED' }) => void;
  onUpdatePrivacyRequest: (id: string, status: DataSubjectRequestItem['status']) => void;
}

export function AdminSettingsSection({
  settings,
  clients,
  dataSubjectRequests,
  emailLogs,
  locale = 'en',
  onSaveSettings,
  onCreateStaffUser,
  onUpdateUserAccount,
  onUpdatePrivacyRequest,
}: AdminSettingsSectionProps) {
  const [primaryEmail, setPrimaryEmail] = useState(settings.primaryEmail);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [quotesEmail, setQuotesEmail] = useState(settings.quotesEmail);
  const [phone, setPhone] = useState(settings.phone || '');
  const [officeAddress, setOfficeAddress] = useState(settings.officeAddress || '');
  const [showStatsOnHome, setShowStatsOnHome] = useState(settings.showStatsOnHome);

  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<StaffRole>('PROJECT_MANAGER');
  const [newUserDept, setNewUserDept] = useState('');

  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [suspendTarget, setSuspendTarget] = useState<AdminUserRow | null>(null);

  useEffect(() => {
    setPrimaryEmail(settings.primaryEmail);
    setSupportEmail(settings.supportEmail);
    setQuotesEmail(settings.quotesEmail);
    setPhone(settings.phone || '');
    setOfficeAddress(settings.officeAddress || '');
    setShowStatsOnHome(settings.showStatsOnHome);
  }, [settings]);

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    await onSaveSettings({
      primaryEmail,
      supportEmail,
      quotesEmail,
      phone,
      officeAddress,
      showStatsOnHome,
    });
  }

  async function handleCreateStaffUser(e: FormEvent) {
    e.preventDefault();
    const ok = await onCreateStaffUser({
      fullName: newUserName,
      email: newUserEmail,
      password: newUserPass,
      role: newUserRole,
      department: newUserDept || undefined,
    });
    if (ok) {
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPass('');
      setNewUserDept('');
    }
  }

  const uq = userSearch.trim().toLowerCase();
  const filteredUsers = clients.filter((u) => {
    const matchesRole = userRoleFilter === 'ALL' || u.roles.includes(userRoleFilter);
    const matchesStatus = userStatusFilter === 'ALL' || u.status === userStatusFilter;
    const matchesQuery =
      !uq ||
      `${u.fullName} ${u.email} ${u.organizationName || ''} ${u.department || ''}`.toLowerCase().includes(uq);
    return matchesRole && matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:gap-8 lg:grid-cols-2">
        <form onSubmit={handleSaveSettings} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
          <h2 className="font-display text-lg font-bold text-navy-900">Company & Visibility Settings</h2>
          <div>
            <label className={UI.labelCompact}>Primary Email</label>
            <input
              type="email"
              dir="ltr"
              value={primaryEmail}
              onChange={(e) => setPrimaryEmail(e.target.value)}
              className={UI.input}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={UI.labelCompact}>Support Email</label>
              <input
                type="email"
                dir="ltr"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className={UI.input}
              />
            </div>
            <div>
              <label className={UI.labelCompact}>Quotes Email</label>
              <input
                type="email"
                dir="ltr"
                value={quotesEmail}
                onChange={(e) => setQuotesEmail(e.target.value)}
                className={UI.input}
              />
            </div>
          </div>
          <div>
            <label className={UI.labelCompact}>Phone</label>
            <input
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Optional corporate phone number"
              className={UI.input}
            />
          </div>
          <div>
            <label className={UI.labelCompact}>Office Address</label>
            <input value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} className={UI.input} />
          </div>
          <label className="flex min-h-[40px] items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showStatsOnHome}
              onChange={(e) => setShowStatsOnHome(e.target.checked)}
              className="h-4 w-4 shrink-0"
            />
            Display Verified Metrics Band on Home Page
          </label>
          <button type="submit" className={`${UI.btnPrimary} w-full sm:w-auto px-5 py-2.5`}>
            Save Settings
          </button>
        </form>

        <form onSubmit={handleCreateStaffUser} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
          <div className="flex items-center gap-2 font-display font-bold text-navy-900">
            <Shield className="h-5 w-5 text-blue-700 shrink-0" /> Create Staff or Client User
          </div>
          <input
            required
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            placeholder="Full Name *"
            className={UI.input}
          />
          <input
            required
            type="email"
            dir="ltr"
            value={newUserEmail}
            onChange={(e) => setNewUserEmail(e.target.value)}
            placeholder="Email Address *"
            className={UI.input}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as StaffRole)}
              className={UI.select}
            >
              {STAFF_ROLES.map((r) => (
                <option key={r} value={r}>
                  {formatEnumLabel(r)}
                </option>
              ))}
            </select>
            <input
              value={newUserDept}
              onChange={(e) => setNewUserDept(e.target.value)}
              placeholder="Department (Optional)"
              className={UI.input}
            />
          </div>
          <input
            required
            minLength={8}
            type="password"
            dir="ltr"
            value={newUserPass}
            onChange={(e) => setNewUserPass(e.target.value)}
            placeholder="Temporary Password (min 8 chars) *"
            className={UI.input}
          />
          <button type="submit" className={UI.btnNavy}>
            Create User Account
          </button>
        </form>
      </div>

      {/* User Directory */}
      <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-navy-900">
            User Directory & Role Access ({filteredUsers.length}/{clients.length})
          </h3>
        </div>

        {clients.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t(locale, 'common.searchRecords')}
                className={`${UI.input} ps-9 min-h-[40px]`}
              />
            </div>
            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value)}
              className={`${UI.select} sm:w-48 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allCategories')}</option>
              {STAFF_ROLES.map((r) => (
                <option key={r} value={r}>
                  {formatEnumLabel(r)}
                </option>
              ))}
            </select>
            <select
              value={userStatusFilter}
              onChange={(e) => setUserStatusFilter(e.target.value)}
              className={`${UI.select} sm:w-40 min-h-[40px]`}
            >
              <option value="ALL">{t(locale, 'common.allStatuses')}</option>
              <option value="ACTIVE">{t(locale, 'status.ACTIVE')}</option>
              <option value="SUSPENDED">{t(locale, 'status.SUSPENDED')}</option>
            </select>
          </div>
        )}

        {clients.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>No registered client or staff accounts yet.</p>
        ) : filteredUsers.length === 0 ? (
          <p className={TYPOGRAPHY.scale.body}>{t(locale, 'common.noMatches')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs text-[var(--color-ink-muted)]">
                <tr>
                  <th className="px-3 py-2.5">Name & Email</th>
                  <th className="px-3 py-2.5">Role</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-end">{t(locale, 'common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-navy-900">{u.fullName}</p>
                      <p dir="ltr" className={`${TYPOGRAPHY.scale.meta} inline-block`}>{u.email}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <select
                        value={u.roles[0] || 'CLIENT'}
                        onChange={(e) => onUpdateUserAccount(u.id, { role: e.target.value })}
                        className="min-h-[36px] rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                      >
                        {STAFF_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {formatEnumLabel(r)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusLabel status={u.status} locale={locale} />
                    </td>
                    <td className="px-3 py-2.5 text-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (u.status === 'ACTIVE') {
                            setSuspendTarget(u);
                          } else {
                            onUpdateUserAccount(u.id, { status: 'ACTIVE' });
                          }
                        }}
                        className={`text-xs font-semibold hover:underline ${
                          u.status === 'ACTIVE' ? 'text-red-700' : 'text-blue-700'
                        }`}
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
            Data Privacy Requests ({dataSubjectRequests.length})
          </h3>
          {dataSubjectRequests.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No data subject privacy requests submitted.</p>
          ) : (
            dataSubjectRequests.map((dsr) => (
              <div key={dsr.id} className="border-b border-slate-100 pb-2.5 text-sm flex items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span dir="ltr" className="font-mono text-xs text-blue-700">
                      {dsr.referenceNumber}
                    </span>
                    <StatusLabel status={dsr.status} locale={locale} />
                    <span className={TYPOGRAPHY.scale.meta}>{formatEnumLabel(dsr.requestType)}</span>
                  </div>
                  <p className="font-semibold text-navy-900 mt-1">
                    {dsr.fullName} (<span dir="ltr">{dsr.email}</span>)
                  </p>
                </div>
                <select
                  value={dsr.status}
                  onChange={(e) =>
                    onUpdatePrivacyRequest(dsr.id, e.target.value as DataSubjectRequestItem['status'])
                  }
                  className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                >
                  <option value="RECEIVED">{t(locale, 'status.RECEIVED')}</option>
                  <option value="IN_REVIEW">{t(locale, 'status.IN_REVIEW')}</option>
                  <option value="COMPLETED">{t(locale, 'status.COMPLETED')}</option>
                </select>
              </div>
            ))
          )}
        </div>

        <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
          <h3 className="font-display text-base font-bold text-navy-900">
            Transactional Email Log ({emailLogs.length})
          </h3>
          {emailLogs.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No automated emails dispatched yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {emailLogs.slice(0, 10).map((eml) => (
                <div key={eml.id} className="border-b border-slate-100 pb-2 flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy-900 truncate">{eml.subject}</p>
                    <p className="text-[var(--color-ink-muted)] truncate">
                      To: <span dir="ltr">{eml.to}</span> ({eml.template})
                    </p>
                  </div>
                  <span dir="ltr" className="font-mono tabular-nums text-slate-400 shrink-0">
                    {new Date(eml.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        title={t(locale, 'admin.suspendUserTitle')}
        description={
          suspendTarget
            ? `${t(locale, 'admin.suspendUserDesc')} (${suspendTarget.fullName} — ${suspendTarget.email})`
            : ''
        }
        confirmLabel="Suspend"
        tone="warning"
        locale={locale}
        onConfirm={() => {
          if (suspendTarget) {
            onUpdateUserAccount(suspendTarget.id, { status: 'SUSPENDED' });
          }
          setSuspendTarget(null);
        }}
        onCancel={() => setSuspendTarget(null)}
      />
    </div>
  );
}
