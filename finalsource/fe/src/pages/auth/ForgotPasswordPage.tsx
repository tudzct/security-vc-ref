import { Link } from 'react-router-dom';

export function ForgotPasswordPage(){
  return <section className="mx-auto min-h-[704px] max-w-[720px] px-5 pb-16 pt-16 sm:pt-24">
    <div className="rounded border border-[#e4e7e9] p-8 shadow-[0_8px_40px_rgba(0,0,0,0.08)]">
      <h1 className="text-2xl font-semibold text-[#191c1f]">Forgot Password</h1>
      <p className="mt-3 text-sm leading-6 text-[#5f6c72]">Password recovery is part of a separate use case and is not available on this page yet.</p>
      <Link to="/sign-in" className="mt-6 inline-flex text-sm font-semibold text-[#1b6392] underline">Return to Sign In</Link>
    </div>
  </section>;
}
