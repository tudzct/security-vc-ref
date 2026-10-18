import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resendVerification, toSafeApiError, verifyEmail } from '../api/auth';
import arrow from '../assets/clicon/f95d5.svg';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { clearPendingRegistration, readPendingRegistration, savePendingRegistration } from '../utils/pendingRegistration';

const terminalCodes = new Set(['VERIFICATION_EXPIRED', 'REGISTRATION_NOT_FOUND', 'VERIFICATION_ATTEMPTS_EXHAUSTED', 'VERIFICATION_DELIVERY_FAILED']);

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [pending, setPending] = useState(() => readPendingRegistration());
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [formError, setFormError] = useState('');
  const [message, setMessage] = useState('');
  const [isVerifying, setVerifying] = useState(false);
  const [isResending, setResending] = useState(false);
  const [verifyBlockedUntil, setVerifyBlockedUntil] = useState(0);
  const [resendBlockedUntil, setResendBlockedUntil] = useState(pending ? Date.parse(pending.resendAvailableAt) : 0);
  const [now, setNow] = useState(Date.now());
  const terminal = !pending || Date.parse(pending.expiresAt) <= now;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!pending) navigate('/sign-up', { replace: true, state: { message: 'Please register before verifying your email.' } });
  }, [navigate, pending]);

  const handleTerminal = (errorCode: string) => {
    if (terminalCodes.has(errorCode)) {
      clearPendingRegistration();
      setPending(null);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pending || isVerifying || isResending || now < verifyBlockedUntil || terminal) return;
    setCodeError(''); setFormError(''); setMessage('');
    if (!/^[0-9]{6}$/.test(code)) { setCodeError('Enter exactly six digits.'); return; }
    setVerifying(true);
    try {
      const response = await verifyEmail(pending.registrationId, code);
      clearPendingRegistration(); setCode('');
      navigate('/sign-in', { replace: true, state: { message: response.message } });
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      if (safe.code === 'INVALID_VERIFICATION_CODE') setCodeError(safe.message); else setFormError(safe.message);
      if (safe.code === 'ALREADY_VERIFIED') { clearPendingRegistration(); navigate('/sign-in', { state: { message: safe.message } }); return; }
      if (safe.code === 'RATE_LIMIT_EXCEEDED' && safe.retryAfterSeconds) setVerifyBlockedUntil(Date.now() + safe.retryAfterSeconds * 1000);
      handleTerminal(safe.code);
    } finally { setVerifying(false); }
  };

  const resend = async () => {
    if (!pending || isVerifying || isResending || now < resendBlockedUntil || terminal) return;
    setCode(''); setCodeError(''); setFormError(''); setMessage(''); setResending(true);
    try {
      const response = await resendVerification(pending.registrationId);
      const updated = { ...pending, expiresAt: response.data.expiresAt, resendAvailableAt: response.data.resendAvailableAt };
      savePendingRegistration(updated); setPending(updated); setResendBlockedUntil(Date.parse(updated.resendAvailableAt)); setMessage(response.message);
    } catch (error: unknown) {
      const safe = toSafeApiError(error); setFormError(safe.message);
      if (safe.code === 'RATE_LIMIT_EXCEEDED' && safe.retryAfterSeconds) setResendBlockedUntil(Date.now() + safe.retryAfterSeconds * 1000);
      if (safe.code === 'ALREADY_VERIFIED') { clearPendingRegistration(); navigate('/sign-in', { state: { message: safe.message } }); return; }
      handleTerminal(safe.code);
    } finally { setResending(false); }
  };

  const waitSeconds = Math.max(0, Math.ceil((resendBlockedUntil - now) / 1000));
  return (
    <CliconAuthLayout trail={['Home', 'Sign Up', 'Email Verification']}>
      <section className="auth-card verification-card">
        <div className="verification-heading"><h1>Verify Your Email Address</h1><p>Enter the 6-digit code sent to your email address.</p></div>
        {message && <div className="form-success" role="status">{message}</div>}{formError && <div className="form-alert" role="alert">{formError}</div>}
        <form onSubmit={(event) => void submit(event)} noValidate>
          <label><span className="label-row"><span>Verification Code</span><button type="button" className="resend-link" onClick={() => void resend()} disabled={isVerifying || isResending || waitSeconds > 0 || terminal}>{isResending ? 'Sending...' : waitSeconds > 0 ? `Resend in ${waitSeconds}s` : 'Resend Code'}</button></span><input value={code} onChange={(event) => setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" aria-invalid={Boolean(codeError)} /></label>
          {codeError && <p className="field-error">{codeError}</p>}
          <button className="primary-button" type="submit" disabled={isVerifying || isResending || terminal || now < verifyBlockedUntil}>{isVerifying ? 'VERIFYING...' : 'VERIFY ME'}<img src={arrow} alt="" /></button>
        </form>
        {terminal && <p className="recovery-link">This registration can no longer be used. <Link to="/sign-up">Register again</Link>.</p>}
      </section>
    </CliconAuthLayout>
  );
}
