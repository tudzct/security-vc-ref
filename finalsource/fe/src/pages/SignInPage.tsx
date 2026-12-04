import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuth } from '../context/useAuth';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { SignInForm } from '../components/auth/SignInForm';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../utils/auth-errors';

export function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth, clearAuth } = useAuth();
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [retryVersion, setRetryVersion] = useState(0);
  const notice = (location.state as { notice?: string } | null)?.notice;

  useEffect(() => {
    let active = true;
    setCheckingSession(true);
    setSessionError('');
    authApi.session().then((response) => {
      if (!active) return;
      setAuth({ user: response.data.user, session: response.data.session });
      navigate('/account/dashboard', { replace: true });
    }).catch((error: unknown) => {
      if (!active) return;
      if (getApiError(error)?.statusCode === 401) {
        clearAuth();
        setCheckingSession(false);
        return;
      }
      const apiError = getApiError(error);
      setSessionError(apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
      setCheckingSession(false);
    });
    return () => { active = false; };
  }, [clearAuth, navigate, retryVersion, setAuth]);

  return (
    <>
      <Breadcrumb current="Sign In" previous={{ label: 'User Account', to: '/sign-in' }} />
      <main className="auth-main signin-main">
        {checkingSession ? (
          <section className="auth-card signin-card signin-loading" aria-live="polite">Checking your session…</section>
        ) : sessionError ? (
          <section className="auth-card signin-card signin-loading" role="alert">
            <p>{sessionError}</p>
            <button className="text-link" type="button" onClick={() => setRetryVersion((value) => value + 1)}>Retry session check</button>
          </section>
        ) : (
          <section className="auth-card signup-card signin-card-frame" aria-labelledby="signin-heading">
            <div className="auth-tabs">
              <span aria-current="page">Sign In</span>
              <Link to="/sign-up">Sign Up</Link>
            </div>
            <SignInForm notice={notice} />
          </section>
        )}
      </main>
    </>
  );
}
