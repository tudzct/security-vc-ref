import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCheckoutQuote, type CheckoutQuote, type CheckoutUiError } from '../api/checkout';
import { clearUnresolvedCheckout } from '../utils/checkoutPersistence';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function CheckoutSuccessPage() {
  const { quoteId = '' } = useParams();
  const [quote, setQuote] = useState<CheckoutQuote>();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string>();

  const load = async () => {
    if (!quoteId) {
      setMessage('This checkout is not available.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setMessage(undefined);
    try {
      const next = await getCheckoutQuote(quoteId);
      setQuote(next);
      if (next.status === 'PLACED') clearUnresolvedCheckout(quoteId);
    } catch (caught: unknown) {
      setQuote(undefined);
      setMessage(asCheckoutError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [quoteId]);

  const placed = quote?.status === 'PLACED' && quote.order !== null;
  return <div className="font-public-sans">
    <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb">
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0">
        <Link to="/">⌂ Home</Link><span>›</span><Link to="/cart">Shopping Card</Link><span>›</span>
        <span className="text-[#2da5f3]">Checkout Complete</span>
      </div>
    </nav>
    <main className="mx-auto flex min-h-[620px] max-w-[1320px] items-center justify-center px-4 py-20">
      <section className="w-full max-w-[640px] text-center" aria-live="polite">
        {loading ? <><div className="mx-auto size-12 animate-spin rounded-full border-4 border-[#e4e7e9] border-t-[#fa8232]"/><p className="mt-6">Loading order confirmation…</p></>
          : placed && quote.order ? <>
            <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#2db224] text-4xl text-white" aria-hidden="true">✓</div>
            <h1 className="mt-8 text-2xl font-semibold">Your order has been placed successfully.</h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#5f6c72]">Thank you for your order. Payment will be collected when your order is delivered.</p>
            <div className="mx-auto mt-8 max-w-md rounded border border-[#e4e7e9] p-6 text-left">
              <div className="flex justify-between gap-4"><span className="text-[#5f6c72]">Order number</span><strong>{quote.order.orderNumber}</strong></div>
              <div className="mt-4 flex justify-between gap-4 border-t border-[#e4e7e9] pt-4"><span className="text-[#5f6c72]">Amount due on delivery</span><strong className="text-[#2da5f3]">{money.format(quote.order.total / 100)}</strong></div>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button type="button" disabled title="Order details are not available yet." className="h-12 border-2 border-[#fa8232] px-6 text-sm font-bold text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-50">VIEW ORDER</button>
              <Link to={hasSignedInSession() ? '/account/dashboard' : '/shop'} className="inline-flex h-12 items-center bg-[#fa8232] px-6 text-sm font-bold text-white">{hasSignedInSession() ? 'GO TO DASHBOARD' : 'CONTINUE SHOPPING'}　→</Link>
            </div>
            <p className="mt-3 text-xs text-[#77878f]">Order details are not available yet.</p>
          </> : quote ? <>
            <h1 className="text-2xl font-semibold">This checkout has not placed an order.</h1>
            <p className="mt-3 text-[#5f6c72]">{quote.status === 'EXPIRED' ? 'This checkout quote has expired.' : 'Your checkout is ready, but no order has been confirmed.'}</p>
            <Link to="/checkout" className="mt-8 inline-flex h-12 items-center bg-[#fa8232] px-6 text-sm font-bold text-white">RETURN TO CHECKOUT</Link>
          </> : <>
            <h1 className="text-2xl font-semibold">Unable to load order confirmation.</h1>
            <p className="mt-3 text-[#5f6c72]">{message ?? 'Unable to load checkout information. Please try again.'}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button type="button" onClick={() => void load()} className="h-12 border-2 border-[#2da5f3] px-6 text-sm font-bold text-[#2da5f3]">RETRY</button>
              <Link to="/shop" className="inline-flex h-12 items-center bg-[#fa8232] px-6 text-sm font-bold text-white">CONTINUE SHOPPING</Link>
            </div>
          </>}
      </section>
    </main>
  </div>;
}

function hasSignedInSession(): boolean {
  return Boolean(localStorage.getItem('clicon_access_token') || sessionStorage.getItem('clicon_access_token'));
}
function asCheckoutError(value: unknown): CheckoutUiError {
  return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value
    ? value as CheckoutUiError
    : { kind: 'shape', message: 'Unable to load checkout information. Please try again.' };
}
