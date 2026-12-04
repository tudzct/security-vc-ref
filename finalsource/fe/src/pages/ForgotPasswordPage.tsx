import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/auth/Breadcrumb';

export function ForgotPasswordPage() {
  return (
    <>
      <Breadcrumb current="Forgot Password" previous={{ label: 'Sign In', to: '/sign-in' }} />
      <main className="auth-main">
        <section className="auth-card signin-card" aria-labelledby="forgot-password-heading">
          <h1 id="forgot-password-heading">Forgot Password</h1>
          <p>Password recovery is not available in this use case.</p>
          <Link className="text-link" to="/sign-in">Return to sign in</Link>
        </section>
      </main>
    </>
  );
}
