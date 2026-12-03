import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { failure, register, resend, verify, type PendingRegistration } from '../api/registration';

const storageKey = 'clicon.pendingRegistration';
function readPending(): PendingRegistration | null {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    if (!value || typeof value !== 'object') return null;
    const row = value as Record<string, unknown>;
    if (['registrationId', 'email', 'expiresAt', 'resendAvailableAt'].some((key) => typeof row[key] !== 'string')) return null;
    return row as unknown as PendingRegistration;
  } catch { return null; }
}
function Field({ label, value, onChange, type = 'text', error }: { label: string; value: string; onChange: (value: string) => void; type?: string; error?: string }) {
  return <label className="block text-sm mb-4">{label}<input className="mt-2 block w-full border border-gray-200 p-3" value={value} onChange={(event) => onChange(event.target.value)} type={type} aria-invalid={Boolean(error)} />{error && <span className="text-red-700">{error}</span>}</label>;
}
function Tabs({ selected }: { selected: 'in' | 'up' }) {
  return <div className="grid grid-cols-2 text-center mb-6"><Link className={`p-4 ${selected === 'in' ? 'border-b-2 border-orange-500' : ''}`} to="/sign-in">Sign In</Link><Link className={`p-4 ${selected === 'up' ? 'border-b-2 border-orange-500' : ''}`} to="/sign-up">Sign Up</Link></div>;
}
const button = 'w-full bg-orange-500 text-white py-3 font-semibold disabled:opacity-50';
export function SignUpPage() {
  const navigate = useNavigate();
  const [fullName, setName] = useState(''); const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); const [confirmPassword, setConfirm] = useState('');
  const [acceptTerms, setTerms] = useState(false); const [showPassword, setShowPassword] = useState(false); const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [fields, setFields] = useState<Record<string, string[]>>({});
  const [retryUntil, setRetryUntil] = useState(0); const [clock, setClock] = useState(Date.now());
  async function submit(event: FormEvent) {
    event.preventDefault(); if (busy || Date.now() < retryUntil) return;
    const errors: Record<string, string[]> = {};
    if (Array.from(fullName.trim()).length < 2 || Array.from(fullName.trim()).length > 100) errors.fullName = ['Name must contain 2 to 100 characters.'];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 254) errors.email = ['Enter a valid email address.'];
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) errors.password = ['Password must have at least 8 characters and at most 72 UTF-8 bytes.'];
    if (password !== confirmPassword) errors.confirmPassword = ['Passwords do not match.'];
    if (!acceptTerms) errors.acceptTerms = ['You must accept the terms to continue.'];
    setFields(errors); if (Object.keys(errors).length) return;
    setBusy(true); setError('');
    try { const pending = await register({ fullName, email, password, confirmPassword, acceptTerms }); sessionStorage.setItem(storageKey, JSON.stringify(pending)); setPassword(''); setConfirm(''); navigate('/verify-email'); }
    catch (reason) { const result = failure(reason); setError(result.message); setFields(result.errors ?? {}); if (result.retryAfterSeconds) { setRetryUntil(Date.now()+result.retryAfterSeconds*1000); setTimeout(() => setClock(Date.now()), result.retryAfterSeconds*1000); } }
    finally { setBusy(false); }
  }
  return <section className="auth-card"><Tabs selected="up" /><form onSubmit={submit} noValidate className="px-6 pb-6"><Field label="Name" value={fullName} onChange={setName} error={fields.fullName?.[0]} /><Field label="Email Address" value={email} onChange={setEmail} error={fields.email?.[0]} /><Field label="Password" type={showPassword ? 'text' : 'password'} value={password} onChange={setPassword} error={fields.password?.[0]} /><button type="button" onClick={() => setShowPassword(!showPassword)}>Show/hide password</button><Field label="Confirm Password" type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={setConfirm} error={fields.confirmPassword?.[0]} /><button type="button" onClick={() => setShowConfirm(!showConfirm)}>Show/hide confirmation</button><label className="block my-4 text-sm"><input type="checkbox" checked={acceptTerms} onChange={(event) => setTerms(event.target.checked)} /> Are you agree to Clicon Terms of Condition and Privacy Policy.</label>{fields.acceptTerms && <p role="alert">{fields.acceptTerms[0]}</p>}{error && <p role="alert" className="text-red-700 my-3">{error}</p>}<button disabled={busy || clock < retryUntil} className={button}>SIGN UP →</button><p className="text-center my-4 text-gray-500">or</p><button disabled className="social-button">Sign up with Google</button><button disabled className="social-button">Sign up with Apple</button><p className="text-xs text-gray-500">Social registration is outside this experiment.</p></form></section>;
}
export function VerificationPage() {
  const navigate = useNavigate(); const [pending, setPending] = useState(readPending); const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [retryUntil, setRetryUntil] = useState(0); const [clock, setClock] = useState(Date.now());
  async function action(mode: 'verify' | 'resend') {
    if (!pending || busy || Date.now()<retryUntil) return;
    if (mode === 'verify' && !/^[0-9]{6}$/.test(code)) { setMessage('Enter a six-digit verification code.'); return; }
    setBusy(true); setMessage(''); if (mode === 'resend') setCode('');
    try {
      if (mode === 'verify') { const success = await verify(pending.registrationId,code); sessionStorage.removeItem(storageKey); navigate('/sign-in',{ state:{ message:success } }); }
      else { const response = await resend(pending.registrationId); const next = { ...pending, ...response.data }; setPending(next); sessionStorage.setItem(storageKey,JSON.stringify(next)); setMessage(response.message); }
    } catch (reason) {
      const result = failure(reason); setMessage(result.message);
      if (result.retryAfterSeconds) { setRetryUntil(Date.now()+result.retryAfterSeconds*1000); setTimeout(() => setClock(Date.now()),result.retryAfterSeconds*1000); }
      if (['VERIFICATION_EXPIRED','REGISTRATION_NOT_FOUND','VERIFICATION_ATTEMPTS_EXHAUSTED','VERIFICATION_DELIVERY_FAILED'].includes(result.code ?? '')) { sessionStorage.removeItem(storageKey); setPending(null); }
      if (result.code === 'ALREADY_VERIFIED') { sessionStorage.removeItem(storageKey); navigate('/sign-in',{ state:{message:result.message} }); }
    } finally { setBusy(false); }
  }
  return <section className="auth-card p-6"><h1 className="text-center font-semibold text-xl">Verify Your Email Address</h1><p className="text-center text-sm text-gray-500 my-4">Enter the 6-digit code sent to your email address.</p>{pending ? <><div className="flex justify-between text-sm"><span>Verification Code</span><button disabled={busy || clock<retryUntil} onClick={() => void action('resend')} className="text-sky-500">Resend Code</button></div><input aria-label="Verification Code" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} className="border w-full p-3 my-2" />{message && <p role="status" className="my-3">{message}</p>}<button className={button} disabled={busy || clock<retryUntil} onClick={() => void action('verify')}>VERIFY ME →</button></> : <p role="alert">{message || 'Registration not found.'} <Link className="text-sky-600" to="/sign-up">Sign Up</Link></p>}</section>;
}
export function SignInPage() {
  const location = useLocation(); const message: unknown = location.state && typeof location.state === 'object' && 'message' in location.state ? location.state.message : undefined;
  return <section className="auth-card"><Tabs selected="in" /><div className="p-6">{typeof message === 'string' && <p role="status">{message}</p>}<p>Sign in is outside this experiment.</p></div></section>;
}
