import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchAccounts, type BankAccount } from '../api/accounts';
import { AccountBalances } from '../components/accounts/AccountBalances';
import { DeleteAccountModal } from '../components/accounts/DeleteAccountModal';
import { useAuth } from '../hooks/useAuth';
export function AccountListPage() {
  const [deletingAccount, setDeletingAccount] = useState<BankAccount | null>(null);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state: unknown = location.state;
  const initialMessage = state && typeof state === 'object' && 'message' in state && (state.message === 'Account added successfully' || state.message === 'Account successfully deleted.' || state.message === 'This account was not found.') ? state.message : '';
  const [successMessage, setSuccessMessage] = useState(initialMessage);
  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => setSuccessMessage(''), 5000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setIsLoading(true); setError(null);
      try {
        const result = await fetchAccounts(session?.accessToken, controller.signal);
        if (!controller.signal.aborted) setAccounts(result.accounts);
      } catch (failure: unknown) {
        if (controller.signal.aborted) return;
        if (isAxiosError(failure) && failure.response?.status === 401) {
          signOut(); navigate('/login', { state: { message: 'Please log in again.' } });
        } else setError('A system error has occurred, please try again later.');
      } finally { if (!controller.signal.aborted) setIsLoading(false); }
    }
    void load();
    return () => { controller.abort(); };
  }, [session?.accessToken, signOut, navigate]);
  return <>{successMessage && <div role="status" className="fixed right-6 top-6 z-50 rounded-lg bg-[#299d91] px-6 py-4 font-[Inter] text-white shadow-lg">{successMessage}</div>}<AccountBalances accounts={accounts} isLoading={isLoading} error={error} onDelete={setDeletingAccount} />{deletingAccount && <DeleteAccountModal account={deletingAccount} onCancel={() => setDeletingAccount(null)} onDeleted={(accountId) => { setDeletingAccount(null); setSuccessMessage('Account successfully deleted.'); setAccounts((current) => current.filter((account) => account.id !== accountId)); }} />}</>;
}
