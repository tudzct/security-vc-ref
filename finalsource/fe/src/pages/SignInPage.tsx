import axios from 'axios';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentSession, signIn, toUiApiError } from '../api';
import { AuthBreadcrumb, AuthCard, Field, inputClass } from '../components/auth/AuthCard';
import { useAuthStore } from '../store/authStore';
import { clearPendingRegistration } from '../utils/pendingRegistration';
import eyeIcon from '../assets/clicon/63793.svg';
import googleIcon from '../assets/clicon/8a088.png';
import appleIcon from '../assets/clicon/f78a0.svg';

type FieldErrors = Partial<Record<'email' | 'password', string>>;

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((state) => state.setSession);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [isChecking, setChecking] = useState(true);
  const [isSubmitting, setSubmitting] = useState(false);
  const [entryRetry, setEntryRetry] = useState(false);
  const [retryDeadline, setRetryDeadline] = useState(0);
  const [now, setNow] = useState(Date.now());
  const locationState = location.state as { message?: unknown } | null;
  const locationMessage = typeof locationState?.message === 'string' ? locationState.message : '';

  const retrySeconds = Math.max(0, Math.ceil((retryDeadline - now) / 1000));
  const blocked = isChecking || isSubmitting || retrySeconds > 0;

  useEffect(() => {
    if (retrySeconds <= 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [retrySeconds]);

  const resolveEntrySession = useCallback(async (signal?: AbortSignal) => {
    setChecking(true); setEntryRetry(false); setFormError('');
    try {
      const response = await getCurrentSession(signal);
      setSession(response.data);
      navigate('/account/dashboard', { replace: true });
    } catch (error: unknown) {
      if (axios.isCancel(error)) return;
      const ui = toUiApiError(error);
      if (ui.statusCode !== 401) { setFormError(ui.message); setEntryRetry(true); }
    } finally { if (!signal?.aborted) setChecking(false); }
  }, [navigate, setSession]);

  useEffect(() => {
    const controller = new AbortController();
    void resolveEntrySession(controller.signal);
    return () => controller.abort();
  }, [resolveEntrySession]);

  const validate = useCallback((): FieldErrors => {
    const errors: FieldErrors = {};
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) errors.email = 'Enter a valid email address.';
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) errors.password = 'Use at least 8 characters and at most 72 UTF-8 bytes.';
    return errors;
  }, [email, password]);

  const confirmSession = useCallback(async () => {
    const response = await getCurrentSession();
    setSession(response.data);
    clearPendingRegistration();
    navigate('/account/dashboard', { replace: true });
  }, [navigate, setSession]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const errors = validate(); setFieldErrors(errors); setFormError('');
    if (Object.keys(errors).length > 0 || blocked) return;
    setSubmitting(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      setPassword('');
      try { await confirmSession(); }
      catch (error: unknown) {
        const ui = toUiApiError(error);
        setFormError(ui.statusCode === 401 ? 'Unable to keep you signed in. Please allow cookies and try again.' : ui.message);
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && !error.response) {
        try { await confirmSession(); return; }
        catch (sessionError: unknown) {
          const sessionUi = toUiApiError(sessionError);
          setFormError(sessionUi.statusCode === 401 ? 'Unable to connect. Please check your connection and try again.' : sessionUi.message);
          setEntryRetry(sessionUi.statusCode !== 401);
        }
      } else {
        const ui = toUiApiError(error);
        if (ui.errors) setFieldErrors({ email: ui.errors.email?.[0], password: ui.errors.password?.[0] });
        setFormError(ui.message);
        if (ui.statusCode === 401 || ui.statusCode === 429) setPassword('');
        if (ui.statusCode === 429 && ui.retryAfterSeconds) {
          setRetryDeadline(Date.now() + ui.retryAfterSeconds * 1000); setNow(Date.now());
        }
      }
    } finally { setSubmitting(false); }
  };

  const submitLabel = useMemo(() => retrySeconds > 0 ? `Try again in ${retrySeconds}s` : isSubmitting ? 'Signing in…' : 'Sign in', [isSubmitting, retrySeconds]);

  return <><AuthBreadcrumb current="Sign In"/><section className="px-4 pb-[90px] pt-[104px]"><AuthCard active="sign-in">{locationMessage&&<div role="status" className="mb-5 rounded-sm bg-emerald-50 p-3 text-sm text-emerald-700">{locationMessage}</div>}{isChecking?<div className="py-16 text-center text-sm text-[#5f6c72]" role="status">Checking your session…</div>:<form className="space-y-4" onSubmit={submit} noValidate><Field label="Email Address" error={fieldErrors.email}><input className={inputClass} type="email" value={email} onChange={(event)=>setEmail(event.target.value)} autoComplete="email" disabled={isSubmitting}/></Field><Field label="Password" error={fieldErrors.password}><div className="relative"><Link className="absolute -top-7 right-0 text-sm text-[#2da5f3]" to="/forgot-password">Forget Password</Link><input className={`${inputClass} pr-11`} type={showPassword?'text':'password'} value={password} onChange={(event)=>setPassword(event.target.value)} autoComplete="current-password" disabled={isSubmitting}/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword((value)=>!value)} className="absolute right-3 top-3"><img alt="" className="h-5 w-5" src={eyeIcon}/></button></div></Field>{formError&&<div role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-700">{formError}{entryRetry&&<button type="button" className="ml-2 font-semibold underline" onClick={()=>void resolveEntrySession()}>Retry</button>}</div>}<button className="flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#fa8232] text-sm font-bold uppercase text-white hover:bg-[#de732b] disabled:cursor-not-allowed disabled:opacity-60" disabled={blocked}>{submitLabel}<span aria-hidden>→</span></button><div className="flex items-center gap-2 text-sm text-[#77878f]"><span className="h-px flex-1 bg-[#e4e7e9]"/><span>or</span><span className="h-px flex-1 bg-[#e4e7e9]"/></div><SocialButton label="Login with Google" icon={googleIcon}/><SocialButton label="Login with Apple" icon={appleIcon}/></form>}</AuthCard></section></>;
}

function SocialButton({label,icon}:{readonly label:string;readonly icon:string}) { return <button type="button" disabled title="Social login is outside this use case" className="relative h-11 w-full rounded-sm border border-[#e4e7e9] text-sm text-[#475156] disabled:cursor-not-allowed disabled:opacity-70"><img alt="" className="absolute left-4 top-3 h-5 w-5 object-contain" src={icon}/>{label}</button>; }
