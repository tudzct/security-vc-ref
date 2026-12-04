import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCheckoutQuote, type CheckoutSnapshot } from '../../api/checkout';
import successIcon from '../../assets/figma/uc007/checkout-success.svg';

const SAFE_MESSAGES = new Set([
  'This checkout is not available.', 'Unable to connect. Please check your connection and try again.',
  'Unable to load checkout information. Please try again.', 'Checkout is temporarily unavailable. Please try again later.',
]);

function money(cents: number): string {
  if (!Number.isSafeInteger(cents) || cents < 0) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export function CheckoutSuccessPage() {
  const { quoteId = '' } = useParams();
  const navigate = useNavigate();
  const [checkout, setCheckout] = useState<CheckoutSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!/^[0-9a-f-]{36}$/i.test(quoteId)) {
      setMessage('This checkout is not available.');
      setLoading(false);
      return () => { active = false; };
    }
    void getCheckoutQuote(quoteId).then((value) => {
      if (!active) return;
      setCheckout(value);
    }).catch((error: unknown) => {
      if (!active) return;
      const body: unknown = axios.isAxiosError(error) ? error.response?.data : undefined;
      const rawMessage = typeof body === 'object' && body !== null && 'message' in body ? body.message : undefined;
      setMessage(typeof rawMessage === 'string' && SAFE_MESSAGES.has(rawMessage) ? rawMessage : 'Unable to load checkout information. Please try again.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [quoteId]);

  const placed = checkout?.status === 'PLACED' && checkout.order !== null;
  return <section className="mx-auto flex min-h-[520px] max-w-[1320px] flex-col items-center justify-center px-5 py-20 text-center">
    {loading ? <p role="status" className="text-sm text-[#5f6c72]">Checking order status…</p> : placed && checkout?.order ? <div className="flex max-w-xl flex-col items-center gap-6">
      <img src={successIcon} alt="" className="h-[88px] w-[88px]" />
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold leading-8 text-[#191c1f]">Your order has been placed successfully.</h1>
        <p className="text-sm leading-6 text-[#5f6c72]">Order number: <strong className="text-[#191c1f]">{checkout.order.orderNumber}</strong></p>
        <p className="text-base font-medium text-[#191c1f]">Amount due on delivery: {money(checkout.order.total)}.</p>
        <p className="text-sm text-[#5f6c72]">Payment has not been collected.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="inline-flex min-h-12 items-center justify-center rounded-[2px] border border-[#fa8232] px-6 text-sm font-bold uppercase text-[#fa8232]">Continue shopping</Link>
        <button type="button" onClick={() => checkout.order && navigate(`/orders/${encodeURIComponent(checkout.order.id)}`)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold uppercase text-white">View Order <span aria-hidden="true">→</span></button>
      </div>
    </div> : <div className="flex max-w-xl flex-col items-center gap-5">
      <h1 className="text-xl font-semibold text-[#191c1f]">This checkout has not placed an order.</h1>
      {message && <p role="status" aria-live="polite" className="text-sm text-[#5f6c72]">{message}</p>}
      <Link to="/checkout" className="inline-flex min-h-12 items-center justify-center rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold uppercase text-white">Return to checkout</Link>
    </div>}
  </section>;
}
