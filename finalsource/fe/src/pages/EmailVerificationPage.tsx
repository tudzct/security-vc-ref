import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi, type PendingRegistration } from '../api/auth';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import arrowIcon from '../assets/clicon/f95d5.svg';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../utils/auth-errors';

function readPendingRegistration(): PendingRegistration | null {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem('clicon.pendingRegistration') ?? 'null');
    if (typeof value !== 'object' || value === null) return null;
    const pending = value as Partial<PendingRegistration>;
    if (typeof pending.registrationId !== 'string' || typeof pending.email !== 'string' || typeof pending.expiresAt !== 'string' || typeof pending.resendAvailableAt !== 'string') return null;
    return pending as PendingRegistration;
  } catch {
    return null;
  }
}

export function EmailVerificationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState<PendingRegistration | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [retryAt, setRetryAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const notice = (location.state as { notice?: string } | null)?.notice;
  const terminal = now >= (pending ? Date.parse(pending.expiresAt) : Number.POSITIVE_INFINITY);
  const waiting = retryAt > now;

  useEffect(() => {
    const recovered = readPendingRegistration();
    if (!recovered) {
      sessionStorage.removeItem('clicon.pendingRegistration');
      navigate('/sign-up', { replace: true, state: { notice: 'Your registration details are unavailable. Please register again.' } });
      return;
    }
    setPending(recovered);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [navigate]);

  async function handleVerify(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!pending || verifying || resending || terminal || waiting) return;
    if (!/^[0-9]{6}$/.test(code)) {
      setError('Enter the six-digit verification code.');
      return;
    }
    setVerifying(true);
    setError('');
    setStatus('');
    try {
      const response = await authApi.verify({ registrationId: pending.registrationId, code });
      sessionStorage.removeItem('clicon.pendingRegistration');
      setCode('');
      navigate('/sign-in', { state: { notice: response.message } });
    } catch (caught: unknown) {
      const apiError = getApiError(caught);
      setError(apiError ? errorMessage(apiError) : getNetworkErrorMessage(caught));
      if (apiError?.retryAfterSeconds) setRetryAt(Date.now() + apiError.retryAfterSeconds * 1000);
      if (apiError?.code === 'ALREADY_VERIFIED' || apiError?.code === 'EMAIL_ALREADY_REGISTERED') {
        sessionStorage.removeItem('clicon.pendingRegistration');
        navigate('/sign-in', { state: { notice: errorMessage(apiError) } });
      } else if (apiError?.code === 'VERIFICATION_ATTEMPTS_EXHAUSTED' || apiError?.code === 'VERIFICATION_EXPIRED' || apiError?.code === 'REGISTRATION_NOT_FOUND') {
        sessionStorage.removeItem('clicon.pendingRegistration');
        navigate('/sign-up', { replace: true, state: { notice: errorMessage(apiError) } });
      }
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend(): Promise<void> {
    if (!pending || verifying || resending || terminal || waiting) return;
    setResending(true);
    setCode('');
    setError('');
    setStatus('');
    try {
      const response = await authApi.resend({ registrationId: pending.registrationId });
      const updated = { ...pending, expiresAt: response.data.expiresAt, resendAvailableAt: response.data.resendAvailableAt };
      sessionStorage.setItem('clicon.pendingRegistration', JSON.stringify(updated));
      setPending(updated);
      setStatus(response.message);
    } catch (caught: unknown) {
      const apiError = getApiError(caught);
      setError(apiError ? errorMessage(apiError) : getNetworkErrorMessage(caught));
      if (apiError?.retryAfterSeconds) setRetryAt(Date.now() + apiError.retryAfterSeconds * 1000);
      if (apiError?.code === 'ALREADY_VERIFIED' || apiError?.code === 'EMAIL_ALREADY_REGISTERED') {
        sessionStorage.removeItem('clicon.pendingRegistration');
        navigate('/sign-in', { state: { notice: errorMessage(apiError) } });
      } else if (apiError?.code === 'VERIFICATION_DELIVERY_FAILED' || apiError?.code === 'VERIFICATION_EXPIRED' || apiError?.code === 'REGISTRATION_NOT_FOUND' || apiError?.code === 'VERIFICATION_ATTEMPTS_EXHAUSTED') {
        sessionStorage.removeItem('clicon.pendingRegistration');
        navigate('/sign-up', { replace: true, state: { notice: errorMessage(apiError) } });
      }
    } finally {
      setResending(false);
    }
  }

  return (
    <>
      <Breadcrumb current="Email Verification" previous={{ label: 'Sign Up', to: '/sign-up' }} />
      <main className="auth-main">
        <section className="auth-card verify-card" aria-labelledby="verify-heading">
          <div className="verify-intro">
            <h1 id="verify-heading">Verify Your Email Address</h1>
            <p>Enter the 6-digit code sent to your email address.</p>
            {pending && <small className="destination-email">Sent to {pending.email}</small>}
          </div>
          {notice && <p className="form-notice" role="status">{notice}</p>}
          {error && <p className="form-alert" role="alert">{error}</p>}
          {status && <p className="form-notice" role="status">{status}</p>}
          <form onSubmit={handleVerify} noValidate>
            <div className="verify-label-row">
              <label className="field-label" htmlFor="verificationCode">Verification Code</label>
              <button className="text-link" type="button" onClick={handleResend} disabled={!pending || verifying || resending || terminal || waiting}>{resending ? 'Sending…' : 'Resend Code'}</button>
            </div>
            <input id="verificationCode" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => { setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 6)); setError(''); }} aria-invalid={Boolean(error)} />
            <button className="primary-button verify-button" type="submit" disabled={!pending || verifying || resending || terminal || waiting}>{verifying ? 'VERIFYING…' : 'VERIFY ME'}<img alt="" src={arrowIcon} /></button>
            {waiting && <small className="retry-note">Please wait {Math.ceil((retryAt - now) / 1000)} seconds before trying again.</small>}
            {terminal && <p className="form-alert" role="alert">Your verification code has expired. <Link to="/sign-up">Register again</Link>.</p>}
          </form>
        </section>
      </main>
    </>
  );
}
