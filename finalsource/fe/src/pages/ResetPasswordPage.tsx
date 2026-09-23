import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi, toUiApiError } from '../api/auth';

export function ResetPasswordPage() {
  const navigate = useNavigate(); const [params] = useSearchParams(); const codes = useMemo(() => params.getAll('code'), [params]);
  const recoveryCode = codes.length === 1 ? codes[0].trim() : '';
  const [password, setPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); const [showConfirmation, setShowConfirmation] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({}); const [error, setError] = useState('');
  const [busy, setBusy] = useState(false); const [retryUntil, setRetryUntil] = useState(0); const [, setTick] = useState(0);
  const rateLimited = retryUntil > Date.now(); const missingCode = !recoveryCode;
  useEffect(() => { if (!rateLimited) return; const timer = window.setInterval(() => setTick((value) => value + 1), 1000); return () => window.clearInterval(timer); }, [rateLimited, retryUntil]);
  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault(); const errors: Record<string, string[]> = {};
    if (missingCode) { setError('Open the password recovery link from your email.'); return; }
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) errors.password = ['Password must contain at least 8 characters and at most 72 UTF-8 bytes.'];
    if (confirmPassword !== password) errors.confirmPassword = ['Passwords do not match.'];
    setFieldErrors(errors); if (Object.keys(errors).length || busy || rateLimited) return;
    setBusy(true); setError('');
    try { const response = await authApi.resetPassword({ recoveryCode, password, confirmPassword }); setPassword(''); setConfirmPassword(''); sessionStorage.clear(); navigate('/sign-in', { replace: true, state: { message: response.data.message } }); }
    catch (caught) { const failure = toUiApiError(caught); setPassword(''); setConfirmPassword(''); setFieldErrors(failure.errors ?? {}); setError(failure.kind === 'network' ? 'We could not confirm the result. Try signing in with your new password, or request a new recovery link.' : failure.message); if (failure.retryAfterSeconds) setRetryUntil(Date.now() + failure.retryAfterSeconds * 1000); }
    finally { setBusy(false); }
  }
  const wait = rateLimited ? Math.max(1, Math.ceil((retryUntil - Date.now()) / 1000)) : 0;
  return <section className="w-full max-w-[424px] rounded-[4px] border border-[#e4e7e9] bg-white p-8 shadow-[0_8px_40px_rgba(0,0,0,0.12)]" data-node-id="429:9811">
    <h1 className="text-xl font-semibold leading-7">Reset Password</h1><p className="mt-3 text-sm leading-5 text-[#5f6c72]">Enter and confirm your new password.</p>
    {missingCode && <p className="mt-5 text-sm text-red-700" role="alert">Open the password recovery link from your email. <Link className="font-medium text-[#2da5f3]" to="/forgot-password">Request a new link</Link></p>}
    <form className="mt-6 space-y-4" noValidate onSubmit={submit}>
      <PasswordField error={fieldErrors.password} label="Password" onChange={setPassword} onToggle={() => setShowPassword((value) => !value)} placeholder="8+ characters" show={showPassword} value={password}/>
      <PasswordField error={fieldErrors.confirmPassword} label="Confirm Password" onChange={setConfirmPassword} onToggle={() => setShowConfirmation((value) => !value)} show={showConfirmation} value={confirmPassword}/>
      {error && <p className="text-sm text-red-700" role="alert">{error} {(error.includes('recovery link') || error.includes('confirm the result')) && <><Link className="font-medium text-[#2da5f3]" to="/forgot-password"> Request a new link</Link>{error.includes('confirm the result') && <> or <Link className="font-medium text-[#2da5f3]" to="/sign-in">Sign In</Link></>}</>}</p>}
      <button className="flex h-12 w-full items-center justify-center rounded-[2px] bg-[#fa8232] text-sm font-bold uppercase tracking-[0.168px] text-white disabled:opacity-60" disabled={busy || rateLimited || missingCode} type="submit">{busy ? 'PLEASE WAIT…' : rateLimited ? `TRY AGAIN IN ${wait}s` : 'RESET PASSWORD　→'}</button>
    </form>
  </section>;
}

function PasswordField({ error, label, onChange, onToggle, placeholder, show, value }: { error?: string[]; label: string; onChange: (value: string) => void; onToggle: () => void; placeholder?: string; show: boolean; value: string }) {
  return <label className="block text-sm leading-5">{label}<span className="relative mt-2 block"><input aria-invalid={Boolean(error)} autoComplete="new-password" className="h-11 w-full rounded-[2px] border border-[#e4e7e9] px-3 pr-12 outline-none focus:border-[#2da5f3]" onChange={(event) => onChange(event.target.value)} placeholder={placeholder} type={show ? 'text' : 'password'} value={value}/><button aria-label={show ? `Hide ${label}` : `Show ${label}`} className="absolute right-3 top-2.5 h-6 w-6" onClick={onToggle} type="button"><img alt="" src="/auth/eye.svg"/></button></span>{error?.map((item) => <span className="mt-1 block text-red-700" key={item}>{item}</span>)}</label>;
}
