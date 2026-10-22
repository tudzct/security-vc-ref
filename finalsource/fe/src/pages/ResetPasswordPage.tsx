import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword, toSafeApiError } from '../api/auth';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useAuth } from '../context/AuthContext';
import arrow from '../assets/clicon/f95d5.svg';
import eye from '../assets/clicon/63793.svg';

type FieldErrors = Record<string, string[]>;

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearAuthentication } = useAuth();
  const recoveryCode = useMemo(() => {
    const values = searchParams.getAll('code');
    return values.length === 1 && values[0].trim() ? values[0] : null;
  }, [searchParams]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [linkRejected, setLinkRejected] = useState(!recoveryCode);
  const [isSubmitting, setSubmitting] = useState(false);
  const [retryDeadline, setRetryDeadline] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    setLinkRejected(!recoveryCode);
    setFormError(recoveryCode ? '' : 'Open the password recovery link from your email.');
  }, [recoveryCode]);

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
    if (!recoveryCode || isSubmitting || retryDeadline || linkRejected) return;
    const errors: FieldErrors = {};
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) errors.password = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
    if (confirmPassword !== password) errors.confirmPassword = ['Passwords do not match.'];
    setFieldErrors(errors);
    setFormError('');
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      const response = await resetPassword(recoveryCode, password, confirmPassword);
      setPassword('');
      setConfirmPassword('');
      clearAuthentication();
      navigate('/sign-in', { replace: true, state: { message: response.message } });
    } catch (error: unknown) {
      setPassword('');
      setConfirmPassword('');
      const safe = toSafeApiError(error);
      setFieldErrors(safe.fieldErrors);
      setFormError(safe.hasResponse ? safe.message : 'We could not confirm the result. Try signing in with your new password, or request a new recovery link.');
      if (safe.code === 'INVALID_RECOVERY_LINK' || safe.code === 'RECOVERY_LINK_EXPIRED') setLinkRejected(true);
      if (safe.statusCode === 429 && safe.retryAfterSeconds && safe.retryAfterSeconds > 0) {
        setRetryDeadline(Date.now() + safe.retryAfterSeconds * 1000);
        setRemainingSeconds(safe.retryAfterSeconds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const uncertain = formError.startsWith('We could not confirm');
  return (
    <CliconAuthLayout trail={['Home', 'User Account', 'Sign In', 'Forget Password', 'Reset Password']} mainClassName="recovery-main reset-main">
      <section className="auth-card recovery-card reset-card" aria-labelledby="reset-heading">
        <div className="recovery-heading">
          <h1 id="reset-heading">Reset Password</h1>
          <p>Enter and confirm your new password.</p>
        </div>
        {formError && <div className="form-alert" role="alert">{formError}</div>}
        {linkRejected && <p className="recovery-action"><Link to="/forgot-password">Request a new link</Link></p>}
        {recoveryCode && (
          <form onSubmit={(event) => void submit(event)} noValidate>
            <label htmlFor="reset-password">Password</label>
            <span className="password-field"><input id="reset-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="8+ characters" autoComplete="new-password" aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'reset-password-error' : undefined} disabled={isSubmitting || linkRejected} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} disabled={isSubmitting || linkRejected}><img src={eye} alt="" /></button></span>
            {fieldErrors.password && <div id="reset-password-error">{fieldErrors.password.map((message) => <p className="field-error" key={message}>{message}</p>)}</div>}
            <label htmlFor="reset-confirm-password">Confirm Password</label>
            <span className="password-field"><input id="reset-confirm-password" type={showConfirmation ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" aria-invalid={Boolean(fieldErrors.confirmPassword)} aria-describedby={fieldErrors.confirmPassword ? 'reset-confirm-error' : undefined} disabled={isSubmitting || linkRejected} /><button type="button" onClick={() => setShowConfirmation((value) => !value)} aria-label={showConfirmation ? 'Hide confirmation password' : 'Show confirmation password'} aria-pressed={showConfirmation} disabled={isSubmitting || linkRejected}><img src={eye} alt="" /></button></span>
            {fieldErrors.confirmPassword && <div id="reset-confirm-error">{fieldErrors.confirmPassword.map((message) => <p className="field-error" key={message}>{message}</p>)}</div>}
            <button className="primary-button" type="submit" disabled={isSubmitting || linkRejected || Boolean(retryDeadline)} aria-describedby={remainingSeconds > 0 ? 'reset-retry-delay' : undefined}>{isSubmitting ? 'RESETTING...' : remainingSeconds > 0 ? `TRY AGAIN IN ${remainingSeconds}s` : 'RESET PASSWORD'}<img src={arrow} alt="" /></button>
            {remainingSeconds > 0 && <p id="reset-retry-delay" className="retry-delay" role="status" aria-live="polite">You can try again in {remainingSeconds} seconds.</p>}
          </form>
        )}
        {uncertain && <div className="uncertain-actions"><Link to="/sign-in">Sign In</Link><Link to="/forgot-password">Forget Password</Link></div>}
      </section>
    </CliconAuthLayout>
  );
}
