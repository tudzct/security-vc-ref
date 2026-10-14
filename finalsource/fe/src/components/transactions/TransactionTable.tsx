import type { Transaction } from '../../api/transactions';
import { TransactionIcon, type IconName } from './TransactionIcon';

function itemIcon(item: string): IconName {
  if (/gtr|game/i.test(item)) return 'game';
  if (/movie|ticket/i.test(item)) return 'movie';
  if (/taxi|fare/i.test(item)) return 'taxi';
  if (/biriyani|pizza|food/i.test(item)) return 'food';
  return 'bag';
}
const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
const amountFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
export function TransactionTable({ transactions }: { transactions: Transaction[] }) {
  return <div className="transactions-table-scroll"><table className="transactions-table">
    <thead><tr><th scope="col">Items</th><th scope="col">Shop Name</th><th scope="col">Date</th><th scope="col">Payment Method</th><th scope="col">Amount</th></tr></thead>
    <tbody>{transactions.map((transaction) => <tr key={transaction.transactionId}>
      <td><span className="transactions-item"><TransactionIcon name={itemIcon(transaction.itemDescription)} /><strong>{transaction.itemDescription}</strong></span></td>
      <td>{transaction.shopName}</td><td>{dateFormatter.format(new Date(transaction.transactionDate)).replace(/ (\d{4})$/, ', $1')}</td>
      <td>{transaction.paymentMethod}</td><td className="transactions-amount">{amountFormatter.format(transaction.amount)}</td>
    </tr>)}</tbody>
  </table></div>;
}
