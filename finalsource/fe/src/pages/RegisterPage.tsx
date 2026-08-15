import { SignUpForm } from '../components/auth/SignUpForm';

export function RegisterPage() {
  return (
    <main className="flex min-h-screen items-start justify-center bg-[#F4F5F7] px-5 pb-12 pt-12 text-[#191D23] sm:pt-20 lg:pt-24">
      <div className="flex w-full max-w-[400px] flex-col items-center">
        <h1 className="font-['Poppins',sans-serif] text-[40px] font-extrabold leading-8 tracking-[0.08em] text-[#299D91]" aria-label="Finebank.IO">FINE<span className="font-medium">bank.</span>IO</h1>
        <h2 className="mb-9 mt-10 text-2xl font-semibold">Create an account</h2>
        <SignUpForm />
      </div>
    </main>
  );
}
