import { TransactionsLayout } from '../components/transactions/TransactionsLayout';
import { UpcomingBills } from '../components/bills/UpcomingBills';
import '../components/transactions/transactions.css';
import '../components/bills/bills.css';

export function BillsPage() {
  return <TransactionsLayout activePage="Bills" className="bills-screen"><h1 className="transactions-title">Upcoming Bills</h1><UpcomingBills /></TransactionsLayout>;
}
