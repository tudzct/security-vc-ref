import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../api/auth';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import eyeIcon from '../assets/clicon/63793.svg';
import arrowIcon from '../assets/clicon/f5548.svg';
import googleIcon from '../assets/clicon/8a088.png';
import appleIcon from '../assets/clicon/f78a0.svg';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../utils/auth-errors';

type Field = 'fullName' | 'email' | 'password' | 'confirmPassword' | 'acceptTerms';
const initialValues = { fullName: '', email: '', password: '', confirmPassword: '', acceptTerms: false };

export function SignUpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const notice = (location.state as { notice?: string } | null)?.notice;

  function setValue<K extends keyof typeof form>(field: K, value: (typeof form)[K]): void {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  }

  function validate(): boolean {
    const errors: Partial<Record<Field, string>> = {};
    const trimmedName = form.fullName.trim();
    const email = form.email.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) errors.fullName = 'Enter a name between 2 and 100 characters.';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
    if (Array.from(form.password).length < 8 || new TextEncoder().encode(form.password).byteLength > 72) errors.password = 'Password must contain at least 8 characters.';
    if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match.';
    if (!form.acceptTerms) errors.acceptTerms = 'You must accept the terms to continue.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    setFormError('');
    try {
      const response = await authApi.register({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        acceptTerms: form.acceptTerms,
      });
      const pending = response.data;
      sessionStorage.setItem('clicon.pendingRegistration', JSON.stringify({
        registrationId: pending.registrationId,
        email: pending.email,
        expiresAt: pending.expiresAt,
        resendAvailableAt: pending.resendAvailableAt,
      }));
      setForm((current) => ({ ...current, password: '', confirmPassword: '' }));
      navigate('/verify-email');
    } catch (error: unknown) {
      const apiError = getApiError(error);
      if (apiError?.errors) {
        setFieldErrors({
          fullName: apiError.errors.fullName?.[0],
          email: apiError.errors.email?.[0],
          password: apiError.errors.password?.[0],
          confirmPassword: apiError.errors.confirmPassword?.[0],
          acceptTerms: apiError.errors.acceptTerms?.[0],
        });
      }
      setFormError(apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Breadcrumb current="Sign Up" previous={{ label: 'User Account', to: '/sign-in' }} />
      <main className="auth-main">
        <section className="auth-card signup-card" aria-labelledby="signup-heading">
          <div className="auth-tabs">
            <Link to="/sign-in">Sign In</Link>
            <span aria-current="page">Sign Up</span>
          </div>
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <h1 id="signup-heading" className="sr-only">Create your account</h1>
            {notice && <p className="form-notice" role="status">{notice}</p>}
            {formError && <p className="form-alert" role="alert">{formError}</p>}
            <label className="field-label" htmlFor="fullName">Name</label>
            <input id="fullName" name="fullName" autoComplete="name" value={form.fullName} onChange={(event) => setValue('fullName', event.target.value)} aria-invalid={Boolean(fieldErrors.fullName)} aria-describedby={fieldErrors.fullName ? 'fullName-error' : undefined} />
            {fieldErrors.fullName && <small id="fullName-error" className="field-error">{fieldErrors.fullName}</small>}

            <label className="field-label" htmlFor="email">Email Address</label>
            <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => setValue('email', event.target.value)} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'email-error' : undefined} />
            {fieldErrors.email && <small id="email-error" className="field-error">{fieldErrors.email}</small>}

            <label className="field-label" htmlFor="password">Password</label>
            <div className="password-field">
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} placeholder="8+ characters" autoComplete="new-password" value={form.password} onChange={(event) => setValue('password', event.target.value)} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'password-error' : undefined} />
              <button type="button" className="visibility-button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}><img alt="" src={eyeIcon} /></button>
            </div>
            {fieldErrors.password && <small id="password-error" className="field-error">{fieldErrors.password}</small>}

            <label className="field-label" htmlFor="confirmPassword">Confirm Password</label>
            <div className="password-field">
              <input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" value={form.confirmPassword} onChange={(event) => setValue('confirmPassword', event.target.value)} aria-invalid={Boolean(fieldErrors.confirmPassword)} aria-describedby={fieldErrors.confirmPassword ? 'confirmPassword-error' : undefined} />
              <button type="button" className="visibility-button" aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} onClick={() => setShowConfirmPassword((visible) => !visible)}><img alt="" src={eyeIcon} /></button>
            </div>
            {fieldErrors.confirmPassword && <small id="confirmPassword-error" className="field-error">{fieldErrors.confirmPassword}</small>}

            <label className="terms-row" htmlFor="acceptTerms">
              <input id="acceptTerms" name="acceptTerms" type="checkbox" checked={form.acceptTerms} onChange={(event) => setValue('acceptTerms', event.target.checked)} aria-invalid={Boolean(fieldErrors.acceptTerms)} />
              <span>Are you agree to Clicon <span className="terms-link">Terms of Condition</span> and <span className="terms-link">Privacy Policy</span>.</span>
            </label>
            {fieldErrors.acceptTerms && <small className="field-error">{fieldErrors.acceptTerms}</small>}

            <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'SENDING…' : 'SIGN UP'}<img alt="" src={arrowIcon} /></button>
            <div className="or-divider"><span />or<span /></div>
            <button className="social-button" type="button" disabled aria-describedby="social-scope-note"><img alt="" src={googleIcon} />Sign up with Google</button>
            <button className="social-button" type="button" disabled aria-describedby="social-scope-note"><img alt="" src={appleIcon} />Sign up with Apple</button>
            <small id="social-scope-note" className="scope-note">Social registration is outside this experiment.</small>
          </form>
        </section>
      </main>
    </>
  );
}
