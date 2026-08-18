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
        <div className="mt-4 flex gap-3">
          <Link className="inline-flex rounded bg-[#299d91] px-4 py-2 font-semibold text-white" to="/signup">Register / Login</Link>
          <Link className="inline-flex rounded border border-[#299d91] px-4 py-2 font-semibold text-[#299d91]" to="/login">Login</Link>
        </div>
      )}
    </section>
  );
}
