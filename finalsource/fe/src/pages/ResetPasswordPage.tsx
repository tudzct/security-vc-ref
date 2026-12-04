import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../api/auth';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { useAuth } from '../context/useAuth';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../utils/auth-errors';
import arrowIcon from '../assets/clicon/f5548.svg';
import eyeIcon from '../assets/clicon/63793.svg';

type Field = 'password' | 'confirmPassword';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearAuth } = useAuth();
  const codes = searchParams.getAll('code');
  const recoveryCode = codes.length === 1 ? codes[0] ?? '' : '';
  const hasRecoveryCode = codes.length === 1 && Boolean(recoveryCode.trim());
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [uncertainOutcome, setUncertainOutcome] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [retryUntil, setRetryUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const retrySeconds = Math.max(0, Math.ceil((retryUntil - now) / 1000));

  useEffect(() => {
    if (retryUntil <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [retryUntil]);

  function validate(): boolean {
    const errors: Partial<Record<Field, string>> = {};
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).byteLength > 72) {
      errors.password = 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
    }
    if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting || retrySeconds > 0 || !hasRecoveryCode || !validate()) return;
    setSubmitting(true);
    setFormError('');
    setUncertainOutcome(false);
    try {
      const response = await authApi.resetPassword({ recoveryCode, password, confirmPassword });
      if (!response.success || response.data.status !== 'PASSWORD_RESET') throw new Error('Unexpected reset response');
      setPassword('');
      setConfirmPassword('');
      clearAuth();
      navigate('/sign-in', {
        replace: true,
        state: { notice: response.message || 'Password reset successfully. Please sign in.' },
      });
    } catch (error: unknown) {
      const apiError = getApiError(error);
      setPassword('');
      setConfirmPassword('');
      setFieldErrors({});
      if (apiError?.statusCode === 429 && apiError.retryAfterSeconds) setRetryUntil(Date.now() + apiError.retryAfterSeconds * 1000);
      if (apiError?.code === 'VALIDATION_ERROR' && apiError.errors) {
        setFieldErrors({ password: apiError.errors.password?.[0], confirmPassword: apiError.errors.confirmPassword?.[0] });
      }
      if (!apiError && getNetworkErrorMessage(error) === 'Unable to connect. Please check your connection and try again.') {
        setUncertainOutcome(true);
        setFormError('We could not confirm the result. Try signing in with your new password, or request a new recovery link.');
      } else if (apiError) {
        setFormError(errorMessage(apiError));
      } else {
        setFormError('Unable to complete your request. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Breadcrumb current="Reset Password" ancestors={[{ label: 'User Account', to: '/account/dashboard' }, { label: 'Sign In', to: '/sign-in' }]} previous={{ label: 'Forget Password', to: '/forgot-password' }} />
      <main className="auth-main">
        <section className="auth-card recovery-card" aria-labelledby="reset-password-heading">
          <div className="recovery-intro">
            <h1 id="reset-password-heading">Reset Password</h1>
            <p>Enter and confirm your new password.</p>
          </div>
          <form className="recovery-form" onSubmit={handleSubmit} noValidate>
            {!hasRecoveryCode && <p className="form-alert" role="alert">Open the password recovery link from your email.</p>}
            {formError && <p className="form-alert" role="alert">{formError}</p>}
            <label className="field-label" htmlFor="reset-password">Password</label>
            <div className="password-field">
              <input id="reset-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="8+ characters" value={password} onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: undefined })); }} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'reset-password-error' : undefined} />
              <button className="visibility-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}><img alt="" src={eyeIcon} /></button>
            </div>
            {fieldErrors.password && <small id="reset-password-error" className="field-error">{fieldErrors.password}</small>}

            <label className="field-label" htmlFor="confirm-reset-password">Confirm Password</label>
            <div className="password-field">
              <input id="confirm-reset-password" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setFieldErrors((current) => ({ ...current, confirmPassword: undefined })); }} aria-invalid={Boolean(fieldErrors.confirmPassword)} aria-describedby={fieldErrors.confirmPassword ? 'confirm-reset-password-error' : undefined} />
              <button className="visibility-button" type="button" aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword((visible) => !visible)}><img alt="" src={eyeIcon} /></button>
            </div>
            {fieldErrors.confirmPassword && <small id="confirm-reset-password-error" className="field-error">{fieldErrors.confirmPassword}</small>}

            <button className="primary-button" type="submit" disabled={submitting || retrySeconds > 0 || !hasRecoveryCode}>
              {submitting ? 'RESETTING…' : retrySeconds > 0 ? `TRY AGAIN IN ${retrySeconds}s` : 'RESET PASSWORD'}<img alt="" src={arrowIcon} />
            </button>
          </form>
          {(uncertainOutcome || !hasRecoveryCode || formError.includes('recovery link')) && (
            <div className="recovery-links">
              {uncertainOutcome && <p><Link className="text-link" to="/sign-in">Sign In</Link></p>}
              <p><Link className="text-link" to="/forgot-password">Request a new link</Link></p>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
