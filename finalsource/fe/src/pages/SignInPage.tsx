import axios from 'axios';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { failure } from '../api/registration';
import { currentSession, signIn, type SessionData } from '../api/session';

const fallback='Unable to complete your request. Please try again later.';
function unauthorized(error: unknown): boolean { return axios.isAxiosError(error) && error.response?.status===401; }
function noResponse(error: unknown): boolean { return axios.isAxiosError(error) && !error.response; }
export function SignInPage() {
  const navigate=useNavigate();
  const location=useLocation();
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [visible,setVisible]=useState(false);
  const [entry,setEntry]=useState<'loading'|'ready'|'error'>('loading'); const [busy,setBusy]=useState(false);
  const [errors,setErrors]=useState<Record<string,string[]>>({}); const [message,setMessage]=useState(typeof location.state?.recoveryMessage==='string' ? location.state.recoveryMessage : ''); const [deadline,setDeadline]=useState(0); const [clock,setClock]=useState(Date.now());
  const open=useCallback(() => { sessionStorage.removeItem('clicon.pendingRegistration'); navigate('/account/dashboard',{replace:true}); },[navigate]);
  const check=useCallback(async () => { setEntry('loading'); try { await currentSession(); open(); } catch (error) { if (unauthorized(error)) setEntry('ready'); else { setMessage(failure(error).message); setEntry('error'); } } },[open]);
  useEffect(()=>{ void check(); },[check]);
  useEffect(()=>{ if (deadline<=Date.now()) return; const timer=setTimeout(()=>setClock(Date.now()),deadline-Date.now()); return ()=>clearTimeout(timer); },[deadline]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy || Date.now()<deadline) return;
    const fields: Record<string,string[]>={}; const normalized=email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || normalized.length>254) fields.email=['Enter a valid email address.'];
    if (Array.from(password).length<8 || new TextEncoder().encode(password).length>72) fields.password=['Password must have at least 8 characters and at most 72 UTF-8 bytes.'];
    setErrors(fields); if (Object.keys(fields).length) return;
    setBusy(true); setMessage('');
    try {
      await signIn(normalized,password); setPassword('');
      try { await currentSession(); open(); } catch (error) { setMessage(unauthorized(error) ? 'Unable to keep you signed in. Please allow cookies and try again.' : failure(error).message); }
    } catch (error) {
      setPassword('');
      if (noResponse(error)) {
        try { await currentSession(); open(); } catch (sessionError) { setMessage(unauthorized(sessionError) ? 'Unable to connect. Please check your connection and try again.' : failure(sessionError).message); }
      } else { const result=failure(error); setMessage(result.message || fallback); setErrors(result.errors ?? {}); if (result.retryAfterSeconds && Number.isInteger(result.retryAfterSeconds) && result.retryAfterSeconds>0) { setClock(Date.now()); setDeadline(Date.now()+result.retryAfterSeconds*1000); } }
    } finally { setBusy(false); }
  }
  if (entry==='loading') return <p role="status" className="text-center">Loading…</p>;
  if (entry==='error') return <div role="alert" className="text-center">{message}<button className="ml-3 text-sky-600" onClick={()=>void check()}>Retry</button></div>;
  return <section className="auth-card"><div className="grid grid-cols-2 text-center mb-6"><span className="p-4 border-b-2 border-[#fa8232] font-semibold">Sign In</span><Link className="p-4 text-gray-500" to="/sign-up">Sign Up</Link></div><form onSubmit={event=>void submit(event)} noValidate className="px-6 pb-6"><label className="block text-sm mb-4">Email Address<input type="email" autoComplete="username" className="mt-2 block w-full border border-gray-200 p-3" value={email} onChange={e=>setEmail(e.target.value)} aria-invalid={Boolean(errors.email)} />{errors.email && <span role="alert" className="text-red-700">{errors.email[0]}</span>}</label><div className="flex justify-between text-sm"><label htmlFor="signin-password">Password</label><Link className="text-sky-500" to="/forgot-password">Forget Password</Link></div><div className="relative"><input id="signin-password" type={visible?'text':'password'} autoComplete="current-password" className="mt-2 block w-full border border-gray-200 p-3 pr-14" value={password} onChange={e=>setPassword(e.target.value)} aria-invalid={Boolean(errors.password)} /><button type="button" aria-label={visible?'Hide password':'Show password'} className="absolute right-3 top-3" onClick={()=>setVisible(!visible)}><img src="/design/uc002/63793.svg" alt="" /></button></div>{errors.password && <p role="alert" className="text-red-700">{errors.password[0]}</p>}{message && <p role="alert" className="text-red-700 my-3">{message}</p>}<button disabled={busy || clock<deadline} className="w-full bg-[#fa8232] text-white py-3 font-semibold disabled:opacity-50 mt-5">{busy?'SIGNING IN…':'SIGN IN →'}</button><p className="text-center my-4 text-gray-500">or</p><button type="button" disabled className="social-button relative"><img className="absolute left-3 top-3 w-5" src="/design/uc002/8a088.png" alt="" />Login with Google</button><button type="button" disabled className="social-button relative"><img className="absolute left-3 top-3" src="/design/uc002/f78a0.svg" alt="" />Login with Apple</button></form></section>;
}
export function AccountPage() {
  const navigate=useNavigate(); const [data,setData]=useState<SessionData | null>(null); const [error,setError]=useState(''); const [loading,setLoading]=useState(true);
  const check=useCallback(async()=>{ setLoading(true); setError(''); try { setData(await currentSession()); } catch (reason) { setData(null); if (unauthorized(reason)) navigate('/sign-in',{replace:true}); else setError(failure(reason).message); } finally { setLoading(false); } },[navigate]);
  useEffect(()=>{ void check(); },[check]);
  if (loading) return <p role="status">Loading…</p>;
  if (error) return <div role="alert">{error} <button onClick={()=>void check()}>Retry</button></div>;
  return data ? <section><h1>My Account</h1><p>Signed in as</p><p>{data.user.fullName}</p><p>{data.user.email}</p><Link to="/account/settings">Settings</Link><p><Link to="/account/browsing-history">Browsing History</Link></p><p><Link to="/">Back to home</Link></p></section> : null;
}
export function RecoveryShell() { return <section><h1>Forget Password</h1><Link to="/sign-in">Return to Sign In</Link></section>; }
