import { type FormEvent, useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import type { CompanySettings, DataSubjectRequestItem } from '../../types';
import { STAFF_ROLES, type AdminUserRow, type EmailLogItem, type StaffRole } from '../../lib/adminTypes';
import { formatEnumLabel } from '../../lib/format';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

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

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:gap-8 lg:grid-cols-2">
        <form onSubmit={handleSaveSettings} className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
          <h2 className="font-display text-lg font-bold text-navy-900">Company & Visibility Settings</h2>
          <div>
            <label className={UI.labelCompact}>Primary Email</label>
            <input
              type="email"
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
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className={UI.input}
              />
            </div>
            <div>
              <label className={UI.labelCompact}>Quotes Email</label>
              <input
                type="email"
                value={quotesEmail}
                onChange={(e) => setQuotesEmail(e.target.value)}
                className={UI.input}
              />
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

      <div className={`${UI.surfaceCard} ${SPACING.cardPad} space-y-3`}>
        <h3 className="font-display text-base font-bold text-navy-900">User Directory & Role Access ({clients.length})</h3>
        {clients.length === 0 ? (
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
                {clients.map((u) => (
                  <tr key={u.id}>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-navy-900">{u.fullName}</p>
                      <p className={TYPOGRAPHY.scale.meta}>{u.email}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <select
                        value={u.roles[0] || 'CLIENT'}
                        onChange={(e) => onUpdateUserAccount(u.id, { role: e.target.value })}
                        className="rounded border border-[var(--color-border-strong)] px-2 py-1 text-xs font-semibold bg-white"
                      >
                        {STAFF_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {formatEnumLabel(r)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2.5 text-xs font-semibold">{formatEnumLabel(u.status)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateUserAccount(u.id, { status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' })
                        }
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
            Data Privacy Requests ({dataSubjectRequests.length})
          </h3>
          {dataSubjectRequests.length === 0 ? (
            <p className={TYPOGRAPHY.scale.body}>No data subject privacy requests submitted.</p>
          ) : (
            dataSubjectRequests.map((dsr) => (
              <div key={dsr.id} className="border-b border-slate-100 pb-2.5 text-sm flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-blue-700">
                    {dsr.referenceNumber} · {formatEnumLabel(dsr.requestType)}
                  </p>
                  <p className="font-semibold text-navy-900">
                    {dsr.fullName} ({dsr.email})
                  </p>
                </div>
                <select
                  value={dsr.status}
                  onChange={(e) =>
                    onUpdatePrivacyRequest(dsr.id, e.target.value as DataSubjectRequestItem['status'])
                  }
                  className="rounded border border-[var(--color-border-strong)] px-2 py-0.5 text-xs font-semibold bg-white"
                >
                  <option value="RECEIVED">Received</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="COMPLETED">Completed</option>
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
                      To: {eml.to} ({eml.template})
                    </p>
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
  );
}
