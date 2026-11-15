import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAccountProfile, getCurrentSession, toUiApiError, updateAccountProfile } from '../api';
import type { AccountProfile, LocationOption, UpdateProfileRequest } from '../api';
import { AuthBreadcrumb, Field, inputClass } from '../components/auth/AuthCard';
import { useAuthStore } from '../store/authStore';
import { ChangePasswordPanel } from '../components/account/ChangePasswordPanel';

interface Draft {
  fullName: string;
  displayName: string;
  username: string;
  secondaryEmail: string;
  phone: string;
  countryCode: string;
  regionCode: string;
  postalCode: string;
}

type FieldErrors = Partial<Record<keyof Draft, string>>;

export function AccountSettingsPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [options, setOptions] = useState<LocationOption[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState('');
  const [sessionRefreshNeeded, setSessionRefreshNeeded] = useState(false);
  const [recovery, setRecovery] = useState<'none' | 'conflict' | 'uncertain'>('none');
  const requestNumber = useRef(0);

  const redirectToSignIn = useCallback(() => {
    clearSession();
    setProfile(null);
    setDraft(null);
    navigate('/sign-in', { replace: true });
  }, [clearSession, navigate]);

  const loadProfile = useCallback(async () => {
    const currentRequest = ++requestNumber.current;
    setLoading(true);
    setPageError('');
    try {
      await getCurrentSession();
      const response = await getAccountProfile();
      if (currentRequest !== requestNumber.current) return;
      if (!validProfile(response.data.profile)) throw new Error('MALFORMED_PROFILE');
      setProfile(response.data.profile);
      setDraft(toDraft(response.data.profile));
      setOptions(response.data.locationOptions);
      setErrors({});
      setRecovery('none');
      setNotice('');
      setSessionRefreshNeeded(false);
    } catch (error: unknown) {
      if (currentRequest !== requestNumber.current) return;
      const ui = toUiApiError(error);
      if (ui.statusCode === 401) { redirectToSignIn(); return; }
      setPageError(error instanceof Error && error.message === 'MALFORMED_PROFILE' ? 'Unable to load your profile. Please try again.' : ui.message);
    } finally {
      if (currentRequest === requestNumber.current) setLoading(false);
    }
  }, [redirectToSignIn]);

  useEffect(() => { void loadProfile(); return () => { requestNumber.current += 1; }; }, [loadProfile]);
  const dirty = useMemo(() => Boolean(profile && draft && JSON.stringify(draft) !== JSON.stringify(toDraft(profile))), [draft, profile]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const validation = useMemo(() => draft ? validateDraft(draft) : {}, [draft]);
  const canSave = Boolean(dirty && Object.keys(validation).length === 0 && !saving && recovery === 'none');

  const change = (field: keyof Draft, value: string) => {
    setDraft((current) => current ? { ...current, [field]: value } : current);
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice('');
  };

  const changeCountry = (countryCode: string) => {
    setDraft((current) => current ? { ...current, countryCode, regionCode: '', postalCode: '' } : current);
    setErrors({});
    setNotice('');
  };

  const save = async () => {
    if (!profile || !draft || saving || recovery !== 'none') return;
    const nextErrors = validateDraft(draft);
    if (Object.keys(nextErrors).length > 0) { setErrors(nextErrors); return; }
    setSaving(true);
    setPageError('');
    setNotice('');
    try {
      const response = await updateAccountProfile(toRequest(profile.revision, draft));
      if (!validProfile(response.data.profile)) throw new Error('MALFORMED_PROFILE');
      setProfile(response.data.profile);
      setDraft(toDraft(response.data.profile));
      setOptions(response.data.locationOptions);
      setNotice('Profile updated.');
      setSessionRefreshNeeded(false);
      try {
        const session = await getCurrentSession();
        setSession(session.data);
      } catch (sessionError: unknown) {
        const ui = toUiApiError(sessionError);
        if (ui.statusCode === 401) { redirectToSignIn(); return; }
        setNotice('Profile updated. Account header could not refresh.');
        setSessionRefreshNeeded(true);
      }
    } catch (error: unknown) {
      const ui = toUiApiError(error);
      if (ui.statusCode === 401) { redirectToSignIn(); return; }
      if (ui.statusCode === 400) setErrors(mapServerErrors(ui.errors));
      if (ui.statusCode === 409) {
        setRecovery('conflict');
        setPageError('Your profile changed elsewhere. Reload it before saving again.');
      } else if (!ui.statusCode || ui.statusCode >= 500 || error instanceof Error && error.message === 'MALFORMED_PROFILE') {
        setRecovery('uncertain');
        setPageError('We could not confirm your profile update. Reload your profile before trying again.');
      } else {
        setPageError(ui.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const retrySessionRefresh = async () => {
    try {
      const session = await getCurrentSession();
      setSession(session.data);
      setSessionRefreshNeeded(false);
      setNotice('Profile updated. Account header refreshed.');
    } catch (error: unknown) {
      const ui = toUiApiError(error);
      if (ui.statusCode === 401) { redirectToSignIn(); return; }
      setNotice('Profile updated. Account header could not refresh.');
    }
  };

  return <>
    <AuthBreadcrumb current="Settings" />
    <section className="mx-auto max-w-[1320px] px-4 py-10 lg:py-16 xl:px-0">
      <div className="grid gap-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start">
        <AccountSidebar />
        <div className="space-y-6">
          <section className="overflow-hidden rounded-sm border border-[#e4e7e9] bg-white">
            <h1 className="border-b border-[#e4e7e9] px-6 py-4 text-sm font-medium uppercase">Account Setting</h1>
            {loading ? <p className="p-8 text-[#5f6c72]" role="status">Loading your profile…</p> : pageError && !draft ? <Alert text={pageError}><button className="font-semibold underline" onClick={() => void loadProfile()}>Retry</button></Alert> : draft && profile ? <div className="grid gap-8 p-6 md:grid-cols-[168px_minmax(0,1fr)]">
              <div className="flex justify-center md:pt-2"><Avatar profile={profile} /></div>
              <div>
                {pageError && <Alert text={pageError}>{recovery !== 'none' && <button className="font-semibold underline" onClick={() => void loadProfile()}>Reload profile</button>}</Alert>}
                {notice && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-sm bg-green-50 p-3 text-sm text-green-800" role="status"><span>{notice}</span>{sessionRefreshNeeded && <button className="font-semibold underline" onClick={() => void retrySessionRefresh()}>Retry session refresh</button>}</div>}
                <div className="grid gap-x-4 gap-y-4 md:grid-cols-2">
                  <Field label="Display name" error={errors.displayName ?? validation.displayName}><input className={inputClass} value={draft.displayName} onChange={(event) => change('displayName', event.target.value)} /></Field>
                  <Field label="Username" error={errors.username ?? validation.username}><input className={inputClass} value={draft.username} onChange={(event) => change('username', event.target.value)} /><span className="mt-1 block text-xs text-[#77878f]">Profile label only; sign in with your email.</span></Field>
                  <Field label="Full Name" error={errors.fullName ?? validation.fullName}><input className={inputClass} value={draft.fullName} onChange={(event) => change('fullName', event.target.value)} /></Field>
                  <Field label="Email"><input className={inputClass} disabled value={profile.email} /><span className="mt-1 block text-xs text-[#77878f]">Email changes are not available here.</span></Field>
                  <Field label="Secondary Email" error={errors.secondaryEmail ?? validation.secondaryEmail}><input className={inputClass} value={draft.secondaryEmail} onChange={(event) => change('secondaryEmail', event.target.value)} /></Field>
                  <Field label="Phone Number" error={errors.phone ?? validation.phone}><input className={inputClass} placeholder="+14155550123" value={draft.phone} onChange={(event) => change('phone', event.target.value)} /></Field>
                  <Field label="Country/Region" error={errors.countryCode ?? validation.countryCode}><select className={inputClass} value={draft.countryCode} onChange={(event) => changeCountry(event.target.value)}><option value="">Select country</option>{options.map((option) => <option key={option.code} value={option.code}>{option.name}</option>)}</select></Field>
                  <div className="grid grid-cols-2 gap-4"><Field label="States" error={errors.regionCode ?? validation.regionCode}><select className={inputClass} disabled={!draft.countryCode} value={draft.regionCode} onChange={(event) => change('regionCode', event.target.value)}><option value="">Select state</option>{options.find((option) => option.code === draft.countryCode)?.regions.map((region) => <option key={region.code} value={region.code}>{region.name}</option>)}</select></Field><Field label="Zip Code" error={errors.postalCode ?? validation.postalCode}><input className={inputClass} disabled={!draft.countryCode} value={draft.postalCode} onChange={(event) => change('postalCode', event.target.value)} /></Field></div>
                </div>
                {dirty && <p className="mt-4 text-sm text-amber-700">Unsaved changes will be lost if you leave this page.</p>}
                <button className="mt-6 rounded-sm bg-[#fa8232] px-6 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50" disabled={!canSave} onClick={() => void save()}>{saving ? 'SAVING…' : 'SAVE CHANGES'}</button>
              </div>
            </div> : null}
          </section>
          <div className="grid gap-6 md:grid-cols-2"><UnavailablePanel title="Billing Address" /><UnavailablePanel title="Shipping Address" /></div>
          <ChangePasswordPanel profileDirty={dirty} />
        </div>
      </div>
    </section>
  </>;
}

function AccountSidebar() {
  const entries: Array<{ label: string; to?: string; active?: boolean }> = [
    { label: 'Dashboard', to: '/account/dashboard' }, { label: 'Order History' }, { label: 'Track Order', to: '/track-order' },
    { label: 'Shopping Cart', to: '/cart' }, { label: 'Wishlist', to: '/wishlist' }, { label: 'Compare', to: '/compare' },
    { label: 'Cards & Address' }, { label: 'Browsing History' }, { label: 'Setting', to: '/account/settings', active: true }, { label: 'Log-out' },
  ];
  return <nav aria-label="Account navigation" className="overflow-hidden rounded-sm border border-[#e4e7e9] bg-white py-3 shadow-[0_8px_30px_rgba(0,0,0,.06)]">{entries.map((entry) => entry.to ? <Link key={entry.label} to={entry.to} className={`flex items-center gap-3 px-6 py-3 text-sm ${entry.active ? 'bg-[#fa8232] font-medium text-white' : 'text-[#5f6c72] hover:bg-[#f7f8f9]'}`}><span aria-hidden="true">◇</span>{entry.label}</Link> : <span key={entry.label} aria-disabled="true" title="Available in a separate account feature." className="flex cursor-not-allowed items-center gap-3 px-6 py-3 text-sm text-[#a0a8ac]"><span aria-hidden="true">◇</span>{entry.label}</span>)}</nav>;
}

function Avatar({ profile }: { readonly profile: AccountProfile }) {
  if (profile.avatarUrl) return <img alt="Profile avatar" className="h-36 w-36 rounded-full object-cover" src={profile.avatarUrl} />;
  const initials = profile.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
  return <div aria-label="Profile initials" className="flex h-36 w-36 items-center justify-center rounded-full bg-[#e8f5fb] text-4xl font-semibold text-[#1b6392]">{initials || 'U'}</div>;
}

function Alert({ text, children }: { readonly text: string; readonly children?: ReactNode }) { return <div className="m-5 flex flex-wrap items-center justify-between gap-3 rounded-sm bg-red-50 p-3 text-sm text-red-700" role="alert"><span>{text}</span>{children}</div>; }
function UnavailablePanel({ title }: { readonly title: string }) { return <section className="min-h-36 rounded-sm border border-[#e4e7e9] bg-white"><h2 className="border-b border-[#e4e7e9] px-6 py-4 text-sm font-medium uppercase">{title}</h2><p className="px-6 py-5 text-sm text-[#77878f]">Available in a separate account feature.</p></section>; }

function toDraft(profile: AccountProfile): Draft { return { fullName: profile.fullName, displayName: profile.displayName ?? '', username: profile.username ?? '', secondaryEmail: profile.secondaryEmail ?? '', phone: profile.phone ?? '', countryCode: profile.location?.countryCode ?? '', regionCode: profile.location?.regionCode ?? '', postalCode: profile.location?.postalCode ?? '' }; }
function optional(value: string): string | null { const trimmed = value.trim(); return trimmed === '' ? null : trimmed; }
function toRequest(revision: number, draft: Draft): UpdateProfileRequest { return { expectedRevision: revision, fullName: draft.fullName.trim(), displayName: optional(draft.displayName), username: optional(draft.username), secondaryEmail: optional(draft.secondaryEmail)?.toLowerCase() ?? null, phone: optional(draft.phone), location: draft.countryCode ? { countryCode: draft.countryCode, regionCode: draft.regionCode, postalCode: draft.postalCode } : null }; }
function validateDraft(draft: Draft): FieldErrors {
  const result: FieldErrors = {};
  const nameLength = [...draft.fullName.trim()].length;
  if (nameLength < 2 || nameLength > 100) result.fullName = 'Full name must contain 2 to 100 characters.';
  if (draft.displayName.trim() && [...draft.displayName.trim()].length > 100) result.displayName = 'Display name must contain at most 100 characters.';
  if (draft.username.trim() && !/^[A-Za-z0-9_]{3,30}$/.test(draft.username.trim())) result.username = 'Use 3 to 30 letters, numbers, or underscores.';
  if (draft.secondaryEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.secondaryEmail.trim())) result.secondaryEmail = 'Enter a valid email address.';
  if (draft.phone.trim() && !/^\+[1-9]\d{7,14}$/.test(draft.phone.trim())) result.phone = 'Use international format, for example +14155550123.';
  if (draft.countryCode && draft.countryCode !== 'US') result.countryCode = 'Country is not supported.';
  if (draft.countryCode && draft.regionCode !== 'CA') result.regionCode = 'Select California.';
  if (draft.countryCode && !/^\d{5}$/.test(draft.postalCode)) result.postalCode = 'Zip code must contain exactly five digits.';
  if (!draft.countryCode && (draft.regionCode || draft.postalCode)) result.countryCode = 'Select a country for the complete location.';
  return result;
}
function mapServerErrors(errors?: Record<string, string[]>): FieldErrors { const mapped: FieldErrors = {}; if (!errors) return mapped; for (const [path, messages] of Object.entries(errors)) { const key = path === 'location.countryCode' ? 'countryCode' : path === 'location.regionCode' ? 'regionCode' : path === 'location.postalCode' ? 'postalCode' : path as keyof Draft; if (key in emptyDraft) mapped[key] = messages[0] ?? 'Invalid value.'; } return mapped; }
const emptyDraft: Draft = { fullName: '', displayName: '', username: '', secondaryEmail: '', phone: '', countryCode: '', regionCode: '', postalCode: '' };
function validProfile(value: AccountProfile): boolean { return typeof value === 'object' && value !== null && typeof value.id === 'string' && Number.isInteger(value.revision) && typeof value.fullName === 'string' && typeof value.email === 'string'; }
