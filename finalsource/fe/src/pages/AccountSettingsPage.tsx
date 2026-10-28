import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { changePassword, getCurrentSession, toSafeApiError, type AuthenticatedSessionData } from '../api/auth';
import { getAccountProfile, MalformedProfileResponseError, updateAccountProfile, type AccountProfile, type UpdateAccountProfileBody } from '../api/accountProfile';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useAuth } from '../context/AuthContext';
import dashboardIcon from '../assets/clicon/4c7c7.svg';
import orderIcon from '../assets/clicon/a3686.svg';
import trackIcon from '../assets/clicon/d08ff.svg';
import cartIcon from '../assets/clicon/e3259.svg';
import wishlistIcon from '../assets/clicon/13dd3.svg';
import compareIcon from '../assets/clicon/5ef30.svg';
import addressIcon from '../assets/clicon/562c1.svg';
import historyIcon from '../assets/clicon/648f7.svg';
import settingsIcon from '../assets/clicon/ca5f6.svg';
import logoutIcon from '../assets/clicon/e7c66.svg';
import eyeIcon from '../assets/clicon/63793.svg';

interface ProfileDraft {
  readonly fullName: string;
  readonly displayName: string;
  readonly username: string;
  readonly secondaryEmail: string;
  readonly phone: string;
  readonly countryCode: '' | 'US';
  readonly regionCode: '' | 'CA';
  readonly postalCode: string;
}

type PageStatus = 'loading' | 'ready' | 'unavailable';
type SaveState = 'idle' | 'saving' | 'conflict' | 'reconcile';

interface SidebarItem {
  readonly label: string;
  readonly icon: string;
  readonly to?: string;
  readonly active?: boolean;
}

const sidebarItems: readonly SidebarItem[] = [
  { label: 'Dashboard', icon: dashboardIcon, to: '/account/dashboard' },
  { label: 'Order History', icon: orderIcon },
  { label: 'Track Order', icon: trackIcon, to: '/track-order' },
  { label: 'Shopping Cart', icon: cartIcon, to: '/cart' },
  { label: 'Wishlist', icon: wishlistIcon, to: '/wishlist' },
  { label: 'Compare', icon: compareIcon, to: '/compare' },
  { label: 'Cards & Address', icon: addressIcon },
  { label: 'Browsing History', icon: historyIcon },
  { label: 'Setting', icon: settingsIcon, to: '/account/settings', active: true },
  { label: 'Log-out', icon: logoutIcon },
];

export function AccountSettingsPage() {
  const navigate = useNavigate();
  const generation = useRef(0);
  const { setAuthenticated, clearAuthentication } = useAuth();
  const [session, setSession] = useState<AuthenticatedSessionData | null>(null);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [savedDraft, setSavedDraft] = useState<ProfileDraft | null>(null);
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [status, setStatus] = useState<PageStatus>('loading');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [sessionRefreshNeeded, setSessionRefreshNeeded] = useState(false);

  const errors = useMemo(() => draft ? validateDraft(draft) : {}, [draft]);
  const dirty = draft !== null && savedDraft !== null && JSON.stringify(draft) !== JSON.stringify(savedDraft);
  const canSave = status === 'ready' && saveState === 'idle' && dirty && Object.keys(errors).length === 0;

  const leaveUnauthenticated = useCallback((navigationMessage?: string) => {
    generation.current += 1;
    clearAuthentication();
    setSession(null);
    setProfile(null);
    setDraft(null);
    setSavedDraft(null);
    navigate('/sign-in', { replace: true, state: navigationMessage ? { message: navigationMessage } : undefined });
  }, [clearAuthentication, navigate]);

  const load = useCallback(async (): Promise<void> => {
    const requestGeneration = ++generation.current;
    const controller = new AbortController();
    setStatus('loading');
    setMessage('');
    setSuccess('');
    setFieldErrors({});
    try {
      const currentSession = await getCurrentSession();
      if (generation.current !== requestGeneration) return;
      setAuthenticated(currentSession.data);
      setSession(currentSession.data);
      const response = await getAccountProfile(controller.signal);
      if (generation.current !== requestGeneration || currentSession.data.user.id !== response.data.profile.id) return;
      const nextDraft = toDraft(response.data.profile);
      setProfile(response.data.profile);
      setSavedDraft(nextDraft);
      setDraft(nextDraft);
      setSaveState('idle');
      setSessionRefreshNeeded(false);
      setStatus('ready');
    } catch (error: unknown) {
      if (axios.isCancel(error) || generation.current !== requestGeneration) return;
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        leaveUnauthenticated();
        return;
      }
      setStatus('unavailable');
      setMessage(error instanceof MalformedProfileResponseError ? 'Unable to load your profile. Please try again.' : safe.hasResponse ? safe.message : 'Your profile is temporarily unavailable. Please try again later.');
    }
  }, [leaveUnauthenticated, setAuthenticated]);

  useEffect(() => {
    void load();
    return () => { generation.current += 1; };
  }, [load]);

  const refreshSession = useCallback(async (): Promise<void> => {
    try {
      const refreshed = await getCurrentSession();
      setAuthenticated(refreshed.data);
      setSession(refreshed.data);
      setSessionRefreshNeeded(false);
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') leaveUnauthenticated();
      else setSessionRefreshNeeded(true);
    }
  }, [leaveUnauthenticated, setAuthenticated]);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!draft || !profile || !session || !canSave) return;
    const currentErrors = validateDraft(draft);
    if (Object.keys(currentErrors).length > 0) { setFieldErrors(currentErrors); return; }
    setSaveState('saving');
    setMessage('');
    setSuccess('');
    setFieldErrors({});
    try {
      const response = await updateAccountProfile(toBody(draft, profile.revision));
      if (response.data.profile.id !== session.user.id) { setSaveState('reconcile'); setMessage('We could not confirm your profile update. Reload your profile before trying again.'); return; }
      const nextDraft = toDraft(response.data.profile);
      setProfile(response.data.profile);
      setSavedDraft(nextDraft);
      setDraft(nextDraft);
      setSuccess('Profile updated.');
      setAuthenticated({ ...session, user: { ...session.user, fullName: response.data.profile.fullName } });
      setSaveState('idle');
      await refreshSession();
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') { leaveUnauthenticated(); return; }
      if (safe.statusCode === 400 || safe.code === 'VALIDATION_ERROR') {
        setFieldErrors(safe.fieldErrors);
        setMessage(safe.message);
        setSaveState('idle');
      } else if (safe.statusCode === 409 || safe.code === 'PROFILE_CHANGED') {
        setMessage('Your profile changed elsewhere. Reload it before saving again.');
        setSaveState('conflict');
      } else if (!safe.hasResponse || safe.code === 'MALFORMED_RESPONSE' || error instanceof MalformedProfileResponseError) {
        setMessage('We could not confirm your profile update. Reload your profile before trying again.');
        setSaveState('reconcile');
      } else {
        setMessage(safe.message);
        setSaveState('idle');
      }
    }
  };

  const reloadProfile = async (): Promise<void> => {
    setStatus('loading');
    setMessage('');
    setSuccess('');
    try {
      const response = await getAccountProfile();
      if (!session || response.data.profile.id !== session.user.id) { leaveUnauthenticated(); return; }
      const nextDraft = toDraft(response.data.profile);
      setProfile(response.data.profile);
      setSavedDraft(nextDraft);
      setDraft(nextDraft);
      setFieldErrors({});
      setSaveState('idle');
      setStatus('ready');
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') { leaveUnauthenticated(); return; }
      setStatus('ready');
      setMessage(saveState === 'reconcile' ? 'We could not confirm your profile update. Reload your profile before trying again.' : safe.hasResponse ? safe.message : 'Your profile is temporarily unavailable. Please try again later.');
    }
  };

  const update = (field: keyof ProfileDraft, value: string): void => {
    if (!draft) return;
    if (field === 'countryCode') {
      const countryCode = value === 'US' ? 'US' : '';
      setDraft({ ...draft, countryCode, regionCode: countryCode ? 'CA' : '', postalCode: countryCode ? draft.postalCode : '' });
    } else setDraft({ ...draft, [field]: value });
    setSuccess('');
    setFieldErrors((current) => { const next = { ...current }; delete next[field]; return next; });
  };

  return (
    <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'User Account', 'Settings']} mainClassName="account-settings-main">
      <div className="account-settings-shell">
        <aside className="account-sidebar" aria-label="Account navigation">
          {sidebarItems.map((item) => item.to ? <Link key={item.label} to={item.to} aria-current={item.active ? 'page' : undefined} className={item.active ? 'active' : ''}><img src={item.icon} alt="" />{item.label}</Link> : <button key={item.label} type="button" disabled title="Available in a separate account feature."><img src={item.icon} alt="" />{item.label}</button>)}
        </aside>
        <div className="account-settings-content">
          <section className="settings-card profile-settings-card" aria-labelledby="account-setting-heading">
            <h1 id="account-setting-heading">ACCOUNT SETTING</h1>
            {status === 'loading' && <div className="settings-state"><p role="status">Loading your profile...</p></div>}
            {status === 'unavailable' && <div className="settings-state"><p role="alert">{message}</p><button type="button" onClick={() => void load()}>RETRY</button></div>}
            {status === 'ready' && profile && draft && <form onSubmit={(event) => void submit(event)}>
              <div className="profile-avatar" aria-label="Profile avatar">{profile.avatarUrl ? <img src={profile.avatarUrl} alt={`${profile.fullName} profile`} /> : <span>{initials(profile.fullName)}</span>}</div>
              <div className="profile-form-fields">
                <Field label="Display name" value={draft.displayName} onChange={(value) => update('displayName', value)} errors={fieldErrors.displayName ?? errors.displayName} />
                <Field label="Username" value={draft.username} onChange={(value) => update('username', value)} errors={fieldErrors.username ?? errors.username} helper="Profile label only; sign in with your email." />
                <Field label="Full Name" value={draft.fullName} onChange={(value) => update('fullName', value)} errors={fieldErrors.fullName ?? errors.fullName} required />
                <Field label="Email" value={profile.email} readOnly helper="Email changes are not available here." />
                <Field label="Secondary Email" value={draft.secondaryEmail} onChange={(value) => update('secondaryEmail', value)} errors={fieldErrors.secondaryEmail ?? errors.secondaryEmail} />
                <Field label="Phone Number" value={draft.phone} onChange={(value) => update('phone', value)} errors={fieldErrors.phone ?? errors.phone} />
                <label className="settings-field"><span>Country/Region</span><select value={draft.countryCode} onChange={(event) => update('countryCode', event.target.value)}><option value="">Select...</option><option value="US">United States</option></select>{renderErrors(fieldErrors['location.countryCode'] ?? errors.countryCode)}</label>
                <div className="location-row"><label className="settings-field"><span>States</span><select value={draft.regionCode} disabled={!draft.countryCode} onChange={(event) => update('regionCode', event.target.value)}><option value="">Select...</option><option value="CA">California</option></select>{renderErrors(fieldErrors['location.regionCode'] ?? errors.regionCode)}</label><Field label="Zip Code" value={draft.postalCode} onChange={(value) => update('postalCode', value)} errors={fieldErrors['location.postalCode'] ?? errors.postalCode} disabled={!draft.countryCode} /></div>
              </div>
              <div className="settings-feedback" aria-live="polite">{dirty && <p className="dirty-warning">Unsaved changes will be lost if you leave this page.</p>}{success && <p className="success-message">{success}</p>}{message && <p className="form-alert" role="alert">{message}</p>}{sessionRefreshNeeded && <p className="refresh-warning">Profile saved, but account navigation could not refresh. <button type="button" onClick={() => void refreshSession()}>Retry session refresh</button></p>}</div>
              {(saveState === 'conflict' || saveState === 'reconcile') && <button className="reload-profile" type="button" onClick={() => void reloadProfile()}>Reload profile</button>}
              <button className="settings-save" type="submit" disabled={!canSave}>{saveState === 'saving' ? 'SAVING...' : 'SAVE CHANGES'}</button>
            </form>}
          </section>
          <div className="disabled-settings-grid"><DisabledPanel title="BILLING ADDRESS" /><DisabledPanel title="SHIPPING ADDRESS" /></div>
          <ChangePasswordPanel profileDirty={dirty} onAuthenticationEnded={leaveUnauthenticated} />
        </div>
      </div>
    </CliconAuthLayout>
  );
}

type PasswordFieldName = 'currentPassword' | 'newPassword' | 'confirmPassword';

function ChangePasswordPanel({ profileDirty, onAuthenticationEnded }: { readonly profileDirty: boolean; readonly onAuthenticationEnded: (message?: string) => void }) {
  const generation = useRef(0);
  const [values, setValues] = useState<Record<PasswordFieldName, string>>({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [visible, setVisible] = useState<Record<PasswordFieldName, boolean>>({ currentPassword: false, newPassword: false, confirmPassword: false });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [retryDeadline, setRetryDeadline] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [sessionCheck, setSessionCheck] = useState<'idle' | 'checking' | 'blocked'>('idle');

  const resetSecrets = useCallback(() => {
    setValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setVisible({ currentPassword: false, newPassword: false, confirmPassword: false });
  }, []);

  useEffect(() => () => { generation.current += 1; }, []);
  useEffect(() => {
    if (!retryDeadline) { setRemainingSeconds(0); return; }
    const update = () => {
      const remaining = Math.max(0, Math.ceil((retryDeadline - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining === 0) setRetryDeadline(null);
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [retryDeadline]);

  const checkSessionAfterUncertainResult = useCallback(async (): Promise<void> => {
    const requestGeneration = ++generation.current;
    setSessionCheck('checking');
    try {
      await getCurrentSession();
      if (generation.current !== requestGeneration) return;
      setSessionCheck('idle');
      setFeedback('We could not confirm whether your password changed. You may deliberately try again or use password recovery.');
    } catch (error: unknown) {
      if (generation.current !== requestGeneration) return;
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        onAuthenticationEnded('Try your new password. If you cannot sign in, use password recovery.');
        return;
      }
      setSessionCheck('blocked');
      setFeedback('We could not confirm whether your password changed.');
    }
  }, [onAuthenticationEnded]);

  const submitPassword = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (profileDirty || submitting || retryDeadline || sessionCheck !== 'idle') return;
    const errors = validatePasswordChange(values);
    setFieldErrors(errors);
    setFeedback('');
    if (Object.keys(errors).length > 0) return;
    const requestGeneration = ++generation.current;
    setSubmitting(true);
    try {
      const response = await changePassword(values.currentPassword, values.newPassword, values.confirmPassword);
      if (generation.current !== requestGeneration) return;
      resetSecrets();
      onAuthenticationEnded(response.message);
    } catch (error: unknown) {
      if (generation.current !== requestGeneration) return;
      resetSecrets();
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') { onAuthenticationEnded(); return; }
      if (!safe.hasResponse || safe.code === 'MALFORMED_RESPONSE') {
        setFeedback('We could not confirm whether your password changed.');
        setSubmitting(false);
        await checkSessionAfterUncertainResult();
        return;
      }
      setFieldErrors(safe.fieldErrors);
      setFeedback(safe.message);
      if (safe.statusCode === 429 && safe.retryAfterSeconds && safe.retryAfterSeconds > 0) {
        setRetryDeadline(Date.now() + safe.retryAfterSeconds * 1000);
        setRemainingSeconds(safe.retryAfterSeconds);
      }
    } finally {
      if (generation.current === requestGeneration) setSubmitting(false);
    }
  };

  const updatePassword = (field: PasswordFieldName, value: string): void => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => { const next = { ...current }; delete next[field]; return next; });
    setFeedback('');
  };
  const toggle = (field: PasswordFieldName): void => setVisible((current) => ({ ...current, [field]: !current[field] }));
  const busy = submitting || sessionCheck === 'checking';
  const disabled = profileDirty || busy || Boolean(retryDeadline) || sessionCheck === 'blocked';

  return <section className="settings-card change-password-card" aria-labelledby="change-password-heading">
    <h2 id="change-password-heading">CHANGE PASSWORD</h2>
    <form onSubmit={(event) => void submitPassword(event)} noValidate>
      <PasswordInput field="currentPassword" label="Current Password" autoComplete="current-password" value={values.currentPassword} visible={visible.currentPassword} errors={fieldErrors.currentPassword} disabled={busy} onChange={updatePassword} onToggle={toggle} />
      <PasswordInput field="newPassword" label="New Password" placeholder="8+ characters" helper="At least 8 characters, up to 72 UTF-8 bytes." autoComplete="new-password" value={values.newPassword} visible={visible.newPassword} errors={fieldErrors.newPassword} disabled={busy} onChange={updatePassword} onToggle={toggle} />
      <PasswordInput field="confirmPassword" label="Confirm Password" autoComplete="new-password" value={values.confirmPassword} visible={visible.confirmPassword} errors={fieldErrors.confirmPassword} disabled={busy} onChange={updatePassword} onToggle={toggle} />
      <div className="change-password-feedback" aria-live="polite">
        {profileDirty && <p className="dirty-warning">Save your profile changes first; changing your password will sign you out.</p>}
        {feedback && <p className="form-alert" role="alert">{feedback}</p>}
        {remainingSeconds > 0 && <p className="retry-delay" role="status">You can try again in {remainingSeconds} seconds.</p>}
      </div>
      <div className="change-password-actions">
        <button className="change-password-submit" type="submit" disabled={disabled}>{submitting ? 'CHANGING PASSWORD...' : remainingSeconds > 0 ? `TRY AGAIN IN ${remainingSeconds}s` : 'CHANGE PASSWORD'}</button>
        <Link to="/forgot-password" onClick={resetSecrets}>Forgot your password?</Link>
        {sessionCheck === 'blocked' && <button className="session-check-button" type="button" onClick={() => void checkSessionAfterUncertainResult()}>Check session again</button>}
      </div>
    </form>
  </section>;
}

function PasswordInput({ field, label, placeholder, helper, autoComplete, value, visible, errors, disabled, onChange, onToggle }: { readonly field: PasswordFieldName; readonly label: string; readonly placeholder?: string; readonly helper?: string; readonly autoComplete: string; readonly value: string; readonly visible: boolean; readonly errors?: readonly string[]; readonly disabled: boolean; readonly onChange: (field: PasswordFieldName, value: string) => void; readonly onToggle: (field: PasswordFieldName) => void }) {
  const inputId = `change-${field}`;
  const errorId = `${inputId}-error`;
  return <label className="change-password-field" htmlFor={inputId}>
    <span>{label}</span>
    <span className="change-password-input"><input id={inputId} type={visible ? 'text' : 'password'} value={value} placeholder={placeholder} autoComplete={autoComplete} disabled={disabled} aria-invalid={Boolean(errors?.length)} aria-describedby={errors?.length ? errorId : undefined} onChange={(event) => onChange(field, event.target.value)} /><button type="button" disabled={disabled} aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => onToggle(field)}><img src={eyeIcon} alt="" /></button></span>
    {helper && <small>{helper}</small>}
    {errors?.length && <span id={errorId}>{errors.map((message) => <small className="settings-field-error" key={message}>{message}</small>)}</span>}
  </label>;
}

function validatePasswordChange(values: Record<PasswordFieldName, string>): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  const byteLength = (value: string) => new TextEncoder().encode(value).length;
  if (!values.currentPassword || byteLength(values.currentPassword) > 72) errors.currentPassword = ['Current password must be nonempty and at most 72 UTF-8 bytes.'];
  if (Array.from(values.newPassword).length < 8 || byteLength(values.newPassword) > 72) errors.newPassword = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
  if (values.newPassword === values.currentPassword) errors.newPassword = ['Choose a different new password.'];
  if (values.confirmPassword !== values.newPassword) errors.confirmPassword = ['Passwords do not match.'];
  if (Array.from(values.confirmPassword).length < 8 || byteLength(values.confirmPassword) > 72) errors.confirmPassword ??= ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
  return errors;
}

function Field({ label, value, onChange, errors, helper, readOnly, required, disabled }: { readonly label: string; readonly value: string; readonly onChange?: (value: string) => void; readonly errors?: readonly string[]; readonly helper?: string; readonly readOnly?: boolean; readonly required?: boolean; readonly disabled?: boolean }) {
  return <label className="settings-field"><span>{label}{required ? ' *' : ''}</span><input value={value} onChange={(event) => onChange?.(event.target.value)} readOnly={readOnly} disabled={disabled} aria-invalid={Boolean(errors?.length)} />{helper && <small>{helper}</small>}{renderErrors(errors)}</label>;
}

function DisabledPanel({ title, wide }: { readonly title: string; readonly wide?: boolean }) {
  return <section className={`settings-card disabled-settings-card${wide ? ' wide' : ''}`} aria-disabled="true"><h2>{title}</h2><div><p>Available in a separate account feature.</p><span>Fields and actions are disabled for this use case.</span></div></section>;
}

function renderErrors(errors: readonly string[] | undefined) {
  return errors?.map((error) => <small className="settings-field-error" key={error}>{error}</small>);
}

function toDraft(profile: AccountProfile): ProfileDraft {
  return { fullName: profile.fullName, displayName: profile.displayName ?? '', username: profile.username ?? '', secondaryEmail: profile.secondaryEmail ?? '', phone: profile.phone ?? '', countryCode: profile.location?.countryCode ?? '', regionCode: profile.location?.regionCode ?? '', postalCode: profile.location?.postalCode ?? '' };
}

function toBody(draft: ProfileDraft, expectedRevision: number): UpdateAccountProfileBody {
  const optional = (value: string): string | null => value.trim() || null;
  return { expectedRevision, fullName: draft.fullName.trim(), displayName: optional(draft.displayName), username: optional(draft.username), secondaryEmail: optional(draft.secondaryEmail)?.toLowerCase() ?? null, phone: optional(draft.phone), location: draft.countryCode === 'US' && draft.regionCode === 'CA' ? { countryCode: 'US', regionCode: 'CA', postalCode: draft.postalCode.trim() } : null };
}

function validateDraft(draft: ProfileDraft): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  const fullNameLength = [...draft.fullName.trim()].length;
  const displayNameLength = [...draft.displayName.trim()].length;
  if (fullNameLength < 2 || fullNameLength > 100) errors.fullName = ['Full name must contain 2 to 100 characters.'];
  if (draft.displayName.trim() && (displayNameLength < 1 || displayNameLength > 100)) errors.displayName = ['Display name must contain 1 to 100 characters.'];
  if (draft.username.trim() && !/^[A-Za-z0-9_]{3,30}$/.test(draft.username.trim())) errors.username = ['Username must contain 3 to 30 letters, digits, or underscores.'];
  if (draft.secondaryEmail.trim() && (draft.secondaryEmail.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.secondaryEmail.trim()))) errors.secondaryEmail = ['Enter a valid secondary email address.'];
  if (draft.phone.trim() && !/^\+[1-9][0-9]{7,14}$/.test(draft.phone.trim())) errors.phone = ['Enter a phone number as + followed by 8 to 15 digits.'];
  const anyLocation = Boolean(draft.countryCode || draft.regionCode || draft.postalCode.trim());
  if (anyLocation && draft.countryCode !== 'US') errors.countryCode = ['Select United States or clear the location.'];
  if (anyLocation && draft.regionCode !== 'CA') errors.regionCode = ['Select California.'];
  if (anyLocation && !/^[0-9]{5}$/.test(draft.postalCode.trim())) errors.postalCode = ['Zip code must contain exactly five digits.'];
  return errors;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'U';
}
