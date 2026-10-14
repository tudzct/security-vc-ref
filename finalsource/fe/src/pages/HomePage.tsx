import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
export function HomePage() {
  const { session, signOut } = useAuth();
  return <section aria-labelledby="home-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
    <h1 id="home-heading" className="text-2xl font-semibold">Homepage</h1>
    {session ? <><p className="mt-2">Welcome, {session.user.fullName}.</p><Link to="/transactions" className="mr-4 mt-4 inline-block text-teal-700 underline">Transactions</Link><Link to="/spending" className="mr-4 mt-4 inline-block text-teal-700 underline">Spending</Link><button className="mt-4 rounded bg-teal-700 px-4 py-2 text-white" onClick={signOut}>Logout</button></> : <><Link to="/register" className="mr-3 mt-4 inline-block rounded bg-teal-700 px-4 py-2 text-white">Register/Login</Link><Link to="/login" className="mt-4 inline-block rounded bg-teal-700 px-4 py-2 text-white">Login</Link></>}
  </section>;
}
