import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  createCheckoutQuote,
  getCheckoutOptions,
  getCheckoutQuote,
  placeOrder,
  type CheckoutAddress,
  type CheckoutOptions,
  type CheckoutQuote,
  type CheckoutUiError,
  type CreateCheckoutQuoteInput,
} from '../api/checkout';
import { AddressFields, type AddressDraft } from '../components/checkout/AddressFields';
import { useCart } from '../context/CartContext';
import { getCurrentSession, getSavedAddresses, toUiApiError, type SavedAddress, type SavedAddresses } from '../api';
import {
  clearUnresolvedCheckout,
  readUnresolvedCheckout,
  saveUnresolvedCheckout,
} from '../utils/checkoutPersistence';
import { useAuthStore } from '../store/authStore';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const emptyAddress: AddressDraft = {
  firstName: '',
  lastName: '',
  company: '',
  addressLine: '',
  countryCode: '',
  regionCode: '',
  cityCode: '',
  postalCode: '',
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const clearSession = useAuthStore((state) => state.clearSession);
  const { cart, loading: cartLoading, refreshCart } = useCart();
  const [options, setOptions] = useState<CheckoutOptions>();
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [contact, setContact] = useState({ email: '', phone: '' });
  const [billing, setBilling] = useState<AddressDraft>(emptyAddress);
  const [shipping, setShipping] = useState<AddressDraft>(emptyAddress);
  const [shipDifferent, setShipDifferent] = useState(false);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState<string>();
  const [quote, setQuote] = useState<CheckoutQuote>();
  const [quoteFingerprint, setQuoteFingerprint] = useState<string>();
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [unknownQuoteId, setUnknownQuoteId] = useState<string>();
  const [retryPlacement, setRetryPlacement] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddresses>();
  const [savedAddressMessage, setSavedAddressMessage] = useState<string>();
  const [checkoutIdentity, setCheckoutIdentity] = useState<string>();
  const [quoteIdentity, setQuoteIdentity] = useState<string>();
  const quoteSequence = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    setOptionsLoading(true);
    void Promise.all([getCheckoutOptions(controller.signal), refreshCart()])
      .then(([nextOptions]) => setOptions(nextOptions))
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setMessage(asCheckoutError(caught).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setOptionsLoading(false);
      });
    return () => controller.abort();
  }, [refreshCart]);

  useEffect(() => {
    const controller = new AbortController();
    void getCurrentSession(controller.signal)
      .then((session) => { setCheckoutIdentity(`account:${session.data.user.id}`); return getSavedAddresses(controller.signal); })
      .then((addresses) => { if (!controller.signal.aborted) setSavedAddresses(addresses); })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const ui = toUiApiError(error);
        setSavedAddresses(undefined);
        if (ui.statusCode === 401) setCheckoutIdentity('guest');
        else { setCheckoutIdentity(undefined); setSavedAddressMessage('Unable to resolve checkout identity. Please try again.'); }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const unresolved = readUnresolvedCheckout();
    if (!unresolved) return;
    setUnknownQuoteId(unresolved.quoteId);
    setMessage('We could not confirm your order. Checking its status.');
    void reconcile(unresolved.quoteId);
  }, []);

  const normalizedInput = useMemo<CreateCheckoutQuoteInput | undefined>(() => {
    if (!cart || !options) return undefined;
    const validation = validateForm(contact, billing, shipping, shipDifferent, notes, options);
    if (Object.keys(validation).length > 0) return undefined;
    return {
      expectedCartRevision: cart.revision,
      contact: { email: contact.email.trim().toLowerCase(), phone: contact.phone.trim() },
      billingAddress: normalizeAddress(billing),
      shipToDifferentAddress: shipDifferent,
      shippingAddress: shipDifferent ? normalizeAddress(shipping) : null,
      paymentMethod: 'CASH_ON_DELIVERY',
      orderNotes: notes.trim() || null,
    };
  }, [billing, cart, contact, notes, options, shipDifferent, shipping]);
  const fingerprint = normalizedInput && checkoutIdentity ? JSON.stringify({ input: normalizedInput, checkoutIdentity }) : undefined;
  const quoteMatches = Boolean(quote && quote.status === 'READY' && quoteFingerprint === fingerprint
    && quoteIdentity === checkoutIdentity && quote.cartRevision === cart?.revision && Date.parse(quote.expiresAt) > Date.now());

  useEffect(() => {
    if (!normalizedInput || !fingerprint || !checkoutIdentity || unknownQuoteId || retryPlacement) return;
    const current = ++quoteSequence.current;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setQuoteLoading(true);
      setMessage(undefined);
      void createCheckoutQuote(normalizedInput, controller.signal)
        .then((next) => {
          if (current !== quoteSequence.current) return;
          setQuote(next);
          setQuoteFingerprint(fingerprint);
          setQuoteIdentity(checkoutIdentity);
          setErrors({});
        })
        .catch((caught: unknown) => {
          if (controller.signal.aborted || current !== quoteSequence.current) return;
          const mapped = asCheckoutError(caught);
          setMessage(mapped.message);
          if (mapped.errors) setErrors(mapped.errors);
        })
        .finally(() => {
          if (current === quoteSequence.current) setQuoteLoading(false);
        });
    }, 1000);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [checkoutIdentity, fingerprint, normalizedInput, retryPlacement, unknownQuoteId]);

  const submit = async () => {
    if (!options) return;
    const validation = validateForm(contact, billing, shipping, shipDifferent, notes, options);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      focusFirstError(validation);
      setMessage('Please correct the highlighted fields.');
      return;
    }
    if (!quoteMatches || !quote) return;
    await submitQuote(quote.quoteId);
  };

  const submitQuote = async (quoteId: string) => {
    if (placing) return;
    setPlacing(true);
    setRetryPlacement(false);
    setMessage(undefined);
    saveUnresolvedCheckout(quoteId);
    try {
      const result = await placeOrder(quoteId);
      clearUnresolvedCheckout(quoteId);
      await refreshCart();
      navigate(`/checkout/success/${encodeURIComponent(result.order.quoteId)}`);
    } catch (caught: unknown) {
      const mapped = asCheckoutError(caught);
      if (mapped.uncertainPlacement) {
        setUnknownQuoteId(quoteId);
        setMessage(mapped.message);
        await reconcile(quoteId);
      } else {
        clearUnresolvedCheckout(quoteId);
        setMessage(mapped.message);
        if (mapped.errors) setErrors(mapped.errors);
        if (mapped.code === 'UNAUTHENTICATED') {
          clearSession();
          setQuote(undefined); setQuoteFingerprint(undefined); setQuoteIdentity(undefined);
          navigate('/sign-in', { replace: true });
          return;
        }
        if (mapped.code === 'CHECKOUT_ACCOUNT_CHANGED') {
          setQuote(undefined); setQuoteFingerprint(undefined); setQuoteIdentity(undefined);
          void refreshCheckoutIdentity(setCheckoutIdentity);
        }
        if (mapped.code === 'QUOTE_EXPIRED' || mapped.code === 'QUOTE_CHANGED') {
          setQuote(undefined); setQuoteFingerprint(undefined); setQuoteIdentity(undefined);
        }
        if (['CART_CHANGED', 'CART_EMPTY', 'VARIANT_NOT_FOUND', 'QUANTITY_UNAVAILABLE'].includes(mapped.code ?? '')) {
          await refreshCart();
        }
      }
    } finally {
      setPlacing(false);
    }
  };

  async function reconcile(quoteId: string) {
    setUnknownQuoteId(quoteId);
    setRetryPlacement(false);
    try {
      const reviewed = await getCheckoutQuote(quoteId);
      if (reviewed.status === 'PLACED' && reviewed.order) {
        clearUnresolvedCheckout(quoteId);
        await refreshCart();
        navigate(`/checkout/success/${encodeURIComponent(quoteId)}`);
        return;
      }
      if (reviewed.status === 'READY') {
        setQuote(reviewed);
        setQuoteFingerprint(fingerprint);
        setQuoteIdentity(checkoutIdentity);
        setRetryPlacement(true);
        setMessage('Your order was not placed. You can retry using the same checkout quote.');
        return;
      }
      clearUnresolvedCheckout(quoteId);
      setUnknownQuoteId(undefined);
      setQuote(undefined);
      setQuoteFingerprint(undefined);
      setQuoteIdentity(undefined);
      setMessage('Your checkout quote has expired. Review a new quote before placing your order.');
    } catch (caught: unknown) {
      setMessage(asCheckoutError(caught).message);
    }
  }

  const invalidateQuote = () => {
    quoteSequence.current += 1;
    setQuote(undefined);
    setQuoteFingerprint(undefined);
    setQuoteIdentity(undefined);
    setErrors({});
    setMessage(undefined);
  };

  const useSavedBilling = (address: SavedAddress) => {
    if (placing || unknownQuoteId) return;
    invalidateQuote();
    setBilling(toCheckoutDraft(address));
    setContact({ email: address.email, phone: address.phone });
  };

  const useSavedShipping = (address: SavedAddress) => {
    if (placing || unknownQuoteId) return;
    invalidateQuote();
    setShipping(toCheckoutDraft(address));
    setShipDifferent(true);
  };

  const cartUnavailable = !cartLoading && (!cart || cart.items.length === 0);
  const cartIneligible = Boolean(cart && cart.items.length > 0 && !cart.eligibleForCheckout);
  const pendingSummary = !quoteMatches;
  const summaryItems = quoteMatches && quote ? quote.items : cart?.items ?? [];
  const subtotal = quoteMatches && quote ? quote.totals.subtotal : cart?.totals.subtotal;

  return <div className="font-public-sans">
    <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb">
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0">
        <Link to="/">⌂ Home</Link><span>›</span><Link to="/cart">Shopping Card</Link><span>›</span>
        <span className="text-[#2da5f3]">Checkout</span>
      </div>
    </nav>
    <main className="mx-auto min-h-[760px] max-w-[1320px] px-4 py-[72px] xl:px-0">
      {cartLoading && !cart ? <StatePanel text="Loading checkout…" /> : cartUnavailable
        ? <StatePanel text="Your cart is empty." link="/shop" action="Continue shopping" />
        : cartIneligible
          ? <StatePanel text="Some products are no longer eligible for checkout." link="/cart" action="Review cart" />
          : <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,872px)_minmax(360px,424px)]">
            <div className="space-y-8">
              <section aria-labelledby="billing-heading">
                <h1 id="billing-heading" className="mb-5 text-lg font-medium">Billing Information</h1>
                {savedAddresses?.billing.address && <SavedAddressAction
                  label="Use saved billing address" help="Replaces the current billing and contact fields."
                  disabled={placing || quoteLoading || Boolean(unknownQuoteId)} onClick={() => { const address = savedAddresses?.billing.address; if (address) useSavedBilling(address); }}
                />}
                {savedAddressMessage && <p className="mb-4 text-sm text-[#b42318]" role="status">{savedAddressMessage}</p>}
                <AddressFields prefix="billingAddress" value={billing} options={options} errors={errors} disabled={placing} onChange={setBilling}/>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <ContactField id="contact-email" label="Email Address" error={errors['contact.email']}>
                    <input id="contact-email" type="email" autoComplete="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} className={controlClass(errors['contact.email'])}/>
                  </ContactField>
                  <ContactField id="contact-phone" label="Phone Number" error={errors['contact.phone']}>
                    <input id="contact-phone" type="tel" autoComplete="tel" value={contact.phone} onChange={(event) => setContact({ ...contact, phone: event.target.value })} className={controlClass(errors['contact.phone'])}/>
                  </ContactField>
                </div>
                <label className="mt-5 flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={shipDifferent} onChange={(event) => setShipDifferent(event.target.checked)} className="size-5 accent-[#fa8232]"/>
                  Ship into different address
                </label>
                {savedAddresses?.shipping.address && <SavedAddressAction
                  label="Use saved shipping address" help="Replaces the current shipping address; checkout contact details stay unchanged."
                  disabled={placing || quoteLoading || Boolean(unknownQuoteId)} onClick={() => { const address = savedAddresses?.shipping.address; if (address) useSavedShipping(address); }}
                />}
              </section>
              {shipDifferent && <section aria-labelledby="shipping-heading"><AddressFields legend="Shipping Information" prefix="shippingAddress" value={shipping} options={options} errors={errors} disabled={placing} onChange={setShipping}/></section>}
              <section className="rounded border border-[#e4e7e9]" aria-labelledby="payment-heading">
                <h2 id="payment-heading" className="border-b border-[#e4e7e9] px-6 py-5 text-lg font-medium">Payment Option</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    ['CASH_ON_DELIVERY', 'Cash on Delivery'],
                    ['VENMO', 'Venmo'],
                    ['PAYPAL', 'Paypal'],
                    ['AMAZON_PAY', 'Amazon Pay'],
                    ['CARD', 'Debit/Credit Card'],
                  ].map(([code, label]) => {
                    const enabled = code === 'CASH_ON_DELIVERY';
                    return <label key={code} title={enabled ? undefined : 'Online payment is not available yet.'} className="flex min-h-28 flex-col items-center justify-center gap-3 border-b border-r border-[#e4e7e9] p-4 text-center text-sm">
                      <input type="radio" name="payment" checked={enabled} disabled={!enabled} readOnly className="size-5 accent-[#fa8232]"/>
                      <span className={enabled ? '' : 'text-[#929fa5]'}>{label}</span>
                    </label>;
                  })}
                </div>
                <p className="px-6 py-3 text-sm text-[#5f6c72]">Online payment is not available yet.</p>
              </section>
              <section aria-labelledby="notes-heading">
                <h2 id="notes-heading" className="mb-2 text-lg font-medium">Additional Information</h2>
                <label htmlFor="orderNotes" className="mb-2 block text-sm">Order Notes <span className="text-[#929fa5]">(Optional)</span></label>
                <textarea id="orderNotes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={5} placeholder="Notes about your order, e.g. special notes for delivery" className={`${controlClass(errors.orderNotes)} h-auto py-3`}/>
                {errors.orderNotes?.[0] && <p className="mt-1 text-xs text-[#b42318]">{errors.orderNotes[0]}</p>}
              </section>
            </div>
            <aside className="rounded border border-[#e4e7e9] bg-white p-6" aria-labelledby="summary-heading">
              <h2 id="summary-heading" className="mb-5 text-lg font-medium">Order Summary</h2>
              <div className="space-y-4">
                {summaryItems.map((item) => <div key={item.variantId} className="flex gap-3">
                  {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="size-16 rounded-sm object-contain"/> : <div className="flex size-16 shrink-0 items-center justify-center bg-[#f2f4f5] text-xs text-[#77878f]">No image</div>}
                  <div className="min-w-0 flex-1 text-sm"><p className="line-clamp-2">{item.name}</p><p className="mt-1"><span className="text-[#5f6c72]">{item.quantity} × </span><span className="text-[#2da5f3]">{formatAmount(item.unitPrice)}</span></p></div>
                </div>)}
              </div>
              <dl className="mt-6 space-y-3 border-t border-[#e4e7e9] pt-5 text-sm">
                <SummaryRow label="Sub-total" value={formatAmount(subtotal)} />
                <SummaryRow label="Shipping" value={quoteMatches && quote ? formatAmount(quote.totals.shipping) : options ? formatAmount(options.pricing.shipping) : '—'} />
                <SummaryRow label="Discount" value={quoteMatches && quote ? formatAmount(quote.totals.discount) : options ? formatAmount(options.pricing.discount) : '—'} />
                <SummaryRow label="Tax (experiment)" value={quoteMatches && quote ? formatAmount(quote.totals.tax) : options ? formatAmount(options.pricing.tax) : '—'} />
              </dl>
              <div className="my-5 border-t border-[#e4e7e9]"/>
              <p className="mb-4 rounded-sm bg-[#f2f4f5] px-3 py-2 text-sm text-[#475156]">{checkoutIdentity?.startsWith('account:') ? 'This order will be linked to your signed-in account.' : checkoutIdentity === 'guest' ? 'Guest order' : 'Resolving checkout identity…'}</p>
              <div className="flex items-center justify-between"><span>Total</span><strong className="text-lg">{pendingSummary ? quoteLoading ? 'Updating quote' : 'Pending quote' : formatAmount(quote?.totals.total ?? null)}</strong></div>
              {message && <div className="mt-4 text-sm text-[#b42318]" role="status">{message}</div>}
              {unknownQuoteId && !retryPlacement && <button type="button" disabled={placing} onClick={() => void reconcile(unknownQuoteId)} className="mt-4 h-11 w-full border-2 border-[#2da5f3] font-bold text-[#2da5f3] disabled:opacity-50">RETRY STATUS</button>}
              {unknownQuoteId && retryPlacement
                ? <button type="button" disabled={placing} onClick={() => void submitQuote(unknownQuoteId)} className="mt-5 h-14 w-full bg-[#fa8232] font-bold text-white disabled:opacity-50">{placing ? 'PLACING ORDER…' : 'RETRY PLACE ORDER　→'}</button>
                : <button type="button" disabled={!quoteMatches || placing || quoteLoading || optionsLoading || Boolean(unknownQuoteId)} onClick={() => void submit()} className="mt-5 h-14 w-full bg-[#fa8232] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{placing ? 'PLACING ORDER…' : 'PLACE ORDER　→'}</button>}
              {!quoteMatches && !unknownQuoteId && <p className="mt-3 text-sm text-[#5f6c72]">{normalizedInput ? 'Waiting for an up-to-date quote.' : 'Complete the form to receive a quote.'}</p>}
              {cartIneligible && <Link to="/cart" className="mt-4 inline-block text-sm font-semibold text-[#2da5f3]">Review cart</Link>}
            </aside>
          </div>}
    </main>
  </div>;
}

function validateForm(contact: { email: string; phone: string }, billing: AddressDraft, shipping: AddressDraft, shipDifferent: boolean, notes: string, options: CheckoutOptions): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  validateAddress('billingAddress', billing, options, result);
  if (shipDifferent) validateAddress('shippingAddress', shipping, options, result);
  const email = contact.email.trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) result['contact.email'] = ['Enter a valid email address.'];
  if (!/^\+[1-9]\d{7,14}$/.test(contact.phone.trim())) result['contact.phone'] = ['Enter a phone number beginning with + and 8–15 digits.'];
  if (codePoints(notes.trim()) > 500) result.orderNotes = ['Order notes must be 500 characters or fewer.'];
  return result;
}
function validateAddress(prefix: string, value: AddressDraft, options: CheckoutOptions, result: Record<string, string[]>) {
  for (const field of ['firstName', 'lastName'] as const) {
    const length = codePoints(value[field].trim());
    if (length < 1 || length > 100) result[`${prefix}.${field}`] = ['Enter between 1 and 100 characters.'];
  }
  if (value.company.trim() && codePoints(value.company.trim()) > 100) result[`${prefix}.company`] = ['Company must be 100 characters or fewer.'];
  const addressLength = codePoints(value.addressLine.trim());
  if (addressLength < 1 || addressLength > 200) result[`${prefix}.addressLine`] = ['Enter an address between 1 and 200 characters.'];
  const country = options.countries.find((item) => item.code === value.countryCode);
  const region = country?.regions.find((item) => item.code === value.regionCode);
  if (!country) result[`${prefix}.countryCode`] = ['Select a supported country.'];
  if (!region) result[`${prefix}.regionCode`] = ['Select a supported region.'];
  if (!region?.cities.some((item) => item.code === value.cityCode)) result[`${prefix}.cityCode`] = ['Select a supported city.'];
  if (!/^\d{5}$/.test(value.postalCode.trim())) result[`${prefix}.postalCode`] = ['Enter a five-digit ZIP code.'];
}
function normalizeAddress(value: AddressDraft): CheckoutAddress {
  return {
    firstName: value.firstName.trim(),
    lastName: value.lastName.trim(),
    company: value.company.trim() || null,
    addressLine: value.addressLine.trim(),
    countryCode: value.countryCode,
    regionCode: value.regionCode,
    cityCode: value.cityCode,
    postalCode: value.postalCode.trim(),
  };
}
function toCheckoutDraft(value: SavedAddress): AddressDraft { return { firstName: value.firstName, lastName: value.lastName, company: value.company ?? '', addressLine: value.addressLine, countryCode: value.countryCode, regionCode: value.regionCode, cityCode: value.cityCode, postalCode: value.postalCode }; }
function focusFirstError(errors: Record<string, string[]>) {
  const first = Object.keys(errors)[0]?.replace('.', '-');
  if (first) document.getElementById(first)?.focus();
}
function ContactField({ id, label, error, children }: { readonly id: string; readonly label: string; readonly error?: string[]; readonly children: React.ReactNode }) {
  return <div><label htmlFor={id} className="mb-2 block text-sm">{label}</label>{children}{error?.[0] && <p className="mt-1 text-xs text-[#b42318]">{error[0]}</p>}</div>;
}
function SummaryRow({ label, value }: { readonly label: string; readonly value: string }) {
  return <div className="flex justify-between gap-4"><dt className="text-[#5f6c72]">{label}</dt><dd className="font-medium">{value}</dd></div>;
}
function StatePanel({ text, link, action }: { readonly text: string; readonly link?: string; readonly action?: string }) {
  return <div className="rounded border border-[#e4e7e9] p-12 text-center" role="status"><p className="text-lg">{text}</p>{link && action && <Link to={link} className="mt-6 inline-flex h-12 items-center bg-[#fa8232] px-6 text-sm font-bold text-white">{action}</Link>}</div>;
}
function SavedAddressAction({ label, help, disabled, onClick }: { readonly label: string; readonly help: string; readonly disabled: boolean; readonly onClick: () => void }) {
  return <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#e4e7e9] bg-[#f7f8f9] p-3"><div><p className="text-sm font-medium">{label}</p><p className="text-xs text-[#5f6c72]">{help}</p></div><button type="button" disabled={disabled} onClick={onClick} className="rounded-sm border border-[#fa8232] px-4 py-2 text-xs font-bold uppercase text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-50">Use address</button></div>;
}
function controlClass(error?: string[]): string {
  return `h-11 w-full rounded-sm border bg-white px-3 text-sm outline-none ${error ? 'border-[#b42318]' : 'border-[#e4e7e9]'} focus:border-[#fa8232]`;
}
function formatAmount(value: number | null | undefined): string { return value == null ? '—' : money.format(value / 100); }
function codePoints(value: string): number { return Array.from(value).length; }
function asCheckoutError(value: unknown): CheckoutUiError {
  return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value
    ? value as CheckoutUiError
    : { kind: 'shape', message: 'Unable to load checkout information. Please try again.' };
}

async function refreshCheckoutIdentity(setIdentity: (value: string | undefined) => void): Promise<void> {
  try {
    const session = await getCurrentSession();
    setIdentity(`account:${session.data.user.id}`);
  } catch (error: unknown) {
    const mapped = toUiApiError(error);
    setIdentity(mapped.statusCode === 401 ? 'guest' : undefined);
  }
}
