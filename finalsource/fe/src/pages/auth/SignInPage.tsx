import { useCallback, useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import eyeIcon from '../../assets/figma/63793.svg';
import arrowIcon from '../../assets/figma/f95d5.svg';
import appleIcon from '../../assets/figma/f78a0.svg';
import googleIcon from '../../assets/figma/8a088.png';
import { getCurrentSession, loginAccount } from '../../api/auth';
import { getApiError, pendingStorageKey } from './shared';

type LoginField='email'|'password';
type LoginErrors=Partial<Record<LoginField,string>>;

export function SignInPage(){
  const navigate=useNavigate();
  const location=useLocation();
  const locationState=location.state as {success?:unknown;notice?:unknown}|null;
  const successNotice=typeof locationState?.success==='string'?locationState.success:'';
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const [busy,setBusy]=useState(false);
  const [sessionLoading,setSessionLoading]=useState(true);
  const [sessionUnavailable,setSessionUnavailable]=useState(false);
  const [formError,setFormError]=useState(typeof locationState?.notice==='string'?locationState.notice:'');
  const [errors,setErrors]=useState<LoginErrors>({});
  const [retryUntil,setRetryUntil]=useState(0);
  const [clock,setClock]=useState(Date.now());

  const resolveSession=useCallback(async(redirect:boolean)=>{
    try{
      const result=await getCurrentSession();
      sessionStorage.removeItem(pendingStorageKey);
      setSessionUnavailable(false);
      if(redirect)navigate('/account/dashboard',{replace:true,state:{session:result.data}});
      return result.data;
    }catch(error){
      const api=getApiError(error);
      if(api?.statusCode===401||api?.code==='UNAUTHENTICATED'){
        setSessionUnavailable(false);
        return null;
      }
      setSessionUnavailable(true);
      throw error;
    }finally{setSessionLoading(false);}
  },[navigate]);

  useEffect(()=>{
    let active=true;
    getCurrentSession().then((result)=>{
      if(!active)return;
      sessionStorage.removeItem(pendingStorageKey);
      navigate('/account/dashboard',{replace:true,state:{session:result.data}});
    }).catch((error:unknown)=>{
      if(!active)return;
      const api=getApiError(error);
      setSessionUnavailable(!(api?.statusCode===401||api?.code==='UNAUTHENTICATED'));
    }).finally(()=>{if(active)setSessionLoading(false);});
    return()=>{active=false;};
  },[navigate]);

  useEffect(()=>{const timer=window.setInterval(()=>setClock(Date.now()),1000);return()=>window.clearInterval(timer);},[]);

  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    setFormError('');
    const normalizedEmail=email.trim().toLowerCase();
    const next:LoginErrors={};
    if(normalizedEmail.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))next.email='Enter a valid email address.';
    if(Array.from(password).length<8||new TextEncoder().encode(password).length>72)next.password='Password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
    setErrors(next);
    if(Object.keys(next).length||retryUntil>clock)return;
    setBusy(true);
    try{
      await loginAccount({email:normalizedEmail,password});
      setPassword('');
      const session=await resolveSession(false);
      if(session){
        sessionStorage.removeItem(pendingStorageKey);
        navigate('/account/dashboard',{replace:true,state:{session}});
      }else{
        setFormError('Unable to keep you signed in. Please allow cookies and try again.');
      }
    }catch(error){
      const api=getApiError(error);
      if(api?.code==='INVALID_CREDENTIALS'){
        setFormError(api.message);setPassword('');
      }else if(api?.code==='RATE_LIMIT_EXCEEDED'){
        const wait=api.retryAfterSeconds??60;setRetryUntil(Date.now()+wait*1000);setFormError(api.message);setPassword('');
      }else if(api?.code==='AUTH_SERVICE_UNAVAILABLE'||api?.statusCode===503){
        setFormError(api.message);
      }else if(axios.isAxiosError(error)&&!error.response){
        setPassword('');
        try{
          const session=await resolveSession(false);
          if(session){sessionStorage.removeItem(pendingStorageKey);navigate('/account/dashboard',{replace:true,state:{session}});}
          else setFormError('Unable to connect. Please check your connection and try again.');
        }catch{setFormError('Unable to connect. Please check your connection and try again.');}
      }else{
        setFormError(api?.message??'Unable to complete your request. Please try again later.');
      }
    }finally{setBusy(false);}
  };

  const retrySession=async()=>{
    setFormError('');
    setSessionLoading(true);
    try{const session=await resolveSession(false);if(session)navigate('/account/dashboard',{replace:true,state:{session}});}
    catch{setFormError('Unable to connect. Please check your connection and try again.');}
  };
  const input='h-[44px] w-full rounded-[2px] border border-[#e4e7e9] bg-white px-3 text-sm text-[#191c1f] outline-none focus:border-[#fa8232] focus:ring-1 focus:ring-[#fa8232]';
  const retrySeconds=Math.max(0,Math.ceil((retryUntil-clock)/1000));

  return <div className="min-h-[704px] px-5 pb-10 pt-10 sm:pb-[100px] sm:pt-[100px]">
    <section className="mx-auto min-h-[504px] w-full max-w-[424px] overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.12)]">
      <div className="flex h-[60px] border-b border-[#e4e7e9] text-center">
        <span className="flex w-1/2 items-center justify-center border-b-[3px] border-[#fa8232] text-[20px] font-semibold leading-7 text-[#191c1f]" aria-current="page">Sign In</span>
        <Link to="/sign-up" className="flex w-1/2 items-center justify-center text-[20px] font-semibold leading-7 text-[#77878f]">Sign Up</Link>
      </div>
      <form onSubmit={submit} noValidate className="px-[30px] pb-[30px] pt-[24px]">
        {successNotice&&<p className="mb-4 rounded bg-[#eaf7ef] p-3 text-sm text-[#267545]" role="status">{successNotice}</p>}
        {formError&&<p className="mb-4 rounded bg-[#fff1ed] p-3 text-sm text-[#b44220]" role="alert">{formError}</p>}
        {sessionUnavailable&&<div className="mb-4 flex items-center justify-between gap-3 text-xs text-[#b44220]"><span>Unable to check your current session.</span><button type="button" className="font-semibold underline" onClick={retrySession}>Retry</button></div>}
        <div>
          <label htmlFor="sign-in-email" className="mb-2 block text-sm leading-5 text-[#191c1f]">Email Address</label>
          <input id="sign-in-email" className={input} type="email" autoComplete="email" maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email?'sign-in-email-error':undefined}/>
          {errors.email&&<p id="sign-in-email-error" className="mt-1 text-xs text-[#c43838]" role="alert">{errors.email}</p>}
        </div>
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-sm leading-5">
            <label htmlFor="sign-in-password" className="text-[#191c1f]">Password</label>
            <Link to="/forgot-password" className="text-[#2da5f3]">Forget Password</Link>
          </div>
          <div className="relative">
            <input id="sign-in-password" className={input+' pr-12'} type={showPassword?'text':'password'} autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} aria-invalid={!!errors.password} aria-describedby={errors.password?'sign-in-password-error':undefined}/>
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 p-1" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword}>
              <img src={eyeIcon} alt="" className="h-5 w-5" />
            </button>
          </div>
          {errors.password&&<p id="sign-in-password-error" className="mt-1 text-xs text-[#c43838]" role="alert">{errors.password}</p>}
        </div>
        <button type="submit" disabled={busy||sessionLoading||retrySeconds>0} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] text-sm font-bold uppercase tracking-[0.17px] text-white hover:bg-[#ef7629] disabled:cursor-not-allowed disabled:opacity-65">
          {busy?'Signing in…':retrySeconds>0?'Try again in '+retrySeconds+'s':'SIGN IN'}
          {!busy&&retrySeconds===0&&<img src={arrowIcon} alt="" className="h-5 w-5"/>}
        </button>
        <div className="my-6 flex items-center gap-2 text-sm text-[#77878f]"><span className="h-px flex-1 bg-[#e4e7e9]"/><span className="bg-white px-1">or</span><span className="h-px flex-1 bg-[#e4e7e9]"/></div>
        <div className="grid gap-3">
          <button type="button" disabled aria-describedby="social-login-note" className="relative flex h-11 w-full items-center justify-center rounded-[2px] border border-[#e4e7e9] text-sm text-[#475156] disabled:cursor-not-allowed">
            <img src={googleIcon} alt="" className="absolute left-[15px] h-5 w-5 object-contain"/>Login with Google
          </button>
          <button type="button" disabled aria-describedby="social-login-note" className="relative flex h-11 w-full items-center justify-center rounded-[2px] border border-[#e4e7e9] text-sm text-[#475156] disabled:cursor-not-allowed">
            <img src={appleIcon} alt="" className="absolute left-[15px] h-5 w-5"/>Login with Apple
          </button>
        </div>
        <span id="social-login-note" className="sr-only">Social-provider sign-in is outside this use case.</span>
      </form>
    </section>
  </div>;
}
