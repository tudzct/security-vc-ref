import { SignUpForm } from '../components/auth/SignUpForm';

export function SignUpPage() {
  return (
    <main className="min-h-screen bg-[#f4f5f7] px-5 py-14 text-[#191d23]">
      <section aria-labelledby="signup-heading" className="mx-auto flex w-[400px] max-w-full flex-col items-center">
        <div className="mb-8 font-['Poppins',sans-serif] text-[40px] font-medium leading-8 tracking-[3.2px] text-[#299d91]"><span className="font-extrabold">FINE</span>bank.IO</div>
        <h1 className="mb-9 text-[26px] font-bold leading-8" id="signup-heading">Create an account</h1>
        <SignUpForm />
      </section>
    </main>
  );
}
