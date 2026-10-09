import axios from 'axios';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getExpenseSummary, type MonthlyExpense } from '../api/expenses';
import profileImage from '../assets/accounts/asset-005.png';
import { useAuth } from '../context/auth-context';

const safeErrorMessage = 'Cannot load data for Expense.';
const emptyMessage = 'No spending data has been recorded for analysis.';
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

function Icon({ children }: { children: ReactNode }) {
  return <span className="flex h-6 w-6 items-center justify-center" aria-hidden="true">{children}</span>;
}

const navigation = ['Overview', 'Balances', 'Transactions', 'Bills', 'Expenses', 'Goals', 'Settings'];
const breakdown = [
  { category: 'Housing', total: '$250.00', change: '15% ↑', items: [['House Rent', '$230.00'], ['Parking', '$20.00']] },
  { category: 'Food', total: '$350.00', change: '08% ↓', items: [['Grocery', '$230.00'], ['Restaurant bill', '$120.00']] },
  { category: 'Transportation', total: '$50.00', change: '12% ↓', items: [['Taxi Fare', '$30.00'], ['Metro Card bill', '$20.00']] },
  { category: 'Entertainment', total: '$80.00', change: '15% ↓', items: [['Movie ticket', '$30.00'], ['iTunes', '$50.00']] },
  { category: 'Shopping', total: '$420.00', change: '25% ↑', items: [['Shirt', '$230.00'], ['Jeans', '$190.00']] },
  { category: 'Others', total: '$50.00', change: '23% ↑', items: [['Donation', '$30.00'], ['Gift', '$20.00']] },
] as const;

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}

export function ExpenseSummaryPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const requestSequence = useRef(0);
  const [summaryData, setSummaryData] = useState<MonthlyExpense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++requestSequence.current;
    setSummaryData([]);
    setError(null);
    setIsLoading(true);

    void getExpenseSummary(controller.signal)
      .then((result) => {
        if (requestSequence.current !== requestId) return;
        setSummaryData(result.data);
      })
      .catch((failure: unknown) => {
        if (axios.isCancel(failure) || requestSequence.current !== requestId) return;
        if (axios.isAxiosError(failure) && failure.response?.status === 401) {
          logout();
          navigate('/login', { replace: true, state: { sessionMessage: 'Please log in again.' } });
          return;
        }
        setError(safeErrorMessage);
      })
      .finally(() => {
        if (requestSequence.current === requestId) setIsLoading(false);
      });

    return () => controller.abort();
  }, [logout, navigate]);

  const currentMonth = monthNames[new Date().getMonth()];

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-[#1b1b1b] lg:grid lg:min-h-[1024px] lg:grid-cols-[280px_1fr]" data-node-id="66:5698" data-name="109. Expenses">
      <aside className="flex min-h-screen flex-col bg-[#191919] px-7 py-10 text-[#b9b9b9]" aria-label="Application sidebar">
        <Link to="/" className="px-7 text-[25px] font-bold tracking-[1.5px] text-white focus:outline-none focus:ring-2 focus:ring-[#2fa597]">FINEbank.IO</Link>
        <nav aria-label="Primary" className="mt-11 space-y-3">
          {navigation.map((item) => {
            const link = item === 'Balances' ? '/accounts' : item === 'Transactions' ? '/transactions' : item === 'Expenses' ? '/expenses' : undefined;
            const content = <><Icon>{item === 'Expenses' ? '▣' : '◇'}</Icon><span>{item}</span></>;
            const className = `flex h-12 items-center gap-3 rounded px-4 text-[16px] focus:outline-none focus:ring-2 focus:ring-[#2fa597] ${item === 'Expenses' ? 'bg-[#2fa597] font-semibold text-white' : ''}`;
            return link ? <Link key={item} to={link} aria-current={item === 'Expenses' ? 'page' : undefined} className={className}>{content}</Link> : <span key={item} aria-disabled="true" className={className}>{content}</span>;
          })}
        </nav>
        <div className="mt-auto">
          <button type="button" onClick={() => { logout(); navigate('/login', { replace: true }); }} className="flex h-12 w-full items-center gap-3 rounded bg-[#252525] px-4 font-semibold text-[#c8c8c8] focus:outline-none focus:ring-2 focus:ring-[#2fa597]"><Icon>↪</Icon>Logout</button>
          <div className="mt-11 flex items-center border-t border-[#303030] pt-8"><img src={profileImage} alt="" className="h-9 w-9 rounded-full object-cover" /><div className="ml-3 min-w-0"><p className="truncate text-sm font-semibold text-white">{user?.fullName ?? 'Application user'}</p><p className="text-xs">View profile</p></div><span className="ml-auto text-xl text-white" aria-hidden="true">⋮</span></div>
        </div>
      </aside>

      <main className="min-w-0">
        <header className="flex h-[88px] items-center border-b border-[#e4e4e4] px-6 lg:px-12" aria-label="Page utilities">
          <span className="text-[#9b9b9b]"><span className="mr-2 text-2xl">»</span>May 19, 2023</span>
          <div className="ml-auto flex items-center gap-10"><span className="relative text-2xl text-[#6c6c6c]" aria-label="Notifications">♟<span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-[#2fa597]" /></span><label className="hidden h-12 w-[352px] items-center rounded-2xl bg-white px-8 text-[#a5a5a5] shadow-[0_16px_30px_rgba(44,52,68,0.08)] sm:flex"><span className="sr-only">Search</span><input readOnly value="" placeholder="Search here" className="w-full bg-transparent outline-none placeholder:text-[#a5a5a5]" /><span className="text-2xl text-[#505050]" aria-hidden="true">⌕</span></label></div>
        </header>

        <div className="px-6 pb-9 pt-4 lg:px-6">
          <h1 className="mb-4 text-[24px] font-normal text-[#8b8b8b]">Expenses Comparison</h1>
          <section className="min-h-[258px] rounded-[10px] bg-white px-6 pb-5 pt-5 shadow-[0_18px_35px_rgba(33,43,54,0.08)]" aria-labelledby="monthly-comparison-title">
            <div className="flex flex-wrap items-center justify-between gap-4"><h2 id="monthly-comparison-title" className="font-semibold">Monthly Comparison <span aria-hidden="true" className="ml-2">⌄</span></h2><div className="flex gap-8 text-xs text-[#555]"><span className="flex items-center gap-2"><i className="h-2 w-4 rounded-sm bg-[#299d91]" />Current month</span><span className="flex items-center gap-2"><i className="h-2 w-4 rounded-sm bg-[#e7e7e7]" />Previous months</span></div></div>
            {isLoading ? <ChartSkeleton /> : error ? <div role="alert" className="flex h-[185px] items-center justify-center text-red-700">{error}</div> : summaryData.length === 0 ? <div className="flex h-[185px] items-center justify-center text-center text-[#666]">{emptyMessage}</div> : (
              <>
                <div className="h-[190px] w-full" aria-label="Monthly expense chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summaryData} margin={{ top: 20, right: 8, left: 8, bottom: 0 }} accessibilityLayer>
                      <CartesianGrid vertical={false} stroke="#eeeeee" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9a9a9a', fontSize: 13 }} />
                      <YAxis axisLine={false} tickLine={false} width={65} tick={{ fill: '#9a9a9a', fontSize: 12 }} tickFormatter={(value: number) => `$${new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value)}`} />
                      <Tooltip formatter={(value) => [typeof value === 'number' ? formatCurrency(value) : '—', 'Expense']} cursor={{ fill: 'rgba(41,157,145,0.06)' }} />
                      <Bar dataKey="totalExpense" radius={[5, 5, 0, 0]} maxBarSize={30}>{summaryData.map((item) => <Cell key={item.month} fill={item.month === currentMonth ? '#299d91' : '#e7e7e7'} />)}</Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ul className="sr-only">{summaryData.map((item) => <li key={item.month}>{item.month}: {formatCurrency(item.totalExpense)}</li>)}</ul>
                {summaryData.length === 1 && summaryData[0]?.month === currentMonth && <p className="text-center text-xs text-[#777]">Record more transactions to compare monthly spending trends.</p>}
              </>
            )}
          </section>

          <section className="mt-7" aria-labelledby="breakdown-title" aria-describedby="breakdown-note">
            <h2 id="breakdown-title" className="mb-4 text-[24px] font-normal text-[#8b8b8b]">Expenses Breakdown</h2>
            <p id="breakdown-note" className="sr-only">Visual design reference only. These cards are not connected to application data in this use case.</p>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {breakdown.map((card) => <article key={card.category} aria-disabled="true" className="overflow-hidden rounded-[9px] bg-white shadow-[0_18px_35px_rgba(33,43,54,0.08)]"><div className="flex h-[78px] items-center bg-[#ededed] px-6"><span className="mr-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#d5d5d5] text-xl" aria-hidden="true">▧</span><div><h3 className="text-[#666]">{card.category}</h3><p className="text-xl font-bold">{card.total}</p></div><div className={`ml-auto text-right font-semibold ${card.change.includes('↑') ? 'text-[#f04438]' : 'text-[#36b37e]'}`}>{card.change}<p className="text-xs font-normal text-[#888]">Compare to last month</p></div></div><div className="px-6">{card.items.map(([label, amount]) => <div key={label} className="flex items-center border-b border-[#eee] py-5 last:border-b-0"><p className="font-semibold text-[#555]">{label}</p><div className="ml-auto text-right"><p className="font-semibold text-[#555]">{amount}</p><p className="text-xs text-[#aaa]">17 May 2023</p></div></div>)}</div></article>)}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function ChartSkeleton() {
  return <div role="status" aria-label="Loading monthly expenses" aria-busy="true" className="mt-5 flex h-[175px] animate-pulse items-end gap-6 border-b border-[#eee] px-10 motion-reduce:animate-none">{[45, 70, 35, 82, 60, 40, 68, 88, 60, 72, 30, 58].map((height, index) => <span key={`${height}-${index}`} className="flex-1 rounded-t bg-[#e5e7eb]" style={{ height: `${height}%` }} />)}</div>;
}
