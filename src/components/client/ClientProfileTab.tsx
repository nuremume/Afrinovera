import { type FormEvent } from 'react';
import { Shield, User } from 'lucide-react';
import { COUNTRIES } from '../../lib/countries';
import { SPACING, TYPOGRAPHY, UI } from '../../DesignSystem';

interface ClientProfileTabProps {
  emailVerified: boolean;
  mfaEnabled: boolean;
  profName: string;
  profPhone: string;
  profCountry: string;
  profOrg: string;
  profMfa: boolean;
  profSaved: boolean;
  busyAction: string | null;
  onChangeName: (value: string) => void;
  onChangePhone: (value: string) => void;
  onChangeCountry: (value: string) => void;
  onChangeOrg: (value: string) => void;
  onChangeMfa: (checked: boolean) => void;
  onSaveProfile: (e: FormEvent) => void;
}

export function ClientProfileTab({
  emailVerified,
  mfaEnabled,
  profName,
  profPhone,
  profCountry,
  profOrg,
  profMfa,
  profSaved,
  busyAction,
  onChangeName,
  onChangePhone,
  onChangeCountry,
  onChangeOrg,
  onChangeMfa,
  onSaveProfile,
}: ClientProfileTabProps) {
  return (
    <form onSubmit={onSaveProfile} className={`max-w-lg ${UI.surfaceCard} ${SPACING.cardPad} space-y-4`}>
      <div className="flex items-center gap-2 text-navy-900 font-display font-bold">
        <User className="h-5 w-5 text-blue-700" /> Account & Security Settings
      </div>
      {profSaved && <p className="text-xs font-semibold text-emerald-700">Profile and security preferences saved.</p>}
      <div>
        <label className={UI.labelCompact}>Full Name *</label>
        <input required value={profName} onChange={(e) => onChangeName(e.target.value)} className={UI.input} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={UI.labelCompact}>Country</label>
          <select value={profCountry} onChange={(e) => onChangeCountry(e.target.value)} className={UI.select}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={UI.labelCompact}>Phone</label>
          <input value={profPhone} onChange={(e) => onChangePhone(e.target.value)} className={UI.input} />
        </div>
      </div>
      <div>
        <label className={UI.labelCompact}>Organization</label>
        <input value={profOrg} onChange={(e) => onChangeOrg(e.target.value)} className={UI.input} />
      </div>

      <div className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
          <Shield className="h-4 w-4 text-blue-700" /> Security Status
        </div>
        <p className={TYPOGRAPHY.scale.meta}>
          Email Verification: {emailVerified ? 'Verified' : 'Pending'} · MFA Preference:{' '}
          {mfaEnabled ? 'Saved as Enabled' : 'Standard Sign-In'}
        </p>
        <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={profMfa}
            onChange={(e) => onChangeMfa(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span>
            Save multi-factor verification preference on this account (sign-in MFA challenge enforcement will be
            activated in a future security update)
          </span>
        </label>
      </div>

      <button type="submit" disabled={busyAction === 'save-profile'} className={`${UI.btnPrimary} w-full sm:w-auto px-5 py-2.5`}>
        {busyAction === 'save-profile' ? 'Saving...' : 'Save Profile & Settings'}
      </button>
    </form>
  );
}
