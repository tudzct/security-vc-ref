import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentSession, toUiApiError } from '../api';
import { AuthBreadcrumb } from '../components/auth/AuthCard';
import { useAuthStore } from '../store/authStore';

export function AccountDashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await getCurrentSession(); setSession(response.data); }
    catch (requestError: unknown) {
      const ui = toUiApiError(requestError);
      if (ui.statusCode === 401) { clearSession(); navigate('/sign-in', { replace: true }); return; }
      setError(ui.message);
    } finally { setLoading(false); }
  }, [clearSession, navigate, setSession]);

  useEffect(() => { void load(); }, [load]);
  return <><AuthBreadcrumb current="My Account"/><section className="mx-auto max-w-[1320px] px-4 py-20"><div className="mx-auto max-w-2xl rounded border border-[#e4e7e9] bg-white p-8 shadow-sm"><h1 className="text-2xl font-semibold">My Account</h1>{loading?<p className="mt-6 text-[#5f6c72]" role="status">Loading your account…</p>:error?<div className="mt-6 rounded bg-red-50 p-4 text-red-700" role="alert">{error}<button className="ml-2 font-semibold underline" onClick={()=>void load()}>Retry</button></div>:user?<div className="mt-6 space-y-2"><p className="text-[#5f6c72]">Signed in as</p><p className="text-lg font-semibold">{user.fullName}</p><p className="text-[#475156]">{user.email}</p></div>:null}<div className="mt-8 flex flex-wrap gap-5"><Link className="font-semibold text-[#fa8232]" to="/account/orders">Order history →</Link><Link className="font-semibold text-[#fa8232]" to="/account/settings">Account settings →</Link><Link className="font-semibold text-[#2da5f3]" to="/">← Back to home</Link></div></div></section></>;
}
