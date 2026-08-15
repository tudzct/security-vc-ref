import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { useAuthStore } from '../context/authStore';
import tickIcon from '../assets/figma-login/context-001.svg';
import eyeOuter from '../assets/figma-login/context-002.svg';
import eyeInner from '../assets/figma-login/context-003.svg';
import divider from '../assets/figma-login/context-004.svg';
import googleBlue from '../assets/figma-login/context-005.svg';
import googleGreen from '../assets/figma-login/context-006.svg';
import googleYellow from '../assets/figma-login/context-007.svg';
import googleRed from '../assets/figma-login/context-008.svg';

export function LoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;
    const nextErrors: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setIsLoading(true);
    try {
      const result = await login({ email: email.trim().toLowerCase(), password });
      localStorage.removeItem('accessToken'); sessionStorage.removeItem('accessToken');
      (rememberMe ? localStorage : sessionStorage).setItem('accessToken', result.accessToken);
      setUser(result.user);
      navigate('/');
    } catch (error: unknown) {
      setErrors({ form: error instanceof Error ? error.message : 'Unable to sign in. Please try again.' });
    } finally { setIsLoading(false); }
  }

  return <main className="min-h-screen bg-[#f4f5f7] text-[#191d23]">
    <section className="mx-auto flex w-[400px] max-w-[calc(100vw-40px)] flex-col items-center pb-12 pt-[160px]" aria-labelledby="login-title">
      <h1 id="login-title" className="whitespace-nowrap font-['Poppins',sans-serif] text-[40px] font-extrabold leading-8 tracking-[3.2px] text-[#299d91]">
        FINE<span className="font-medium">bank.</span>IO
      </h1>
      <form className="mt-16 flex w-full flex-col items-center gap-6" onSubmit={handleSubmit} noValidate>
        <div className="flex w-full flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="h-6 text-base font-medium leading-6" htmlFor="email">Email Address</label>
            <input id="email" className="h-12 w-full rounded-lg border border-[#4b5768] bg-transparent px-4 text-base text-[#4b5768] outline-none focus:border-[#299d91]" type="email" autoComplete="email" placeholder="johndoe@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email)} />
            {errors.email && <p className="text-sm text-[#e73d1c]">{errors.email}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex h-6 items-center justify-between"><label className="text-base font-medium leading-6" htmlFor="password">Password</label><span className="w-[162px] text-right text-xs leading-4 text-[#299d91]">Forgot Password?</span></div>
            <div className="relative"><input id="password" className="h-12 w-full rounded-lg border border-[#d0d5dd] bg-transparent px-4 pr-12 text-base tracking-[4px] text-[#999da3] outline-none focus:border-[#299d91]" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(errors.password)} /><button className="absolute right-3 top-3 h-6 w-6" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}><img className="absolute inset-0 h-6 w-6" src={eyeOuter} alt="" /><img className="absolute inset-0 h-6 w-6" src={eyeInner} alt="" /></button></div>
            {errors.password && <p className="text-sm text-[#e73d1c]">{errors.password}</p>}
          </div>
        </div>
        <div className="flex w-full flex-col gap-4">
          <label className="flex cursor-pointer items-center gap-4 font-light"><input className="peer sr-only" type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} /><span className="relative h-5 w-5 rounded-sm border border-[#d0d5dd] peer-checked:border-0 peer-checked:bg-[#299d91]"><img className={`absolute inset-0 h-5 w-5 ${rememberMe ? 'block' : 'hidden'}`} src={tickIcon} alt="" /></span><span className="text-base leading-6">Keep me signed in</span></label>
          {errors.form && <p role="alert" className="text-sm text-[#e73d1c]">{errors.form}</p>}
          <button className="flex h-12 w-full items-center justify-center rounded bg-[#299d91] px-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" disabled={isLoading} type="submit">{isLoading ? <><span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />Signing in…</> : 'Login'}</button>
        </div>
        <div className="relative flex h-9 w-[342px] max-w-full items-center justify-center"><img className="absolute left-0 top-[18px] w-full" src={divider} alt="" /><span className="relative bg-[#f4f5f7] px-2 text-sm leading-5 text-[#999da3]">or sign in with</span></div>
        <div className="flex h-12 w-full items-center justify-center gap-4 rounded bg-[#e4e7eb] text-base text-[#4b5768]" aria-hidden="true"><span className="relative h-6 w-6"><img className="absolute inset-0" src={googleBlue} alt="" /><img className="absolute inset-0" src={googleGreen} alt="" /><img className="absolute inset-0" src={googleYellow} alt="" /><img className="absolute inset-0" src={googleRed} alt="" /></span><span>Continue with Google</span></div>
      </form>
      <span className="mt-10 h-6 w-full text-center font-semibold leading-6 text-[#299d91]">Create an account</span>
    </section>
  </main>;
}
