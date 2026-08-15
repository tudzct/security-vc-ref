import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSafeRegisterError, register } from '../../api/authApi';
import { useAuthStore } from '../../context/authStore';
import { storeAccessToken } from '../../utils/authStorage';

interface FieldErrors { fullName?: string; email?: string; password?: string; confirmPassword?: string }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignUpForm() {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!fullName.trim()) errors.fullName = 'Full name is required.';
    if (!email.trim()) errors.email = 'Email is required.';
    else if (!emailPattern.test(email.trim())) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Password is required.';
    if (!confirmPassword) errors.confirmPassword = 'Confirm password is required.';
    else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isLoading) return;
    const errors = validate();
    setFieldErrors(errors);
    setServerError('');
    if (Object.keys(errors).length > 0) return;
    setIsLoading(true);
    try {
      const response = await register({ fullName: fullName.trim(), email: email.trim().toLowerCase(), password, 'confirm Password': confirmPassword });
      storeAccessToken(response.data.token, true);
      setUser(response.data.user);
      setPassword('');
      setConfirmPassword('');
      navigate('/');
    } catch (error: unknown) {
      setServerError(getSafeRegisterError(error));
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass = 'h-12 w-full rounded-lg border border-[#D0D5DD] bg-transparent px-4 text-base text-[#191D23] outline-none transition focus:border-[#4B5768] focus:ring-2 focus:ring-[#299D91]/30 disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <form className="w-full max-w-[400px]" noValidate onSubmit={handleSubmit}>
      <div className="space-y-5">
        <Field id="signup-name" label="Full Name" error={fieldErrors.fullName}><input id="signup-name" autoComplete="name" className={inputClass} disabled={isLoading} onChange={(event) => setFullName(event.target.value)} value={fullName} aria-invalid={Boolean(fieldErrors.fullName)} /></Field>
        <Field id="signup-email" label="Email Address" error={fieldErrors.email}><input id="signup-email" autoComplete="email" className={inputClass} disabled={isLoading} inputMode="email" onChange={(event) => setEmail(event.target.value)} type="email" value={email} aria-invalid={Boolean(fieldErrors.email)} /></Field>
        <Field id="signup-password" label="Password" error={fieldErrors.password}>
          <div className="relative"><input id="signup-password" autoComplete="new-password" className={`${inputClass} pr-12`} disabled={isLoading} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} value={password} aria-invalid={Boolean(fieldErrors.password)} /><PasswordToggle disabled={isLoading} visible={showPassword} onToggle={() => setShowPassword((value) => !value)} /></div>
        </Field>
        <Field id="signup-confirm-password" label="Confirm Password" error={fieldErrors.confirmPassword}><input id="signup-confirm-password" autoComplete="new-password" className={inputClass} disabled={isLoading} onChange={(event) => setConfirmPassword(event.target.value)} type={showPassword ? 'text' : 'password'} value={confirmPassword} aria-invalid={Boolean(fieldErrors.confirmPassword)} /></Field>
      </div>
      {serverError && <p className="mt-4 rounded border border-[#E73D1C]/30 bg-red-50 px-3 py-2 text-sm text-[#E73D1C]" role="alert">{serverError}</p>}
      <button className="mt-6 flex h-12 w-full items-center justify-center rounded bg-[#299D91] px-3 text-base font-semibold text-white transition hover:bg-[#23877d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#299D91] disabled:cursor-not-allowed disabled:opacity-60" disabled={isLoading} type="submit">
        {isLoading ? <><span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /><span role="status">Creating account…</span></> : 'Sign Up'}
      </button>
      <p className="mt-10 text-center text-base text-[#999DA3]">Already have an account? <Link className="font-semibold text-[#299D91] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#299D91]" to="/login">Sign in here</Link></p>
    </form>
  );
}

function Field({ children, error, id, label }: { children: React.ReactNode; error?: string; id: string; label: string }) {
  return <div><label className="mb-2 block text-base font-medium leading-6 text-[#191D23]" htmlFor={id}>{label}</label>{children}{error && <p className="mt-1 text-sm text-[#E73D1C]" id={`${id}-error`}>{error}</p>}</div>;
}

function PasswordToggle({ disabled, onToggle, visible }: { disabled: boolean; onToggle: () => void; visible: boolean }) {
  return <button aria-label={visible ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#999DA3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#299D91] disabled:opacity-60" disabled={disabled} onClick={onToggle} type="button"><svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.5-6 9.75-6 9.75 6 9.75 6-3.5 6-9.75 6S2.25 12 2.25 12Z" /><circle cx="12" cy="12" r="2.75" /></svg></button>;
}
