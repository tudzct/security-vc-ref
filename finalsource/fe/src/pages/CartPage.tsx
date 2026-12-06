import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { updateCart, type CartLine, type CartLineInput, type CartState } from '../api/cart';
import { useCart } from '../context/useCart';
import cartRemoveIcon from '../assets/clicon/cart/remove.svg';
import cartMinusIcon from '../assets/clicon/cart/minus.svg';
import cartPlusIcon from '../assets/clicon/cart/plus.svg';
import cartReturnIcon from '../assets/clicon/cart/return.svg';
import cartArrowIcon from '../assets/clicon/cart/arrow-right.svg';
import './cart.css';

const UNCERTAIN_MESSAGE = 'We could not confirm the cart change. Reload your cart before trying again.';

function formatPrice(cents: number | null): string {
  if (cents === null) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(cents / 100);
}

function linesFromCart(cart: CartState): CartLineInput[] {
  return cart.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity }));
}

function sameDraft(left: CartLineInput[] | null, cart: CartState | null): boolean {
  if (!left || !cart || left.length !== cart.items.length) return false;
  return left.every((line, index) => line.variantId === cart.items[index]?.variantId && line.quantity === cart.items[index]?.quantity);
}

function hasKnownPriceChanged(previous: CartState | null, next: CartState): boolean {
  if (!previous) return false;
  const nextByVariant = new Map(next.items.map((item) => [item.variantId, item]));
  return previous.items.some((item) => {
    const current = nextByVariant.get(item.variantId);
    return item.unitPrice !== null && current?.unitPrice !== null && current?.unitPrice !== undefined && item.unitPrice !== current.unitPrice;
  });
}

function apiMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return 'Unable to complete your request. Please try again later.';
}

function optionSummary(item: CartLine): string {
  return Object.entries(item.options)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    .map(([key, value]) => key.charAt(0).toUpperCase() + key.slice(1) + ': ' + value)
    .join(' · ');
}

function statusLabel(item: CartLine): string {
  if (item.status === 'OUT_OF_STOCK') return 'OUT OF STOCK';
  if (item.status === 'QUANTITY_EXCEEDED') return 'QUANTITY EXCEEDED';
  if (item.status === 'UNAVAILABLE') return 'UNAVAILABLE';
  return '';
}

export function CartPage() {
  const { cart, status, errorMessage, mutationBlocked, refreshCart, setCart, setMutationBlocked } = useCart();
  const [snapshot, setSnapshot] = useState<CartState | null>(null);
  const [draft, setDraft] = useState<CartLineInput[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const cartPageLoaded = useRef(false);
  const displayedSnapshot = useRef<CartState | null>(null);
  const dirty = useMemo(() => draft !== null && snapshot !== null && !sameDraft(draft, snapshot), [draft, snapshot]);
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;

  useEffect(() => {
    if (cart && !dirtyRef.current) {
      if (hasKnownPriceChanged(displayedSnapshot.current, cart)) setNotice('Some prices have changed. Review your cart.');
      setSnapshot(cart);
      setDraft(linesFromCart(cart));
      displayedSnapshot.current = cart;
    }
  }, [cart]);

  useEffect(() => {
    if (!cartPageLoaded.current && status !== 'loading') {
      cartPageLoaded.current = true;
      if (status === 'ready') void refreshCart().catch(() => undefined);
    }
  }, [status, refreshCart]);

  const draftById = useMemo(() => new Map((draft ?? []).map((item) => [item.variantId, item])), [draft]);
  const visibleItems = (snapshot?.items ?? []).filter((item) => draftById.has(item.variantId));
  const draftValid = (draft ?? []).every((item) => Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99);
  const canSave = dirty && draftValid && !saving && !mutationBlocked && snapshot !== null;
  const provisionalSubtotal = visibleItems.some((item) => item.lineTotal === null)
    ? null
    : visibleItems.reduce((sum, item) => sum + (item.unitPrice ?? 0) * (draftById.get(item.variantId)?.quantity ?? item.quantity), 0);

  async function reloadCart(): Promise<void> {
    try {
      const current = await refreshCart();
      const changed = hasKnownPriceChanged(snapshot, current);
      setSnapshot(current);
      setDraft(linesFromCart(current));
      displayedSnapshot.current = current;
      setNotice(changed ? 'Some prices have changed. Review your cart.' : null);
      setMutationBlocked(false);
    } catch (error: unknown) {
      setNotice(apiMessage(error));
    }
  }

  function setQuantity(variantId: string, quantity: number): void {
    setDraft((current) => current?.map((line) => line.variantId === variantId ? { ...line, quantity } : line) ?? null);
  }

  function removeLine(variantId: string): void {
    setDraft((current) => current?.filter((line) => line.variantId !== variantId) ?? null);
  }

  async function saveChanges(): Promise<void> {
    if (!snapshot || !draft || !canSave) return;
    setSaving(true);
    setNotice(null);
    try {
      const updated = await updateCart({ expectedRevision: snapshot.revision, items: draft });
      const changed = hasKnownPriceChanged(snapshot, updated);
      setCart(updated);
      setSnapshot(updated);
      setDraft(linesFromCart(updated));
      displayedSnapshot.current = updated;
      setNotice(changed ? 'Some prices have changed. Review your cart.' : 'Cart updated.');
    } catch (error: unknown) {
      const message = apiMessage(error);
      if (axios.isAxiosError(error) && error.response?.status === 409 && message === 'Your cart changed. Review it before trying again.') {
        try {
          const latest = await refreshCart();
          setSnapshot(latest);
          setDraft(linesFromCart(latest));
          displayedSnapshot.current = latest;
        } catch {
          setMutationBlocked(true);
        }
      } else if (!axios.isAxiosError(error) || !error.response) {
        setMutationBlocked(true);
        setNotice(UNCERTAIN_MESSAGE);
        setSaving(false);
        return;
      }
      setNotice(message);
    } finally {
      setSaving(false);
    }
  }

  if (status === 'loading' && !snapshot) {
    return <main className="cart-state site-width" aria-live="polite"><span className="cart-spinner" />Loading your cart…</main>;
  }

  if (!snapshot && status === 'error') {
    return <main className="cart-state site-width" role="alert"><h1>Unable to load your cart.</h1><p>{errorMessage}</p><button type="button" onClick={() => void reloadCart()}>Retry</button><Link to="/shop">Return to shop</Link></main>;
  }
  if (!snapshot) return <main className="cart-state site-width" aria-live="polite"><span className="cart-spinner" />Loading your cart…</main>;

  return (
    <main className="cart-page">
      <nav className="cart-breadcrumb" aria-label="Breadcrumb"><div className="site-width"><Link to="/">Home</Link><span>›</span><Link to="/shop">Shop</Link><span>›</span><strong>Shopping Cart</strong></div></nav>
      <div className="site-width cart-layout">
        <section className="cart-table-card" aria-labelledby="cart-heading">
          <h1 id="cart-heading">Shopping Card</h1>
          {notice && <div className="cart-notice" role="status">{notice}</div>}
          {dirty && <p className="cart-unsaved" role="status">Unsaved cart changes. Navigating away or reloading discards these edits.</p>}
          {mutationBlocked && <div className="cart-notice" role="alert">{UNCERTAIN_MESSAGE}<button type="button" onClick={() => void reloadCart()}>Reload cart</button></div>}
          {snapshot.items.length === 0 ? (
            <div className="cart-empty"><p>Your cart is empty.</p><Link className="cart-outline-button" to="/shop"><img src={cartReturnIcon} alt="" />RETURN TO SHOP</Link></div>
          ) : (
            <>
              {draft?.length === 0 && <p className="cart-unsaved" role="status">Save changes to empty your cart.</p>}
              <div className="cart-table-scroll">
                <table className="cart-table">
                  <thead><tr><th scope="col">PRODUCTS</th><th scope="col">PRICE</th><th scope="col">QUANTITY</th><th scope="col">SUB-TOTAL</th><th scope="col"><span className="sr-only">Remove</span></th></tr></thead>
                  <tbody>
                    {visibleItems.map((item) => {
                      const line = draftById.get(item.variantId);
                      if (!line) return null;
                      const changedLineTotal = item.unitPrice === null ? null : item.unitPrice * line.quantity;
                      const quantityEditable = item.status === 'AVAILABLE' || item.status === 'QUANTITY_EXCEEDED';
                      const quantityLabel = item.name + (optionSummary(item) ? ', ' + optionSummary(item) : '');
                      const productHref = '/products/' + encodeURIComponent(item.slug) + '?variant=' + encodeURIComponent(item.variantId);
                      const unavailable = item.status === 'UNAVAILABLE';
                      return (
                        <tr key={item.variantId}>
                          <td className="cart-product-cell">
                            {unavailable ? (
                              <span className="cart-product-image">
                                <img src={item.imageUrl || '/product-placeholder.svg'} alt="" onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} />
                              </span>
                            ) : (
                              <Link className="cart-product-image" to={productHref}>
                                <img src={item.imageUrl || '/product-placeholder.svg'} alt="" onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} />
                              </Link>
                            )}
                            <div>{unavailable ? <span className="cart-product-name">{item.name}</span> : <Link className="cart-product-name" to={productHref}>{item.name}</Link>}{optionSummary(item) && <p className="cart-product-options">{optionSummary(item)}</p>}{statusLabel(item) && <span className="cart-line-status">{statusLabel(item)}</span>}</div>
                          </td>
                          <td className="cart-price-cell">{formatPrice(item.unitPrice)}</td>
                          <td>
                            <div className="cart-quantity" aria-label={'Quantity for ' + quantityLabel}>
                              <button type="button" aria-label={'Decrease quantity for ' + quantityLabel} disabled={!quantityEditable || line.quantity <= 1} onClick={() => setQuantity(item.variantId, Math.max(1, line.quantity - 1))}><img src={cartMinusIcon} alt="" /></button>
                              <output aria-live="polite">{String(line.quantity).padStart(2, '0')}</output>
                              <button type="button" aria-label={'Increase quantity for ' + quantityLabel} disabled={!quantityEditable || item.status === 'QUANTITY_EXCEEDED' || line.quantity >= item.maxQuantity} onClick={() => setQuantity(item.variantId, Math.min(item.maxQuantity, line.quantity + 1))}><img src={cartPlusIcon} alt="" /></button>
                            </div>
                          </td>
                          <td className="cart-price-cell">{formatPrice(changedLineTotal)}</td>
                          <td><button className="cart-remove" type="button" aria-label={'Remove ' + quantityLabel} onClick={() => removeLine(item.variantId)}><img src={cartRemoveIcon} alt="" /></button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="cart-table-actions">
                <Link className="cart-outline-button" to="/shop"><img src={cartReturnIcon} alt="" />RETURN TO SHOP</Link>
                <button className="cart-outline-button" type="button" disabled={!canSave} onClick={() => void saveChanges()}>{saving ? 'SAVING…' : 'UPDATE CART'}</button>
              </div>
            </>
          )}
        </section>

        <aside className="cart-sidebar">
          <section className="cart-summary-card" aria-labelledby="cart-totals-heading">
            <h2 id="cart-totals-heading">Card Totals</h2>
            <dl className="cart-summary-list">
              <div><dt>Sub-total</dt><dd>{formatPrice(dirty ? provisionalSubtotal : snapshot.totals.subtotal)}</dd></div>
              <div><dt>Shipping</dt><dd>Calculated at checkout</dd></div>
              <div><dt>Discount</dt><dd>{formatPrice(0)}</dd></div>
              <div><dt>Tax</dt><dd>Calculated at checkout</dd></div>
            </dl>
            <div className="cart-summary-total"><span>Estimated total</span><strong>{formatPrice(dirty ? provisionalSubtotal : snapshot.totals.estimatedTotal)} USD</strong></div>
            {snapshot.eligibleForCheckout && !dirty && !mutationBlocked ? (
              <Link className="cart-checkout-button" to="/checkout">PROCEED TO CHECKOUT <img src={cartArrowIcon} alt="" /></Link>
            ) : (
              <button className="cart-checkout-button" type="button" disabled title="Save an eligible cart before checkout.">PROCEED TO CHECKOUT <img src={cartArrowIcon} alt="" /></button>
            )}
            {!snapshot.eligibleForCheckout && <p className="cart-checkout-note">Review unavailable items and save your cart before checkout.</p>}
          </section>
          <section className="cart-coupon-card" aria-labelledby="coupon-heading">
            <h2 id="coupon-heading">Coupon Code</h2>
            <label className="sr-only" htmlFor="coupon-code">Coupon code</label>
            <input id="coupon-code" type="text" placeholder="Coupon code" disabled />
            <button type="button" disabled title="Coupon application is not available yet.">APPLY COUPON</button>
            <p>Coupon application is not available yet.</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
