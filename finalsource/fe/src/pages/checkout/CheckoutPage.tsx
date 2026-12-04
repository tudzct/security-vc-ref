import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { createCheckoutQuote, getCheckoutCart, getCheckoutOptions, getCheckoutQuote, placeCheckoutOrder, type CheckoutAddress, type CheckoutForm, type CheckoutOptions, type CheckoutSnapshot } from '../../api/checkout';
import type { CartResponse } from '../../api/cart';
import { publishCartChanged } from '../../api/cart';
import { getSavedAddresses, type SavedAddresses, type SavedAddress } from '../../api/savedAddresses';
import currencyIcon from '../../assets/figma/uc007/checkout-currency-dollar.svg';
import venmoIcon from '../../assets/figma/uc007/checkout-venmo.svg';
import paypalIcon from '../../assets/figma/uc007/checkout-paypal.svg';
import cardIcon from '../../assets/figma/uc007/checkout-card.svg';

const RECOVERY_KEY = 'clicon.uc007.pending-placement';
const SAFE_MESSAGES = new Set([
  'Please correct the highlighted fields.', 'This checkout is not available.', 'This product configuration is not available.',
  'Your cart is empty.', 'Your cart changed. Review it before trying again.', 'The requested quantity is not available. Review your cart.',
  'Your checkout quote has expired. Review a new quote before placing your order.',
  'Checkout prices have changed. Review a new quote before placing your order.',
  'This address is outside the supported delivery area.', 'This payment method is not available.',
  'The product catalog is temporarily unavailable. Please try again later.', 'Your cart is temporarily unavailable. Please try again later.',
  'Checkout is temporarily unavailable. Please try again later.', 'Unable to complete your request. Please try again later.',
  'Unable to connect. Please check your connection and try again.', 'Unable to load checkout information. Please try again.',
]);
const PAYMENT_METHODS = [
  { code: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: currencyIcon },
  { code: 'VENMO', label: 'Venmo', icon: venmoIcon },
  { code: 'PAYPAL', label: 'Paypal', icon: paypalIcon },
  { code: 'AMAZON_PAY', label: 'Amazon Pay', icon: null },
  { code: 'CARD', label: 'Debit/Credit Card', icon: cardIcon },
] as const;

interface AddressState {
  firstName: string; lastName: string; company: string; addressLine: string;
  countryCode: string; regionCode: string; cityCode: string; postalCode: string;
}
interface FormState {
  email: string; phone: string; billingAddress: AddressState; shipToDifferentAddress: boolean;
  shippingAddress: AddressState; orderNotes: string;
}
interface ErrorBody { message?: unknown; code?: unknown; errors?: unknown }

const emptyAddress = (): AddressState => ({ firstName: '', lastName: '', company: '', addressLine: '', countryCode: '', regionCode: '', cityCode: '', postalCode: '' });
const emptyForm = (): FormState => ({ email: '', phone: '', billingAddress: emptyAddress(), shipToDifferentAddress: false, shippingAddress: emptyAddress(), orderNotes: '' });

function money(cents: number | null): string {
  if (cents === null || !Number.isSafeInteger(cents) || cents < 0) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function errorDetails(error: unknown): { message: string; code: string | null; fields: Record<string, string[]> } {
  if (!axios.isAxiosError<ErrorBody>(error)) return { message: 'Unable to connect. Please check your connection and try again.', code: null, fields: {} };
  const body = error.response?.data;
  const message = typeof body?.message === 'string' && SAFE_MESSAGES.has(body.message) ? body.message : 'Unable to connect. Please check your connection and try again.';
  const code = typeof body?.code === 'string' ? body.code : null;
  const fields: Record<string, string[]> = {};
  if (typeof body?.errors === 'object' && body.errors !== null) {
    for (const [key, value] of Object.entries(body.errors)) if (Array.isArray(value)) fields[key] = value.filter((item): item is string => typeof item === 'string');
  }
  return { message, code, fields };
}

function cleanAddress(value: AddressState): CheckoutAddress {
  return {
    firstName: value.firstName.trim(), lastName: value.lastName.trim(), company: value.company.trim() || null,
    addressLine: value.addressLine.trim(), countryCode: value.countryCode, regionCode: value.regionCode,
    cityCode: value.cityCode, postalCode: value.postalCode.trim(),
  };
}

function validAddress(value: AddressState): boolean {
  return value.firstName.trim().length > 0 && value.firstName.trim().length <= 100 &&
    value.lastName.trim().length > 0 && value.lastName.trim().length <= 100 &&
    value.company.trim().length <= 100 && value.addressLine.trim().length > 0 && value.addressLine.trim().length <= 200 &&
    value.countryCode === 'US' && value.regionCode === 'CA' && ['SAN_FRANCISCO', 'LOS_ANGELES'].includes(value.cityCode) && /^\d{5}$/.test(value.postalCode.trim());
}

function validForm(form: FormState): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) && form.email.trim().length <= 254 &&
    /^\+[1-9]\d{7,14}$/.test(form.phone.trim()) && validAddress(form.billingAddress) &&
    (!form.shipToDifferentAddress || validAddress(form.shippingAddress)) && form.orderNotes.trim().length <= 500;
}

function toRequest(form: FormState, revision: number): CheckoutForm {
  return {
    expectedCartRevision: revision, contact: { email: form.email.trim().toLowerCase(), phone: form.phone.trim() },
    billingAddress: cleanAddress(form.billingAddress), shipToDifferentAddress: form.shipToDifferentAddress,
    shippingAddress: form.shipToDifferentAddress ? cleanAddress(form.shippingAddress) : null,
    paymentMethod: 'CASH_ON_DELIVERY', orderNotes: form.orderNotes.trim() || null,
  };
}

function AddressFields({ idPrefix, value, options, onChange, errors, showRecipientFields = true }: {
  idPrefix: string; value: AddressState; options: CheckoutOptions | null;
  onChange: (field: keyof AddressState, next: string) => void; errors: Record<string, string[]>;
  showRecipientFields?: boolean;
}) {
  const countries = options?.countries ?? [];
  const country = countries.find((item) => item.code === value.countryCode);
  const regions = country?.regions ?? [];
  const region = regions.find((item) => item.code === value.regionCode);
  const cities = region?.cities ?? [];
  const field = (name: keyof AddressState, label: string, maxLength: number, placeholder = '') => {
    const id = `${idPrefix}-${name}`;
    const error = errors[`${idPrefix}.${name}`]?.[0];
    return <label key={name} htmlFor={id} className="flex min-w-0 flex-col gap-2 text-sm text-[#191c1f]">
      <span>{label}</span>
      <input id={id} value={value[name]} maxLength={maxLength} onChange={(event) => onChange(name, event.target.value)} placeholder={placeholder}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        className="h-11 min-w-0 rounded-[2px] border border-[#e4e7e9] px-4 text-sm outline-none placeholder:text-[#77878f] focus:border-[#2da5f3]" />
      {error && <span id={`${id}-error`} className="text-xs text-red-700">{error}</span>}
    </label>;
  };
  const select = (name: 'countryCode' | 'regionCode' | 'cityCode', label: string, values: Array<{ code: string; name: string }>, disabled: boolean) => {
    const id = `${idPrefix}-${name}`;
    const error = errors[`${idPrefix}.${name}`]?.[0];
    return <label key={name} htmlFor={id} className="flex min-w-0 flex-col gap-2 text-sm text-[#191c1f]">
      <span>{label}</span>
      <select id={id} value={value[name]} disabled={disabled} onChange={(event) => onChange(name, event.target.value)}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        className="h-11 min-w-0 rounded-[2px] border border-[#e4e7e9] bg-white px-3 text-sm text-[#5f6c72] outline-none focus:border-[#2da5f3] disabled:bg-[#f8f9fa]">
        <option value="">Select...</option>{values.map((option) => <option key={option.code} value={option.code}>{option.name}</option>)}
      </select>
      {error && <span id={`${id}-error`} className="text-xs text-red-700">{error}</span>}
    </label>;
  };
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {showRecipientFields && <div className="grid grid-cols-2 gap-4 sm:col-span-2 xl:col-span-2">{field('firstName', 'First name', 100)}{field('lastName', 'Last name', 100)}</div>}
    {showRecipientFields && field('company', 'Company Name (Optional)', 100)}
    <div className="sm:col-span-2 xl:col-span-4">{field('addressLine', 'Address', 200)}</div>
    {select('countryCode', 'Country', countries, false)}
    {select('regionCode', 'Region/State', regions, !value.countryCode)}
    {select('cityCode', 'City', cities, !value.regionCode)}
    {field('postalCode', 'Zip Code', 5)}
  </div>;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [options, setOptions] = useState<CheckoutOptions | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddresses | null>(null);
  const [savedAddressStatus, setSavedAddressStatus] = useState<'loading' | 'ready' | 'anonymous' | 'unavailable'>('loading');
  const [savedAddressNotice, setSavedAddressNotice] = useState<string | null>(null);
  const [quote, setQuote] = useState<CheckoutSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [quoting, setQuoting] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [reconcileState, setReconcileState] = useState<'none' | 'loading' | 'ready' | 'unknown'>('none');
  const [recoveryQuoteId, setRecoveryQuoteId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const requestId = useRef(0);

  const refreshCart = useCallback(async () => {
    const next = await getCheckoutCart();
    setCart(next);
    publishCartChanged();
    return next;
  }, []);

  const reconcileQuote = useCallback(async (quoteId: string) => {
    setReconcileState('loading');
    setRecoveryQuoteId(quoteId);
    try {
      const current = await getCheckoutQuote(quoteId);
      if (current.status === 'PLACED' && current.order) {
        sessionStorage.removeItem(RECOVERY_KEY);
        publishCartChanged();
        navigate(`/checkout/success/${encodeURIComponent(quoteId)}`, { replace: true });
        return;
      }
      if (current.status === 'EXPIRED') {
        sessionStorage.removeItem(RECOVERY_KEY);
        setQuote(null);
        setRecoveryQuoteId(null);
        setReconcileState('none');
        setMessage('Your checkout quote has expired. Review a new quote before placing your order.');
        return;
      }
      setQuote(current);
      setReconcileState('ready');
      setMessage(null);
    } catch {
      setReconcileState('unknown');
      setMessage('We could not confirm your order. Checking its status.');
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    const pending = sessionStorage.getItem(RECOVERY_KEY);
    const tasks: Array<Promise<unknown>> = [
      getCheckoutCart().then((value) => { if (active) { setCart(value); publishCartChanged(); } }),
      getCheckoutOptions().then((value) => { if (active) setOptions(value); }),
    ];
    if (pending && /^[0-9a-f-]{36}$/i.test(pending)) tasks.push(reconcileQuote(pending));
    void Promise.allSettled(tasks).then((results) => {
      if (!active) return;
      if (results.slice(0, 2).some((result) => result.status === 'rejected')) setMessage('Unable to connect. Please check your connection and try again.');
      setLoading(false);
    });
    return () => { active = false; };
  }, [reconcileQuote]);

  const loadSavedAddresses = useCallback(async (signal?: AbortSignal) => {
    setSavedAddressStatus('loading');
    try {
      const result = await getSavedAddresses(signal);
      if (signal?.aborted) return;
      setSavedAddresses(result);
      setSavedAddressStatus('ready');
      setSavedAddressNotice(null);
    } catch (error) {
      if (signal?.aborted) return;
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setSavedAddresses(null);
        setSavedAddressStatus('anonymous');
        setSavedAddressNotice(null);
      } else {
        setSavedAddressStatus('unavailable');
        setSavedAddressNotice('Saved addresses are temporarily unavailable. Please try again later.');
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadSavedAddresses(controller.signal);
    return () => controller.abort();
  }, [loadSavedAddresses]);

  const complete = useMemo(() => validForm(form), [form]);
  useEffect(() => {
    const firstPath = Object.keys(fieldErrors)[0];
    if (!firstPath) return;
    const id = firstPath === 'contact.email' ? 'checkout-email'
      : firstPath === 'contact.phone' ? 'checkout-phone'
      : firstPath.replaceAll('.', '-');
    document.getElementById(id)?.focus();
  }, [fieldErrors]);
  useEffect(() => {
    if (!cart?.eligibleForCheckout || !complete || reconcileState !== 'none' || loading) return undefined;
    const currentRequest = ++requestId.current;
    const timer = window.setTimeout(() => {
      setQuoting(true);
      setQuote(null);
      setMessage('Updating quote');
      void createCheckoutQuote(toRequest(form, cart.revision)).then((next) => {
        if (requestId.current !== currentRequest) return;
        setQuote(next);
        setMessage(null);
      }).catch((error: unknown) => {
        if (requestId.current !== currentRequest) return;
        const details = errorDetails(error);
        setFieldErrors(details.fields);
        setMessage(details.message);
      }).finally(() => {
        if (requestId.current === currentRequest) setQuoting(false);
      });
    }, 1000);
    return () => { window.clearTimeout(timer); requestId.current += 1; };
  }, [cart, complete, form, loading, reconcileState]);

  function updateAddress(target: 'billingAddress' | 'shippingAddress', name: keyof AddressState, value: string) {
    setForm((current) => ({
      ...current,
      [target]: {
        ...current[target], [name]: value,
        ...(name === 'countryCode' ? { regionCode: '', cityCode: '' } : {}),
        ...(name === 'regionCode' ? { cityCode: '' } : {}),
      },
    }));
    setQuote(null);
    setFieldErrors({});
  }

  function updateField(name: 'email' | 'phone' | 'orderNotes', value: string) {
    setForm((current) => ({ ...current, [name]: value }));
    setQuote(null);
    setFieldErrors({});
  }

  function useSavedAddress(type: 'billing' | 'shipping', saved: SavedAddress) {
    if (placing || quoting || reconcileState === 'loading' || reconcileState === 'unknown') return;
    requestId.current += 1;
    setQuote(null);
    setFieldErrors({});
    if (type === 'billing') {
      setForm((current) => ({
        ...current,
        billingAddress: {
          firstName: saved.firstName, lastName: saved.lastName, company: saved.company ?? '', addressLine: saved.addressLine,
          countryCode: saved.countryCode, regionCode: saved.regionCode, cityCode: saved.cityCode, postalCode: saved.postalCode,
        },
        email: saved.email,
        phone: saved.phone,
      }));
      setSavedAddressNotice('Saved billing address copied. A fresh quote is being requested.');
    } else {
      setForm((current) => ({
        ...current,
        shipToDifferentAddress: true,
        shippingAddress: {
          firstName: saved.firstName, lastName: saved.lastName, company: saved.company ?? '', addressLine: saved.addressLine,
          countryCode: saved.countryCode, regionCode: saved.regionCode, cityCode: saved.cityCode, postalCode: saved.postalCode,
        },
      }));
      setSavedAddressNotice('Saved shipping address copied. Checkout contact details stay unchanged. A fresh quote is being requested.');
    }
  }

  function onTextChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    if (name === 'email' || name === 'phone') updateField(name, value);
  }

  async function refreshStatus() {
    if (recoveryQuoteId) await reconcileQuote(recoveryQuoteId);
  }

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quote || quote.status !== 'READY' || placing || reconcileState === 'unknown' || reconcileState === 'loading') return;
    setPlacing(true);
    setMessage(null);
    sessionStorage.setItem(RECOVERY_KEY, quote.quoteId);
    setRecoveryQuoteId(quote.quoteId);
    try {
      await placeCheckoutOrder(quote.quoteId);
      sessionStorage.removeItem(RECOVERY_KEY);
      publishCartChanged();
      navigate(`/checkout/success/${encodeURIComponent(quote.quoteId)}`);
    } catch (error) {
      const details = errorDetails(error);
      if (axios.isAxiosError(error) && !error.response) {
        setMessage('We could not confirm your order. Checking its status.');
        setReconcileState('unknown');
        await reconcileQuote(quote.quoteId);
      } else {
        sessionStorage.removeItem(RECOVERY_KEY);
        setRecoveryQuoteId(null);
        setReconcileState('none');
        setMessage(details.message);
        setFieldErrors(details.fields);
        if (details.code === 'CART_CHANGED' || details.code === 'QUANTITY_UNAVAILABLE') {
          try { await refreshCart(); } catch { setMessage('Your cart is temporarily unavailable. Please try again later.'); }
        }
        if (details.code === 'QUOTE_CHANGED' || details.code === 'QUOTE_EXPIRED') setQuote(null);
      }
    } finally {
      setPlacing(false);
    }
  }

  const displayItems: Array<{ variantId: string; name: string; imageUrl: string | null; quantity: number; unitPrice: number | null }> = quote?.items.map((item) => ({
    variantId: item.variantId, name: item.name, imageUrl: item.imageUrl, quantity: item.quantity, unitPrice: item.unitPrice,
  })) ?? cart?.items.map((item) => ({ variantId: item.variantId, name: item.name, imageUrl: item.imageUrl, quantity: item.quantity, unitPrice: item.unitPrice })) ?? [];
  const subtotal = quote?.totals.subtotal ?? cart?.totals.subtotal ?? null;
  const shipping = quote?.totals.shipping ?? options?.pricing.shipping ?? null;
  const total = quote?.totals.total ?? null;
  const canPlace = Boolean(quote?.status === 'READY' && (reconcileState === 'none' || reconcileState === 'ready') && !quoting && !placing && cart?.eligibleForCheckout);

  return <section className="mx-auto grid max-w-[1320px] grid-cols-1 items-start gap-6 px-5 py-12 xl:grid-cols-[minmax(0,872px)_minmax(320px,424px)] xl:px-0 xl:py-[72px]">
    <form ref={formRef} onSubmit={(event) => void placeOrder(event)} className="min-w-0 space-y-10" noValidate>
      <fieldset disabled={placing} className="min-w-0 space-y-10 border-0 p-0">
      {message && <div role="status" aria-live="polite" className="rounded border border-[#e4e7e9] bg-[#f8f9fa] px-4 py-3 text-sm text-[#5f6c72]">
        <p>{message}</p>{reconcileState === 'unknown' && <button type="button" onClick={() => void refreshStatus()} className="mt-2 font-semibold text-[#2da5f3] underline">Retry status</button>}
        {!cart?.eligibleForCheckout && <Link to="/cart" className="ml-3 font-semibold text-[#2da5f3] underline">Review cart</Link>}
      </div>}
      {loading ? <p className="py-12 text-center text-[#5f6c72]">Loading checkout…</p> : !cart?.eligibleForCheckout ? <div className="rounded border border-[#e4e7e9] p-8 text-center">
        <p className="mb-4 text-lg">Your cart is empty.</p><Link to="/shop" className="font-semibold text-[#2da5f3] underline">Continue shopping</Link>
      </div> : <>
        <section className="space-y-6" aria-labelledby="billing-title">
          <h1 id="billing-title" className="text-lg font-medium leading-6">Billing Information</h1>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <fieldset className="min-w-0 sm:col-span-2 xl:col-span-2"><legend className="mb-2 text-sm">User name</legend><div className="grid grid-cols-2 gap-4">
              <label htmlFor="billingAddress-firstName" className="sr-only">First name</label><input id="billingAddress-firstName" value={form.billingAddress.firstName} maxLength={100} onChange={(event) => updateAddress('billingAddress', 'firstName', event.target.value)} placeholder="First name" aria-invalid={Boolean(fieldErrors['billingAddress.firstName'])} className="h-11 min-w-0 rounded-[2px] border border-[#e4e7e9] px-4 text-sm placeholder:text-[#77878f]" />
              <label htmlFor="billingAddress-lastName" className="sr-only">Last name</label><input id="billingAddress-lastName" value={form.billingAddress.lastName} maxLength={100} onChange={(event) => updateAddress('billingAddress', 'lastName', event.target.value)} placeholder="Last name" aria-invalid={Boolean(fieldErrors['billingAddress.lastName'])} className="h-11 min-w-0 rounded-[2px] border border-[#e4e7e9] px-4 text-sm placeholder:text-[#77878f]" />
              {(fieldErrors['billingAddress.firstName'] || fieldErrors['billingAddress.lastName']) && <span className="col-span-2 text-xs text-red-700">Enter first and last name.</span>}
            </div></fieldset>
            <label htmlFor="billing-company" className="flex flex-col gap-2 text-sm sm:col-span-2 xl:col-span-2"><span>Company Name <span className="text-[#77878f]">(Optional)</span></span><input id="billing-company" value={form.billingAddress.company} maxLength={100} onChange={(event) => updateAddress('billingAddress', 'company', event.target.value)} className="h-11 rounded-[2px] border border-[#e4e7e9] px-4 text-sm" /></label>
          </div>
          <AddressFields idPrefix="billingAddress" value={form.billingAddress} options={options} errors={fieldErrors} showRecipientFields={false}
            onChange={(name, value) => updateAddress('billingAddress', name, value)} />
          {savedAddressStatus === 'ready' && savedAddresses?.billing.address && <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={placing || quoting || reconcileState === 'loading' || reconcileState === 'unknown'} onClick={() => { const address = savedAddresses.billing.address; if (address) useSavedAddress('billing', address); }} className="min-h-10 rounded-[2px] border border-[#e4e7e9] px-4 text-sm font-semibold text-[#1b6392] disabled:cursor-not-allowed disabled:opacity-60">Use saved billing address</button>
            <span className="text-xs text-[#5f6c72]">Replaces the current billing and contact fields.</span>
          </div>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label htmlFor="checkout-email" className="flex flex-col gap-2 text-sm"><span>Email</span><input id="checkout-email" name="email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={onTextChange} aria-invalid={Boolean(fieldErrors['contact.email'])} className="h-11 rounded-[2px] border border-[#e4e7e9] px-4 text-sm" />{fieldErrors['contact.email'] && <span className="text-xs text-red-700">{fieldErrors['contact.email'][0]}</span>}</label>
            <label htmlFor="checkout-phone" className="flex flex-col gap-2 text-sm"><span>Phone Number</span><input id="checkout-phone" name="phone" type="tel" autoComplete="tel" maxLength={16} value={form.phone} onChange={onTextChange} placeholder="+14155550123" aria-invalid={Boolean(fieldErrors['contact.phone'])} className="h-11 rounded-[2px] border border-[#e4e7e9] px-4 text-sm placeholder:text-[#77878f]" />{fieldErrors['contact.phone'] && <span className="text-xs text-red-700">{fieldErrors['contact.phone'][0]}</span>}</label>
          </div>
          <label className="flex w-fit items-center gap-3 text-sm text-[#5f6c72]"><input type="checkbox" checked={form.shipToDifferentAddress} onChange={(event) => { setForm((current) => ({ ...current, shipToDifferentAddress: event.target.checked })); setQuote(null); }} className="h-5 w-5 accent-[#fa8232]" />Ship into different address</label>
          {savedAddressStatus === 'ready' && savedAddresses?.shipping.address && <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={placing || quoting || reconcileState === 'loading' || reconcileState === 'unknown'} onClick={() => { const address = savedAddresses.shipping.address; if (address) useSavedAddress('shipping', address); }} className="min-h-10 rounded-[2px] border border-[#e4e7e9] px-4 text-sm font-semibold text-[#1b6392] disabled:cursor-not-allowed disabled:opacity-60">Use saved shipping address</button>
            <span className="text-xs text-[#5f6c72]">Replaces the current shipping address; checkout contact details stay unchanged.</span>
          </div>}
          {savedAddressStatus === 'unavailable' && <div className="flex flex-wrap items-center gap-3 text-sm text-[#5f6c72]" role="status">
            <span>{savedAddressNotice}</span><button type="button" disabled={placing || reconcileState === 'loading' || reconcileState === 'unknown'} onClick={() => void loadSavedAddresses()} className="font-semibold text-[#1b6392] underline disabled:opacity-60">Retry saved addresses</button>
          </div>}
          {savedAddressNotice && savedAddressStatus !== 'unavailable' && <p role="status" className="text-sm text-[#5f6c72]">{savedAddressNotice}</p>}
          {form.shipToDifferentAddress && <div className="space-y-4 rounded border border-[#e4e7e9] p-4"><h2 className="font-medium">Shipping Address</h2><AddressFields idPrefix="shippingAddress" value={form.shippingAddress} options={options} errors={fieldErrors} onChange={(name, value) => updateAddress('shippingAddress', name, value)} /></div>}
        </section>

        <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9]" aria-labelledby="payment-title">
          <h2 id="payment-title" className="border-b border-[#e4e7e9] px-8 py-5 text-lg font-medium">Payment Option</h2>
          <div className="grid grid-cols-2 divide-x divide-y divide-[#e4e7e9] md:grid-cols-5 md:divide-y-0">
            {PAYMENT_METHODS.map((method, index) => <button key={method.code} type="button" disabled={index !== 0} aria-pressed={index === 0} title={index === 0 ? undefined : 'Online payment is not available yet.'}
              className="flex min-h-[124px] flex-col items-center justify-center gap-3 px-2 py-4 text-sm disabled:cursor-not-allowed" aria-label={`${method.label}${index === 0 ? ', selected' : ', Online payment is not available yet.'}`}>
              {method.icon ? <img src={method.icon} alt="" className="h-8 w-8 object-contain" /> : <span aria-hidden="true" className="text-[32px] font-bold leading-8 text-black">a<span className="text-[#fa8232]">⌣</span></span>}
              <span className="text-center">{method.label}</span>
              <span className={`grid h-5 w-5 place-items-center rounded-full border ${index === 0 ? 'border-[#fa8232]' : 'border-[#c9cfd2]'}`} aria-hidden="true">{index === 0 && <span className="h-2.5 w-2.5 rounded-full bg-[#fa8232]" />}</span>
            </button>)}
          </div>
          <p className="border-t border-[#e4e7e9] px-8 py-4 text-sm text-[#5f6c72]">Cash on Delivery. Payment is due when your order arrives.</p>
        </section>

        <section className="space-y-6" aria-labelledby="additional-title">
          <h2 id="additional-title" className="text-lg font-medium">Additional Information</h2>
          <label htmlFor="checkout-notes" className="flex flex-col gap-2 text-sm">Order Notes <span className="text-[#77878f]">(Optional)</span>
            <textarea id="checkout-notes" value={form.orderNotes} maxLength={500} onChange={(event) => updateField('orderNotes', event.target.value)} placeholder="Notes about your order, e.g. special notes for delivery" className="min-h-[124px] resize-y rounded-[2px] border border-[#e4e7e9] p-4 text-sm placeholder:text-[#77878f]" />
          </label>
        </section>
      </>}
      </fieldset>
      <button type="submit" className="sr-only" aria-hidden="true" tabIndex={-1}>Place order</button>
    </form>

    <aside className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white" aria-labelledby="summary-title">
      <h2 id="summary-title" className="px-6 py-5 text-lg font-medium">Order Summary</h2>
      {!loading && displayItems.length === 0 ? <p className="px-6 pb-6 text-sm text-[#5f6c72]">Your cart is empty.</p> : <>
        <ul className="space-y-4 px-6 pb-5">
          {displayItems.map((item) => <li key={item.variantId} className="flex min-w-0 items-center gap-4">
            {item.imageUrl && !failedImages[item.variantId] ? <img src={item.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded object-contain" onError={() => setFailedImages((current) => ({ ...current, [item.variantId]: true }))} /> : <div className="grid h-14 w-14 shrink-0 place-items-center rounded bg-[#f2f4f5] text-xs text-[#77878f]" aria-hidden="true">Item</div>}
            <div className="min-w-0 flex-1"><p className="truncate text-sm text-[#191c1f]">{item.name}</p><p className="mt-1 text-sm text-[#5f6c72]">{item.quantity} x <span className="text-[#2da5f3]">{money(item.unitPrice)}</span></p></div>
          </li>)}
        </ul>
        <dl className="space-y-3 px-6 pb-5 text-sm">
          <div className="flex justify-between"><dt className="text-[#5f6c72]">Sub-total</dt><dd>{subtotal === null ? '—' : money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#5f6c72]">Shipping</dt><dd>{shipping === null ? '—' : money(shipping)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#5f6c72]">Discount</dt><dd>{money(quote?.totals.discount ?? options?.pricing.discount ?? 0)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#5f6c72]">Tax (experiment)</dt><dd>{money(quote?.totals.tax ?? options?.pricing.tax ?? 0)}</dd></div>
          <div className="flex justify-between border-t border-[#e4e7e9] pt-4 text-base"><dt>Total</dt><dd className="font-semibold">{total === null ? 'Pending quote' : `${money(total)} USD`}</dd></div>
        </dl>
        <div className="px-6 pb-6">
          <button type="button" onClick={() => formRef.current?.requestSubmit()} disabled={!canPlace}
            className="flex min-h-14 w-full items-center justify-center gap-3 rounded-[3px] bg-[#fa8232] px-5 text-base font-bold uppercase tracking-wide text-white disabled:cursor-not-allowed disabled:opacity-55">
            {placing ? 'Placing order…' : quoting ? 'Updating quote…' : 'Place Order'} <span aria-hidden="true" className="text-2xl font-normal">→</span>
          </button>
          {!complete && cart?.eligibleForCheckout && <p className="mt-3 text-center text-xs text-[#5f6c72]">Complete the required fields to request a checkout quote.</p>}
          {reconcileState === 'unknown' && <p className="mt-3 text-center text-xs text-[#5f6c72]">Check the original quote status before trying again.</p>}
        </div>
      </>}
    </aside>
  </section>;
}
