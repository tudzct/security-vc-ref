import { TransactionsLayout } from '../components/transactions/TransactionsLayout';
import { ExpenseSummaryChart } from '../components/expenses/ExpenseSummaryChart';
import { ExpenseBreakdown } from '../components/expenses/ExpenseBreakdown';
import '../components/transactions/transactions.css';
import '../components/expenses/expenses.css';

export function SpendingPage() {
  return <TransactionsLayout activePage="Expenses" className="expenses-screen"><h1 className="transactions-title">Expenses Comparison</h1><ExpenseSummaryChart /><ExpenseBreakdown /></TransactionsLayout>;
}
