import { useEffect, useState } from 'react';
import axios from 'axios';
import { fetchExpensesBreakdown, type ExpenseBreakdownItem } from '../../api/expenses';
import { useAuth } from '../../hooks/useAuth';
import { TransactionIcon, type IconName } from '../transactions/TransactionIcon';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
const icons: Record<string, IconName> = { Transportation: 'taxi', Entertainment: 'movie', Shopping: 'bag', Others: 'overview' };
const validMonth = (value: string) => /^(?!0000)[0-9]{4}-(0[1-9]|1[0-2])$/.test(value);
function CategoryIcon({ name }: { name: string }) {
  if (name !== 'Housing' && name !== 'Food') return <TransactionIcon name={icons[name] ?? 'overview'} />;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={name === 'Housing' ? 'M3 20V11l6-4 6 4v9H3 M7 20v-6h4v6 M13 6V3h8v17h-6 M16 6h2 M16 10h2 M17 14h1' : 'M4 10l8-7 8 7v11H4z M8 10v5 M10 10v5 M8 13h2 M9 15v3 M15 10v8 M15 10c3 1 3 4 0 4'} /></svg>;
}
export function ExpenseBreakdown() {
  const { session } = useAuth();
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [expensesData, setExpensesData] = useState<ExpenseBreakdownItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEmpty, setIsEmpty] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setExpensesData([]); setError(null); setIsEmpty(false);
      if (!validMonth(month)) { setError('Choose a valid month (YYYY-MM).'); setIsLoading(false); return; }
      setIsLoading(true);
      try {
        const data = await fetchExpensesBreakdown(month, session?.accessToken, controller.signal);
        if (controller.signal.aborted) return;
        setExpensesData(data);
        setIsEmpty(data.length === 0 || data.reduce((sum, category) => sum + category.Total, 0) === 0);
      } catch (failure: unknown) {
        if (controller.signal.aborted) return;
        const status = axios.isAxiosError(failure) ? failure.response?.status : undefined;
        if (status === 404) { setError('No spending data for this month.'); setIsEmpty(true); }
        else setError(status === 401 ? 'Please log in to view your spending.' : 'Cannot load spending data. Please try again.');
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [month, session?.accessToken]);
  return <section className="expenses-breakdown" aria-label="Expense breakdown by category" aria-busy={isLoading}>
    <div className="expenses-breakdown-heading"><h2 className="transactions-title">Expenses Breakdown</h2><label htmlFor="expenses-month">Month <input id="expenses-month" type="month" value={month} onChange={event => setMonth(event.target.value)} /></label></div>
    {isLoading ? <><p className="sr-only" role="status">Loading expense categories…</p><div className="expenses-breakdown-grid" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(id => <div key={id} className="expenses-category expenses-skeleton"><div /><span /><span /></div>)}</div></>
      : <>{error && <p className="expenses-error" role="alert">{error}</p>}{isEmpty && <p role="status">You have no expenses recorded this month.</p>}
        {!error && !isEmpty && <div className="expenses-breakdown-grid">{expensesData.map((category, index) => <article className="expenses-category" key={`${category.category}-${index}`}>
          <header><div className="expenses-category-icon"><CategoryIcon name={category.category} /></div><div className="expenses-category-title"><h3>{category.category}</h3><strong>{money.format(category.Total)}</strong></div><div className="expenses-category-comparison"><div className={category.changePercent === null || category.changePercent === 0 ? '' : category.changePercent > 0 ? 'increase' : 'decrease'}>{category.changePercent === null ? '—' : `${Math.abs(category.changePercent).toLocaleString('en-US', { maximumFractionDigits: 2, minimumIntegerDigits: 2 })}%`} {category.changePercent !== null && category.changePercent !== 0 && <span aria-hidden="true">{category.changePercent > 0 ? '↑' : '↓'}</span>}<span className="sr-only">{category.changePercent === null ? 'No previous-month baseline' : category.changePercent > 0 ? 'increase' : category.changePercent < 0 ? 'decrease' : 'no change'}</span></div><small>Compare to last month</small></div></header>
          <div className="expenses-category-items">{category.subCategories.map((item, itemIndex) => <div className="expenses-category-item" key={`${item.date}-${itemIndex}`}><strong>{item.item_description}</strong><div><strong>{money.format(item.amount)}</strong><span>{dateFormat.format(new Date(`${item.date}T00:00:00Z`))}</span></div></div>)}</div>
        </article>)}</div>}</>}
  </section>;
}
