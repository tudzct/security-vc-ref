import { useEffect, useState } from 'react';
import axios from 'axios';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getExpenseSummary, type ExpenseSummaryItem } from '../../api/expenses';
import { useAuth } from '../../hooks/useAuth';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const axisMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
export function ExpenseSummaryChart() {
  const { session } = useAuth();
  const [summaryData, setSummaryData] = useState<ExpenseSummaryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    async function fetchExpenseSummary() {
      setIsLoading(true); setError(''); setSummaryData([]);
      try {
        const data = await getExpenseSummary(session?.accessToken, session?.user.id, controller.signal);
        if (!controller.signal.aborted) setSummaryData(data);
      } catch (failure: unknown) {
        if (controller.signal.aborted) return;
        const message: unknown = axios.isAxiosError(failure) ? failure.response?.data?.message : undefined;
        setError(typeof message === 'string' ? message : 'Cannot load data for Expense');
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void fetchExpenseSummary();
    return () => controller.abort();
  }, [session?.accessToken, session?.user.id]);
  const currentMonth = months[new Date().getMonth()];
  const chartData = months.map(month => ({ month, totalExpense: summaryData.find(row => row.month === month)?.totalExpense ?? null }));
  return <section className="expenses-comparison-card" aria-label="Monthly expense comparison" aria-busy={isLoading}>
    <div className="expenses-chart-header"><h2>Monthly Comparison <span aria-hidden="true">⌄</span></h2><div className="expenses-legend"><span><i className="current" />Current Month</span><span><i />Previous Months</span></div></div>
    {isLoading ? <div className="expenses-chart-state" role="status"><span className="transactions-spinner" />Loading expenses…</div>
      : error ? <div className="expenses-chart-state expenses-error" role="alert">{error}</div>
      : summaryData.length === 0 ? <div className="expenses-chart-state" role="status">No spending data has been recorded for analysis.</div>
      : <><div className="expenses-chart" role="img" aria-label="Total expense by month in US dollars">
        <div className="expenses-chart-canvas"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 12, right: 4, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="#f1f1f1" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9f9f9f', fontSize: 14 }} interval={0} tickMargin={12} />
          <YAxis axisLine={false} tickLine={false} width={64} tick={{ fill: '#9f9f9f', fontSize: 14 }} tickFormatter={value => axisMoney.format(Number(value))} />
          <Tooltip formatter={value => [money.format(Number(value)), 'Total expenditure']} cursor={{ fill: '#f4f5f7' }} />
          <Bar dataKey="totalExpense" maxBarSize={16} radius={[3, 3, 0, 0]} isAnimationActive={false}>{chartData.map(row => <Cell key={row.month} fill={row.month === currentMonth ? '#299d91' : '#e8e8e8'} />)}</Bar>
        </BarChart></ResponsiveContainer></div>
      </div><table className="sr-only"><caption>Monthly expenses in US dollars</caption><thead><tr><th>Month</th><th>Total expenditure</th></tr></thead><tbody>{summaryData.map(row => <tr key={row.month}><td>{row.month}</td><td>{money.format(row.totalExpense)}</td></tr>)}</tbody></table></>}
  </section>;
}
