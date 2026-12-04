import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth';
import { useAuth } from '../../context/useAuth';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../../utils/auth-errors';
import eyeIcon from '../../assets/clicon/63793.svg';
import arrowIcon from '../../assets/clicon/f5548.svg';
import googleIcon from '../../assets/clicon/8a088.png';
import appleIcon from '../../assets/clicon/f78a0.svg';

type Field = 'email' | 'password';

export function SignInForm({ notice }: { notice?: string }) {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [retrySeconds, setRetrySeconds] = useState(0);
  const [canRetrySession, setCanRetrySession] = useState(false);

  useEffect(() => {
    if (retrySeconds <= 0) return;
    const timer = window.setInterval(() => setRetrySeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [retrySeconds]);

  function validate(): boolean {
    const next: Partial<Record<Field, string>> = {};
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) next.email = 'Enter a valid email address.';
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).byteLength > 72) {
      next.password = 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  function updateEmail(value: string): void {
    setEmail(value);
    setFieldErrors((current) => ({ ...current, email: undefined }));
    setFormError('');
    setCanRetrySession(false);
  }

  function updatePassword(value: string): void {
    setPassword(value);
    setFieldErrors((current) => ({ ...current, password: undefined }));
    setFormError('');
    setCanRetrySession(false);
  }

  async function handleRetrySession(): Promise<void> {
    setSubmitting(true);
    try {
      const response = await authApi.session();
      setAuth({ user: response.data.user, session: response.data.session });
      navigate('/account/dashboard', { replace: true });
    } catch (error: unknown) {
      const apiError = getApiError(error);
      setFormError(apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
      setCanRetrySession(true);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting || retrySeconds > 0 || !validate()) return;
    setSubmitting(true);
    setFormError('');
    setCanRetrySession(false);
    try {
      await authApi.login({ email: email.trim().toLowerCase(), password });
      setPassword('');
      try {
        const session = await authApi.session();
        setAuth({ user: session.data.user, session: session.data.session });
        navigate('/account/dashboard', { replace: true });
      } catch (error: unknown) {
        if (getApiError(error)?.statusCode === 401) {
          setFormError('Unable to keep you signed in. Please allow cookies and try again.');
        } else {
          const apiError = getApiError(error);
          setFormError(apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
          setCanRetrySession(true);
        }
      }
    } catch (error: unknown) {
      const apiError = getApiError(error);
      setPassword('');
      if (!apiError && getNetworkErrorMessage(error) === 'Unable to connect. Please check your connection and try again.') {
        try {
          const session = await authApi.session();
          setAuth({ user: session.data.user, session: session.data.session });
          navigate('/account/dashboard', { replace: true });
          return;
        } catch (sessionError: unknown) {
          if (getApiError(sessionError)?.statusCode === 401) {
            setFormError(getNetworkErrorMessage(error));
          } else {
            const sessionApiError = getApiError(sessionError);
            setFormError(sessionApiError ? errorMessage(sessionApiError) : getNetworkErrorMessage(sessionError));
            setCanRetrySession(true);
          }
        }
      } else if (apiError?.errors) {
        setFieldErrors({
          email: apiError.errors.email?.[0],
          password: apiError.errors.password?.[0],
        });
        setFormError(errorMessage(apiError));
      } else {
        setFormError(apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
      }
      if (apiError?.statusCode === 429 && apiError.retryAfterSeconds) setRetrySeconds(apiError.retryAfterSeconds);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form signin-form" onSubmit={handleSubmit} noValidate>
      <h1 id="signin-heading" className="sr-only">Sign In</h1>
      {notice && <p className="form-notice" role="status">{notice}</p>}
      {formError && <p className="form-alert" role="alert">{formError}</p>}
      <label className="field-label" htmlFor="signin-email">Email Address</label>
      <input id="signin-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => updateEmail(event.target.value)} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'signin-email-error' : undefined} />
      {fieldErrors.email && <small id="signin-email-error" className="field-error">{fieldErrors.email}</small>}
      <div className="signin-label-row">
        <label className="field-label" htmlFor="signin-password">Password</label>
        <Link className="text-link" to="/forgot-password">Forget Password</Link>
      </div>
      <div className="password-field">
        <input id="signin-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => updatePassword(event.target.value)} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'signin-password-error' : undefined} />
        <button className="visibility-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}><img alt="" src={eyeIcon} /></button>
      </div>
      {fieldErrors.password && <small id="signin-password-error" className="field-error">{fieldErrors.password}</small>}
      <button className="primary-button" type="submit" disabled={submitting || retrySeconds > 0}>
        {submitting ? 'SIGNING IN…' : retrySeconds > 0 ? 'TRY AGAIN IN ' + retrySeconds + 's' : 'SIGN IN'}<img alt="" src={arrowIcon} />
      </button>
      {canRetrySession && <button className="text-link signin-retry" type="button" disabled={submitting} onClick={handleRetrySession}>Retry session check</button>}
      <div className="or-divider"><span />or<span /></div>
      <button className="social-button" type="button" disabled><img alt="" src={googleIcon} />Login with Google</button>
      <button className="social-button" type="button" disabled><img alt="" src={appleIcon} />Login with Apple</button>
    </form>
  );
}
