import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AddTransactionForm } from '../components/transactions/AddTransactionForm';
import type { TransactionTab } from '../api/transactions';
import { TransactionsLayout } from '../components/transactions/TransactionsLayout';
import { TransactionTable } from '../components/transactions/TransactionTable';
import { useAuth } from '../hooks/useAuth';
import { useTransactions } from '../hooks/useTransactions';
import '../components/transactions/transactions.css';

const tabs: { value: TransactionTab; label: string }[] = [{ value: 'All', label: 'All' }, { value: 'Revenue', label: 'Revenue' }, { value: 'Expense', label: 'Expenses' }];
export function TransactionsPage() {
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const { session } = useAuth();
  const { transactions, activeTab, setActiveTab, pagination, isLoading, error, fetchTransactions } = useTransactions(session?.accessToken);
  function returnToList() { setAdding(false); navigate('/transactions'); }
  return <TransactionsLayout>
    {notice && <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-green-800">{notice}</p>}
    {adding ? <AddTransactionForm accessToken={session?.accessToken} onCancel={returnToList} onSuccess={() => { setNotice('Transaction added successfully.'); returnToList(); void fetchTransactions(); }} /> : <>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4"><button type="button" className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700" onClick={() => { setNotice(''); setAdding(true); }}>Add transaction</button></div>
    <h1 className="transactions-title">Recent Transaction</h1>
    <div className="transactions-tabs" role="tablist" aria-label="Transaction type">{tabs.map((tab) => <button key={tab.value} type="button" role="tab" id={`tab-${tab.value}`} aria-selected={activeTab === tab.value} aria-controls="transaction-panel" className={activeTab === tab.value ? 'selected' : ''} onClick={() => setActiveTab(tab.value)}>{tab.label}</button>)}</div>
    <section className="transactions-card" id="transaction-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`} aria-busy={isLoading}>
      {isLoading ? <div className="transactions-state" role="status"><span className="transactions-spinner" />Loading transactions…</div>
        : error ? <div className="transactions-state transactions-error" role="alert"><p>{error}</p><button type="button" className="transactions-load-more" onClick={() => { void fetchTransactions(transactions.length > 0); }}>Try again</button></div>
        : transactions.length === 0 ? <div className="transactions-state"><p>{activeTab === 'All' ? 'You have no transactions recorded.' : 'You have no transactions for the active Tab'}</p></div>
        : <><TransactionTable transactions={transactions} />{pagination.hasMore && <div className="transactions-load-more-wrap"><button type="button" className="transactions-load-more" disabled={isLoading} onClick={() => { void fetchTransactions(true); }}>Load More</button></div>}</>}
    </section>
    </>}
  </TransactionsLayout>;
}
