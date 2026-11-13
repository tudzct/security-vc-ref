import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { TrackingBreadcrumb } from '../components/tracking/TrackingBreadcrumb';
import { useTracking } from '../context/TrackingContext';

interface FieldErrors { orderNumber?: string; billingEmail?: string }

export function TrackOrderPage() {
  const trackingState = useTracking();
  const navigate = useNavigate();
  const location = useLocation();
  const orderInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const recoveryMessage = isRecoveryState(location.state) ? location.state.trackingRecoveryMessage : undefined;

  useEffect(() => {
    const errors = trackingState.feedback?.errors;
    if (!errors) return;
    setFieldErrors({ orderNumber: errors.orderNumber?.[0], billingEmail: errors.billingEmail?.[0] });
    requestAnimationFrame(() => (errors.orderNumber ? orderInput : errors.billingEmail ? emailInput : undefined)?.current?.focus());
  }, [trackingState.feedback]);

  const submit = async () => {
    const normalized = { orderNumber: trackingState.orderNumber.trim(), billingEmail: trackingState.billingEmail.trim().toLowerCase() };
    const errors = validateLookup(normalized.orderNumber, normalized.billingEmail);
    setFieldErrors(errors);
    if (errors.orderNumber || errors.billingEmail) {
      (errors.orderNumber ? orderInput : emailInput).current?.focus();
      return;
    }
    const succeeded = await trackingState.submit(normalized);
    if (succeeded) navigate('/track-order/details');
  };

  const feedback = trackingState.feedback;
  return <div className="font-public-sans">
    <TrackingBreadcrumb />
    <div className="mx-auto min-h-[404px] max-w-[1320px] px-4 py-12 md:py-14 xl:px-0">
      <section className="max-w-[872px]" aria-labelledby="track-order-title">
        <h1 id="track-order-title" className="text-[32px] font-semibold leading-10">Track Order</h1>
        <p className="mt-4 max-w-[780px] text-base leading-6 text-[#5f6c72]">Enter the order number shown on your checkout confirmation and the email used at checkout.</p>
        {recoveryMessage && <Feedback tone="info">{recoveryMessage}</Feedback>}
        {feedback && <Feedback tone={feedback.kind === 'not-found' ? 'warning' : 'error'}>
          <p>{feedback.message}</p>
          {feedback.kind === 'not-found' && <p className="mt-2">Correct the fields below or <Link className="font-semibold text-[#2da5f3] underline" to="/shop">continue shopping</Link>.</p>}
        </Feedback>}
        <form className="mt-7" noValidate onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Order ID" error={fieldErrors.orderNumber} id="tracking-order-number">
              <input ref={orderInput} id="tracking-order-number" value={trackingState.orderNumber} disabled={trackingState.loading}
                aria-invalid={Boolean(fieldErrors.orderNumber)} aria-describedby="tracking-order-number-hint tracking-order-number-error"
                onChange={(event) => { trackingState.setOrderNumber(event.target.value); setFieldErrors((current) => ({ ...current, orderNumber: undefined })); trackingState.clearFeedback(); }}
                className="h-12 w-full rounded-sm border border-[#e4e7e9] px-4 text-sm outline-none disabled:bg-[#f2f4f5]" placeholder="ID..." />
            </Field>
            <Field label="Billing Email" error={fieldErrors.billingEmail} id="tracking-billing-email">
              <input ref={emailInput} id="tracking-billing-email" type="email" autoComplete="email" value={trackingState.billingEmail} disabled={trackingState.loading}
                aria-invalid={Boolean(fieldErrors.billingEmail)} aria-describedby="tracking-billing-email-error"
                onChange={(event) => { trackingState.setBillingEmail(event.target.value); setFieldErrors((current) => ({ ...current, billingEmail: undefined })); trackingState.clearFeedback(); }}
                className="h-12 w-full rounded-sm border border-[#e4e7e9] px-4 text-sm outline-none disabled:bg-[#f2f4f5]" placeholder="Email address" />
            </Field>
          </div>
          <p id="tracking-order-number-hint" className="mt-4 flex items-start gap-2 text-sm text-[#5f6c72]"><span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-[#5f6c72] text-xs" aria-hidden>i</span>Use the order number from your confirmation, for example CL-00001234.</p>
          <button type="submit" disabled={trackingState.loading} className="mt-8 inline-flex h-14 min-w-[217px] items-center justify-center gap-3 rounded-sm bg-[#fa8232] px-8 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
            {trackingState.loading ? <><span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden/>TRACKING…</> : <>TRACK ORDER <span aria-hidden>→</span></>}
          </button>
        </form>
      </section>
    </div>
  </div>;
}

function Field({ label, error, id, children }: { readonly label: string; readonly error?: string; readonly id: string; readonly children: React.ReactNode }) {
  return <div><label htmlFor={id} className="mb-2 block text-sm text-[#191c1f]">{label}</label>{children}<p id={`${id}-error`} className="mt-2 min-h-5 text-sm text-[#b91c1c]" role={error ? 'alert' : undefined}>{error}</p></div>;
}
function Feedback({ tone, children }: { readonly tone: 'info' | 'warning' | 'error'; readonly children: React.ReactNode }) {
  const styles = tone === 'info' ? 'border-[#d5edfd] bg-[#eaf6fe] text-[#1b6392]' : tone === 'warning' ? 'border-[#f7e99e] bg-[#fdfae7] text-[#5f4b00]' : 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]';
  return <div className={`mt-6 rounded-sm border p-4 text-sm ${styles}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</div>;
}
function validateLookup(orderNumber: string, billingEmail: string): FieldErrors {
  const errors: FieldErrors = {};
  const orderLength = [...orderNumber].length;
  if (orderLength === 0) errors.orderNumber = 'Enter your order number.';
  else if (orderLength > 100) errors.orderNumber = 'Order number must be at most 100 characters.';
  else if (/[\u0000-\u001F\u007F-\u009F]/u.test(orderNumber)) errors.orderNumber = 'Order number cannot contain control characters.';
  if (!billingEmail) errors.billingEmail = 'Enter your billing email address.';
  else if (billingEmail.length > 254) errors.billingEmail = 'Billing email must be at most 254 characters.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingEmail)) errors.billingEmail = 'Enter a valid billing email address.';
  return errors;
}
function isRecoveryState(value: unknown): value is { trackingRecoveryMessage: string } {
  return typeof value === 'object' && value !== null && 'trackingRecoveryMessage' in value && typeof value.trackingRecoveryMessage === 'string';
}
