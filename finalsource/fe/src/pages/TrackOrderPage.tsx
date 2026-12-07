import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import infoIcon from '../assets/clicon/cf7f0.svg';
import { lookupOrderTracking, orderTrackingErrorMessage } from '../api/order-tracking';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { useOrderTracking } from '../context/OrderTrackingContext';
import './order-tracking.css';

function validateOrderNumber(value: string): string | null {
  const trimmed = value.trim();
  const length = [...trimmed].length;
  if (length < 1 || length > 100 || /[\u0000-\u001f\u007f-\u009f]/u.test(trimmed)) return 'Enter a valid order number.';
  return null;
}

function validateBillingEmail(value: string): string | null {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid billing email address.';
  return null;
}

export function TrackOrderPage() {
  const navigate = useNavigate();
  const { form, setForm, setLookup, setTracking, message, setMessage } = useOrderTracking();
  const [fieldErrors, setFieldErrors] = useState<{ orderNumber?: string; billingEmail?: string }>({});
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);
  const activeController = useRef<AbortController | null>(null);

  useEffect(() => () => {
    requestId.current += 1;
    activeController.current?.abort();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const lookup = { orderNumber: form.orderNumber.trim(), billingEmail: form.billingEmail.trim().toLowerCase() };
    setForm(lookup);
    const errors = { orderNumber: validateOrderNumber(lookup.orderNumber), billingEmail: validateBillingEmail(lookup.billingEmail) };
    setFieldErrors({ orderNumber: errors.orderNumber ?? undefined, billingEmail: errors.billingEmail ?? undefined });
    setMessage(null);
    if (errors.orderNumber || errors.billingEmail) return;

    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;
    const currentRequest = ++requestId.current;
    setLoading(true);
    setTracking(null);
    setLookup(null);
    try {
      const result = await lookupOrderTracking(lookup, controller.signal);
      if (currentRequest !== requestId.current) return;
      setLookup(lookup);
      setTracking(result);
      navigate('/track-order/details');
    } catch (error: unknown) {
      if (!controller.signal.aborted && currentRequest === requestId.current) setMessage(orderTrackingErrorMessage(error));
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }

  return <>
    <Breadcrumb current="Track Order" ancestors={[{ label: 'Pages', to: '/' }]} />
    <main className="tracking-lookup-main">
      <div className="site-width tracking-lookup-content">
        <h1>Track Order</h1>
        <p className="tracking-intro">Enter the order number shown on your checkout confirmation and the email used at checkout.</p>
        {message && <div className="tracking-alert" role="alert">{message}</div>}
        <form className="tracking-form" onSubmit={(event) => void submit(event)} noValidate>
          <div className="tracking-fields">
            <label className="tracking-field" htmlFor="tracking-order-number">
              <span>Order ID</span>
              <input id="tracking-order-number" autoComplete="off" value={form.orderNumber} onChange={(event) => setForm((current) => ({ ...current, orderNumber: event.target.value }))} placeholder="ID..." aria-invalid={Boolean(fieldErrors.orderNumber)} aria-describedby={fieldErrors.orderNumber ? 'tracking-order-error' : 'tracking-order-hint'} />
              {fieldErrors.orderNumber && <small className="tracking-field-error" id="tracking-order-error">{fieldErrors.orderNumber}</small>}
            </label>
            <label className="tracking-field" htmlFor="tracking-billing-email">
              <span>Billing Email</span>
              <input id="tracking-billing-email" type="email" autoComplete="email" value={form.billingEmail} onChange={(event) => setForm((current) => ({ ...current, billingEmail: event.target.value }))} placeholder="Email address" aria-invalid={Boolean(fieldErrors.billingEmail)} aria-describedby={fieldErrors.billingEmail ? 'tracking-email-error' : undefined} />
              {fieldErrors.billingEmail && <small className="tracking-field-error" id="tracking-email-error">{fieldErrors.billingEmail}</small>}
            </label>
          </div>
          <p className="tracking-hint" id="tracking-order-hint"><img alt="" src={infoIcon} />Use the order number from your checkout confirmation, for example CL-00001234.</p>
          <button className="tracking-submit" type="submit" disabled={loading}>
            {loading ? 'LOOKING UP…' : 'TRACK ORDER'} <span aria-hidden="true">→</span>
          </button>
        </form>
      </div>
    </main>
  </>;
}
