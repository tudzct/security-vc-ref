import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchAccountDetails, type AccountDetailData } from '../api/accounts';
import { AccountEditForm } from '../components/accounts/AccountEditForm';
import { DeleteAccountModal } from '../components/accounts/DeleteAccountModal';
import { TransactionsLayout } from '../components/transactions/TransactionsLayout';
import { useAuth } from '../hooks/useAuth';
import '../components/transactions/transactions.css';
import '../components/accounts/account-details.css';

const formatAmount = (amount: number) => amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const formatDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
export function AccountDetail() {
  const { id } = useParams();
  const accountId = Number(id);
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const [accountData, setAccountData] = useState<AccountDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setIsLoading(true); setError(null); setAccountData(null); setEditing(false); setDeleting(false); setMessage('');
      if (!Number.isSafeInteger(accountId) || accountId <= 0) {
        navigate('/accounts', { replace: true, state: { message: 'This account was not found.' } });
        return;
      }
      try {
        const result = await fetchAccountDetails(accountId, session?.accessToken, controller.signal);
        if (!controller.signal.aborted) { setAccountData(result); setError(null); }
      } catch (failure: unknown) {
        if (controller.signal.aborted) return;
        const status = isAxiosError(failure) ? failure.response?.status : undefined;
        if (status === 401) { signOut(); navigate('/login', { state: { message: 'Please log in again.' } }); }
        else if (status === 404) navigate('/accounts', { replace: true, state: { message: 'This account was not found.' } });
        else setError(status === 403 ? 'You do not have permission to view this account information.' : 'An error occurred, data could not be loaded.');
      } finally { if (!controller.signal.aborted) setIsLoading(false); }
    }
    void load(); return () => controller.abort();
  }, [accountId, session?.accessToken, signOut, navigate]);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 5000); return () => window.clearTimeout(timer);
  }, [message]);
  return <TransactionsLayout activePage="Balances" className="account-details-screen">
    <div className="account-details" data-node-id="416:7878">
      <h1 className="transactions-title">Account Details</h1>
      {message && <div role="status" className="account-details-toast">{message}</div>}
      {isLoading ? <section className="account-information transactions-state" role="status" aria-label="Loading account details"><span className="transactions-spinner" aria-hidden="true" /><span>Loading account…</span></section>
        : error ? <section className="account-information transactions-state transactions-error" role="alert">{error}</section>
        : accountData && <>
          <section className="account-information" aria-label="Account information">
            <dl className="account-information-grid">{[
              ['Bank Name', accountData.bank_name], ['Account Type', accountData.account_type || 'Not provided'],
              ['Balance', formatAmount(accountData.Balance)], ['Branch Name', accountData.branch_name || 'Not provided'],
              ['Account Number', accountData.account_number_full ?? 'Not provided'],
            ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <div className="account-details-actions"><button type="button" className="account-details-edit" onClick={() => { setMessage(''); setEditing(true); }}>Edit Details</button><button type="button" className="account-details-remove" onClick={() => setDeleting(true)}>Remove</button></div>
          </section>
          {editing && <AccountEditForm key={accountData.id} account={{ account_id: accountData.id, bank_name: accountData.bank_name, account_type: accountData.account_type, branch_name: accountData.branch_name, account_number_full: accountData.account_number_full, balance: accountData.Balance }} onCancel={() => setEditing(false)} onSaved={(updated) => { setAccountData((current) => current ? { ...current, bank_name: updated.bank_name, account_type: updated.account_type, branch_name: updated.branch_name, account_number_full: updated.account_number_full, Balance: updated.balance } : current); setMessage('Update successful'); setEditing(false); }} />}
          <h2 className="transactions-title account-history-title">Transactions History</h2>
          <section className="account-history" aria-label="Recent transactions">
            <div className="account-history-scroll"><table className={`account-history-table${accountData.recent_transactions.length === 5 ? ' account-history-five' : ''}`}><thead><tr><th>Date</th><th>Description</th><th>Status</th><th>Transaction Type</th><th>Receipt</th><th>Amount</th></tr></thead><tbody>
              {accountData.recent_transactions.map((transaction, index) => <tr key={`${transaction.date}-${index}`}><td>{formatDate(transaction.date)}</td><td>{transaction.description}</td><td>{transaction.status}</td><td>{transaction.type}</td><td>{transaction.receipt_id ?? '—'}</td><td>{formatAmount(transaction.amount)}</td></tr>)}
            </tbody></table></div>
            {accountData.recent_transactions.length === 0 && <p className="account-history-empty">No transactions have been recorded for this account.</p>}
            <div className="account-history-footer"><button type="button" className="account-details-edit" aria-disabled="true">Load More</button></div>
          </section>
          {deleting && <DeleteAccountModal account={{ id: accountData.id, bank_name: accountData.bank_name, account_number_last_4: Array.from(accountData.account_number_full ?? '').slice(-4).join('') }} onCancel={() => { setDeleting(false); navigate('/accounts'); }} onDeleted={() => { setDeleting(false); navigate('/accounts', { state: { message: 'Account successfully deleted.' } }); }} />}
        </>}
    </div>
  </TransactionsLayout>;
}
export function AccountDetailsPage() { return <AccountDetail />; }
