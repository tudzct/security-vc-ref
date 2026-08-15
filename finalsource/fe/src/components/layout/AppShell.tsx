import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../context/authStore';

export function AppShell() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);

  function logout() {
    localStorage.removeItem('accessToken');
    sessionStorage.removeItem('accessToken');
    clearUser();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <span className="text-lg font-semibold">Security vibe coding</span>
          {user ? (
            <button className="rounded bg-[#299d91] px-4 py-2 font-semibold text-white hover:bg-[#23877d] focus:outline-none focus:ring-2 focus:ring-[#299d91] focus:ring-offset-2" onClick={logout} type="button">Logout</button>
          ) : (
            <Link className="rounded bg-[#299d91] px-4 py-2 font-semibold text-white hover:bg-[#23877d] focus:outline-none focus:ring-2 focus:ring-[#299d91] focus:ring-offset-2" to="/login">Login</Link>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
