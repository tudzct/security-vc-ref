import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentSession } from '../../api/auth';
import { getAccountProfile, updateAccountProfile } from '../../api/accountProfile';
import type { AccountProfile, CurrentSession } from '../../api/types';
import { getApiError } from '../auth/shared';

type ProfileDraft = {
  fullName: string;
  displayName: string;
  username: string;
  secondaryEmail: string;
  phone: string;
  countryCode: string;
  regionCode: string;
  postalCode: string;
};
type ProfileField = keyof ProfileDraft;
type AccountNavigationLink =
  | { label: string; disabled: true; to?: never; current?: never }
  | { label: string; disabled?: false; to: string; current?: boolean };

const fromProfile = (profile: AccountProfile): ProfileDraft => ({
  fullName: profile.fullName,
  displayName: profile.displayName ?? '',
  username: profile.username ?? '',
  secondaryEmail: profile.secondaryEmail ?? '',
  phone: profile.phone ?? '',
  countryCode: profile.location?.countryCode ?? '',
  regionCode: profile.location?.regionCode ?? '',
  postalCode: profile.location?.postalCode ?? '',
});

const countCharacters = (value: string) => Array.from(value.trim()).length;

function AccountNavigation() {
  const links: readonly AccountNavigationLink[] = [
    { label: 'Dashboard', to: '/account/dashboard' },
    { label: 'Order History', disabled: true },
    { label: 'Track Order', to: '/track-order' },
    { label: 'Shopping Cart', to: '/cart' },
    { label: 'Wishlist', to: '/wishlist' },
    { label: 'Compare', to: '/compare' },
    { label: 'Cards & Address', disabled: true },
    { label: 'Browsing History', disabled: true },
    { label: 'Setting', to: '/account/settings', current: true },
    { label: 'Log-out', disabled: true },
  ];

  return (
    <nav aria-label="Account navigation" className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white p-2">
      {links.map((item) => item.disabled ? (
        <span key={item.label} aria-disabled="true" className="flex min-h-10 items-center px-3 text-sm text-[#77878f]">
          {item.label}
          <span className="sr-only">, available in a separate account feature</span>
        </span>
      ) : (
        <Link
          key={item.label}
          to={item.to}
          aria-current={item.current ? 'page' : undefined}
          className={'flex min-h-10 items-center rounded-[2px] px-3 text-sm ' + (item.current ? 'bg-[#fa8232] font-semibold text-white' : 'text-[#5f6c72] hover:bg-[#f2f4f5]')}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function AccountProfilePage() {
  const navigate = useNavigate();
  const requestId = useRef(0);
  const [session, setSession] = useState<CurrentSession | null>(null);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reconciling, setReconciling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProfileField, string>>>({});
  const [recovery, setRecovery] = useState<'none' | 'conflict' | 'uncertain'>('none');
  const [sessionRefreshNeeded, setSessionRefreshNeeded] = useState(false);

  const loadProfile = useCallback(async (mode: 'initial' | 'reload' = 'initial') => {
    const id = ++requestId.current;
    if (mode === 'initial') setLoading(true);
    else setReconciling(true);
    setError('');
    try {
      const current = await getCurrentSession();
      if (id !== requestId.current) return;
      setSession(current.data);
      const result = await getAccountProfile();
      if (id !== requestId.current) return;
      const nextProfile = result.data.profile;
      if (!nextProfile || typeof nextProfile.id !== 'string' || typeof nextProfile.revision !== 'number' ||
          typeof nextProfile.fullName !== 'string' || typeof nextProfile.email !== 'string') {
        throw new Error('malformed profile response');
      }
      setProfile(nextProfile);
      setDraft(fromProfile(nextProfile));
      setRecovery('none');
      setFieldErrors({});
      setSuccess('');
    } catch (cause) {
      if (id !== requestId.current) return;
      const api = getApiError(cause);
      if (api?.statusCode === 401 || api?.code === 'UNAUTHENTICATED') {
        setProfile(null);
        setDraft(null);
        setSession(null);
        navigate('/sign-in', { replace: true });
      } else if (mode === 'initial') {
        setProfile(null);
        setDraft(null);
        setSession(null);
        setError(api?.message ?? 'Unable to load your profile. Please try again.');
      } else {
        setError(api?.message ?? 'Unable to load your profile. Please try again.');
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setReconciling(false);
      }
    }
  }, [navigate]);

  useEffect(() => {
    void loadProfile();
    return () => { requestId.current += 1; };
  }, [loadProfile]);

  const isDirty = useMemo(
    () => !!profile && !!draft && JSON.stringify(draft) !== JSON.stringify(fromProfile(profile)),
    [draft, profile],
  );

  const validate = (value: ProfileDraft): Partial<Record<ProfileField, string>> => {
    const errors: Partial<Record<ProfileField, string>> = {};
    const fullNameLength = countCharacters(value.fullName);
    if (fullNameLength < 2 || fullNameLength > 100) errors.fullName = 'Enter 2 to 100 characters.';
    if (value.displayName && (countCharacters(value.displayName) < 1 || countCharacters(value.displayName) > 100)) errors.displayName = 'Enter up to 100 characters.';
    if (value.username && !/^[A-Za-z0-9_]{3,30}$/.test(value.username)) errors.username = 'Use 3 to 30 letters, numbers, or underscores.';
    if (value.secondaryEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.secondaryEmail.trim()) || value.secondaryEmail.trim().length > 254)) errors.secondaryEmail = 'Enter a valid email address.';
    if (value.phone && !/^\+[1-9][0-9]{7,14}$/.test(value.phone)) errors.phone = 'Use + followed by 8 to 15 digits.';
    const locationTouched = !!(value.countryCode || value.regionCode || value.postalCode);
    if (locationTouched && (!value.countryCode || !value.regionCode || !/^[0-9]{5}$/.test(value.postalCode))) {
      errors.postalCode = 'Choose a country and state, then enter a 5-digit ZIP code.';
    }
    return errors;
  };

  const updateDraft = (field: ProfileField, value: string) => {
    setDraft((current) => current ? { ...current, [field]: value } : current);
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setError('');
    setSuccess('');
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile || !draft || saving || recovery !== 'none') return;
    const errors = validate(draft);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setSaving(true);
    setError('');
    setSuccess('');
    const location = draft.countryCode
      ? { countryCode: draft.countryCode, regionCode: draft.regionCode, postalCode: draft.postalCode }
      : null;
    try {
      const result = await updateAccountProfile({
        expectedRevision: profile.revision,
        fullName: draft.fullName.trim(),
        displayName: draft.displayName.trim() || null,
        username: draft.username.trim() || null,
        secondaryEmail: draft.secondaryEmail.trim().toLowerCase() || null,
        phone: draft.phone.trim() || null,
        location,
      });
      setProfile(result.data.profile);
      setDraft(fromProfile(result.data.profile));
      setRecovery('none');
      setFieldErrors({});
      setSuccess('Profile updated.');
      try {
        const refreshed = await getCurrentSession();
        setSession(refreshed.data);
        setSessionRefreshNeeded(false);
      } catch (cause) {
        const api = getApiError(cause);
        if (api?.statusCode === 401 || api?.code === 'UNAUTHENTICATED') {
          setProfile(null);
          setDraft(null);
          setSession(null);
          navigate('/sign-in', { replace: true });
        } else {
          setSessionRefreshNeeded(true);
        }
      }
    } catch (cause) {
      const api = getApiError(cause);
      if (api?.statusCode === 401 || api?.code === 'UNAUTHENTICATED') {
        setProfile(null);
        setDraft(null);
        setSession(null);
        navigate('/sign-in', { replace: true });
      } else if (api?.statusCode === 409) {
        setRecovery('conflict');
        setError('Your profile changed elsewhere. Reload it before saving again.');
      } else if (api?.statusCode === 400) {
        setError(api.message || 'Please correct the highlighted fields.');
        if (api.errors) {
          const mapped = Object.fromEntries(Object.entries(api.errors).map(([key, messages]) => [key, messages[0]]));
          setFieldErrors(mapped as Partial<Record<ProfileField, string>>);
        }
      } else {
        setRecovery('uncertain');
        setError('We could not confirm your profile update. Reload your profile before trying again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const retrySessionRefresh = async () => {
    try {
      const result = await getCurrentSession();
      setSession(result.data);
      setSessionRefreshNeeded(false);
    } catch (cause) {
      const api = getApiError(cause);
      if (api?.statusCode === 401 || api?.code === 'UNAUTHENTICATED') {
        setProfile(null);
        setDraft(null);
        setSession(null);
        navigate('/sign-in', { replace: true });
      } else {
        setSessionRefreshNeeded(true);
      }
    }
  };

  const textInput = (field: Exclude<ProfileField, 'countryCode' | 'regionCode'>, label: string, type = 'text') => (
    <div className="min-w-0">
      <label htmlFor={field} className="mb-2 block text-sm text-[#191c1f]">{label}</label>
      <input
        id={field}
        type={type}
        value={draft?.[field] ?? ''}
        onChange={(event) => updateDraft(field, event.target.value)}
        maxLength={field === 'username' ? 30 : field === 'secondaryEmail' ? 254 : 400}
        aria-invalid={fieldErrors[field] ? true : undefined}
        aria-describedby={fieldErrors[field] ? `${field}-error` : field === 'username' ? 'username-help' : undefined}
        className="h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-4 text-sm text-[#475156] outline-none focus:border-[#fa8232]"
      />
      {field === 'username' && <p id="username-help" className="mt-1 text-xs text-[#5f6c72]">Profile label only; sign in with your email.</p>}
      {field === 'secondaryEmail' && <p className="mt-1 text-xs text-[#5f6c72]">Informational contact only; it cannot be used to sign in or recover an account.</p>}
      {fieldErrors[field] && <p id={`${field}-error`} className="mt-1 text-xs text-[#b44220]">{fieldErrors[field]}</p>}
    </div>
  );

  if (loading) {
    return <section className="mx-auto grid min-h-[520px] max-w-[1320px] place-items-center px-5 py-16"><p role="status" className="text-[#5f6c72]">Loading your profile…</p></section>;
  }

  return (
    <section className="mx-auto max-w-[1320px] px-5 pb-16 pt-10 sm:pb-24 sm:pt-10 xl:px-0">
      <div className="grid gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
        <AccountNavigation />
        <div className="min-w-0">
          {error && <div role="alert" className="mb-4 rounded border border-[#f3c8bd] bg-[#fff6f3] p-4 text-sm text-[#9b3518]">{error}</div>}
          {success && <div role="status" className="mb-4 rounded border border-[#b9dfc7] bg-[#f0fff4] p-4 text-sm text-[#247246]">{success}</div>}
          {sessionRefreshNeeded && <div role="status" className="mb-4 rounded border border-[#e4e7e9] p-4 text-sm text-[#5f6c72]">Your profile was saved. We could not refresh the account shell yet. <button type="button" onClick={() => void retrySessionRefresh()} className="font-semibold text-[#1b6392] underline">Retry session refresh</button></div>}

          <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
            <h1 className="border-b border-[#e4e7e9] px-6 py-5 text-base font-medium uppercase text-[#191c1f]">Account Setting</h1>
            {!profile || !draft ? (
              <div className="p-6 text-sm text-[#5f6c72]">
                <p>Unable to load your profile. Please try again.</p>
                <button type="button" onClick={() => void loadProfile('reload')} disabled={reconciling} className="mt-3 rounded-[2px] bg-[#fa8232] px-5 py-3 font-semibold text-white disabled:opacity-60">{reconciling ? 'Loading…' : 'Retry'}</button>
              </div>
            ) : (
              <>
                {isDirty && <p className="px-6 pt-5 text-sm text-[#8a4f12]">Unsaved changes will be lost if you leave this page.</p>}
                <form onSubmit={handleSave} className="p-6 sm:p-8">
                  <div className="grid gap-6 md:grid-cols-[152px_minmax(0,1fr)]">
                    <div className="flex justify-center md:justify-start">
                      <div role="img" aria-label={profile.avatarUrl ? 'Current profile avatar' : 'Profile initials placeholder'} className="grid h-32 w-32 place-items-center rounded-full bg-[#eaf5f8] text-3xl font-semibold text-[#1b6392]">
                        {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" className="h-full w-full rounded-full object-cover" /> : Array.from(profile.fullName.trim().split(/\s+/)).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                      </div>
                    </div>
                    <div className="grid min-w-0 gap-x-4 gap-y-5 sm:grid-cols-2">
                      {textInput('displayName', 'Display name')}
                      {textInput('username', 'Username')}
                      {textInput('fullName', 'Full Name')}
                      <div className="min-w-0">
                        <label htmlFor="primary-email" className="mb-2 block text-sm text-[#191c1f]">Email</label>
                        <input id="primary-email" value={profile.email} readOnly className="h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-[#f7f8f9] px-4 text-sm text-[#5f6c72]" />
                        <p className="mt-1 text-xs text-[#5f6c72]">Email changes are not available here.</p>
                      </div>
                      {textInput('secondaryEmail', 'Secondary Email', 'email')}
                      {textInput('phone', 'Phone Number', 'tel')}
                      <div className="sm:col-span-2">
                        <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(130px,.7fr)_minmax(130px,.7fr)]">
                          <div>
                            <label htmlFor="countryCode" className="mb-2 block text-sm text-[#191c1f]">Country/Region</label>
                            <select id="countryCode" value={draft.countryCode} onChange={(event) => {
                              updateDraft('countryCode', event.target.value);
                              updateDraft('regionCode', '');
                              updateDraft('postalCode', '');
                            }} className="h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-3 text-sm text-[#475156]">
                              <option value="">Select country</option><option value="US">United States</option>
                            </select>
                          </div>
                          <div>
                            <label htmlFor="regionCode" className="mb-2 block text-sm text-[#191c1f]">States</label>
                            <select id="regionCode" value={draft.regionCode} onChange={(event) => updateDraft('regionCode', event.target.value)} disabled={!draft.countryCode} className="h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-3 text-sm text-[#475156] disabled:bg-[#f7f8f9]">
                              <option value="">Select state</option>{draft.countryCode === 'US' && <option value="CA">California</option>}
                            </select>
                          </div>
                          {textInput('postalCode', 'Zip Code')}
                        </div>
                        {fieldErrors.countryCode && <p className="mt-1 text-xs text-[#b44220]">{fieldErrors.countryCode}</p>}
                        {fieldErrors.regionCode && <p className="mt-1 text-xs text-[#b44220]">{fieldErrors.regionCode}</p>}
                        {fieldErrors.postalCode && <p className="mt-1 text-xs text-[#b44220]">{fieldErrors.postalCode}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 md:ml-[176px]">
                    <button type="submit" disabled={!isDirty || saving || reconciling || recovery !== 'none' || Object.keys(validate(draft)).length > 0} className="min-h-12 rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold uppercase text-white hover:bg-[#ef7629] disabled:cursor-not-allowed disabled:opacity-60">
                      {saving ? 'Saving…' : 'SAVE CHANGES'}
                    </button>
                    {recovery !== 'none' && <button type="button" onClick={() => void loadProfile('reload')} disabled={reconciling} className="ml-3 min-h-12 rounded-[2px] border border-[#e4e7e9] px-5 text-sm font-semibold text-[#5f6c72] disabled:opacity-60">{reconciling ? 'Reloading…' : 'Reload profile'}</button>}
                  </div>
                </form>
              </>
            )}
          </section>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <section className="rounded-[4px] border border-[#e4e7e9] bg-white">
              <h2 className="border-b border-[#e4e7e9] px-6 py-5 text-base font-medium uppercase">Billing Address</h2>
              <p className="p-6 text-sm text-[#5f6c72]">Available in a separate account feature.</p>
            </section>
            <section className="rounded-[4px] border border-[#e4e7e9] bg-white">
              <h2 className="border-b border-[#e4e7e9] px-6 py-5 text-base font-medium uppercase">Shipping Address</h2>
              <p className="p-6 text-sm text-[#5f6c72]">Available in a separate account feature.</p>
            </section>
          </div>
          <section className="mt-6 rounded-[4px] border border-[#e4e7e9] bg-white">
            <h2 className="border-b border-[#e4e7e9] px-6 py-5 text-base font-medium uppercase">Change Password</h2>
            <p className="p-6 text-sm text-[#5f6c72]">Available in a separate account feature.</p>
          </section>
          {session && <p className="sr-only" aria-live="polite">Signed in as {session.user.fullName}</p>}
        </div>
      </div>
    </section>
  );
}
