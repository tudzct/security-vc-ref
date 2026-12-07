import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import type { AuthenticatedUser } from '../api/auth';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { useAuth } from '../context/useAuth';
import { errorMessage, getApiError, getNetworkErrorMessage } from '../utils/auth-errors';

export function AccountDashboardPage() {
  const navigate = useNavigate();
  const { clearAuth, setAuth } = useAuth();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessageText, setErrorMessageText] = useState('');
  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessageText('');
    authApi.session().then((response) => {
      if (!active) return;
      setAuth({ user: response.data.user, session: response.data.session });
      setUser(response.data.user);
      setLoading(false);
    }).catch((error: unknown) => {
      if (!active) return;
      if (getApiError(error)?.statusCode === 401) {
        clearAuth();
        setUser(null);
        navigate('/sign-in', { replace: true });
        return;
      }
      const apiError = getApiError(error);
      setErrorMessageText(apiError ? errorMessage(apiError) : getNetworkErrorMessage(error));
      setLoading(false);
    });
    return () => { active = false; };
  }, [clearAuth, navigate, retryVersion, setAuth]);

  return (
    <>
      <Breadcrumb current="My Account" previous={{ label: 'User Account', to: '/sign-in' }} />
      <main className="account-main">
        <section className="account-card" aria-labelledby="account-heading">
          {loading ? <p role="status">Checking your session…</p> : errorMessageText ? (
            <div role="alert"><p>{errorMessageText}</p><button className="text-link" type="button" onClick={() => setRetryVersion((value) => value + 1)}>Retry</button></div>
          ) : user ? (
            <>
              <h1 id="account-heading">My Account</h1>
              <p>Signed in as</p>
              <strong>{user.fullName}</strong>
              <span>{user.email}</span>
              <Link className="text-link account-home-link" to="/account/settings">Account settings</Link>
              <Link className="text-link account-home-link" to="/">Back to home</Link>
            </>
          ) : null}
        </section>
      </main>
    </>
  );
}
