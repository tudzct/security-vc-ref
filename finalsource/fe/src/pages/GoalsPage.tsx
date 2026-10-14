import { TransactionsLayout } from '../components/transactions/TransactionsLayout';
import { GoalsOverview } from '../components/goals/GoalsOverview';
import { CreateGoalModal } from '../components/goals/CreateGoalModal';
import { useState } from 'react';
import '../components/transactions/transactions.css';
import '../components/goals/goals.css';

export function GoalsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [toast, setToast] = useState('');
  return <TransactionsLayout activePage="Goals" className="goals-screen"><div className="flex items-center justify-between gap-4"><h1 className="transactions-title">Goals</h1><button type="button" className="h-8 rounded bg-[#299d91] px-5 text-sm font-semibold text-white" onClick={() => { setToast(''); setShowCreate(true); }}>Add new goal</button></div>{toast && <div role="status" className="mt-3 rounded bg-teal-50 p-3 text-sm text-teal-800">{toast}</div>}<GoalsOverview refreshIndex={refreshIndex} onCreate={() => { setToast(''); setShowCreate(true); }} />{showCreate && <CreateGoalModal onClose={() => setShowCreate(false)} onCreated={() => { setToast('Setting successful goals.'); setShowCreate(false); setRefreshIndex(index => index + 1); }} />}</TransactionsLayout>;
}
