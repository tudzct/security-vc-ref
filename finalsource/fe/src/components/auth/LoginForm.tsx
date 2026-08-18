import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSafeLoginError, login } from '../../api/auth';
import { useAuthStore } from '../../context/authStore';
import googleBlue from '../../assets/google-blue.svg';
import googleGreen from '../../assets/google-green.svg';
import googleRed from '../../assets/google-red.svg';
import googleYellow from '../../assets/google-yellow.svg';

interface FieldErrors {
  email?: string;
  password?: string;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const navigate = useNavigate();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    const normalizedEmail = email.trim();
    if (!normalizedEmail) errors.email = 'Email address is required.';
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
      const result = await login({ email: email.trim().toLowerCase(), password });
      setAuthenticated(result.accessToken, result.user, rememberMe);
      navigate('/', { replace: true });
    } catch (error: unknown) {
      setServerError(getSafeLoginError(error));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="w-[400px] max-w-full" noValidate onSubmit={handleSubmit}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-base font-medium leading-6 text-[#191d23]" htmlFor="email">Email Address</label>
          <input
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            aria-invalid={Boolean(fieldErrors.email)}
            autoComplete="email"
            className="h-12 rounded-lg border border-[#4b5768] bg-transparent px-4 text-base leading-6 text-[#4b5768] outline-none transition focus:border-[#299d91] focus:ring-2 focus:ring-[#299d91]/20"
            id="email"
            maxLength={254}
            onChange={(event) => { setEmail(event.target.value); setFieldErrors((current) => ({ ...current, email: undefined })); setServerError(''); }}
            placeholder="johndoe@email.com"
            type="email"
            value={email}
          />
          {fieldErrors.email && <p className="text-sm text-[#e73d1c]" id="email-error">{fieldErrors.email}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-base font-medium leading-6 text-[#191d23]" htmlFor="password">Password</label>
            <button className="text-xs leading-4 text-[#299d91]" type="button">Forgot Password?</button>
          </div>
          <div className="relative">
            <input
              aria-describedby={fieldErrors.password ? 'password-error' : undefined}
              aria-invalid={Boolean(fieldErrors.password)}
              autoComplete="current-password"
              className="h-12 w-full rounded-lg border border-[#d0d5dd] bg-transparent px-4 pr-12 text-base leading-6 text-[#191d23] outline-none transition focus:border-[#299d91] focus:ring-2 focus:ring-[#299d91]/20"
              id="password"
              maxLength={128}
              onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: undefined })); setServerError(''); }}
              type={showPassword ? 'text' : 'password'}
              value={password}
            />
            <button
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#999da3] focus:outline-none focus:ring-2 focus:ring-[#299d91]"
              onClick={() => setShowPassword((visible) => !visible)}
              type="button"
            >
              <svg aria-hidden="true" fill="none" height="24" viewBox="0 0 24 24" width="24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>
            </button>
          </div>
          {fieldErrors.password && <p className="text-sm text-[#e73d1c]" id="password-error">{fieldErrors.password}</p>}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <label className="flex cursor-pointer items-center gap-4 text-base font-light leading-6 text-[#191d23]">
          <input className="peer sr-only" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" />
          <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-sm border border-[#299d91] bg-white text-white peer-checked:bg-[#299d91]">{rememberMe && '✓'}</span>
          Keep me signed in
        </label>
        {serverError && <p aria-live="polite" className="text-sm text-[#e73d1c]" role="alert">{serverError}</p>}
        <button className="flex h-12 items-center justify-center rounded bg-[#299d91] px-3 py-4 text-base font-semibold leading-6 text-white transition hover:bg-[#23877d] disabled:cursor-not-allowed disabled:opacity-70" disabled={isLoading} type="submit">
          {isLoading ? <span aria-label="Signing in" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : 'Login'}
        </button>
      </div>

      <div className="my-6 flex items-center gap-[18px] text-sm leading-5 text-[#999da3]">
        <span className="h-px flex-1 bg-[#d0d5dd]" />
        <span>or sign in with</span>
        <span className="h-px flex-1 bg-[#d0d5dd]" />
      </div>

      <button aria-disabled="true" className="flex h-12 w-full cursor-default items-center justify-center gap-4 rounded bg-[#e4e7eb] px-6 text-base leading-6 text-[#4b5768]" type="button">
        <span aria-hidden="true" className="relative block size-6">
          {[googleYellow, googleRed, googleGreen, googleBlue].map((asset) => (
            <img alt="" className="absolute inset-0 size-6" key={asset} src={asset} />
          ))}
        </span>
        Continue with Google
      </button>
      <button aria-disabled="true" className="mt-10 h-6 w-full cursor-default text-center text-base font-semibold leading-6 text-[#299d91]" type="button">Create an account</button>
    </form>
  );
}
