import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { resetPassword, toUiApiError } from '../api';
import { RecoveryBreadcrumb, RecoveryCard, recoveryInputClass } from '../components/auth/RecoveryCard';
import { useAuthStore } from '../store/authStore';
import eyeIcon from '../assets/clicon/63793.svg';

type FieldErrors = Partial<Record<'password' | 'confirmPassword', string>>;

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const clearSession = useAuthStore((state) => state.clearSession);
  const codeValues = useMemo(() => new URLSearchParams(location.search).getAll('code'), [location.search]);
  const recoveryCode = codeValues.length === 1 && codeValues[0].length > 0 ? codeValues[0] : '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [showRecoveryLink, setShowRecoveryLink] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const [retryDeadline, setRetryDeadline] = useState(0);
  const [now, setNow] = useState(Date.now());
  const retrySeconds = Math.max(0, Math.ceil((retryDeadline - now) / 1000));

  useEffect(() => {
    if (retrySeconds <= 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [retrySeconds]);

  useEffect(() => {
    if (recoveryCode) { setFormError(''); setShowRecoveryLink(false); }
    else { setFormError('Open the password recovery link from your email.'); setShowRecoveryLink(true); }
  }, [recoveryCode]);

  const submitLabel = useMemo(() => retrySeconds > 0 ? `Try again in ${retrySeconds}s` : isSubmitting ? 'Resetting…' : 'Reset password', [isSubmitting, retrySeconds]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting || retrySeconds > 0 || !recoveryCode) return;
    const errors: FieldErrors = {};
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72) errors.password = 'Use at least 8 characters and at most 72 UTF-8 bytes.';
    if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
    setFieldErrors(errors); setFormError(''); setShowRecoveryLink(false);
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      const response = await resetPassword({ recoveryCode, password, confirmPassword });
      setPassword(''); setConfirmPassword(''); clearSession();
      navigate('/sign-in', { replace: true, state: { message: response.message } });
    } catch (error: unknown) {
      const ui = toUiApiError(error);
      setPassword(''); setConfirmPassword('');
      if (ui.errors) setFieldErrors({ password: ui.errors.password?.[0], confirmPassword: ui.errors.confirmPassword?.[0] });
      if (axios.isAxiosError(error) && !error.response) {
        setFormError('We could not confirm the result. Try signing in with your new password, or request a new recovery link.');
        setShowRecoveryLink(true);
      } else {
        setFormError(ui.message);
        setShowRecoveryLink(ui.code === 'INVALID_RECOVERY_LINK' || ui.code === 'RECOVERY_LINK_EXPIRED');
      }
      if (ui.statusCode === 429 && ui.retryAfterSeconds) {
        setRetryDeadline(Date.now() + ui.retryAfterSeconds * 1000); setNow(Date.now());
      }
    } finally { setSubmitting(false); }
  };

  return <><RecoveryBreadcrumb items={[{label:'User Account'},{label:'Sign In',to:'/sign-in'},{label:'Forget Password',to:'/forgot-password'},{label:'Reset Password'}]}/><section className="px-4 pb-[97px] pt-[101px]"><RecoveryCard><div className="mb-6 text-center"><h1 className="text-xl font-semibold leading-7">Reset Password</h1><p className="mt-3 text-sm leading-5 text-[#5f6c72]">Enter and confirm your new password.</p></div><form className="space-y-4" onSubmit={submit} noValidate><PasswordField id="new-password" label="Password" placeholder="8+ characters" value={password} show={showPassword} error={fieldErrors.password} disabled={isSubmitting} onChange={setPassword} onToggle={()=>setShowPassword((value)=>!value)}/><PasswordField id="confirm-password" label="Confirm Password" value={confirmPassword} show={showConfirmation} error={fieldErrors.confirmPassword} disabled={isSubmitting} onChange={setConfirmPassword} onToggle={()=>setShowConfirmation((value)=>!value)}/>{formError&&<div role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-700">{formError}{formError.startsWith('We could not confirm')&&<span className="mt-2 block"><Link className="font-semibold underline" to="/sign-in">Sign In</Link><span> or </span><Link className="font-semibold underline" to="/forgot-password">Forget Password</Link></span>}{showRecoveryLink&&!formError.startsWith('We could not confirm')&&<Link className="mt-2 block font-semibold underline" to="/forgot-password">Request a new link</Link>}</div>}<button className="flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#fa8232] text-sm font-bold uppercase tracking-[.168px] text-white hover:bg-[#de732b] disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting||retrySeconds>0||!recoveryCode}>{submitLabel}<span aria-hidden>→</span></button></form></RecoveryCard></section></>;
}

function PasswordField({id,label,placeholder,value,show,error,disabled,onChange,onToggle}:{readonly id:string;readonly label:string;readonly placeholder?:string;readonly value:string;readonly show:boolean;readonly error?:string;readonly disabled:boolean;readonly onChange:(value:string)=>void;readonly onToggle:()=>void}) {
  return <div><label className="block text-sm text-[#191c1f]" htmlFor={id}>{label}</label><div className="relative mt-2"><input id={id} className={`${recoveryInputClass} pr-11`} type={show?'text':'password'} placeholder={placeholder} autoComplete="new-password" value={value} disabled={disabled} onChange={(event)=>onChange(event.target.value)}/><button type="button" className="absolute right-3 top-3" aria-label={show?`Hide ${label.toLowerCase()}`:`Show ${label.toLowerCase()}`} onClick={onToggle}><img alt="" className="h-5 w-5" src={eyeIcon}/></button></div>{error&&<p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}</div>;
}
