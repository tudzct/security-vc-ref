import axios from 'axios';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { changePassword, type PasswordChangeInput } from '../api/passwordChange';
import { currentSession } from '../api/session';
import { failure } from '../api/registration';

const empty=():PasswordChangeInput=>({currentPassword:'',newPassword:'',confirmPassword:''});
const labels={currentPassword:'Current Password',newPassword:'New Password',confirmPassword:'Confirm Password'} as const;
type Field=keyof PasswordChangeInput;
const fields:Field[]=['currentPassword','newPassword','confirmPassword'];
function validation(v:PasswordChangeInput):Partial<Record<Field,string>>{const e:Partial<Record<Field,string>>={};if(!v.currentPassword || new TextEncoder().encode(v.currentPassword).length>72)e.currentPassword='Enter your current password (up to 72 UTF-8 bytes).';if(Array.from(v.newPassword).length<8 || new TextEncoder().encode(v.newPassword).length>72)e.newPassword='At least 8 characters, up to 72 UTF-8 bytes.';if(v.newPassword===v.currentPassword)e.newPassword='Choose a different new password.';if(v.confirmPassword!==v.newPassword || Array.from(v.confirmPassword).length<8 || new TextEncoder().encode(v.confirmPassword).length>72)e.confirmPassword='Passwords do not match.';return e;}
const passwordChangeErrorCodes: Readonly<Record<number, readonly string[]>> = {
  400: ['VALIDATION_ERROR', 'CURRENT_PASSWORD_INCORRECT'],
  401: ['UNAUTHENTICATED'],
  429: ['PASSWORD_CHANGE_RATE_LIMITED'],
  500: ['INTERNAL_ERROR'],
  503: ['PASSWORD_CHANGE_UNAVAILABLE'],
};

function isDefiniteRejection(status: number, body: unknown): boolean {
  if (!body || typeof body !== 'object') return false;
  const value = body as Record<string, unknown>;
  if (value.success !== false || value.statusCode !== status ||
      value.path !== '/api/v1/auth/change-password' || typeof value.timestamp !== 'string' ||
      !Number.isFinite(Date.parse(value.timestamp)) || typeof value.message !== 'string' ||
      !value.message.trim() || typeof value.code !== 'string' ||
      !passwordChangeErrorCodes[status]?.includes(value.code)) return false;

  if (status === 429) {
    return typeof value.retryAfterSeconds === 'number' &&
      Number.isSafeInteger(value.retryAfterSeconds) && value.retryAfterSeconds > 0;
  }
  return true;
}

export function ChangePasswordPanel({dirty,onSignOut,ownerId}:{dirty:boolean;onSignOut:()=>void;ownerId:string}){
 const navigate=useNavigate();const active=useRef(true),pending=useRef(false);const [values,setValues]=useState<PasswordChangeInput>(empty);const [visible,setVisible]=useState<Record<Field,boolean>>({currentPassword:false,newPassword:false,confirmPassword:false});const [errors,setErrors]=useState<Partial<Record<Field,string>>>({});const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);const [deadline,setDeadline]=useState(0);const [clock,setClock]=useState(Date.now());const [checking,setChecking]=useState(false);const [checkRequired,setCheckRequired]=useState(false);
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[ownerId]);
 useEffect(()=>{if(deadline<=Date.now())return;const id=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(id);},[deadline]);
 const clear=()=>{setValues(empty());setVisible({currentPassword:false,newPassword:false,confirmPassword:false});};
 const signIn=(notice?:string)=>{clear();onSignOut();navigate('/sign-in',{replace:true,state:notice?{recoveryMessage:notice}:undefined});};
 async function checkSession(){setChecking(true);try{const session=await currentSession();if(!active.current)return;if(session.user.id!==ownerId){signIn();return;}setCheckRequired(false);}catch(err:unknown){if(!active.current)return;if(axios.isAxiosError(err)&&err.response?.status===401){signIn('Try your new password. If you cannot sign in, use password recovery.');return;}setCheckRequired(true);}finally{if(active.current)setChecking(false);}}
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(pending.current || dirty || Date.now()<deadline || checkRequired)return;const issues=validation(values);setErrors(issues);if(Object.keys(issues).length)return;pending.current=true;setBusy(true);setMessage('');try{const notice=await changePassword(values);if(!active.current)return;signIn(notice);}catch(err:unknown){if(!active.current)return;clear();if(axios.isAxiosError(err)&&err.response&&isDefiniteRejection(err.response.status,err.response.data)){const status=err.response.status;const result=failure(err);if(status===401){signIn();return;}if(status===400){setMessage(result.message);const next:Partial<Record<Field,string>>={};for(const field of fields)if(result.errors?.[field]?.[0])next[field]=result.errors[field][0];if(result.code==='CURRENT_PASSWORD_INCORRECT')next.currentPassword='Current password is incorrect.';setErrors(next);return;}if(status===429){const seconds=result.retryAfterSeconds;if(Number.isInteger(seconds)&&seconds && seconds>0){setClock(Date.now());setDeadline(Date.now()+seconds*1000);}setMessage(result.message);return;}if(status>=400 && status<600){setMessage(result.message);return;}}
 setMessage('We could not confirm whether your password changed.');setCheckRequired(true);await checkSession();}finally{pending.current=false;if(active.current)setBusy(false);}}
 const wait=Math.max(0,Math.ceil((deadline-clock)/1000));
 return <section className="mt-6"><div className="rounded border border-[#e4e7e9]"><h2 className="flex h-[51px] items-center border-b border-[#e4e7e9] px-[23px] text-sm font-medium">CHANGE PASSWORD</h2><form noValidate className="space-y-4 px-[23px] pb-[23px] pt-6" onSubmit={event=>void submit(event)}>{fields.map(field=><div key={field}><label htmlFor={`change-${field}`} className="block text-sm">{labels[field]}</label><div className="relative mt-2"><input id={`change-${field}`} type={visible[field]?'text':'password'} autoComplete={field==='currentPassword'?'current-password':'new-password'} value={values[field]} onChange={event=>setValues(old=>({...old,[field]:event.target.value}))} aria-describedby={field==='newPassword'?'change-password-policy':undefined} placeholder={field==='newPassword'?'8+ characters':undefined} aria-invalid={Boolean(errors[field])} className="h-11 w-full rounded-sm border border-[#e4e7e9] px-4 pr-12 text-sm"/><button type="button" aria-label={`${visible[field]?'Hide':'Show'} ${labels[field]}`} className="absolute right-4 top-3" onClick={()=>setVisible(old=>({...old,[field]:!old[field]}))}><img className="h-5 w-5" src="/design/uc012/eye.svg" alt=""/></button></div>{errors[field] && <p role="alert" className="mt-1 text-sm text-red-700">{errors[field]}</p>}</div>)}{dirty && <p className="text-sm">Save or discard your settings changes first; changing your password will sign you out.</p>}{message && <p role="status" className="text-sm">{message}</p>}{wait>0 && <p role="status" className="text-sm">Try again in {wait} seconds.</p>}{checkRequired && <button type="button" disabled={checking} className="block text-[#1b6392] underline" onClick={()=>void checkSession()}>Check session again</button>}<button disabled={busy||dirty||wait>0||checkRequired} className="!mt-6 h-12 min-w-[197px] rounded-sm bg-[#fa8232] px-6 text-sm font-bold tracking-[0.168px] text-white disabled:opacity-50">{busy?'CHANGING…':'CHANGE PASSWORD'}</button></form></div><div className="space-y-2 px-6 pt-3"><p id="change-password-policy" className="text-sm text-[#5f6c72]">At least 8 characters, up to 72 UTF-8 bytes.</p><Link to="/forgot-password" onClick={clear} className="block text-sm text-[#1b6392]">Forgot your password?</Link></div></section>;
}
