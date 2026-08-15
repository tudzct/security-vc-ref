import { LoginForm } from '../components/auth/LoginForm';

export function LoginPage() {
  return (
    <main className="flex min-h-screen items-start justify-center bg-[#F4F5F7] px-5 pb-12 pt-20 text-[#191D23] sm:pt-32 lg:pt-40">
      <div className="flex w-full max-w-[400px] flex-col items-center">
        <h1 className="mb-16 font-['Poppins',sans-serif] text-[40px] font-extrabold leading-8 tracking-[0.08em] text-[#299D91]" aria-label="Finebank.IO">FINE<span className="font-medium">bank.</span>IO</h1>
        <LoginForm />
      </div>
    </main>
  );
}
