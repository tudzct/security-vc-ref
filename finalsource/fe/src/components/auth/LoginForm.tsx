import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSafeLoginError, login } from '../../api/authApi';
import { useAuthStore } from '../../context/authStore';
import { storeAccessToken } from '../../utils/authStorage';

interface FieldErrors { email?: string; password?: string }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    const normalizedEmail = email.trim();
    if (!normalizedEmail) errors.email = 'Email is required.';
    else if (!emailPattern.test(normalizedEmail)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Password is required.';
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isLoading) return;
    const errors = validate();
    setFieldErrors(errors);
    setServerError('');
    if (Object.keys(errors).length > 0) return;
    setIsLoading(true);
    try {
      const response = await login({ email: email.trim().toLowerCase(), password });
      storeAccessToken(response.data.accessToken, rememberMe);
      setUser(response.data.user);
      setPassword('');
      navigate('/');
    } catch (error: unknown) {
      setServerError(getSafeLoginError(error));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="w-full max-w-[400px]" noValidate onSubmit={handleSubmit}>
      <div className="space-y-6">
        <div>
          <label className="mb-2 block text-base font-medium leading-6 text-[#191D23]" htmlFor="login-email">Email Address</label>
          <input id="login-email" autoComplete="email" className="h-12 w-full rounded-lg border border-[#D0D5DD] bg-transparent px-4 text-base text-[#191D23] outline-none transition focus:border-[#4B5768] focus:ring-2 focus:ring-[#299D91]/30 disabled:cursor-not-allowed disabled:opacity-60" disabled={isLoading} inputMode="email" onChange={(event) => setEmail(event.target.value)} type="email" value={email} aria-describedby={fieldErrors.email ? 'login-email-error' : undefined} aria-invalid={Boolean(fieldErrors.email)} />
          {fieldErrors.email && <p className="mt-1 text-sm text-[#E73D1C]" id="login-email-error">{fieldErrors.email}</p>}
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between gap-4">
            <label className="text-base font-medium leading-6 text-[#191D23]" htmlFor="login-password">Password</label>
            <a className="text-xs font-medium text-[#299D91] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#299D91]" href="#forgot-password" onClick={(event) => event.preventDefault()}>Forgot Password?</a>
          </div>
          <div className="relative">
            <input id="login-password" autoComplete="current-password" className="h-12 w-full rounded-lg border border-[#D0D5DD] bg-transparent px-4 pr-12 text-base text-[#191D23] outline-none transition focus:border-[#4B5768] focus:ring-2 focus:ring-[#299D91]/30 disabled:cursor-not-allowed disabled:opacity-60" disabled={isLoading} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} value={password} aria-describedby={fieldErrors.password ? 'login-password-error' : undefined} aria-invalid={Boolean(fieldErrors.password)} />
            <button aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#4B5768] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#299D91] disabled:opacity-60" disabled={isLoading} onClick={() => setShowPassword((visible) => !visible)} type="button">
              <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.5-6 9.75-6 9.75 6 9.75 6-3.5 6-9.75 6S2.25 12 2.25 12Z"/><circle cx="12" cy="12" r="2.75"/></svg>
            </button>
          </div>
          {fieldErrors.password && <p className="mt-1 text-sm text-[#E73D1C]" id="login-password-error">{fieldErrors.password}</p>}
        </div>
      </div>
      <label className="mt-8 flex w-fit cursor-pointer items-center gap-4 text-base font-light leading-6 text-[#191D23]">
        <input className="h-5 w-5 rounded-sm border-[#D0D5DD] accent-[#299D91] focus:ring-[#299D91]" checked={rememberMe} disabled={isLoading} onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" />
        Keep me signed in
      </label>
      {serverError && <p className="mt-4 rounded border border-[#E73D1C]/30 bg-red-50 px-3 py-2 text-sm text-[#E73D1C]" role="alert">{serverError}</p>}
      <button className="mt-4 flex h-12 w-full items-center justify-center rounded bg-[#299D91] px-3 text-base font-semibold text-white transition hover:bg-[#23877d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#299D91] disabled:cursor-not-allowed disabled:opacity-60" disabled={isLoading} type="submit">
        {isLoading ? <><span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true"/><span role="status">Signing in…</span></> : 'Login'}
      </button>
    </form>
  );
}
