import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { profileApi, type AccountProfile, type LocationOption, type ProfileData, type UpdateProfileRequest } from '../api/profile';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { useAuth } from '../context/useAuth';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../utils/auth-errors';

type FormLocation = { countryCode: string; regionCode: string; postalCode: string };
type ProfileDraft = { fullName: string; displayName: string; username: string; secondaryEmail: string; phone: string; location: FormLocation | null };
type FieldErrors = Record<string, string[]>;

const EMPTY_LOCATION: FormLocation = { countryCode: '', regionCode: '', postalCode: '' };

function draftFromProfile(profile: AccountProfile): ProfileDraft {
  return {
    fullName: profile.fullName,
    displayName: profile.displayName ?? '',
    username: profile.username ?? '',
    secondaryEmail: profile.secondaryEmail ?? '',
    phone: profile.phone ?? '',
    location: profile.location ? { ...profile.location } : null,
  };
}

function normalizeOptional(value: string): string | null {
  const normalized = value.trim();
  return normalized || null;
}

function requestFromDraft(draft: ProfileDraft, revision: number): UpdateProfileRequest {
  const location = draft.location && draft.location.countryCode && draft.location.regionCode && draft.location.postalCode
    ? { ...draft.location }
    : null;
  return {
    expectedRevision: revision,
    fullName: draft.fullName.trim(),
    displayName: normalizeOptional(draft.displayName),
    username: normalizeOptional(draft.username),
    secondaryEmail: normalizeOptional(draft.secondaryEmail),
    phone: normalizeOptional(draft.phone),
    location,
  };
}

function validateDraft(draft: ProfileDraft): FieldErrors {
  const errors: FieldErrors = {};
  const fullNameLength = Array.from(draft.fullName.trim()).length;
  if (fullNameLength < 2 || fullNameLength > 100) errors.fullName = ['Full Name must be 2–100 characters.'];
  const displayName = draft.displayName.trim();
  if (displayName && (Array.from(displayName).length < 1 || Array.from(displayName).length > 100)) errors.displayName = ['Display name must be 1–100 characters.'];
  const username = draft.username.trim();
  if (username && !/^[A-Za-z0-9_]{3,30}$/.test(username)) errors.username = ['Username must be 3–30 ASCII letters, digits, or underscores.'];
  const secondaryEmail = draft.secondaryEmail.trim();
  if (secondaryEmail && (secondaryEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(secondaryEmail))) errors.secondaryEmail = ['Enter a valid email address.'];
  const phone = draft.phone.trim();
  if (phone && !/^\+[1-9][0-9]{7,14}$/.test(phone)) errors.phone = ['Phone must use + and 8–15 ASCII digits.'];
  if (draft.location) {
    if (draft.location.countryCode !== 'US') errors['location.countryCode'] = ['Select United States.'];
    if (draft.location.regionCode !== 'CA') errors['location.regionCode'] = ['Select California.'];
    if (!/^\d{5}$/.test(draft.location.postalCode)) errors['location.postalCode'] = ['ZIP code must be five ASCII digits.'];
  }
  return errors;
}

function isProfileData(value: unknown): value is ProfileData {
  if (typeof value !== 'object' || value === null || !('profile' in value) || !('locationOptions' in value)) return false;
  const profile = value.profile;
  if (typeof profile !== 'object' || profile === null) return false;
  const candidate = profile as Record<string, unknown>;
  return typeof candidate.id === 'string' && typeof candidate.revision === 'number' && Number.isSafeInteger(candidate.revision) && candidate.revision >= 0
    && typeof candidate.fullName === 'string' && (candidate.displayName === null || typeof candidate.displayName === 'string')
    && (candidate.username === null || typeof candidate.username === 'string') && typeof candidate.email === 'string'
    && (candidate.secondaryEmail === null || typeof candidate.secondaryEmail === 'string')
    && (candidate.phone === null || typeof candidate.phone === 'string')
    && (candidate.location === null || typeof candidate.location === 'object')
    && candidate.avatarUrl === null
    && Array.isArray(value.locationOptions);
}

function sidebarItems() {
  return [
    { label: 'Dashboard', to: '/account/dashboard', icon: '▱', disabled: false },
    { label: 'Order History', icon: '▤', disabled: true },
    { label: 'Track Order', to: '/track-order', icon: '⌖', disabled: false },
    { label: 'Shopping Cart', to: '/cart', icon: '⌑', disabled: false },
    { label: 'Wishlist', to: '/wishlist', icon: '♡', disabled: false },
    { label: 'Compare', to: '/compare', icon: '↔', disabled: false },
    { label: 'Cards & Address', icon: '▣', disabled: true },
    { label: 'Browsing History', icon: '◷', disabled: true },
    { label: 'Setting', to: '/account/settings', icon: '⚙', disabled: false },
    { label: 'Log-out', icon: '⇥', disabled: true },
  ] as const;
}

function AccountSidebar() {
  return <aside className="account-sidebar" aria-label="Account navigation">
    {sidebarItems().map((item) => item.disabled ? (
      <button className="account-sidebar-item account-sidebar-disabled" disabled key={item.label} title="Available in a separate account feature.">
        <span aria-hidden="true">{item.icon}</span>{item.label}
      </button>
    ) : (
      <Link className={`account-sidebar-item${item.label === 'Setting' ? ' account-sidebar-active' : ''}`} key={item.label} to={item.to}>
        <span aria-hidden="true">{item.icon}</span>{item.label}
      </Link>
    ))}
  </aside>;
}

function FormError({ message }: { message?: string[] }) {
  return message ? <span className="profile-field-error" role="alert">{message[0]}</span> : null;
}

function DisabledField({ id, label, select = false, optionLabel }: { id: string; label: string; select?: boolean; optionLabel?: string }) {
  return <div className="profile-disabled-field">
    <label htmlFor={id}>{label}</label>
    {select ? (
      <select id={id} defaultValue="" disabled>
        <option value="">{optionLabel}</option>
      </select>
    ) : <input id={id} disabled />}
  </div>;
}

function DisabledPanel({ title, kind }: { title: string; kind: 'address' | 'password' }) {
  const headingId = `${title.toLowerCase().replace(/ /g, '-')}-heading`;
  const prefix = title.toLowerCase().replace(/ /g, '-');
  return <section className="profile-disabled-panel" aria-labelledby={headingId}>
    <h2 id={headingId}>{title}</h2>
    <div className="profile-disabled-body">
      <p>Available in a separate account feature.</p>
      {kind === 'address' ? (
        <div className="profile-disabled-fields">
          <DisabledField id={`${prefix}-first-name`} label="First Name" />
          <DisabledField id={`${prefix}-last-name`} label="Last Name" />
          <DisabledField id={`${prefix}-company`} label="Company (optional)" />
          <DisabledField id={`${prefix}-address`} label="Address" />
          <DisabledField id={`${prefix}-country`} label="Country" select optionLabel="Select country" />
          <DisabledField id={`${prefix}-region`} label="Region/State" select optionLabel="Select region/state" />
          <DisabledField id={`${prefix}-city`} label="City" />
          <DisabledField id={`${prefix}-zip`} label="ZIP" />
          <DisabledField id={`${prefix}-email`} label="Email" />
          <DisabledField id={`${prefix}-phone`} label="Phone" />
        </div>
      ) : (
        <div className="profile-disabled-fields profile-disabled-password-fields">
          <DisabledField id={`${prefix}-current`} label="Current Password" />
          <DisabledField id={`${prefix}-new`} label="New Password" />
          <DisabledField id={`${prefix}-confirm`} label="Confirm Password" />
        </div>
      )}
      <button className="profile-disabled-button" disabled type="button">Unavailable</button>
    </div>
  </section>;
}

export function AccountSettingsPage() {
  const navigate = useNavigate();
  const { auth, clearAuth, setAuth } = useAuth();
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [locationOptions, setLocationOptions] = useState<LocationOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [notice, setNotice] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [blockedReason, setBlockedReason] = useState<'conflict' | 'uncertain' | null>(null);
  const [sessionRefreshError, setSessionRefreshError] = useState('');
  const requestSequence = useRef(0);
  const mounted = useRef(true);
  const hasProfile = useRef(false);

  useEffect(() => () => { mounted.current = false; }, []);

  const loadProfile = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setReloading(hasProfile.current);
    setLoading(!hasProfile.current);
    setErrorText('');
    setNotice('');
    try {
      const session = await authApi.session();
      if (!mounted.current || requestId !== requestSequence.current) return;
      setAuth({ user: session.data.user, session: session.data.session });
      const response = await profileApi.get();
      if (!mounted.current || requestId !== requestSequence.current) return;
      if (!isProfileData(response.data)) throw new Error('MALFORMED_PROFILE');
      setProfile(response.data.profile);
      setDraft(draftFromProfile(response.data.profile));
      setLocationOptions(response.data.locationOptions);
      hasProfile.current = true;
      setFieldErrors({});
      setBlockedReason(null);
    } catch (error: unknown) {
      if (!mounted.current || requestId !== requestSequence.current) return;
      const apiError = getApiError(error);
      if (apiError?.statusCode === 401) {
        clearAuth();
        setProfile(null);
        setDraft(null);
        navigate('/sign-in', { replace: true });
        return;
      }
      setErrorText(error instanceof Error && error.message === 'MALFORMED_PROFILE'
        ? 'Unable to load your profile. Please try again.'
        : apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
    } finally {
      if (mounted.current && requestId === requestSequence.current) {
        setLoading(false);
        setReloading(false);
      }
    }
  }, [clearAuth, navigate, setAuth]);

  useEffect(() => { void loadProfile(); }, [loadProfile]);

  const validationErrors = useMemo(() => draft ? validateDraft(draft) : {}, [draft]);
  const dirty = Boolean(profile && draft && JSON.stringify(draftFromProfile(profile)) !== JSON.stringify(draft));
  const canSave = Boolean(draft && profile && dirty && Object.keys(validationErrors).length === 0 && !saving && !blockedReason);

  function updateDraft(changes: Partial<ProfileDraft>, clearFields: string[] = []) {
    setDraft((current) => current ? { ...current, ...changes } : current);
    if (clearFields.length > 0) setFieldErrors((current) => {
      const next = { ...current };
      clearFields.forEach((field) => { delete next[field]; });
      return next;
    });
    setNotice('');
  }

  function updateLocation(changes: Partial<FormLocation>) {
    const current = draft?.location ?? EMPTY_LOCATION;
    const next = { ...current, ...changes };
    const location = next.countryCode || next.regionCode || next.postalCode ? next : null;
    updateDraft({ location }, ['location.countryCode', 'location.regionCode', 'location.postalCode', 'location']);
  }

  async function refreshSession() {
    try {
      const response = await authApi.session();
      if (!mounted.current) return;
      setAuth({ user: response.data.user, session: response.data.session });
      setSessionRefreshError('');
    } catch (error: unknown) {
      if (!mounted.current) return;
      if (getApiError(error)?.statusCode === 401) {
        clearAuth();
        navigate('/sign-in', { replace: true });
        return;
      }
      setSessionRefreshError('Session refresh failed. Retry without resubmitting your profile.');
    }
  }

  async function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || !profile || !canSave) return;
    const nextErrors = validateDraft(draft);
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }
    const requestId = ++requestSequence.current;
    setSaving(true);
    setErrorText('');
    setNotice('');
    setFieldErrors({});
    try {
      const response = await profileApi.update(requestFromDraft(draft, profile.revision));
      if (!mounted.current || requestId !== requestSequence.current) return;
      if (!isProfileData(response.data)) {
        setBlockedReason('uncertain');
        setErrorText('We could not confirm your profile update. Reload your profile before trying again.');
        return;
      }
      setProfile(response.data.profile);
      setDraft(draftFromProfile(response.data.profile));
      setLocationOptions(response.data.locationOptions);
      setNotice(response.message || 'Profile updated.');
      if (auth) setAuth({ user: { ...auth.user, fullName: response.data.profile.fullName }, session: auth.session });
      void refreshSession();
    } catch (error: unknown) {
      if (!mounted.current || requestId !== requestSequence.current) return;
      const apiError = getApiError(error);
      if (apiError?.statusCode === 401) {
        clearAuth();
        setProfile(null);
        setDraft(null);
        navigate('/sign-in', { replace: true });
      } else if (apiError?.statusCode === 400) {
        setErrorText('Please correct the highlighted fields.');
        setFieldErrors(apiError.errors ?? {});
      } else if (apiError?.statusCode === 409) {
        setBlockedReason('conflict');
        setErrorText('Your profile changed elsewhere. Reload it before saving again.');
      } else if (apiError?.statusCode === 503) {
        setErrorText('Your profile is temporarily unavailable. Please try again later.');
      } else if (!apiError && getNetworkErrorMessage(error).startsWith('Unable to connect')) {
        setBlockedReason('uncertain');
        setErrorText('We could not confirm your profile update. Reload your profile before trying again.');
      } else {
        setErrorText(apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
      }
    } finally {
      if (mounted.current && requestId === requestSequence.current) setSaving(false);
    }
  }

  if (loading) return <><Breadcrumb current="Settings" previous={{ label: 'User Account', to: '/account/dashboard' }} /><main className="account-settings-main"><p role="status">Loading your profile…</p></main></>;
  if (errorText && !draft) return <><Breadcrumb current="Settings" previous={{ label: 'User Account', to: '/account/dashboard' }} /><main className="account-settings-main"><section className="profile-recovery" role="alert"><h1>Account Settings</h1><p>{errorText}</p><button className="text-link" type="button" onClick={() => void loadProfile()}>Retry</button></section></main></>;
  if (!draft || !profile) return null;

  const activeLocation = draft.location ?? EMPTY_LOCATION;
  const regionOptions = locationOptions.find((option) => option.code === activeLocation.countryCode)?.regions ?? [];
  const displayName = draft.displayName.trim() || auth?.user.fullName || profile.fullName;

  return <>
    <Breadcrumb current="Settings" previous={{ label: 'User Account', to: '/account/dashboard' }} />
    <main className="account-settings-main">
      <div className="account-settings-layout">
        <AccountSidebar />
        <div className="account-settings-content">
          <form className="profile-panel" onSubmit={submitProfile} noValidate>
            <div className="profile-panel-heading"><h1>ACCOUNT SETTING</h1></div>
            {errorText && <div className="profile-alert" role="alert"><p>{errorText}</p>{(blockedReason || errorText.includes('temporarily unavailable')) && <button className="text-link" type="button" onClick={() => void loadProfile()} disabled={reloading}>Reload profile</button>}</div>}
            {notice && <p className="profile-notice" role="status">{notice}</p>}
            {sessionRefreshError && <div className="profile-alert" role="alert"><p>{sessionRefreshError}</p><button className="text-link" type="button" onClick={() => void refreshSession()}>Retry session refresh</button></div>}
            {dirty && <p className="profile-unsaved" role="status">Unsaved changes will be lost if you leave this page.</p>}
            <div className="profile-panel-body">
              <div className="profile-avatar" aria-label={`Profile initials for ${displayName}`}><span>{displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?'}</span></div>
              <div className="profile-fields">
                <div className="profile-field"><label htmlFor="display-name">Display name</label><input id="display-name" value={draft.displayName} onChange={(event) => updateDraft({ displayName: event.target.value }, ['displayName'])} aria-invalid={Boolean(validationErrors.displayName || fieldErrors.displayName)} /> <small>Shown on your account; optional.</small><FormError message={fieldErrors.displayName ?? validationErrors.displayName} /></div>
                <div className="profile-field"><label htmlFor="username">Username</label><input id="username" value={draft.username} onChange={(event) => updateDraft({ username: event.target.value }, ['username'])} aria-invalid={Boolean(validationErrors.username || fieldErrors.username)} /><small>Profile label only; sign in with your email.</small><FormError message={fieldErrors.username ?? validationErrors.username} /></div>
                <div className="profile-field"><label htmlFor="full-name">Full Name</label><input id="full-name" value={draft.fullName} onChange={(event) => updateDraft({ fullName: event.target.value }, ['fullName'])} aria-invalid={Boolean(validationErrors.fullName || fieldErrors.fullName)} /><FormError message={fieldErrors.fullName ?? validationErrors.fullName} /></div>
                <div className="profile-field"><label htmlFor="primary-email">Email</label><input id="primary-email" value={profile.email} readOnly /><small>Email changes are not available here.</small></div>
                <div className="profile-field"><label htmlFor="secondary-email">Secondary Email</label><input id="secondary-email" value={draft.secondaryEmail} onChange={(event) => updateDraft({ secondaryEmail: event.target.value }, ['secondaryEmail'])} aria-invalid={Boolean(validationErrors.secondaryEmail || fieldErrors.secondaryEmail)} /><FormError message={fieldErrors.secondaryEmail ?? validationErrors.secondaryEmail} /></div>
                <div className="profile-field"><label htmlFor="phone-number">Phone Number</label><input id="phone-number" value={draft.phone} onChange={(event) => updateDraft({ phone: event.target.value }, ['phone'])} aria-invalid={Boolean(validationErrors.phone || fieldErrors.phone)} /><FormError message={fieldErrors.phone ?? validationErrors.phone} /></div>
                <div className="profile-location-fields">
                  <div className="profile-field profile-field-location-country"><label htmlFor="country-region">Country/Region</label><select id="country-region" value={activeLocation.countryCode} onChange={(event) => updateLocation({ countryCode: event.target.value, regionCode: '', postalCode: '' })} aria-invalid={Boolean(validationErrors['location.countryCode'] || fieldErrors['location.countryCode'])}><option value="">Select country</option>{locationOptions.map((option) => <option key={option.code} value={option.code}>{option.name}</option>)}</select><FormError message={fieldErrors['location.countryCode'] ?? validationErrors['location.countryCode']} /></div>
                  <div className="profile-field"><label htmlFor="state-region">States</label><select id="state-region" value={activeLocation.regionCode} onChange={(event) => updateLocation({ regionCode: event.target.value })} disabled={!activeLocation.countryCode} aria-invalid={Boolean(validationErrors['location.regionCode'] || fieldErrors['location.regionCode'])}><option value="">Select region</option>{regionOptions.map((option) => <option key={option.code} value={option.code}>{option.name}</option>)}</select><FormError message={fieldErrors['location.regionCode'] ?? validationErrors['location.regionCode']} /></div>
                  <div className="profile-field profile-field-postal"><label htmlFor="postal-code">Zip Code</label><input id="postal-code" inputMode="numeric" value={activeLocation.postalCode} onChange={(event) => updateLocation({ postalCode: event.target.value })} aria-invalid={Boolean(validationErrors['location.postalCode'] || fieldErrors['location.postalCode'])} /><FormError message={fieldErrors['location.postalCode'] ?? validationErrors['location.postalCode']} /></div>
                </div>
                <div className="profile-actions"><button className="primary-button profile-save-button" disabled={!canSave} type="submit">{saving ? 'SAVING…' : 'SAVE CHANGES'}</button></div>
              </div>
            </div>
          </form>
          <div className="profile-integration-grid"><DisabledPanel title="BILLING ADDRESS" kind="address" /><DisabledPanel title="SHIPPING ADDRESS" kind="address" /></div>
          <DisabledPanel title="CHANGE PASSWORD" kind="password" />
        </div>
      </div>
    </main>
  </>;
}
