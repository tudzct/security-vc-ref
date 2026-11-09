import { Link } from 'react-router-dom';
import { AuthBreadcrumb } from '../components/auth/AuthCard';

export function ForgotPasswordPage() {
  return <><AuthBreadcrumb current="Forget Password"/><section className="mx-auto max-w-[1320px] px-4 py-24"><div className="mx-auto max-w-lg rounded border border-[#e4e7e9] bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-semibold">Password recovery</h1><p className="mt-4 text-[#5f6c72]">Password recovery is not available in this use case.</p><Link className="mt-6 inline-flex font-semibold text-[#2da5f3]" to="/sign-in">← Return to Sign In</Link></div></section></>;
}
