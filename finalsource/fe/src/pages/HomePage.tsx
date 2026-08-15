import { Link } from 'react-router-dom';
import { useAuthStore } from '../context/authStore';
import { clearAccessToken } from '../utils/authStorage';

export function HomePage() {
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);

  function logout(): void {
    clearAccessToken();
    clearUser();
  }

  return (
    <section aria-labelledby="starter-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 id="starter-heading" className="text-2xl font-semibold">
        Application baseline is ready
      </h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        {user ? `Signed in as ${user.fullName}.` : 'Approved use cases add feature pages, components and logic to this baseline.'}
      </p>
      {user ? (
        <button className="mt-4 rounded bg-[#299D91] px-4 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#299D91]" onClick={logout} type="button">Logout</button>
      ) : (
        <Link className="mt-4 inline-block rounded bg-[#299D91] px-4 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#299D91]" to="/login">Login</Link>
      )}
    </section>
  );
}
