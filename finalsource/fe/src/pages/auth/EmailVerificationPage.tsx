import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resendVerification, verifyAccount } from '../../api/auth';
import { getApiError, pendingStorageKey, readPending, savePending } from './shared';

export function EmailVerificationPage(){
  const navigate=useNavigate();
  const [pending,setPending]=useState(()=>readPending());
  const [code,setCode]=useState(''),[message,setMessage]=useState(''),[formError,setFormError]=useState(''),[busy,setBusy]=useState<'verify'|'resend'|null>(null),[retryAt,setRetryAt]=useState(0),[clock,setClock]=useState(Date.now());
  useEffect(()=>{const timer=window.setInterval(()=>setClock(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
  useEffect(()=>{if(!pending)navigate('/sign-up',{replace:true,state:{notice:'Your verification details are unavailable. Please register again.'}});},[pending,navigate]);
  if(!pending)return null;
  const resendAt=Math.max(new Date(pending.resendAvailableAt).getTime(),retryAt);
  const seconds=Math.max(0,Math.ceil((resendAt-clock)/1000));
  const clearAndGo=(path:'/sign-up'|'/sign-in',notice:string)=>{sessionStorage.removeItem(pendingStorageKey);navigate(path,{replace:true,state:{notice}});};
  const verify=async(event:FormEvent)=>{
    event.preventDefault();setMessage('');setFormError('');
    if(!/^[0-9]{6}$/.test(code)){setFormError('Enter the 6-digit verification code.');return;}
    setBusy('verify');
    try{const result=await verifyAccount({registrationId:pending.registrationId,code});sessionStorage.removeItem(pendingStorageKey);setCode('');navigate('/sign-in',{replace:true,state:{success:result.message}});}
    catch(error){const api=getApiError(error);if(api?.code==='INVALID_VERIFICATION_CODE')setFormError(api.message);
      else if(api?.code==='RATE_LIMIT_EXCEEDED'){setRetryAt(Date.now()+(api.retryAfterSeconds??60)*1000);setFormError(`Too many requests. Try again in ${api.retryAfterSeconds??60} seconds.`);}
      else if(api?.code==='VERIFICATION_ATTEMPTS_EXHAUSTED')clearAndGo('/sign-up',api.message);
      else if(api?.code==='VERIFICATION_EXPIRED'||api?.code==='REGISTRATION_NOT_FOUND')clearAndGo('/sign-up',api.message);
      else if(api?.code==='ALREADY_VERIFIED')clearAndGo('/sign-in',api.message);
      else if(api?.code==='VERIFICATION_NOT_READY')setFormError(api.message);
      else setFormError(api?.message??'Unable to connect. Please check your connection and try again.');
    }finally{setBusy(null);}
  };
  const resend=async()=>{
    if(busy||seconds>0)return;setCode('');setMessage('');setFormError('');setBusy('resend');
    try{const result=await resendVerification({registrationId:pending.registrationId});const updated={...pending,expiresAt:result.data.expiresAt,resendAvailableAt:result.data.resendAvailableAt};savePending(updated);setPending(updated);setMessage(result.message);}
    catch(error){const api=getApiError(error);if(api?.code==='RATE_LIMIT_EXCEEDED'){const wait=api.retryAfterSeconds??60;setRetryAt(Date.now()+wait*1000);setFormError(`Too many requests. Try again in ${wait} seconds.`);}
      else if(api?.code==='VERIFICATION_ATTEMPTS_EXHAUSTED'||api?.code==='VERIFICATION_EXPIRED'||api?.code==='REGISTRATION_NOT_FOUND'||api?.code==='VERIFICATION_DELIVERY_FAILED')clearAndGo('/sign-up',api.message);
      else if(api?.code==='ALREADY_VERIFIED')clearAndGo('/sign-in',api.message);
      else if(api?.code==='VERIFICATION_NOT_READY')setFormError(api.message);
      else setFormError(api?.message??'Unable to connect. Please check your connection and try again.');
    }finally{setBusy(null);}
  };
  const fieldError=formError&&formError==='The verification code is incorrect.';
  return <section className="mx-auto grid max-w-[520px] overflow-hidden rounded-[4px] border border-[#e4e7e9] shadow-[0_2px_16px_rgba(0,0,0,0.06)]">
    <div className="flex border-b border-[#e4e7e9] text-center text-sm font-semibold"><Link to="/sign-up" className="flex-1 py-5 text-[#77808b]">Sign Up</Link><Link to="/sign-in" className="flex-1 py-5 text-[#77808b]">Sign In</Link></div>
    <form onSubmit={verify} noValidate className="p-6 sm:p-10">
      <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-[#fff1e7] text-2xl text-[#fa8232]" aria-hidden="true">✉</div>
      <h1 className="text-center text-2xl font-semibold">Verify Your Email Address</h1>
      <p className="mt-3 text-center text-sm leading-6 text-[#5f6c72]">Enter the 6-digit code sent to <strong>{pending.email}</strong>.</p>
      {message&&<p className="mt-5 rounded bg-[#eaf7ef] p-3 text-sm text-[#267545]" role="status">{message}</p>}
      {formError&&!fieldError&&<p className="mt-5 rounded bg-[#fff1ed] p-3 text-sm text-[#b44220]" role="alert">{formError}</p>}
      <label htmlFor="verification-code" className="mt-7 block text-sm font-medium">Verification Code</label>
      <input id="verification-code" className="mt-2 w-full rounded-[2px] border border-[#cfd4d8] px-4 py-3 text-center text-lg tracking-[0.3em] outline-none focus:border-[#fa8232] focus:ring-1 focus:ring-[#fa8232]" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={event=>setCode(event.target.value.replace(/[^0-9]/g,'').slice(0,6))} aria-invalid={!!fieldError} aria-describedby={fieldError?'code-error':undefined}/>
      {fieldError&&<p id="code-error" className="mt-1 text-xs text-[#d33]" role="alert">{formError}</p>}
      <button disabled={busy!==null||clock>=new Date(pending.expiresAt).getTime()||retryAt>clock} className="mt-6 flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] px-4 py-4 text-sm font-bold text-white hover:bg-[#ed7627] disabled:cursor-not-allowed disabled:opacity-60">{busy==='verify'?'VERIFYING…':'VERIFY ME'} <span aria-hidden="true">→</span></button>
      <div className="mt-6 flex items-center justify-between border-t border-[#e4e7e9] pt-5 text-sm"><span className="text-[#5f6c72]">Didn't receive the code?</span><button type="button" onClick={resend} disabled={busy!==null||seconds>0||clock>=new Date(pending.expiresAt).getTime()} className="font-semibold text-[#1b6392] underline disabled:cursor-not-allowed disabled:text-[#9ba4a9]">{busy==='resend'?'Sending…':seconds>0?`Resend Code (${seconds}s)`:'Resend Code'}</button></div>
      <p className="mt-6 text-center text-sm text-[#5f6c72]">Wrong email? <Link to="/sign-up" className="font-semibold text-[#1b6392] underline">Go back to Sign Up</Link></p>
    </form>
  </section>;
}
