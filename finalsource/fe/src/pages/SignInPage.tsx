import { Link, useLocation } from 'react-router-dom';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import arrowIcon from '../assets/clicon/f5548.svg';

export function SignInPage() {
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  return (
    <>
      <Breadcrumb current="Sign In" previous={{ label: 'User Account', to: '/sign-in' }} />
      <main className="auth-main">
        <section className="auth-card signin-card" aria-labelledby="signin-heading">
          <h1 id="signin-heading">Sign In</h1>
          {notice && <p className="form-notice" role="status">{notice}</p>}
          <p>Your account is ready. Continue to the existing sign-in flow.</p>
          <Link className="primary-button signin-link" to="/sign-up">Create another account<img alt="" src={arrowIcon} /></Link>
        </section>
      </main>
    </>
  );
}
