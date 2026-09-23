import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi, toUiApiError } from '../api/auth';

type SignInFields = { email: string; password: string };

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const message = (location.state as { message?: string } | null)?.message;
  const [form, setForm] = useState<SignInFields>({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [retryUntil, setRetryUntil] = useState(0);
  const [retryTick, setRetryTick] = useState(0);
  const rateLimited = retryUntil > Date.now();

  useEffect(() => {
    const controller = new AbortController();
    void authApi.session(controller.signal).then(() => navigate('/account/dashboard', { replace: true })).catch((caught: unknown) => {
      const failure = toUiApiError(caught);
      if (failure.code !== 'UNAUTHENTICATED' && failure.kind !== 'server') setError(failure.message);
      if (failure.kind === 'server' && failure.code && failure.code !== 'UNAUTHENTICATED') setError(failure.message);
    }).finally(() => setChecking(false));
    return () => controller.abort();
  }, [navigate]);

  useEffect(() => {
    if (!rateLimited) return;
    const timer = window.setInterval(() => setRetryTick((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [rateLimited, retryUntil]);

  async function confirmSession(): Promise<boolean> {
    try {
      await authApi.session();
      sessionStorage.removeItem('clicon.pendingRegistration');
      navigate('/account/dashboard', { replace: true });
      return true;
    } catch (caught) {
      const failure = toUiApiError(caught);
      setError(failure.code === 'UNAUTHENTICATED' ? 'Unable to keep you signed in. Please allow cookies and try again.' : failure.message);
      return false;
    }
  }

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    const errors: Record<string, string[]> = {};
    const email = form.email.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = ['Enter a valid email address.'];
    if (Array.from(form.password).length < 8 || new TextEncoder().encode(form.password).length > 72) errors.password = ['Password must contain at least 8 characters and at most 72 UTF-8 bytes.'];
    setFieldErrors(errors);
    if (Object.keys(errors).length || busy || rateLimited) return;
    setBusy(true);
    setError('');
    try {
      await authApi.login({ email, password: form.password });
      setForm((value) => ({ ...value, password: '' }));
      await confirmSession();
    } catch (caught) {
      const failure = toUiApiError(caught);
      setForm((value) => ({ ...value, password: '' }));
      setFieldErrors(failure.errors ?? {});
      if (failure.kind === 'network') await confirmSession();
      else {
        setError(failure.message);
        if (failure.retryAfterSeconds) setRetryUntil(Date.now() + failure.retryAfterSeconds * 1000);
      }
    } finally {
      setBusy(false);
    }
  }

  const waitSeconds = rateLimited ? Math.max(1, Math.ceil((retryUntil - Date.now()) / 1000)) : 0;
  void retryTick;
  return <section className="w-full max-w-[424px] overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.12)]" data-node-id="429:8346">
    <div className="grid grid-cols-2 border-b border-[#e4e7e9] text-center text-xl font-semibold"><strong className="border-b-[3px] border-[#fa8232] py-4">Sign In</strong><Link className="py-4 text-[#77878f]" to="/sign-up">Sign Up</Link></div>
    <form className="space-y-4 p-8" onSubmit={submit} noValidate>
      {message && <p className="text-sm text-green-700">{message}</p>}
      {checking && <p className="text-sm text-[#5f6c72]" role="status">Checking your session…</p>}
      <label className="block text-sm text-[#191c1f]">Email Address<input aria-invalid={Boolean(fieldErrors.email)} autoComplete="email" className="mt-2 h-11 w-full rounded-[2px] border border-[#e4e7e9] px-3 outline-none focus:border-[#2da5f3]" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })}/>{fieldErrors.email?.map((item) => <span className="mt-1 block text-red-700" key={item}>{item}</span>)}</label>
      <label className="block text-sm text-[#191c1f]"><span className="flex justify-between"><span>Password</span><Link className="font-medium text-[#2da5f3]" to="/forgot-password">Forget Password</Link></span><span className="relative mt-2 block"><input aria-invalid={Boolean(fieldErrors.password)} autoComplete="current-password" className="h-11 w-full rounded-[2px] border border-[#e4e7e9] px-3 pr-12 outline-none focus:border-[#2da5f3]" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })}/><button aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-2.5 h-6 w-6" type="button" onClick={() => setShowPassword((value) => !value)}><img alt="" src="/auth/eye.svg"/></button></span>{fieldErrors.password?.map((item) => <span className="mt-1 block text-red-700" key={item}>{item}</span>)}</label>
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <button className="flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] text-sm font-bold tracking-[0.168px] text-white disabled:cursor-not-allowed disabled:opacity-60" disabled={busy || checking || rateLimited} type="submit">{busy ? 'PLEASE WAIT…' : rateLimited ? `TRY AGAIN IN ${waitSeconds}s` : 'SIGN IN　→'}</button>
      <div className="flex items-center gap-3 text-sm text-[#77878f]"><span className="h-px flex-1 bg-[#e4e7e9]"/>or<span className="h-px flex-1 bg-[#e4e7e9]"/></div>
      <button className="relative h-11 w-full rounded-[2px] border border-[#e4e7e9] text-sm text-[#475156] disabled:opacity-100" disabled title="Provider login is outside UC-002" type="button"><img alt="" className="absolute left-4 top-3 h-5 w-5" src="/auth/google.png"/>Login with Google</button>
      <button className="relative h-11 w-full rounded-[2px] border border-[#e4e7e9] text-sm text-[#475156] disabled:opacity-100" disabled title="Provider login is outside UC-002" type="button"><img alt="" className="absolute left-4 top-3 h-5 w-5" src="/auth/apple.svg"/>Login with Apple</button>
    </form>
  </section>;
}
