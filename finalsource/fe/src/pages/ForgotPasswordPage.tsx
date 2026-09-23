import { Link } from 'react-router-dom';

export function ForgotPasswordPage() {
  return <section className="w-full max-w-[424px] rounded border border-[#e4e7e9] bg-white p-8 shadow-sm"><h1 className="text-2xl font-semibold">Forgot Password</h1><p className="mt-4 text-[#5f6c72]">Password recovery is not available in this use case.</p><Link className="mt-6 inline-block font-medium text-[#2da5f3]" to="/sign-in">Return to Sign In</Link></section>;
}
