import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi, toUiApiError } from '../api/auth';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState(''); const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [retryUntil, setRetryUntil] = useState(0); const [, setTick] = useState(0); const rateLimited = retryUntil > Date.now();
  useEffect(() => { if (!rateLimited) return; const timer = window.setInterval(() => setTick((value) => value + 1), 1000); return () => window.clearInterval(timer); }, [rateLimited, retryUntil]);
  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault(); const normalized = email.trim().toLowerCase(); const errors: Record<string, string[]> = {};
    if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) errors.email = ['Enter a valid email address.'];
    setFieldErrors(errors); if (Object.keys(errors).length || busy || rateLimited) return;
    setBusy(true); setError(''); setFeedback('');
    try { const response = await authApi.forgotPassword({ email: normalized }); setFeedback(response.data.message); }
    catch (caught) { const failure = toUiApiError(caught); setFieldErrors(failure.errors ?? {}); setError(failure.kind === 'network' ? `${failure.message} Check your inbox before requesting again because the result may be uncertain.` : failure.message); if (failure.retryAfterSeconds) setRetryUntil(Date.now() + failure.retryAfterSeconds * 1000); }
    finally { setBusy(false); }
  }
  const wait = rateLimited ? Math.max(1, Math.ceil((retryUntil - Date.now()) / 1000)) : 0;
  return <section className="w-full max-w-[424px] rounded-[4px] border border-[#e4e7e9] bg-white p-8 shadow-[0_8px_40px_rgba(0,0,0,0.12)]" data-node-id="429:9321">
    <h1 className="text-xl font-semibold leading-7">Forget Password</h1><p className="mt-3 text-sm leading-5 text-[#5f6c72]">Enter the email address associated with your Clicon account.</p>
    <form className="mt-6" noValidate onSubmit={submit}><label className="block text-sm leading-5">Email Address<input aria-invalid={Boolean(fieldErrors.email)} autoComplete="email" className="mt-2 h-11 w-full rounded-[2px] border border-[#e4e7e9] px-3 outline-none focus:border-[#2da5f3]" onChange={(event) => setEmail(event.target.value)} type="email" value={email}/>{fieldErrors.email?.map((item) => <span className="mt-1 block text-red-700" key={item}>{item}</span>)}</label>
      {feedback && <p className="mt-4 text-sm text-green-700" role="status">{feedback}</p>}{error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}
      <button className="mt-6 flex h-12 w-full items-center justify-center rounded-[2px] bg-[#fa8232] text-sm font-bold uppercase tracking-[0.168px] text-white disabled:opacity-60" disabled={busy || rateLimited} type="submit">{busy ? 'PLEASE WAIT…' : rateLimited ? `TRY AGAIN IN ${wait}s` : 'SEND CODE　→'}</button></form>
    <div className="mt-6 space-y-3 border-t border-[#e4e7e9] pt-6 text-sm text-[#5f6c72]"><p>Already have account? <Link className="font-medium text-[#2da5f3]" to="/sign-in">Sign In</Link></p><p>Don&apos;t have account? <Link className="font-medium text-[#2da5f3]" to="/sign-up">Sign Up</Link></p><p className="pt-2">You may contact <span className="text-[#2da5f3]">Customer Service</span> for help.</p></div>
  </section>;
}
