import { LoginForm } from '../components/auth/LoginForm';

export function LoginPage() {
  return (
    <main className="min-h-screen bg-[#f4f5f7] px-5 py-20 text-[#191d23] sm:py-[160px]">
      <section aria-labelledby="login-brand" className="mx-auto flex w-[400px] max-w-full flex-col items-center">
        <h1 className="mb-16 font-['Poppins',sans-serif] text-[40px] font-medium leading-8 tracking-[3.2px] text-[#299d91]" id="login-brand">
          <span className="font-extrabold">FINE</span>bank.IO
        </h1>
        <LoginForm />
      </section>
    </main>
  );
}
