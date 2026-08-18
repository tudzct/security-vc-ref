import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import googleBlue from '../../assets/google-blue.svg';
import googleGreen from '../../assets/google-green.svg';
import googleRed from '../../assets/google-red.svg';
import googleYellow from '../../assets/google-yellow.svg';
import { getSafeRegistrationError, register } from '../../api/registration';
import { useAuthStore } from '../../context/authStore';

interface FieldErrors { fullName?: string; email?: string; password?: string; confirmPassword?: string }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EyeIcon() {
  return <svg aria-hidden="true" fill="none" height="24" viewBox="0 0 24 24" width="24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>;
}

export function SignUpForm() {
  const navigate = useNavigate();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!fullName.trim()) next.fullName = 'Full name is required.';
    if (!email.trim()) next.email = 'Email address is required.';
    else if (!emailPattern.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    if (!confirmPassword) next.confirmPassword = 'Confirm password is required.';
    else if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.';
    return next;
  }

  async function handleSignUp(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isLoading) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    setServerError('');
    if (Object.keys(nextErrors).length > 0) return;
    setIsLoading(true);
    try {
      const result = await register({ fullName: fullName.trim(), email: email.trim().toLowerCase(), password, confirmPassword });
      setAuthenticated(result.token, result.user, true);
      navigate('/', { replace: true });
    } catch (error: unknown) {
      const message = getSafeRegistrationError(error);
      if (message === 'Passwords do not match.') setErrors((current) => ({ ...current, confirmPassword: message }));
      else setServerError(message);
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass = 'h-12 w-full rounded-lg border border-[#d0d5dd] bg-transparent px-4 text-base leading-6 text-[#191d23] outline-none focus:border-[#299d91] focus:ring-2 focus:ring-[#299d91]/20';
  const clear = (field: keyof FieldErrors) => { setErrors((current) => ({ ...current, [field]: undefined })); setServerError(''); };

  return (
    <form className="w-[400px] max-w-full" noValidate onSubmit={handleSignUp}>
      <div className="flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-base font-medium leading-6 text-[#191d23]">Name
          <input className={inputClass} maxLength={120} onChange={(event) => { setFullName(event.target.value); clear('fullName'); }} placeholder="Tanzir Rahman" value={fullName} />
          {errors.fullName && <span className="text-sm text-[#e73d1c]">{errors.fullName}</span>}
        </label>
        <label className="flex flex-col gap-2 text-base font-medium leading-6 text-[#191d23]">Email Address
          <input className={inputClass} maxLength={254} onChange={(event) => { setEmail(event.target.value); clear('email'); }} placeholder="hello@example.com" type="email" value={email} />
          {errors.email && <span className="text-sm text-[#e73d1c]">{errors.email}</span>}
        </label>
        {([
          { label: 'Password', value: password, visible: showPassword, setValue: setPassword, setVisible: setShowPassword, field: 'password' as const },
          { label: 'Confirm Password', value: confirmPassword, visible: showConfirmPassword, setValue: setConfirmPassword, setVisible: setShowConfirmPassword, field: 'confirmPassword' as const },
        ]).map((item) => (
          <label className="flex flex-col gap-2 text-base font-medium leading-6 text-[#191d23]" key={item.field}>{item.label}
            <span className="relative">
              <input className={`${inputClass} pr-12`} maxLength={128} minLength={6} onChange={(event) => { item.setValue(event.target.value); clear(item.field); }} type={item.visible ? 'text' : 'password'} value={item.value} />
              <button aria-label={`${item.visible ? 'Hide' : 'Show'} ${item.label.toLowerCase()}`} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#999da3] focus:ring-2 focus:ring-[#299d91]" onClick={() => item.setVisible((visible) => !visible)} type="button"><EyeIcon /></button>
            </span>
            {errors[item.field] && <span className="text-sm text-[#e73d1c]">{errors[item.field]}</span>}
          </label>
        ))}
      </div>

      <p className="mt-6 text-sm leading-5 text-[#78808c]">By continuing, you agree to our <span className="text-[#299d91]">terms of service.</span></p>
      {serverError && <p aria-live="polite" className="mt-3 text-sm text-[#e73d1c]" role="alert">{serverError}</p>}
      <button className="mt-5 flex h-12 w-full items-center justify-center rounded bg-[#299d91] text-base font-semibold text-white disabled:opacity-70" disabled={isLoading} type="submit">
        {isLoading ? <span aria-label="Creating account" className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : 'Sign up'}
      </button>
      <div className="my-6 flex items-center gap-[18px] text-sm text-[#999da3]"><span className="h-px flex-1 bg-[#d0d5dd]"/><span>or sign up with</span><span className="h-px flex-1 bg-[#d0d5dd]"/></div>
      <button aria-disabled="true" className="flex h-12 w-full cursor-default items-center justify-center gap-4 rounded bg-[#e4e7eb] text-base text-[#4b5768]" type="button">
        <span aria-hidden="true" className="relative block size-6">{[googleYellow, googleRed, googleGreen, googleBlue].map((asset) => <img alt="" className="absolute inset-0 size-6" key={asset} src={asset}/>)}</span>
        Continue with Google
      </button>
      <p className="mt-10 text-center text-base text-[#999da3]">Already have an account? <Link className="font-semibold text-[#299d91]" to="/login">Sign in here</Link></p>
    </form>
  );
}
