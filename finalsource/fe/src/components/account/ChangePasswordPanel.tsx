import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { changePassword, getCurrentSession, isInconclusiveMutationError, toUiApiError } from '../../api';
import { useAuthStore } from '../../store/authStore';
import eyeIcon from '../../assets/clicon/63793.svg';

interface Props { readonly settingsDirty: boolean }
interface PasswordFields { currentPassword: string; newPassword: string; confirmPassword: string }
type FieldName = keyof PasswordFields;
type FieldErrors = Partial<Record<FieldName, string>>;
type UncertainState = 'none' | 'checking' | 'resolved' | 'check-failed';

const emptyFields: PasswordFields = { currentPassword: '', newPassword: '', confirmPassword: '' };
const emptyVisibility = { currentPassword: false, newPassword: false, confirmPassword: false };

export function ChangePasswordPanel({ settingsDirty }: Props) {
  const navigate = useNavigate();
  const clearSession = useAuthStore((state) => state.clearSession);
  const setSession = useAuthStore((state) => state.setSession);
  const [fields, setFields] = useState<PasswordFields>(emptyFields);
  const [visibility, setVisibility] = useState(emptyVisibility);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [retryDeadline, setRetryDeadline] = useState<number | null>(null);
  const [retrySeconds, setRetrySeconds] = useState(0);
  const [uncertainState, setUncertainState] = useState<UncertainState>('none');
  const mutationNumber = useRef(0);
  const sessionCheckNumber = useRef(0);

  useEffect(() => () => { mutationNumber.current += 1; sessionCheckNumber.current += 1; }, []);
  useEffect(() => {
    if (retryDeadline === null) { setRetrySeconds(0); return; }
    const update = () => {
      const remaining = Math.max(0, Math.ceil((retryDeadline - Date.now()) / 1000));
      setRetrySeconds(remaining);
      if (remaining === 0) setRetryDeadline(null);
    };
    update();
    const interval = window.setInterval(update, 250);
    return () => window.clearInterval(interval);
  }, [retryDeadline]);

  const resetSecrets = useCallback(() => {
    setFields(emptyFields);
    setVisibility(emptyVisibility);
  }, []);

  const goToSignIn = useCallback((message?: string) => {
    resetSecrets();
    clearSession();
    navigate('/sign-in', { replace: true, state: message ? { message } : undefined });
  }, [clearSession, navigate, resetSecrets]);

  const checkSession = useCallback(async () => {
    const current = ++sessionCheckNumber.current;
    setUncertainState('checking');
    try {
      const response = await getCurrentSession();
      if (current !== sessionCheckNumber.current) return;
      setSession(response.data);
      setUncertainState('resolved');
    } catch (error: unknown) {
      if (current !== sessionCheckNumber.current) return;
      const ui = toUiApiError(error);
      if (ui.statusCode === 401) {
        goToSignIn('Try your new password. If you cannot sign in, use password recovery.');
        return;
      }
      setUncertainState('check-failed');
    }
  }, [goToSignIn, setSession]);

  const change = (field: FieldName, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    if (uncertainState === 'resolved') setUncertainState('none');
  };

  const validation = useMemo(() => validate(fields), [fields]);
  const blocked = settingsDirty || submitting || retrySeconds > 0 || uncertainState === 'checking' || uncertainState === 'check-failed';

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (blocked) return;
    const errors = validate(fields);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    const current = ++mutationNumber.current;
    setSubmitting(true);
    setFieldErrors({});
    setFeedback('');
    setUncertainState('none');
    try {
      const response = await changePassword(fields);
      if (current !== mutationNumber.current) return;
      if (response.data.requiresSignIn !== true) throw new Error('MALFORMED_CHANGE_PASSWORD_RESPONSE');
      goToSignIn('Password changed successfully. Please sign in.');
    } catch (error: unknown) {
      if (current !== mutationNumber.current) return;
      resetSecrets();
      if (isInconclusiveMutationError(error)) {
        setFeedback('We could not confirm whether your password changed.');
        void checkSession();
        return;
      }

      const ui = toUiApiError(error);
      if (ui.statusCode === 401) { goToSignIn(); return; }
      if (ui.code === 'CURRENT_PASSWORD_INCORRECT') setFieldErrors({ currentPassword: 'Current password is incorrect.' });
      else if (ui.code === 'VALIDATION_ERROR') setFieldErrors(mapErrors(ui.errors));
      else if (ui.code === 'PASSWORD_CHANGE_RATE_LIMITED' && ui.retryAfterSeconds) {
        setRetryDeadline(Date.now() + ui.retryAfterSeconds * 1000);
      }
      setFeedback(ui.message);
    } finally {
      if (current === mutationNumber.current) setSubmitting(false);
    }
  };

  return <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white font-['Public_Sans']">
    <h2 className="flex h-[52px] items-center border-b border-[#e4e7e9] px-6 text-sm font-medium uppercase leading-5 text-[#191c1f]">Change Password</h2>
    <form className="space-y-6 pb-6" onSubmit={submit} noValidate>
      <div className="space-y-4 px-6 pt-6">
        <PasswordInput id="current-password" label="Current Password" autoComplete="current-password" value={fields.currentPassword} visible={visibility.currentPassword} error={fieldErrors.currentPassword} disabled={submitting} onChange={(value) => change('currentPassword', value)} onToggle={() => setVisibility((current) => ({ ...current, currentPassword: !current.currentPassword }))} />
        <PasswordInput id="new-password" label="New Password" placeholder="8+ characters" autoComplete="new-password" value={fields.newPassword} visible={visibility.newPassword} error={fieldErrors.newPassword} disabled={submitting} onChange={(value) => change('newPassword', value)} onToggle={() => setVisibility((current) => ({ ...current, newPassword: !current.newPassword }))} />
        <PasswordInput id="confirm-password" label="Confirm Password" autoComplete="new-password" value={fields.confirmPassword} visible={visibility.confirmPassword} error={fieldErrors.confirmPassword} disabled={submitting} onChange={(value) => change('confirmPassword', value)} onToggle={() => setVisibility((current) => ({ ...current, confirmPassword: !current.confirmPassword }))} />
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-[#77878f]">At least 8 characters, up to 72 UTF-8 bytes.</p>
          <Link className="font-medium text-[#2da5f3]" to="/forgot-password" onClick={resetSecrets}>Forgot your password?</Link>
        </div>
        {settingsDirty && <p className="rounded-sm bg-amber-50 p-3 text-sm text-amber-800" role="status">Save or discard your settings changes first; changing your password will sign you out.</p>}
        {feedback && <div className="rounded-sm bg-red-50 p-3 text-sm text-red-700" role="alert">
          <p>{feedback}</p>
          {retrySeconds > 0 && <p className="mt-1">Try again in {retrySeconds} second{retrySeconds === 1 ? '' : 's'}.</p>}
          {uncertainState === 'checking' && <p className="mt-1" role="status">Checking your current session…</p>}
          {uncertainState === 'check-failed' && <button type="button" className="mt-2 font-semibold underline" onClick={() => void checkSession()}>Check session again</button>}
          {(uncertainState === 'resolved' || uncertainState === 'check-failed') && <span className="mt-2 block"><Link className="font-semibold underline" to="/forgot-password" onClick={resetSecrets}>Use password recovery</Link></span>}
        </div>}
      </div>
      <div className="px-6">
        <button className="flex h-12 items-center justify-center rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold uppercase tracking-[.168px] text-white hover:bg-[#de732b] disabled:cursor-not-allowed disabled:opacity-60" disabled={blocked || Object.keys(validation).length > 0 && submitting}>
          {submitting ? 'CHANGING PASSWORD…' : 'CHANGE PASSWORD'}
        </button>
      </div>
    </form>
  </section>;
}

interface PasswordInputProps {
  readonly id: string; readonly label: string; readonly value: string; readonly visible: boolean;
  readonly error?: string; readonly placeholder?: string; readonly autoComplete: string; readonly disabled: boolean;
  readonly onChange: (value: string) => void; readonly onToggle: () => void;
}

function PasswordInput({ id, label, value, visible, error, placeholder, autoComplete, disabled, onChange, onToggle }: PasswordInputProps) {
  return <div>
    <label className="block text-sm leading-5 text-[#191c1f]" htmlFor={id}>{label}</label>
    <div className="relative mt-2">
      <input id={id} className={`h-11 w-full rounded-[2px] border bg-white px-[15px] pr-12 text-sm text-[#191c1f] outline-none focus:border-[#fa8232] ${error ? 'border-red-500' : 'border-[#e4e7e9]'}`} type={visible ? 'text' : 'password'} placeholder={placeholder} autoComplete={autoComplete} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
      <button type="button" className="absolute right-[15px] top-3" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onClick={onToggle} disabled={disabled}><img alt="" className="h-5 w-5" src={eyeIcon} /></button>
    </div>
    {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
  </div>;
}

function validate(fields: PasswordFields): FieldErrors {
  const errors: FieldErrors = {};
  if (fields.currentPassword.length === 0) errors.currentPassword = 'Current password is required.';
  else if (bytes(fields.currentPassword) > 72) errors.currentPassword = 'Current password must be at most 72 UTF-8 bytes.';
  if ([...fields.newPassword].length < 8) errors.newPassword = 'New password must contain at least 8 characters.';
  else if (bytes(fields.newPassword) > 72) errors.newPassword = 'New password must be at most 72 UTF-8 bytes.';
  else if (fields.newPassword === fields.currentPassword) errors.newPassword = 'Choose a different new password.';
  if ([...fields.confirmPassword].length < 8) errors.confirmPassword = 'Confirm password must contain at least 8 characters.';
  else if (bytes(fields.confirmPassword) > 72) errors.confirmPassword = 'Confirm password must be at most 72 UTF-8 bytes.';
  else if (fields.confirmPassword !== fields.newPassword) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}

function bytes(value: string): number { return new TextEncoder().encode(value).byteLength; }
function mapErrors(errors?: Record<string, string[]>): FieldErrors {
  return {
    currentPassword: errors?.currentPassword?.[0],
    newPassword: errors?.newPassword?.[0],
    confirmPassword: errors?.confirmPassword?.[0],
  };
}
