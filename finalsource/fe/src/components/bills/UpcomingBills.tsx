import { useState } from 'react';
import type { UpcomingBill } from '../../api/bills';
import { useUpcomingBills } from '../../hooks/useUpcomingBills';
import figmaLogo from '../../assets/bills/figma-logo.png';
import adobeLogo from '../../assets/bills/adobe-logo.png';

const shortMonth = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 4 });
const planDescription = 'For advanced security and more flexible controls, the Professional plan helps you scale design processes company-wide.';

function ProviderLogo({ bill }: { bill: UpcomingBill }) {
  const [failed, setFailed] = useState(false);
  const fallback = /figma/i.test(bill.itemDescription) ? figmaLogo : /adobe/i.test(bill.itemDescription) ? adobeLogo : undefined;
  if (failed && !fallback) return <span className="bills-logo-unavailable">Logo unavailable</span>;
  return <img src={failed ? fallback : bill.logoUrl} alt={`${bill.itemDescription} provider logo`} onError={() => setFailed(true)} />;
}

export function UpcomingBills() {
  const { bills, isLoading, error } = useUpcomingBills();
  return <section className="bills-card" aria-label="Upcoming bills" aria-busy={isLoading}>
    {isLoading ? <div className="bills-state" role="status"><span className="transactions-spinner" aria-hidden="true" />Loading upcoming bills…</div>
      : error ? <div className="bills-state bills-error" role="alert">{error}</div>
        : bills.length === 0 ? <div className="bills-state" role="status"><p>You don't have any bills due soon.</p><span role="link" aria-disabled="true" className="bills-setup">Set up a new invoice</span></div>
          : <div className="bills-table-scroll"><table className="bills-table"><caption className="sr-only">Upcoming recurring invoices, sorted by due date</caption><colgroup><col /><col /><col /><col /><col /></colgroup>
            <thead><tr><th scope="col">Due Date</th><th scope="col">Logo</th><th scope="col">Item Description</th><th scope="col">Last Charge</th><th scope="col">Amount</th></tr></thead>
            <tbody>{bills.map(bill => {
              const date = new Date(`${bill.dueDate}T00:00:00Z`);
              return <tr key={bill.billId}>
                <td><time className="bills-date" dateTime={bill.dueDate}><span>{shortMonth.format(date)}</span><strong>{date.getUTCDate()}</strong></time></td>
                <td><div className="bills-logo"><ProviderLogo key={`${bill.billId}-${bill.logoUrl}`} bill={bill} /></div></td>
                <td><strong className="bills-plan">{bill.itemDescription}</strong><p className="bills-description">{planDescription}</p></td>
                <td className="bills-last-charge"><time dateTime={bill.lastChargeDate}>{fullDate.format(new Date(`${bill.lastChargeDate}T00:00:00Z`))}</time></td>
                <td className="bills-amount-cell"><span className="bills-amount">{money.format(bill.Amount)}</span><button type="button" className="bills-pay" disabled>Pay Now</button></td>
              </tr>;
            })}</tbody>
          </table></div>}
  </section>;
}
