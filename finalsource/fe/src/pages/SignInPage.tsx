import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentSession, signIn, toSafeApiError } from '../api/auth';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useAuth } from '../context/AuthContext';
import { clearPendingRegistration } from '../utils/pendingRegistration';
import eye from '../assets/clicon/63793.svg';
import arrow from '../assets/clicon/f95d5.svg';
import google from '../assets/clicon/8a088.png';
import apple from '../assets/clicon/f78a0.svg';

type FieldErrors = Record<string, string[]>;
type SessionCheckPurpose = 'entry' | 'confirmation';

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthenticated, clearAuthentication } = useAuth();
  const checkedOnEntry = useRef(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);
  const [isCheckingSession, setCheckingSession] = useState(true);
  const [retryPurpose, setRetryPurpose] = useState<SessionCheckPurpose | null>(null);
  const [retryDeadline, setRetryDeadline] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const navigationMessage = typeof location.state === 'object' && location.state !== null && 'message' in location.state && typeof location.state.message === 'string' ? location.state.message : '';

  const resolveSession = useCallback(async (purpose: SessionCheckPurpose): Promise<'authenticated' | 'unauthenticated' | 'unavailable'> => {
    setCheckingSession(true);
    setFormError('');
    try {
      const response = await getCurrentSession();
      setAuthenticated(response.data);
      clearPendingRegistration();
      navigate('/account/dashboard', { replace: true });
      return 'authenticated';
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        clearAuthentication();
        setRetryPurpose(null);
        if (purpose === 'confirmation') setFormError('Unable to keep you signed in. Please allow cookies and try again.');
        return 'unauthenticated';
      }
      setFormError(safe.message);
      setRetryPurpose(purpose);
      return 'unavailable';
    } finally {
      setCheckingSession(false);
    }
  }, [clearAuthentication, navigate, setAuthenticated]);

  useEffect(() => {
    if (checkedOnEntry.current) return;
    checkedOnEntry.current = true;
    void resolveSession('entry');
  }, [resolveSession]);

  useEffect(() => {
    if (!retryDeadline) {
      setRemainingSeconds(0);
      return;
    }
    const update = () => {
      const remaining = Math.max(0, Math.ceil((retryDeadline - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining === 0) setRetryDeadline(null);
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [retryDeadline]);

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) errors.email = ['Enter a valid email address.'];
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) errors.password = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
    return errors;
  };

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (isSubmitting || isCheckingSession || retryDeadline) return;
    const errors = validate();
    setFieldErrors(errors);
    setFormError('');
    setRetryPurpose(null);
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      setPassword('');
      await resolveSession('confirmation');
    } catch (error: unknown) {
      setPassword('');
      const safe = toSafeApiError(error);
      if (!safe.hasResponse) {
        const result = await resolveSession('confirmation');
        if (result === 'unauthenticated') setFormError(safe.message);
        return;
      }
      setFieldErrors(safe.fieldErrors);
      setFormError(safe.message);
      if (safe.statusCode === 429 && safe.retryAfterSeconds && safe.retryAfterSeconds > 0) {
        setRetryDeadline(Date.now() + safe.retryAfterSeconds * 1000);
        setRemainingSeconds(safe.retryAfterSeconds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const busy = isSubmitting || isCheckingSession;
  return (
    <CliconAuthLayout trail={['Home', 'User Account', 'Sign In']} mainClassName="signin-main">
      <section className="auth-card signin-card" aria-labelledby="signin-tab">
        <div className="auth-tabs"><span id="signin-tab" className="active">Sign In</span><Link to="/sign-up">Sign Up</Link></div>
        {navigationMessage && !formError && <div className="form-success" role="status">{navigationMessage}</div>}
        {formError && <div className="form-alert" role="alert">{formError}</div>}
        {retryPurpose && <button className="inline-retry" type="button" disabled={busy} onClick={() => void resolveSession(retryPurpose)}>Retry session check</button>}
        <form onSubmit={(event) => void submit(event)} noValidate>
          <label htmlFor="signin-email">Email Address</label>
          <input id="signin-email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'signin-email-error' : undefined} disabled={busy} />
          {fieldErrors.email && <div id="signin-email-error">{fieldErrors.email.map((message) => <p className="field-error" key={message}>{message}</p>)}</div>}
          <div className="label-row"><label htmlFor="signin-password">Password</label><Link className="policy-text" to="/forgot-password">Forget Password</Link></div>
          <span className="password-field"><input id="signin-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'signin-password-error' : undefined} disabled={busy} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} disabled={busy}><img src={eye} alt="" /></button></span>
          {fieldErrors.password && <div id="signin-password-error">{fieldErrors.password.map((message) => <p className="field-error" key={message}>{message}</p>)}</div>}
          <button className="primary-button" type="submit" disabled={busy || Boolean(retryDeadline)} aria-describedby={remainingSeconds > 0 ? 'signin-retry-delay' : undefined}>{isSubmitting ? 'SIGNING IN...' : isCheckingSession ? 'CHECKING SESSION...' : remainingSeconds > 0 ? `TRY AGAIN IN ${remainingSeconds}s` : 'SIGN IN'}<img src={arrow} alt="" /></button>
          {remainingSeconds > 0 && <p id="signin-retry-delay" className="retry-delay" role="status" aria-live="polite">You can try again in {remainingSeconds} seconds.</p>}
        </form>
        <div className="or-divider"><span>or</span></div>
        <button className="social-button" type="button" disabled title="Google sign-in is not available"><img src={google} alt="" />Login with Google</button>
        <button className="social-button" type="button" disabled title="Apple sign-in is not available"><img src={apple} alt="" />Login with Apple</button>
      </section>
    </CliconAuthLayout>
  );
}
