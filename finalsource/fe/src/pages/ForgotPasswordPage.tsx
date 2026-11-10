import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordRecovery, toUiApiError } from '../api';
import { RecoveryBreadcrumb, RecoveryCard, recoveryInputClass } from '../components/auth/RecoveryCard';

type FieldErrors = Partial<Record<'email', string>>;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [acceptance, setAcceptance] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);
  const [retryDeadline, setRetryDeadline] = useState(0);
  const [now, setNow] = useState(Date.now());
  const retrySeconds = Math.max(0, Math.ceil((retryDeadline - now) / 1000));

  useEffect(() => {
    if (retrySeconds <= 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [retrySeconds]);

  const submitLabel = useMemo(() => retrySeconds > 0 ? `Try again in ${retrySeconds}s` : isSubmitting ? 'Sending…' : 'Send code', [isSubmitting, retrySeconds]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting || retrySeconds > 0) return;
    const normalizedEmail = email.trim().toLowerCase();
    const errors: FieldErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) errors.email = 'Enter a valid email address.';
    setFieldErrors(errors); setFormError(''); setAcceptance('');
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      const response = await requestPasswordRecovery(normalizedEmail);
      setAcceptance(response.message);
    } catch (error: unknown) {
      const ui = toUiApiError(error);
      if (ui.errors) setFieldErrors({ email: ui.errors.email?.[0] });
      if (axios.isAxiosError(error) && !error.response) setFormError('Unable to connect. Please check your connection and try again. Check your inbox before requesting again.');
      else setFormError(ui.message);
      if (ui.statusCode === 429 && ui.retryAfterSeconds) {
        setRetryDeadline(Date.now() + ui.retryAfterSeconds * 1000); setNow(Date.now());
      }
    } finally { setSubmitting(false); }
  };

  return <><RecoveryBreadcrumb items={[{label:'User Account'},{label:'Sign In',to:'/sign-in'},{label:'Forget Password'}]}/><section className="px-4 pb-[97px] pt-[101px]"><RecoveryCard><div className="mb-6 text-center"><h1 className="text-xl font-semibold leading-7">Forget Password</h1><p className="mt-3 text-sm leading-5 text-[#5f6c72]">Enter the email address associated with your Clicon account.</p></div><form onSubmit={submit} noValidate><label className="block text-sm text-[#191c1f]" htmlFor="recovery-email">Email Address</label><input id="recovery-email" className={`${recoveryInputClass} mt-2`} type="email" autoComplete="email" value={email} disabled={isSubmitting} onChange={(event)=>setEmail(event.target.value)}/>{fieldErrors.email&&<p role="alert" className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}{acceptance&&<div role="status" className="mt-4 rounded-sm bg-emerald-50 p-3 text-sm text-emerald-700">{acceptance}</div>}{formError&&<div role="alert" className="mt-4 rounded-sm bg-red-50 p-3 text-sm text-red-700">{formError}</div>}<button className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#fa8232] text-sm font-bold uppercase tracking-[.168px] text-white hover:bg-[#de732b] disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting||retrySeconds>0}>{submitLabel}<span aria-hidden>→</span></button></form><div className="mt-6 space-y-2 text-sm"><p className="text-[#5f6c72]">Already have account? <Link className="font-medium text-[#2da5f3]" to="/sign-in">Sign In</Link></p><p className="text-[#5f6c72]">Don&apos;t have account? <Link className="font-medium text-[#2da5f3]" to="/sign-up">Sign Up</Link></p></div><div className="my-6 h-px bg-[#e4e7e9]"/><p className="text-sm leading-5 text-[#475156]">You may contact <span className="font-medium text-[#fa8232]">Customer Service</span> for help restoring access to your account.</p></RecoveryCard></section></>;
}
