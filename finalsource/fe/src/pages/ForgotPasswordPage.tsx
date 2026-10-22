import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordRecovery, toSafeApiError } from '../api/auth';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import arrow from '../assets/clicon/f95d5.svg';

type FieldErrors = Record<string, string[]>;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [acceptanceMessage, setAcceptanceMessage] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);
  const [retryDeadline, setRetryDeadline] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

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

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (isSubmitting || retryDeadline) return;
    const normalizedEmail = email.trim().toLowerCase();
    const errors: FieldErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) errors.email = ['Enter a valid email address.'];
    setFieldErrors(errors);
    setFormError('');
    setAcceptanceMessage('');
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      const response = await requestPasswordRecovery(normalizedEmail);
      setAcceptanceMessage(response.message);
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      setFieldErrors(safe.fieldErrors);
      setFormError(safe.hasResponse ? safe.message : `${safe.message} Check your inbox before requesting another recovery link.`);
      if (safe.statusCode === 429 && safe.retryAfterSeconds && safe.retryAfterSeconds > 0) {
        setRetryDeadline(Date.now() + safe.retryAfterSeconds * 1000);
        setRemainingSeconds(safe.retryAfterSeconds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CliconAuthLayout trail={['Home', 'User Account', 'Sign In', 'Forget Password']} mainClassName="recovery-main forgot-main">
      <section className="auth-card recovery-card forgot-card" aria-labelledby="forgot-heading">
        <div className="recovery-heading">
          <h1 id="forgot-heading">Forget Password</h1>
          <p>Enter the email address associated with your Clicon account.</p>
        </div>
        {acceptanceMessage && <div className="form-success" role="status">{acceptanceMessage}</div>}
        {formError && <div className="form-alert" role="alert">{formError}</div>}
        <form onSubmit={(event) => void submit(event)} noValidate>
          <label htmlFor="recovery-email">Email Address</label>
          <input id="recovery-email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'recovery-email-error' : undefined} disabled={isSubmitting} />
          {fieldErrors.email && <div id="recovery-email-error">{fieldErrors.email.map((message) => <p className="field-error" key={message}>{message}</p>)}</div>}
          <button className="primary-button" type="submit" disabled={isSubmitting || Boolean(retryDeadline)} aria-describedby={remainingSeconds > 0 ? 'recovery-retry-delay' : undefined}>{isSubmitting ? 'SENDING...' : remainingSeconds > 0 ? `TRY AGAIN IN ${remainingSeconds}s` : 'SEND CODE'}<img src={arrow} alt="" /></button>
          {remainingSeconds > 0 && <p id="recovery-retry-delay" className="retry-delay" role="status" aria-live="polite">You can try again in {remainingSeconds} seconds.</p>}
        </form>
        <div className="recovery-links">
          <p>Already have account? <Link to="/sign-in">Sign In</Link></p>
          <p>Don&apos;t have account? <Link to="/sign-up">Sign Up</Link></p>
        </div>
        <div className="recovery-help">You may contact <span>Customer Service</span> for help restoring access to your account.</div>
      </section>
    </CliconAuthLayout>
  );
}
