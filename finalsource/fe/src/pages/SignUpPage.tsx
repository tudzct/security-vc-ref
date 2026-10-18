import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerAccount, toSafeApiError } from '../api/auth';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { savePendingRegistration } from '../utils/pendingRegistration';
import eye from '../assets/clicon/63793.svg';
import arrow from '../assets/clicon/f95d5.svg';
import google from '../assets/clicon/8a088.png';
import apple from '../assets/clicon/f78a0.svg';

type FieldErrors = Record<string, string[]>;

export function SignUpPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const name = fullName.trim();
    if (name.length < 2 || name.length > 100) errors.fullName = ['Name must contain 2 to 100 characters.'];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 254) errors.email = ['Enter a valid email address.'];
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) errors.password = ['Password must be at least 8 characters and at most 72 UTF-8 bytes.'];
    if (confirmPassword !== password) errors.confirmPassword = ['Passwords do not match.'];
    if (!acceptTerms) errors.acceptTerms = ['You must accept the terms to continue.'];
    return errors;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const errors = validate();
    setFieldErrors(errors);
    setFormError('');
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      const response = await registerAccount({ fullName: fullName.trim(), email: email.trim().toLowerCase(), password, confirmPassword, acceptTerms });
      savePendingRegistration(response.data);
      setPassword('');
      setConfirmPassword('');
      navigate('/verify-email');
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      setFieldErrors(safe.fieldErrors);
      setFormError(safe.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CliconAuthLayout trail={['Home', 'User Account', 'Sign Up']}>
      <section className="auth-card signup-card" aria-labelledby="signup-tab">
        <div className="auth-tabs"><Link to="/sign-in">Sign In</Link><span id="signup-tab" className="active">Sign Up</span></div>
        <form onSubmit={(event) => void submit(event)} noValidate>
          {formError && <div className="form-alert" role="alert">{formError}</div>}
          <label>Name<input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" aria-invalid={Boolean(fieldErrors.fullName)} /></label>{fieldErrors.fullName?.map((message) => <p className="field-error" key={message}>{message}</p>)}
          <label>Email Address<input value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" aria-invalid={Boolean(fieldErrors.email)} /></label>{fieldErrors.email?.map((message) => <p className="field-error" key={message}>{message}</p>)}
          <label>Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} placeholder="8+ characters" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" aria-invalid={Boolean(fieldErrors.password)} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}><img src={eye} alt="" /></button></span></label>{fieldErrors.password?.map((message) => <p className="field-error" key={message}>{message}</p>)}
          <label>Confirm Password<span className="password-field"><input type={showConfirmation ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" aria-invalid={Boolean(fieldErrors.confirmPassword)} /><button type="button" onClick={() => setShowConfirmation((value) => !value)} aria-label={showConfirmation ? 'Hide confirmation password' : 'Show confirmation password'}><img src={eye} alt="" /></button></span></label>{fieldErrors.confirmPassword?.map((message) => <p className="field-error" key={message}>{message}</p>)}
          <label className="terms-row"><input type="checkbox" checked={acceptTerms} onChange={(event) => setAcceptTerms(event.target.checked)} /><span>Are you agree to Clicon <span className="policy-text">Terms of Condition</span> and <span className="policy-text">Privacy Policy.</span></span></label>{fieldErrors.acceptTerms?.map((message) => <p className="field-error" key={message}>{message}</p>)}
          <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'SENDING...' : 'SIGN UP'}<img src={arrow} alt="" /></button>
        </form>
        <div className="or-divider"><span>or</span></div>
        <button className="social-button" type="button" disabled title="Social registration is outside the experiment scope"><img src={google} alt="" />Sign up with Google</button>
        <button className="social-button" type="button" disabled title="Social registration is outside the experiment scope"><img src={apple} alt="" />Sign up with Apple</button>
      </section>
    </CliconAuthLayout>
  );
}
