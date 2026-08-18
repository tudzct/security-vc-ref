import { Link } from 'react-router-dom';
import { useAuthStore } from '../context/authStore';

export function HomePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <section aria-labelledby="starter-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 id="starter-heading" className="text-2xl font-semibold">Welcome{user ? `, ${user.fullName}` : ''}</h1>
      {user ? (
        <button className="mt-4 rounded bg-[#299d91] px-4 py-2 font-semibold text-white" onClick={logout} type="button">Logout</button>
      ) : (
        <Link className="mt-4 inline-flex rounded bg-[#299d91] px-4 py-2 font-semibold text-white" to="/login">Login</Link>
      )}
    </section>
  );
}
