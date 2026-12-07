import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth';
import { useAuth } from '../../context/useAuth';
import { errorMessage, getApiError } from '../../utils/auth-errors';

type PasswordValues = { currentPassword: string; newPassword: string; confirmPassword: string };
type FieldErrors = Partial<Record<keyof PasswordValues, string[]>>;
type TouchedFields = Partial<Record<keyof PasswordValues, boolean>>;
type Visibility = Record<keyof PasswordValues, boolean>;

const EMPTY_VALUES: PasswordValues = { currentPassword: '', newPassword: '', confirmPassword: '' };
const UNKNOWN_RESULT = 'We could not confirm whether your password changed.';

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

function validate(values: PasswordValues): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.currentPassword) errors.currentPassword = ['Current password is required.'];
  else if (utf8Bytes(values.currentPassword) > 72) errors.currentPassword = ['Current password must be no more than 72 UTF-8 bytes.'];
  const sameAsCurrent = values.currentPassword.length > 0 && values.newPassword === values.currentPassword;
  if (sameAsCurrent) {
    errors.newPassword = ['Choose a different new password.'];
  } else if (Array.from(values.newPassword).length < 8 || utf8Bytes(values.newPassword) > 72) {
    errors.newPassword = ['New password must contain at least 8 characters and no more than 72 UTF-8 bytes.'];
  }
  if (!sameAsCurrent && (Array.from(values.confirmPassword).length < 8 || utf8Bytes(values.confirmPassword) > 72)) {
    errors.confirmPassword = ['Confirm password must contain at least 8 characters and no more than 72 UTF-8 bytes.'];
  } else if (values.confirmPassword !== values.newPassword) {
    errors.confirmPassword = ['Passwords do not match.'];
  }
  return errors;
}

function EyeIcon({ visible }: { visible: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="change-password-eye-icon" fill="none">
    <path d="M12 4.25C4.5 4.25 1.5 12 1.5 12S4.5 19.75 12 19.75 22.5 12 22.5 12 19.5 4.25 12 4.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    {!visible && <path d="m4 4 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
  </svg>;
}

export function ChangePasswordPanel({ settingsDirty }: { settingsDirty: boolean }) {
  const navigate = useNavigate();
  const { clearAuth, setAuth } = useAuth();
  const [values, setValues] = useState<PasswordValues>(EMPTY_VALUES);
  const [visibility, setVisibility] = useState<Visibility>({ currentPassword: false, newPassword: false, confirmPassword: false });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [feedback, setFeedback] = useState('');
  const [pending, setPending] = useState(false);
  const [sessionCheck, setSessionCheck] = useState<'idle' | 'checking' | 'ready' | 'failed'>('idle');
  const [retryUntil, setRetryUntil] = useState<number | null>(null);
  const [clock, setClock] = useState(Date.now());
  const active = useRef(true);
  const requestId = useRef(0);
  const localErrors = useMemo(() => validate(values), [values]);
  const retrySeconds = retryUntil === null ? 0 : Math.max(0, Math.ceil((retryUntil - clock) / 1000));

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; requestId.current += 1; };
  }, []);
  useEffect(() => {
    if (retryUntil === null) return;
    const timer = window.setInterval(() => setClock(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [retryUntil]);

  function clearForm() {
    setValues(EMPTY_VALUES);
    setVisibility({ currentPassword: false, newPassword: false, confirmPassword: false });
    setTouched({});
  }

  function updateValue(field: keyof PasswordValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFeedback('');
  }

  async function checkSession() {
    const currentRequest = ++requestId.current;
    setSessionCheck('checking');
    setFeedback(UNKNOWN_RESULT);
    try {
      const response = await authApi.session();
      if (!active.current || requestId.current !== currentRequest) return;
      setAuth({ user: response.data.user, session: response.data.session });
      setSessionCheck('ready');
      setFeedback(UNKNOWN_RESULT);
    } catch (error: unknown) {
      if (!active.current || requestId.current !== currentRequest) return;
      if (getApiError(error)?.statusCode === 401) {
        clearAuth();
        navigate('/sign-in', {
          replace: true,
          state: { notice: 'Try your new password. If you cannot sign in, use password recovery.' },
        });
        return;
      }
      setSessionCheck('failed');
      setFeedback('We could not check your session. Password changes are disabled until you can check again.');
    }
  }

  function showSignIn(notice?: string) {
    clearAuth();
    clearForm();
    navigate('/sign-in', { replace: true, ...(notice ? { state: { notice } } : {}) });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || settingsDirty || retrySeconds > 0 || sessionCheck === 'checking' || sessionCheck === 'failed') return;
    const errors = validate(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setTouched({ currentPassword: true, newPassword: true, confirmPassword: true });
      return;
    }

    const currentRequest = ++requestId.current;
    setPending(true);
    setFeedback('');
    setFieldErrors({});
    setRetryUntil(null);
    try {
      const response = await authApi.changePassword(values);
      if (!active.current || requestId.current !== currentRequest) return;
      if (response.data?.requiresSignIn !== true || response.message !== 'Password changed successfully. Please sign in.') {
        clearForm();
        setPending(false);
        await checkSession();
        return;
      }
      showSignIn(response.message);
      return;
    } catch (error: unknown) {
      if (!active.current || requestId.current !== currentRequest) return;
      const apiError = getApiError(error);
      if (!apiError) {
        clearForm();
        setPending(false);
        await checkSession();
        return;
      }
      clearForm();
      if (apiError.statusCode === 401) {
        showSignIn();
      } else if (apiError.statusCode === 400) {
        const errors = apiError.errors ?? {};
        if (apiError.code === 'CURRENT_PASSWORD_INCORRECT') {
          setFeedback('');
          setFieldErrors({ currentPassword: ['Current password is incorrect.'] });
        } else {
          setFeedback(errorMessage(apiError));
          setFieldErrors({
            currentPassword: errors.currentPassword,
            newPassword: errors.newPassword,
            confirmPassword: errors.confirmPassword,
          });
        }
      } else if (apiError.statusCode === 429) {
        const wait = apiError.retryAfterSeconds;
        const waitSeconds = typeof wait === 'number' && Number.isInteger(wait) && wait > 0 ? wait : 1;
        setRetryUntil(Date.now() + waitSeconds * 1000);
        setClock(Date.now());
        setFeedback(apiError.message instanceof Array ? apiError.message.join(' ') : apiError.message);
      } else if (apiError.statusCode === 503) {
        setFeedback('Password change is temporarily unavailable. Please try again later.');
      } else if (apiError.statusCode >= 500) {
        setFeedback('Unable to complete your request. Please try again later.');
      } else {
        setFeedback(errorMessage(apiError));
      }
    } finally {
      if (active.current && requestId.current === currentRequest) setPending(false);
    }
  }

  const disabled = pending || settingsDirty || retrySeconds > 0 || sessionCheck === 'checking' || sessionCheck === 'failed';

  return <section className="change-password-panel" aria-labelledby="change-password-heading">
    <div className="change-password-heading"><h2 id="change-password-heading">CHANGE PASSWORD</h2></div>
    <form className="change-password-body" onSubmit={submit} noValidate>
      {settingsDirty && <p className="profile-unsaved change-password-unsaved" role="status">Save or discard your settings changes first; changing your password will sign you out.</p>}
      {feedback && <div className="profile-alert change-password-feedback" role="alert"><p>{feedback}</p>
        {sessionCheck === 'failed' && <button className="text-link" type="button" onClick={() => void checkSession()}>Check session again</button>}
      </div>}
      <div className="change-password-fields">
        {(['currentPassword', 'newPassword', 'confirmPassword'] as const).map((field) => {
          const label = field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm Password';
          const message = fieldErrors[field] ?? (touched[field] ? localErrors[field] : undefined);
          return <div className="change-password-field" key={field}>
            <label htmlFor={`change-password-${field}`}>{label}</label>
            <div className="change-password-input-wrap">
              <input
                id={`change-password-${field}`}
                type={visibility[field] ? 'text' : 'password'}
                value={values[field]}
                autoComplete={field === 'currentPassword' ? 'current-password' : 'new-password'}
                placeholder={field === 'newPassword' ? '8+ characters' : undefined}
                aria-invalid={Boolean(message)}
                aria-describedby={field === 'newPassword' ? 'change-password-guidance' : message ? `change-password-${field}-error` : undefined}
                onChange={(event) => updateValue(field, event.target.value)}
                onBlur={() => setTouched((current) => ({ ...current, [field]: true }))}
              />
              <button
                className="change-password-visibility"
                type="button"
                aria-label={`${visibility[field] ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
                aria-pressed={visibility[field]}
                onClick={() => setVisibility((current) => ({ ...current, [field]: !current[field] }))}
              ><EyeIcon visible={visibility[field]} /></button>
            </div>
            {field === 'newPassword' && <small id="change-password-guidance">At least 8 characters, up to 72 UTF-8 bytes.</small>}
            {message && <span className="profile-field-error" id={`change-password-${field}-error`} role="alert">{message[0]}</span>}
          </div>;
        })}
      </div>
      <Link className="change-password-recovery" to="/forgot-password" onClick={clearForm}>Forgot your password?</Link>
      <button className="primary-button change-password-submit" type="submit" disabled={disabled}>
        {pending ? 'CHANGING…' : retrySeconds > 0 ? `TRY AGAIN IN ${retrySeconds}s` : 'CHANGE PASSWORD'}
      </button>
    </form>
  </section>;
}
