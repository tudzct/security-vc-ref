import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { requestPasswordRecovery } from '../../api/auth';
import { getApiError } from './shared';

export function ForgotPasswordPage(){
  const [email,setEmail]=useState('');
  const [busy,setBusy]=useState(false);
  const [fieldError,setFieldError]=useState('');
  const [formError,setFormError]=useState('');
  const [notice,setNotice]=useState('');
  const [retryUntil,setRetryUntil]=useState(0);
  const [clock,setClock]=useState(Date.now());
  useEffect(()=>{
    const timer=window.setInterval(()=>setClock(Date.now()),500);
    return ()=>window.clearInterval(timer);
  },[]);
  const retrySeconds=Math.max(0,Math.ceil((retryUntil-clock)/1000));

  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setFieldError('');setFormError('');setNotice('');
    const normalizedEmail=email.trim().toLowerCase();
    if(normalizedEmail.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)){
      setFieldError('Enter a valid email address.');return;
    }
    if(retrySeconds>0)return;
    setBusy(true);
    try{
      const response=await requestPasswordRecovery({email:normalizedEmail});
      setEmail(normalizedEmail);
      setNotice(response.message);
    }catch(error){
      const api=getApiError(error);
      if(api?.code==='RATE_LIMIT_EXCEEDED'){
        const delay=api.retryAfterSeconds??60;setRetryUntil(Date.now()+delay*1000);setFormError(api.message);
      }else if(api?.code==='RECOVERY_SERVICE_UNAVAILABLE'||api?.statusCode===503){
        setFormError(api.message);
      }else if(axios.isAxiosError(error)&&!error.response){
        setFormError('We could not confirm the request. Please check your inbox before requesting another link.');
      }else{
        setFormError(api?.message??'Unable to complete your request. Please try again later.');
      }
    }finally{setBusy(false);}
  };
  const input='h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-3 text-sm text-[#191c1f] outline-none focus:border-[#fa8232] focus:ring-1 focus:ring-[#fa8232]';

  return <section className="min-h-[672px] px-5 pb-10 pt-10 sm:pb-[100px] sm:pt-[100px]">
    <div className="mx-auto min-h-[472px] w-full max-w-[424px] rounded-[4px] border border-[#e4e7e9] bg-white p-8 shadow-[0_8px_20px_rgba(0,0,0,0.12)]">
      <h1 className="text-center text-xl font-semibold leading-7 text-[#191c1f]">Forget Password</h1>
      <p className="mt-3 text-center text-sm leading-5 text-[#5f6c72]">Enter the email address associated with your Clicon account.</p>
      <form onSubmit={submit} noValidate className="mt-6">
        {notice&&<p className="mb-4 rounded bg-[#eaf7ef] p-3 text-sm leading-5 text-[#267545]" role="status">{notice}</p>}
        {formError&&<p className="mb-4 rounded bg-[#fff1ed] p-3 text-sm leading-5 text-[#b44220]" role="alert">{formError}</p>}
        <label htmlFor="recovery-email" className="mb-2 block text-sm leading-5 text-[#191c1f]">Email Address</label>
        <input id="recovery-email" className={input} type="email" autoComplete="email" maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} aria-invalid={!!fieldError} aria-describedby={fieldError?'recovery-email-error':undefined}/>
        {fieldError&&<p id="recovery-email-error" className="mt-1 text-xs text-[#c43838]" role="alert">{fieldError}</p>}
        <button type="submit" disabled={busy||retrySeconds>0} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] text-sm font-bold text-white hover:bg-[#ef7629] disabled:cursor-not-allowed disabled:opacity-65">
          {busy?'SENDING…':retrySeconds>0?`TRY AGAIN IN ${retrySeconds}s`:'SEND CODE'}
          {!busy&&retrySeconds===0&&<span aria-hidden="true" className="text-xl leading-none">→</span>}
        </button>
      </form>
      <div className="mt-6 space-y-2 text-sm leading-5 text-[#5f6c72]">
        <p>Already have account? <Link to="/sign-in" className="text-[#2da5f3]">Sign In</Link></p>
        <p>Don’t have account? <Link to="/sign-up" className="text-[#2da5f3]">Sign Up</Link></p>
      </div>
      <div className="my-6 border-t border-[#e4e7e9]"/>
      <p className="text-sm leading-5 text-[#5f6c72]">You may contact <span className="text-[#fa8232]">Customer Service</span> for help restoring access to your account.</p>
    </div>
  </section>;
}
