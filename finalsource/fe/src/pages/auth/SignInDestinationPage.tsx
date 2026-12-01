import { Link, useLocation } from 'react-router-dom';
export function SignInDestinationPage(){
  const location=useLocation();
  const locationState=location.state as {success?:unknown;notice?:unknown}|null;
  const notice=typeof locationState?.success==='string'?locationState.success:typeof locationState?.notice==='string'?locationState.notice:'';
  return <section className="mx-auto max-w-[520px] rounded-[4px] border border-[#e4e7e9] p-8 text-center shadow-[0_2px_16px_rgba(0,0,0,0.06)] sm:p-12">
    {notice&&<p className="mb-7 rounded bg-[#eaf7ef] p-4 text-sm text-[#267545]" role="status">{notice}</p>}
    <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-[#eaf7ef] text-2xl text-[#267545]" aria-hidden="true">✓</div>
    <h1 className="text-2xl font-semibold">Sign In</h1>
    <p className="mt-3 text-sm leading-6 text-[#5f6c72]">Your email verification is complete. Sign in functionality is outside this registration flow.</p>
    <Link to="/sign-up" className="mt-7 inline-flex rounded-[2px] bg-[#fa8232] px-6 py-4 text-sm font-bold text-white">Back to Sign Up <span className="ml-2" aria-hidden="true">→</span></Link>
  </section>;
}
