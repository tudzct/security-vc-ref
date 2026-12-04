import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../utils/auth-errors';
import arrowIcon from '../assets/clicon/f5548.svg';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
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
    const normalized = email.trim().toLowerCase();
    if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setFieldError('Enter a valid email address.');
      return false;
    }
    setFieldError('');
    return true;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting || retrySeconds > 0 || !validate()) return;
    setSubmitting(true);
    setFormError('');
    setNotice('');
    try {
      const response = await authApi.requestPasswordRecovery({ email: email.trim().toLowerCase() });
      if (!response.success || response.data.status !== 'REQUEST_ACCEPTED') throw new Error('Unexpected recovery response');
      setNotice(response.message);
    } catch (error: unknown) {
      const apiError = getApiError(error);
      if (apiError?.errors?.email?.[0]) setFieldError(apiError.errors.email[0]);
      if (apiError?.statusCode === 429 && apiError.retryAfterSeconds) setRetryUntil(Date.now() + apiError.retryAfterSeconds * 1000);
      setFormError(apiError
        ? errorMessage(apiError)
        : getNetworkErrorMessage(error) === 'Unable to connect. Please check your connection and try again.'
          ? 'We could not confirm the request outcome. Please check your inbox before requesting another link.'
          : 'Unable to complete your request. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Breadcrumb current="Forgot Password" ancestors={[{ label: 'User Account', to: '/account/dashboard' }]} previous={{ label: 'Sign In', to: '/sign-in' }} />
      <main className="auth-main">
        <section className="auth-card recovery-card" aria-labelledby="forgot-password-heading">
          <div className="recovery-intro">
            <h1 id="forgot-password-heading">Forgot Password</h1>
            <p>Enter the email address associated with your Clicon account.</p>
          </div>
          <form className="recovery-form" onSubmit={handleSubmit} noValidate>
            {notice && <p className="form-notice" role="status">{notice}</p>}
            {formError && <p className="form-alert" role="alert">{formError}</p>}
            <label className="field-label" htmlFor="recovery-email">Email Address</label>
            <input id="recovery-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setFieldError(''); setFormError(''); setNotice(''); }} aria-invalid={Boolean(fieldError)} aria-describedby={fieldError ? 'recovery-email-error' : undefined} />
            {fieldError && <small id="recovery-email-error" className="field-error">{fieldError}</small>}
            <button className="primary-button" type="submit" disabled={submitting || retrySeconds > 0}>
              {submitting ? 'SENDING…' : retrySeconds > 0 ? `TRY AGAIN IN ${retrySeconds}s` : 'SEND CODE'}<img alt="" src={arrowIcon} />
            </button>
          </form>
          <div className="recovery-links">
            <p>Already have an account? <Link className="text-link" to="/sign-in">Sign In</Link></p>
            <p>Don&apos;t have an account? <Link className="text-link" to="/sign-up">Sign Up</Link></p>
          </div>
          <div className="recovery-help">
            <hr />
            <p>You may contact <span>Customer Service</span> for help restoring access to your account.</p>
          </div>
        </section>
      </main>
    </>
  );
}
