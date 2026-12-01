import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { registerAccount } from '../../api/auth';
import { getApiError, savePending } from './shared';

type Fields='fullName'|'email'|'password'|'confirmPassword'|'acceptTerms';
type Errors=Partial<Record<Fields,string>>;
export function SignUpPage(){
  const navigate=useNavigate(),location=useLocation();
  const locationState=location.state as {notice?:unknown}|null;
  const [fullName,setFullName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[acceptTerms,setAcceptTerms]=useState(false);
  const [showPassword,setShowPassword]=useState(false),[showConfirm,setShowConfirm]=useState(false),[busy,setBusy]=useState(false),[errors,setErrors]=useState<Errors>({}),[formError,setFormError]=useState(typeof locationState?.notice==='string'?locationState.notice:'');
  const submit=async(event:FormEvent)=>{
    event.preventDefault();const next:Errors={};const name=fullName.trim(),normalizedEmail=email.trim().toLowerCase();
    if(Array.from(name).length<2||Array.from(name).length>100)next.fullName='Enter a name between 2 and 100 characters.';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)||normalizedEmail.length>254)next.email='Enter a valid email address.';
    if(Array.from(password).length<8||new TextEncoder().encode(password).length>72)next.password='Use at least 8 characters and no more than 72 bytes.';
    if(password!==confirmPassword)next.confirmPassword='Passwords do not match.';
    if(!acceptTerms)next.acceptTerms='You must accept the terms to continue.';
    setErrors(next);setFormError('');if(Object.keys(next).length)return;
    setBusy(true);
    try{const result=await registerAccount({fullName:name,email:normalizedEmail,password,confirmPassword,acceptTerms});const pending=result.data;savePending({registrationId:pending.registrationId,email:pending.email,expiresAt:pending.expiresAt,resendAvailableAt:pending.resendAvailableAt});setPassword('');setConfirmPassword('');navigate('/verify-email');}
    catch(error){const api=getApiError(error);if(api?.errors){const mapped:Errors={};for(const [key,messages] of Object.entries(api.errors)){if(['fullName','email','password','confirmPassword','acceptTerms'].includes(key))mapped[key as Fields]=messages[0];}setErrors(mapped);}
      if(api?.code==='EMAIL_ALREADY_REGISTERED')setFormError('This email is already registered. Please sign in.');
      else if(api?.code==='RATE_LIMIT_EXCEEDED')setFormError(`Too many requests. Please try again in ${api.retryAfterSeconds??60} seconds.`);
      else setFormError(api?.message??'Unable to connect. Please check your connection and try again.');
    }finally{setBusy(false);}
  };
  const error=(field:Fields)=>errors[field]?<p className="mt-1 text-xs text-[#d33]" role="alert">{errors[field]}</p>:null;
  const input='mt-2 w-full rounded-[2px] border border-[#cfd4d8] px-4 py-3 text-sm outline-none focus:border-[#fa8232] focus:ring-1 focus:ring-[#fa8232]';
  return <section className="mx-auto grid max-w-[520px] overflow-hidden rounded-[4px] border border-[#e4e7e9] shadow-[0_2px_16px_rgba(0,0,0,0.06)]">
    <div className="flex border-b border-[#e4e7e9] text-center text-sm font-semibold"><span className="flex-1 border-b-2 border-[#fa8232] py-5 text-[#191c1f]">Sign Up</span><Link to="/sign-in" className="flex-1 py-5 text-[#77808b]">Sign In</Link></div>
    <form onSubmit={submit} noValidate className="p-6 sm:p-10">
      <h1 className="mb-7 text-center text-2xl font-semibold">Create Account</h1>
      {formError&&<p className="mb-5 rounded bg-[#fff1ed] p-3 text-sm text-[#b44220]" role="alert">{formError} {formError.includes('sign in')&&<Link className="font-semibold underline" to="/sign-in">Sign In</Link>}</p>}
      <label className="block text-sm font-medium">Name<input className={input} autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} aria-invalid={!!errors.fullName}/>{error('fullName')}</label>
      <label className="mt-5 block text-sm font-medium">Email Address<input className={input} type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} aria-invalid={!!errors.email}/>{error('email')}</label>
      <label className="mt-5 block text-sm font-medium">Password<span className="relative block"><input className={`${input} pr-16`} type={showPassword?'text':'password'} placeholder="8+ characters" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} aria-invalid={!!errors.password}/><button type="button" className="absolute right-3 top-5 text-xs text-[#77808b]" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?'Hide':'Show'}</button></span>{error('password')}</label>
      <label className="mt-5 block text-sm font-medium">Confirm Password<span className="relative block"><input className={`${input} pr-16`} type={showConfirm?'text':'password'} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} aria-invalid={!!errors.confirmPassword}/><button type="button" className="absolute right-3 top-5 text-xs text-[#77808b]" onClick={()=>setShowConfirm(v=>!v)} aria-label={showConfirm?'Hide confirmation password':'Show confirmation password'}>{showConfirm?'Hide':'Show'}</button></span>{error('confirmPassword')}</label>
      <div className="mt-5"><label className="flex items-start gap-2 text-sm leading-6 text-[#5f6c72]"><input type="checkbox" className="mt-1 accent-[#fa8232]" checked={acceptTerms} onChange={e=>setAcceptTerms(e.target.checked)}/><span> I have read and agree to the <a href="#terms" onClick={e=>e.preventDefault()} className="text-[#1b6392] underline">Terms of Condition</a> and <a href="#privacy" onClick={e=>e.preventDefault()} className="text-[#1b6392] underline">Privacy Policy</a>.</span></label>{error('acceptTerms')}</div>
      <button disabled={busy} className="mt-7 flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] px-4 py-4 text-sm font-bold text-white hover:bg-[#ed7627] disabled:cursor-wait disabled:opacity-60">{busy?'CREATING ACCOUNT…':'SIGN UP'} <span aria-hidden="true">→</span></button>
      <p className="my-6 text-center text-xs text-[#77808b]">or</p>
      <div className="grid grid-cols-2 gap-3"><button disabled type="button" title="Social registration is outside this experiment's scope" className="rounded border border-[#cfd4d8] px-3 py-3 text-sm text-[#77808b] disabled:cursor-not-allowed">G &nbsp; Sign up with Google</button><button disabled type="button" title="Social registration is outside this experiment's scope" className="rounded border border-[#cfd4d8] px-3 py-3 text-sm text-[#77808b] disabled:cursor-not-allowed">● &nbsp; Sign up with Apple</button></div>
      <p className="mt-3 text-center text-xs text-[#77808b]">Social registration is outside this experiment's scope.</p>
    </form>
  </section>;
}
