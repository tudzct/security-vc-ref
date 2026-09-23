import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi, SessionResult, toUiApiError } from '../api/auth';

export function AccountDashboardPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<SessionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError(''); setSession(null);
    try { const response = await authApi.session(); setSession(response.data.data); }
    catch (caught) { const failure = toUiApiError(caught); if (failure.code === 'UNAUTHENTICATED') navigate('/sign-in', { replace: true }); else setError(failure.message); }
    finally { setLoading(false); }
  }, [navigate]);
  useEffect(() => { void load(); }, [load]);
  return <section className="w-full max-w-2xl rounded border border-[#e4e7e9] bg-white p-8 shadow-sm">
    <h1 className="text-2xl font-semibold">My Account</h1>
    {loading && <p className="mt-5 text-[#5f6c72]" role="status">Loading your account…</p>}
    {error && <div className="mt-5"><p className="text-red-700" role="alert">{error}</p><button className="mt-4 bg-[#fa8232] px-5 py-3 font-semibold text-white" onClick={() => void load()}>Retry</button></div>}
    {session && <div className="mt-5 space-y-2"><p className="text-[#5f6c72]">Signed in as</p><p className="text-lg font-semibold">{session.user.fullName}</p><p>{session.user.email}</p></div>}
    <Link className="mt-8 inline-block text-[#2da5f3]" to="/">Back to home</Link>
  </section>;
}
