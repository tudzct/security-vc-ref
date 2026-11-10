import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentSession, toSafeApiError, type AuthenticatedSessionData } from '../api/auth';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useAuth } from '../context/AuthContext';

export function AccountDashboardPage() {
  const navigate = useNavigate();
  const checked = useRef(false);
  const { setAuthenticated, clearAuthentication } = useAuth();
  const [session, setSession] = useState<AuthenticatedSessionData | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [message, setMessage] = useState('');

  const resolve = useCallback(async (): Promise<void> => {
    setStatus('loading');
    setMessage('');
    try {
      const response = await getCurrentSession();
      setAuthenticated(response.data);
      setSession(response.data);
      setStatus('ready');
    } catch (error: unknown) {
      const safe = toSafeApiError(error);
      setSession(null);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        clearAuthentication();
        navigate('/sign-in', { replace: true });
        return;
      }
      setMessage(safe.message);
      setStatus('unavailable');
    }
  }, [clearAuthentication, navigate, setAuthenticated]);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    void resolve();
  }, [resolve]);

  return (
    <CliconAuthLayout trail={['Home', 'User Account', 'My Account']}>
      <section className="account-surface" aria-labelledby="account-heading">
        <h1 id="account-heading">My Account</h1>
        {status === 'loading' && <p role="status">Checking your session...</p>}
        {status === 'unavailable' && <><p className="form-alert" role="alert">{message}</p><button className="primary-button" type="button" onClick={() => void resolve()}>RETRY</button></>}
        {status === 'ready' && session && <><p className="account-caption">Signed in as</p><strong>{session.user.fullName}</strong><span>{session.user.email}</span></>}
        <div className="account-dashboard-links"><Link className="account-home-link" to="/account/orders">Order History</Link><Link className="account-home-link" to="/account/settings">Settings</Link><Link className="account-home-link" to="/">Back to home</Link></div>
      </section>
    </CliconAuthLayout>
  );
}
