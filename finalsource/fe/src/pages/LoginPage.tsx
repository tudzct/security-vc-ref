import { useLocation } from 'react-router-dom';
import { LoginForm } from '../components/auth/LoginForm';
import '../components/auth/login.css';
export function LoginPage() { const location = useLocation(); const state: unknown = location.state; const message = typeof state === 'object' && state !== null && 'message' in state && typeof state.message === 'string' ? state.message : null; return <main className="login-page" data-node-id="137:7477">{message && <p role="alert" className="absolute top-8 text-[#299d91]">{message}</p>}<LoginForm /></main>; }
