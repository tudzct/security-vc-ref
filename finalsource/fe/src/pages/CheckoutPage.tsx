import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { checkoutErrorMessage, createCheckoutQuote, getCheckout, getCheckoutOptions, placeCheckoutOrder, type CheckoutAddress, type CheckoutOptions, type CheckoutQuote, type QuoteInput } from '../api/checkout';
import { savedAddressApi, savedAddressError, type SavedAddress, type SavedAddresses } from '../api/saved-address';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';
import './checkout.css';

const PENDING_QUOTE_KEY = 'clicon_pending_checkout_quote';

const emptyAddress: CheckoutAddress = {
  firstName: '', lastName: '', company: null, addressLine: '', countryCode: '', regionCode: '', cityCode: '', postalCode: '',
};

interface CheckoutFormState {
  contact: { email: string; phone: string };
  billingAddress: CheckoutAddress;
  shipToDifferentAddress: boolean;
  shippingAddress: CheckoutAddress;
  orderNotes: string;
}

const initialForm: CheckoutFormState = {
  contact: { email: '', phone: '' }, billingAddress: { ...emptyAddress },
  shipToDifferentAddress: false, shippingAddress: { ...emptyAddress }, orderNotes: '',
};

function formatPrice(cents: number | null): string {
  if (cents === null) return 'Pending quote';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function addressIsComplete(address: CheckoutAddress): boolean {
  return Boolean(address.firstName.trim() && address.lastName.trim() && address.addressLine.trim() &&
    address.countryCode && address.regionCode && address.cityCode && /^\d{5}$/.test(address.postalCode));
}

function formIsComplete(form: CheckoutFormState): boolean {
  const validAddress = (address: CheckoutAddress) => address.firstName.trim().length <= 100 && address.lastName.trim().length <= 100 &&
    address.addressLine.trim().length <= 200 && (address.company?.trim().length ?? 0) <= 100;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact.email.trim()) && form.contact.email.trim().length <= 254 &&
    /^\+[1-9]\d{7,14}$/.test(form.contact.phone.trim()) && addressIsComplete(form.billingAddress) &&
    validAddress(form.billingAddress) && [...form.orderNotes.trim()].length <= 500 &&
    (!form.shipToDifferentAddress || (addressIsComplete(form.shippingAddress) && validAddress(form.shippingAddress)));
}

function inputFor(form: CheckoutFormState, revision: number): QuoteInput {
  const normalizeAddress = (address: CheckoutAddress): CheckoutAddress => ({
    ...address,
    firstName: address.firstName.trim(), lastName: address.lastName.trim(),
    company: address.company?.trim() || null, addressLine: address.addressLine.trim(),
  });
  return {
    expectedCartRevision: revision,
    contact: { email: form.contact.email.trim().toLowerCase(), phone: form.contact.phone.trim() },
    billingAddress: normalizeAddress(form.billingAddress),
    shipToDifferentAddress: form.shipToDifferentAddress,
    shippingAddress: form.shipToDifferentAddress ? normalizeAddress(form.shippingAddress) : null,
    paymentMethod: 'CASH_ON_DELIVERY', orderNotes: form.orderNotes.trim() || null,
  };
}

function optionLabel(item: Pick<CheckoutQuote['items'][number], 'options'>): string {
  return Object.entries(item.options).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    .map(([key, value]) => `${key}: ${value}`).join(' · ');
}

function apiFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error)) return {};
  const body: unknown = error.response?.data;
  if (typeof body !== 'object' || body === null || !('errors' in body) || typeof body.errors !== 'object' || body.errors === null) return {};
  return Object.fromEntries(Object.entries(body.errors as Record<string, unknown>)
    .filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].every((value) => typeof value === 'string'))
    .map(([key, messages]) => [key, messages[0] ?? 'Please correct this field.']));
}

function AddressFields({
  prefix, title, address, options, errors, onChange, showIdentity = true, disabled = false,
}: {
  prefix: 'billingAddress' | 'shippingAddress';
  title?: string;
  address: CheckoutAddress;
  options: CheckoutOptions | null;
  errors: Record<string, string>;
  onChange: (key: keyof CheckoutAddress, value: string | null) => void;
  showIdentity?: boolean;
  disabled?: boolean;
}) {
  const regions = options?.countries.find((country) => country.code === address.countryCode)?.regions ?? [];
  const cities = regions.find((region) => region.code === address.regionCode)?.cities ?? [];
  const error = (key: keyof CheckoutAddress) => errors[`${prefix}.${key}`];
  const field = (key: keyof CheckoutAddress, label: string, placeholder = '', type = 'text', required = true) => (
    <label className={`checkout-field${key === 'addressLine' ? ' checkout-address-line' : ''}`} key={key}>
      <span>{label}{!required && <em> (Optional)</em>}</span>
      <input type={type} value={String(address[key] ?? '')} placeholder={placeholder} required={required} disabled={disabled}
        maxLength={key === 'firstName' || key === 'lastName' || key === 'company' ? 100 : key === 'addressLine' ? 200 : undefined}
        aria-invalid={Boolean(error(key))} onChange={(event) => onChange(key, event.target.value)} />
      {error(key) && <small className="checkout-field-error">{error(key)}</small>}
    </label>
  );
  return (
    <section className="checkout-address-section">
      {title && <h3>{title}</h3>}
      <div className="checkout-form-grid">
        {showIdentity && field('firstName', 'First name', 'First name')}
        {showIdentity && field('lastName', 'Last name', 'Last name')}
        {showIdentity && field('company', 'Company Name', '', 'text', false)}
        {field('addressLine', 'Address', 'Street address')}
        <label className="checkout-field"><span>Country</span><select value={address.countryCode} disabled={disabled} aria-invalid={Boolean(error('countryCode'))}
          onChange={(event) => { onChange('countryCode', event.target.value); onChange('regionCode', ''); onChange('cityCode', ''); }}>
          <option value="">Select…</option>{(options?.countries ?? []).map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>{error('countryCode') && <small className="checkout-field-error">{error('countryCode')}</small>}</label>
        <label className="checkout-field"><span>Region/State</span><select value={address.regionCode} disabled={disabled || !address.countryCode} aria-invalid={Boolean(error('regionCode'))}
          onChange={(event) => { onChange('regionCode', event.target.value); onChange('cityCode', ''); }}>
          <option value="">Select…</option>{regions.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>{error('regionCode') && <small className="checkout-field-error">{error('regionCode')}</small>}</label>
        <label className="checkout-field"><span>City</span><select value={address.cityCode} disabled={disabled || !address.regionCode} aria-invalid={Boolean(error('cityCode'))}
          onChange={(event) => onChange('cityCode', event.target.value)}>
          <option value="">Select…</option>{cities.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>{error('cityCode') && <small className="checkout-field-error">{error('cityCode')}</small>}</label>
        {field('postalCode', 'Zip Code', '94105')}
      </div>
    </section>
  );
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { auth, clearAuth } = useAuth();
  const { cart, status: cartStatus, errorMessage: cartError, refreshCart } = useCart();
  const [options, setOptions] = useState<CheckoutOptions | null>(null);
  const [form, setForm] = useState<CheckoutFormState>(initialForm);
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [quoteSignature, setQuoteSignature] = useState<string | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [quoteGeneration, setQuoteGeneration] = useState(0);
  const [pendingReady, setPendingReady] = useState(false);
  const [pendingResolution, setPendingResolution] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddresses | null>(null);
  const [savedAddressLoading, setSavedAddressLoading] = useState(false);
  const [savedAddressErrorText, setSavedAddressErrorText] = useState('');
  const requestVersion = useRef(0);
  const pendingQuoteId = useRef<string | null>(null);

  const formSignature = useMemo(() => JSON.stringify({ form, revision: cart?.revision }), [form, cart?.revision]);
  const cartEligible = Boolean(cart?.eligibleForCheckout && cart.items.length > 0);
  const formComplete = formIsComplete(form);
  const editingDisabled = Boolean(pendingQuoteId.current || pendingResolution);
  const currentQuote = quote && quoteSignature === formSignature ? quote : null;
  const canPlace = Boolean((pendingReady && quote?.status === 'READY') || (currentQuote?.status === 'READY' && cartEligible)) && !placing;
  const savedAddressActionsDisabled = Boolean(placing || pendingQuoteId.current || pendingResolution || savedAddressLoading);

  useEffect(() => {
    const controller = new AbortController();
    void getCheckoutOptions(controller.signal).then(setOptions).catch((error: unknown) => {
      if (!controller.signal.aborted) setOptionsError(checkoutErrorMessage(error));
    });
    return () => controller.abort();
  }, []);

  const loadSavedAddresses = useCallback(async (): Promise<void> => {
    if (!auth) { setSavedAddresses(null); setSavedAddressErrorText(''); return; }
    setSavedAddressLoading(true);
    try {
      const response = await savedAddressApi.get();
      setSavedAddresses(response.data);
      setSavedAddressErrorText('');
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        clearAuth();
        setSavedAddresses(null);
        setSavedAddressErrorText('You must sign in to continue.');
      } else setSavedAddressErrorText(savedAddressError(error));
    } finally { setSavedAddressLoading(false); }
  }, [auth, clearAuth]);

  useEffect(() => { void loadSavedAddresses(); }, [loadSavedAddresses]);

  useEffect(() => {
    void refreshCart().catch(() => undefined);
  }, [refreshCart]);

  useEffect(() => {
    const stored = sessionStorage.getItem(PENDING_QUOTE_KEY);
    if (!stored) return;
    pendingQuoteId.current = stored;
    setPendingResolution(true);
    const controller = new AbortController();
    void getCheckout(stored, controller.signal).then((existing) => {
      if (controller.signal.aborted) return;
      setQuote(existing);
      setQuoteSignature('pending');
      if (existing.status === 'PLACED') {
        sessionStorage.removeItem(PENDING_QUOTE_KEY);
        navigate(`/checkout/success/${encodeURIComponent(stored)}`, { replace: true });
      } else if (existing.status === 'READY') {
        setPendingReady(true);
        setNotice('Your earlier placement is still unresolved. Retry only with this original quote.');
      } else {
        sessionStorage.removeItem(PENDING_QUOTE_KEY);
        pendingQuoteId.current = null;
        setNotice('Your earlier quote expired without an order. Complete checkout to request a new quote.');
      }
      setPendingResolution(false);
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setNotice(checkoutErrorMessage(error));
        setPendingResolution(false);
      }
    });
    return () => controller.abort();
  }, [navigate]);

  useEffect(() => {
    if (!cart || !cartEligible || !formComplete || !options || pendingQuoteId.current || pendingResolution) return;
    const version = ++requestVersion.current;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setQuoteLoading(true);
      setQuote(null);
      setQuoteSignature(null);
      void createCheckoutQuote(inputFor(form, cart.revision), controller.signal).then((nextQuote) => {
        if (!controller.signal.aborted && version === requestVersion.current) {
          setQuote(nextQuote);
          setQuoteSignature(formSignature);
          setNotice(null);
        }
      }).catch((error: unknown) => {
        if (!controller.signal.aborted && version === requestVersion.current) {
          setNotice(checkoutErrorMessage(error));
          setErrors(apiFieldErrors(error));
        }
      }).finally(() => {
        if (!controller.signal.aborted && version === requestVersion.current) setQuoteLoading(false);
      });
    }, 1000);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [cart, cartEligible, form, formComplete, formSignature, options, pendingResolution, quoteGeneration]);

  const updateAddress = useCallback((field: 'billingAddress' | 'shippingAddress', key: keyof CheckoutAddress, value: string | null) => {
    setForm((current) => ({ ...current, [field]: { ...current[field], [key]: value } }));
    setErrors((current) => { const next = { ...current }; delete next[`${field}.${key}`]; return next; });
    setQuote(null);
    setQuoteSignature(null);
  }, []);

  function updateContact(key: 'email' | 'phone', value: string): void {
    setForm((current) => ({ ...current, contact: { ...current.contact, [key]: value } }));
    setErrors((current) => { const next = { ...current }; delete next[`contact.${key}`]; return next; });
    setQuote(null);
    setQuoteSignature(null);
  }

  function onAddressFieldChange(field: 'billingAddress' | 'shippingAddress', key: keyof CheckoutAddress, value: string | null): void {
    updateAddress(field, key, value);
  }

  function updateNotes(event: ChangeEvent<HTMLTextAreaElement>): void {
    setForm((current) => ({ ...current, orderNotes: event.target.value }));
    setQuote(null);
    setQuoteSignature(null);
  }

  function copySavedAddress(type: 'billing' | 'shipping', saved: SavedAddress): void {
    if (savedAddressActionsDisabled) return;
    const address: CheckoutAddress = { firstName: saved.firstName, lastName: saved.lastName, company: saved.company, addressLine: saved.addressLine, countryCode: saved.countryCode, regionCode: saved.regionCode, cityCode: saved.cityCode, postalCode: saved.postalCode };
    setForm((current) => type === 'billing'
      ? { ...current, billingAddress: address, contact: { email: saved.email, phone: saved.phone } }
      : { ...current, shippingAddress: address, shipToDifferentAddress: true });
    setErrors({}); setQuote(null); setQuoteSignature(null); setQuoteGeneration((current) => current + 1); setNotice(null);
  }

  async function reconcilePlacement(quoteId: string): Promise<void> {
    try {
      const resolved = await getCheckout(quoteId);
      setQuote(resolved);
      setQuoteSignature(resolved.status === 'READY' ? 'pending' : null);
      if (resolved.status === 'PLACED') {
        sessionStorage.removeItem(PENDING_QUOTE_KEY);
        pendingQuoteId.current = null;
        await refreshCart().catch(() => undefined);
        navigate(`/checkout/success/${encodeURIComponent(quoteId)}`);
      } else if (resolved.status === 'READY') {
        setPendingReady(true);
        setNotice('Your order is still unconfirmed. You can retry the same quote deliberately.');
      } else {
        sessionStorage.removeItem(PENDING_QUOTE_KEY);
        pendingQuoteId.current = null;
        setPendingReady(false);
        setNotice('Your quote expired without an order. Review a new quote before placing an order.');
      }
    } catch (error: unknown) {
      setNotice('We could not confirm your order. Checking its status. ' + checkoutErrorMessage(error));
      setPendingResolution(false);
    }
  }

  async function submitOrder(): Promise<void> {
    if (!canPlace || !quote) return;
    const quoteId = pendingReady ? quote.quoteId : currentQuote?.quoteId;
    if (!quoteId) return;
    setPlacing(true);
    setNotice(null);
    sessionStorage.setItem(PENDING_QUOTE_KEY, quoteId);
    pendingQuoteId.current = quoteId;
    try {
      await placeCheckoutOrder(quoteId);
      sessionStorage.removeItem(PENDING_QUOTE_KEY);
      pendingQuoteId.current = null;
      setPendingReady(false);
      await refreshCart().catch(() => undefined);
      navigate(`/checkout/success/${encodeURIComponent(quoteId)}`);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response && error.response.status < 500) {
        sessionStorage.removeItem(PENDING_QUOTE_KEY);
        pendingQuoteId.current = null;
        setPendingReady(false);
        setNotice(checkoutErrorMessage(error));
        if (axios.isAxiosError(error) && error.response.status === 409) {
          setQuote(null);
          setQuoteSignature(null);
          setQuoteGeneration((current) => current + 1);
        }
        if (axios.isAxiosError(error) && error.response.status === 409 && error.response.data &&
          typeof error.response.data === 'object' && 'code' in error.response.data && error.response.data.code === 'CART_CHANGED') {
          await refreshCart().catch(() => undefined);
        }
      } else {
        setNotice('We could not confirm your order. Checking its status.');
        await reconcilePlacement(quoteId);
      }
    } finally {
      setPlacing(false);
    }
  }

  if (cartStatus === 'loading' || pendingResolution) return <main className="checkout-state" aria-live="polite"><span className="checkout-spinner" />Loading checkout information…</main>;
  if (cartStatus === 'error') return <main className="checkout-state" role="alert"><h1>Unable to load checkout information.</h1><p>{cartError}</p><button type="button" onClick={() => void refreshCart().catch(() => undefined)}>Retry</button><Link to="/shop">Return to shop</Link></main>;
  if (!cartEligible && cart && cart.items.length > 0) return <main className="checkout-state"><h1>Review your cart before checkout.</h1><p>One or more items are unavailable or exceed current stock.</p><Link className="checkout-primary" to="/cart">Review cart</Link></main>;
  if (!cart || !cartEligible) return <main className="checkout-state"><h1>Your cart is empty.</h1><p>Add eligible products before checkout.</p><Link className="checkout-primary" to="/shop">SHOP PRODUCTS</Link></main>;

  return (
    <main className="checkout-page">
      <nav className="checkout-breadcrumb" aria-label="Breadcrumb"><div className="site-width"><Link to="/">Home</Link><span>›</span><Link to="/cart">Shopping Card</Link><span>›</span><strong>Checkout</strong></div></nav>
      <div className="site-width checkout-layout">
        <section className="checkout-main-column">
          <h1 className="checkout-section-heading">Billing Information</h1>
          {notice && <div className="checkout-notice" role="status">{notice}{pendingQuoteId.current && <button type="button" onClick={() => {
            const id = pendingQuoteId.current;
            if (!id) return;
            setPendingResolution(true);
            void reconcilePlacement(id).finally(() => setPendingResolution(false));
          }}>Retry status</button>}</div>}
          {optionsError && <div className="checkout-error" role="alert">{optionsError}<button type="button" onClick={() => { setOptionsError(null); void getCheckoutOptions().then(setOptions).catch((error: unknown) => setOptionsError(checkoutErrorMessage(error))); }}>Retry</button></div>}
          {savedAddressErrorText && <div className="checkout-error" role="alert"><p>{savedAddressErrorText}</p><button type="button" onClick={() => void loadSavedAddresses()}>Retry saved addresses</button></div>}
          {savedAddresses?.billing.address && <div className="saved-checkout-action"><button type="button" disabled={savedAddressActionsDisabled} onClick={() => copySavedAddress('billing', savedAddresses.billing.address as SavedAddress)}>Use saved billing address</button><span>Replaces the current billing and contact fields.</span></div>}
          <div className="checkout-form-grid checkout-contact-grid">
            <label className="checkout-field checkout-name-label"><span>User name</span><span className="checkout-name-pair">
              <input aria-label="First name" placeholder="First name" value={form.billingAddress.firstName} disabled={editingDisabled} onChange={(event) => updateAddress('billingAddress', 'firstName', event.target.value)} />
              <input aria-label="Last name" placeholder="Last name" value={form.billingAddress.lastName} disabled={editingDisabled} onChange={(event) => updateAddress('billingAddress', 'lastName', event.target.value)} />
            </span></label>
            <label className="checkout-field"><span>Company Name <em>(Optional)</em></span><input value={form.billingAddress.company ?? ''} disabled={editingDisabled} maxLength={100} onChange={(event) => updateAddress('billingAddress', 'company', event.target.value)} /></label>
            <div className="checkout-hidden-label" />
          </div>
          <AddressFields prefix="billingAddress" address={form.billingAddress} options={options} errors={errors} showIdentity={false} disabled={editingDisabled}
            onChange={(key, value) => onAddressFieldChange('billingAddress', key, value)} />
          <div className="checkout-form-grid checkout-contact-grid">
            <label className="checkout-field"><span>Email</span><input type="email" value={form.contact.email} disabled={editingDisabled} maxLength={254} aria-invalid={Boolean(errors['contact.email'])} onChange={(event) => updateContact('email', event.target.value)} />{errors['contact.email'] && <small className="checkout-field-error">{errors['contact.email']}</small>}</label>
            <label className="checkout-field"><span>Phone Number</span><input type="tel" value={form.contact.phone} disabled={editingDisabled} aria-invalid={Boolean(errors['contact.phone'])} onChange={(event) => updateContact('phone', event.target.value)} />{errors['contact.phone'] && <small className="checkout-field-error">{errors['contact.phone']}</small>}</label>
          </div>
          <label className="checkout-toggle"><input type="checkbox" checked={form.shipToDifferentAddress} disabled={editingDisabled} onChange={(event) => {
            setForm((current) => ({ ...current, shipToDifferentAddress: event.target.checked, shippingAddress: event.target.checked ? current.shippingAddress : { ...emptyAddress } }));
            setQuote(null); setQuoteSignature(null);
          }} /><span>Ship into different address</span></label>
          {form.shipToDifferentAddress && <AddressFields prefix="shippingAddress" title="Delivery Information" address={form.shippingAddress} options={options} errors={errors} disabled={editingDisabled}
            onChange={(key, value) => onAddressFieldChange('shippingAddress', key, value)} />}
          {savedAddresses?.shipping.address && <div className="saved-checkout-action"><button type="button" disabled={savedAddressActionsDisabled} onClick={() => copySavedAddress('shipping', savedAddresses.shipping.address as SavedAddress)}>Use saved shipping address</button><span>Replaces the current shipping address; checkout contact details stay unchanged.</span></div>}

          <section className="checkout-payment-card" aria-labelledby="checkout-payment-heading">
            <h2 id="checkout-payment-heading">Payment Option</h2>
            <div className="checkout-payment-options">
              <label className="checkout-payment-option selected"><span className="checkout-payment-symbol cod-symbol">$</span><span>Cash on Delivery</span><input type="radio" name="payment" checked readOnly aria-label="Cash on Delivery" /></label>
              {['Venmo', 'Paypal', 'Amazon Pay', 'Debit/Credit Card'].map((label, index) => <div className="checkout-payment-option disabled" key={label} aria-disabled="true">
                <span className={`checkout-payment-symbol payment-symbol-${index}`}>{['V', 'P', 'a', '▤'][index]}</span><span>{label}</span><input type="radio" disabled aria-label={`${label}. Online payment is not available yet.`} />
                <small>Online payment is not available yet.</small>
              </div>)}
            </div>
          </section>
          <section className="checkout-additional"><h2>Additional Information</h2><label className="checkout-field"><span>Order Notes <em>(Optional)</em></span>
            <textarea rows={5} maxLength={500} disabled={editingDisabled} placeholder="Notes about your order, e.g. special notes for delivery" value={form.orderNotes} onChange={updateNotes} />
          </label></section>
        </section>

        <aside className="checkout-summary-card" aria-labelledby="checkout-summary-heading">
          <h2 id="checkout-summary-heading">Order Summary</h2>
          <div className="checkout-summary-items">
          {((pendingReady ? quote : currentQuote)?.items ?? cart.items).map((item) => (
              <div className="checkout-summary-item" key={item.variantId}>
                <img src={item.imageUrl || '/product-placeholder.svg'} alt="" onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} />
                <div><strong>{item.name}</strong>{optionLabel(item) && <small>{optionLabel(item)}</small>}<span>{item.quantity} × {formatPrice(item.unitPrice)}</span></div>
              </div>
            ))}
          </div>
          <dl className="checkout-totals">
            <div><dt>Sub-total</dt><dd>{(pendingReady ? quote : currentQuote) ? formatPrice((pendingReady ? quote : currentQuote)?.totals.subtotal ?? null) : formatPrice(cart.totals.subtotal)}</dd></div>
            <div><dt>Shipping</dt><dd>{(pendingReady ? quote : currentQuote) ? formatPrice((pendingReady ? quote : currentQuote)?.totals.shipping ?? null) : 'Pending quote'}</dd></div>
            <div><dt>Discount</dt><dd>{(pendingReady ? quote : currentQuote) ? formatPrice((pendingReady ? quote : currentQuote)?.totals.discount ?? null) : 'Pending quote'}</dd></div>
            <div><dt>Tax (experiment)</dt><dd>{(pendingReady ? quote : currentQuote) ? formatPrice((pendingReady ? quote : currentQuote)?.totals.tax ?? null) : 'Pending quote'}</dd></div>
          </dl>
          <div className="checkout-total"><span>{(pendingReady ? quote : currentQuote) ? 'Total' : 'Pending quote'}</span><strong>{(pendingReady ? quote : currentQuote) ? `${formatPrice((pendingReady ? quote : currentQuote)?.totals.total ?? null)} USD` : 'Pending quote'}</strong></div>
          {quoteLoading && <p className="checkout-quote-status" role="status"><span className="checkout-spinner" />Updating quote…</p>}
          {!quoteLoading && !currentQuote && !pendingReady && <p className="checkout-quote-status">{formComplete ? 'Quote required' : 'Complete the form to request a quote.'}</p>}
          <button className="checkout-primary checkout-place-button" type="button" disabled={!canPlace} onClick={() => void submitOrder()}>
            {placing ? 'PLACING ORDER…' : pendingReady ? 'RETRY PLACE ORDER' : 'PLACE ORDER'} <span aria-hidden="true">→</span>
          </button>
          <p className="checkout-payment-note">Cash on Delivery orders remain unpaid until delivery.</p>
        </aside>
      </div>
    </main>
  );
}
