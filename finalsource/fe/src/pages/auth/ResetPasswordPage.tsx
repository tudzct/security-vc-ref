import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import eyeIcon from '../../assets/figma/63793.svg';
import { resetAccountPassword } from '../../api/auth';
import { getApiError } from './shared';

export function ResetPasswordPage(){
  const location=useLocation(),navigate=useNavigate();
  const codes=new URLSearchParams(location.search).getAll('code');
  const recoveryCode=codes.length===1?codes[0]:'';
  const [password,setPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState('');
  const [showPassword,setShowPassword]=useState(false),[showConfirm,setShowConfirm]=useState(false);
  const [busy,setBusy]=useState(false),[fieldErrors,setFieldErrors]=useState<{password?:string;confirmPassword?:string}>({});
  const [formError,setFormError]=useState(''),[retryUntil,setRetryUntil]=useState(0),[clock,setClock]=useState(Date.now());
  useEffect(()=>{
    const timer=window.setInterval(()=>setClock(Date.now()),500);
    return ()=>window.clearInterval(timer);
  },[]);
  const retrySeconds=Math.max(0,Math.ceil((retryUntil-clock)/1000));
  const input='h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-3 pr-12 text-sm text-[#191c1f] outline-none focus:border-[#fa8232] focus:ring-1 focus:ring-[#fa8232]';
  const clearPasswords=()=>{setPassword('');setConfirmPassword('');};

  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setFieldErrors({});setFormError('');
    if(!recoveryCode){setFormError('Open the password recovery link from your email.');return;}
    const errors:{password?:string;confirmPassword?:string}={};
    if(Array.from(password).length<8||new TextEncoder().encode(password).length>72)errors.password='Password must contain at least 8 characters and no more than 72 UTF-8 bytes.';
    if(password!==confirmPassword)errors.confirmPassword='Passwords do not match.';
    if(Object.keys(errors).length){setFieldErrors(errors);return;}
    if(retrySeconds>0)return;
    setBusy(true);
    try{
      const response=await resetAccountPassword({recoveryCode,password,confirmPassword});
      clearPasswords();navigate('/sign-in',{replace:true,state:{success:response.message}});
    }catch(error){
      const api=getApiError(error);clearPasswords();
      if(api?.errors){
        const mapped:{password?:string;confirmPassword?:string}={};
        for(const [key,messages] of Object.entries(api.errors)){if((key==='password'||key==='confirmPassword')&&messages[0])mapped[key]=messages[0];}
        setFieldErrors(mapped);
      }
      if(api?.code==='RATE_LIMIT_EXCEEDED'){
        const delay=api.retryAfterSeconds??60;setRetryUntil(Date.now()+delay*1000);setFormError(api.message);
      }else if(api?.code==='INVALID_RECOVERY_LINK'||api?.code==='RECOVERY_LINK_EXPIRED'){
        setFormError(api.message);
      }else if(api?.code==='RECOVERY_SERVICE_UNAVAILABLE'||api?.statusCode===503){
        setFormError(api.message);
      }else if(axios.isAxiosError(error)&&!error.response){
        setFormError('We could not confirm the result. Try signing in with your new password, or request a new recovery link.');
      }else if(!api?.errors){
        setFormError(api?.message??'Unable to complete your request. Please try again later.');
      }
    }finally{setBusy(false);}
  };

  return <section className="min-h-[672px] px-5 pb-10 pt-10 sm:pb-[100px] sm:pt-[100px]">
    <div className="mx-auto min-h-[400px] w-full max-w-[424px] rounded-[4px] border border-[#e4e7e9] bg-white p-8 shadow-[0_8px_20px_rgba(0,0,0,0.12)]">
      <h1 className="text-center text-xl font-semibold leading-7 text-[#191c1f]">Reset Password</h1>
      <p className="mt-3 text-center text-sm leading-5 text-[#5f6c72]">Enter and confirm your new password.</p>
      {!recoveryCode&&<div className="mt-4 rounded bg-[#fff1ed] p-3 text-sm leading-5 text-[#b44220]" role="alert">Open the password recovery link from your email. <Link to="/forgot-password" className="font-medium underline">Request a new link</Link></div>}
      {formError&&<div className="mt-4 rounded bg-[#fff1ed] p-3 text-sm leading-5 text-[#b44220]" role="alert">
        <p>{formError}</p>
        {(formError.startsWith('We could not confirm the result.')||formError.includes('recovery link'))&&<div className="mt-2 flex gap-4"><Link to="/sign-in" className="underline">Sign In</Link><Link to="/forgot-password" className="underline">Request a new link</Link></div>}
      </div>}
      <form onSubmit={submit} noValidate className="mt-6">
        <div>
          <label htmlFor="reset-password" className="mb-2 block text-sm leading-5 text-[#191c1f]">Password</label>
          <div className="relative">
            <input id="reset-password" className={input} type={showPassword?'text':'password'} placeholder="8+ characters" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} aria-invalid={!!fieldErrors.password} aria-describedby={fieldErrors.password?'reset-password-error':undefined}/>
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 p-1" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword}><img src={eyeIcon} alt="" className="h-5 w-5"/></button>
          </div>
          {fieldErrors.password&&<p id="reset-password-error" className="mt-1 text-xs text-[#c43838]" role="alert">{fieldErrors.password}</p>}
        </div>
        <div className="mt-4">
          <label htmlFor="confirm-reset-password" className="mb-2 block text-sm leading-5 text-[#191c1f]">Confirm Password</label>
          <div className="relative">
            <input id="confirm-reset-password" className={input} type={showConfirm?'text':'password'} autoComplete="new-password" value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)} aria-invalid={!!fieldErrors.confirmPassword} aria-describedby={fieldErrors.confirmPassword?'confirm-reset-password-error':undefined}/>
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 p-1" onClick={()=>setShowConfirm(value=>!value)} aria-label={showConfirm?'Hide confirmation password':'Show confirmation password'} aria-pressed={showConfirm}><img src={eyeIcon} alt="" className="h-5 w-5"/></button>
          </div>
          {fieldErrors.confirmPassword&&<p id="confirm-reset-password-error" className="mt-1 text-xs text-[#c43838]" role="alert">{fieldErrors.confirmPassword}</p>}
        </div>
        <button type="submit" disabled={!recoveryCode||busy||retrySeconds>0} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] text-sm font-bold text-white hover:bg-[#ef7629] disabled:cursor-not-allowed disabled:opacity-65">
          {busy?'RESETTING…':retrySeconds>0?`TRY AGAIN IN ${retrySeconds}s`:'RESET PASSWORD'}
          {!busy&&retrySeconds===0&&<span aria-hidden="true" className="text-xl leading-none">→</span>}
        </button>
      </form>
    </div>
  </section>;
}
