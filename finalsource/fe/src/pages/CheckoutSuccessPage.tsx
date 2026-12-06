import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { checkoutErrorMessage, getCheckout, type CheckoutOrder, type CheckoutQuote } from '../api/checkout';
import { useAuth } from '../context/useAuth';
import './checkout.css';

function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export function CheckoutSuccessPage() {
  const { quoteId = '' } = useParams();
  const { auth } = useAuth();
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const result = await getCheckout(quoteId, signal);
      setQuote(result);
      setOrder(result.status === 'PLACED' ? result.order : null);
    } catch (loadError: unknown) {
      if (!signal?.aborted) setError(checkoutErrorMessage(loadError));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [quoteId]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  if (loading) return <main className="checkout-state" aria-live="polite"><span className="checkout-spinner" />Loading your order confirmation…</main>;
  if (error) return <main className="checkout-state" role="alert"><h1>Unable to load checkout information.</h1><p>{error}</p><button type="button" onClick={() => void load()}>Retry</button><Link to="/shop">Return to shop</Link></main>;
  if (!quote || quote.status !== 'PLACED' || !order) return <main className="checkout-state"><h1>This checkout has not placed an order.</h1><p>Return to checkout to review a current quote.</p><Link className="checkout-primary" to="/checkout">Return to checkout</Link></main>;

  return <main className="checkout-success-page">
    <section className="checkout-success-card" aria-live="polite">
      <span className="checkout-success-check" aria-hidden="true">✓</span>
      <h1>Your order has been placed successfully.</h1>
      <p>Order number: <strong>{order.orderNumber}</strong></p>
      <p>Amount due on delivery: <strong>{formatPrice(order.total)}</strong></p>
      <p className="checkout-unpaid-note">Payment status: Unpaid. Cash has not been collected.</p>
      <div className="checkout-success-actions">
        {auth ? <Link className="checkout-secondary" to="/account/dashboard">Go to Dashboard</Link> : <Link className="checkout-secondary" to="/shop">Continue shopping</Link>}
        <button className="checkout-secondary" type="button" disabled title="Order details are not available yet.">View Order</button>
      </div>
    </section>
  </main>;
}
