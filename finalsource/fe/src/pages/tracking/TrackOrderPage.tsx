import type { FormEvent } from 'react';
import infoIcon from '../../assets/figma/uc008/lookup/f94ab.svg';
import { useTrackingFlow } from './TrackOrderFlow';

export function TrackOrderPage() {
  const flow = useTrackingFlow();
  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void flow.submit();
  };

  return <section className="mx-auto min-h-[500px] max-w-[1320px] px-5 pb-28 pt-12 xl:px-0" data-node-id="418:10475">
    <div className="max-w-[872px]">
      <h1 className="text-[32px] font-semibold leading-[40px] text-[#191c1f]">Track Order</h1>
      <p className="mt-3 max-w-[820px] text-base leading-6 text-[#5f6c72]">To track your order please enter your order number and the billing email used at checkout, then press the “Track Order” button.</p>
      <form className="mt-6" onSubmit={submit} noValidate>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="tracking-order-number" className="mb-2 block text-sm leading-5 text-[#191c1f]">Order ID</label>
            <input id="tracking-order-number" name="orderNumber" autoComplete="off" maxLength={200} value={flow.orderNumber} onChange={(event) => flow.setOrderNumber(event.target.value)} placeholder="ID..." aria-invalid={Boolean(flow.errors.orderNumber)} aria-describedby={flow.errors.orderNumber ? 'tracking-order-error' : 'tracking-order-help'} className="h-11 w-full rounded-[2px] border border-[#e4e7e9] px-4 text-sm outline-none placeholder:text-[#77878f] focus:border-[#2da5f3]"/>
            {flow.errors.orderNumber && <p id="tracking-order-error" className="mt-1 text-sm text-red-700">{flow.errors.orderNumber}</p>}
            <p id="tracking-order-help" className="mt-4 flex items-start gap-2 text-sm leading-5 text-[#5f6c72]"><img src={infoIcon} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0"/>Use the order number from your checkout confirmation, for example CL-00001234.</p>
          </div>
          <div>
            <label htmlFor="tracking-billing-email" className="mb-2 block text-sm leading-5 text-[#191c1f]">Billing Email</label>
            <input id="tracking-billing-email" name="billingEmail" type="email" autoComplete="email" maxLength={254} value={flow.billingEmail} onChange={(event) => flow.setBillingEmail(event.target.value)} placeholder="Email address" aria-invalid={Boolean(flow.errors.billingEmail)} aria-describedby={flow.errors.billingEmail ? 'tracking-email-error' : undefined} className="h-11 w-full rounded-[2px] border border-[#e4e7e9] px-4 text-sm outline-none placeholder:text-[#77878f] focus:border-[#2da5f3]"/>
            {flow.errors.billingEmail && <p id="tracking-email-error" className="mt-1 text-sm text-red-700">{flow.errors.billingEmail}</p>}
          </div>
        </div>
        {flow.feedback && <p role="status" aria-live="polite" className="mt-4 text-sm text-[#5f6c72]">{flow.feedback}</p>}
        <button type="submit" disabled={flow.loading} className="mt-8 flex h-14 min-w-[217px] items-center justify-center gap-4 rounded-[3px] bg-[#fa8232] px-8 text-base font-semibold text-white hover:bg-[#e87224] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b6392] disabled:cursor-wait disabled:opacity-70">
          {flow.loading ? 'TRACKING...' : 'TRACK ORDER'} <span aria-hidden="true" className="text-2xl leading-none">→</span>
        </button>
      </form>
    </div>
  </section>;
}
