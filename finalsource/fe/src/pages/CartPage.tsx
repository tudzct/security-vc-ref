import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Cart, CartLine, CartUiError } from '../api/cart';
import { useCart } from '../context/CartContext';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function CartPage() {
  const navigate = useNavigate();
  const { cart, loading, mutating, error, refreshCart, saveDraft, clearError } = useCart();
  const [draft, setDraft] = useState<Record<string, number>>({});
  const [message, setMessage] = useState<string>();
  const [lockedForReconciliation, setLockedForReconciliation] = useState(false);
  const previousPrices = useRef<Record<string, number | null>>({});

  useEffect(() => {
    if (!cart) return;
    const changed = cart.items.some((item) => previousPrices.current[item.variantId] !== undefined
      && previousPrices.current[item.variantId] !== item.unitPrice);
    previousPrices.current = Object.fromEntries(cart.items.map((item) => [item.variantId, item.unitPrice]));
    setDraft(Object.fromEntries(cart.items.map((item) => [item.variantId, item.quantity])));
    if (changed) setMessage('Some prices have changed. Review your cart.');
  }, [cart]);

  const draftItems = useMemo(() => cart?.items
    .filter((item) => draft[item.variantId] !== undefined)
    .map((item) => ({ ...item, quantity: draft[item.variantId] })) ?? [], [cart, draft]);
  const dirty = cart ? !sameDraft(cart, draft) : false;
  const draftSubtotal = draftItems.some((item) => item.unitPrice === null)
    ? null : draftItems.reduce((sum, item) => sum + (item.unitPrice ?? 0) * item.quantity, 0);
  const validDraft = draftItems.every((item) => item.status === 'AVAILABLE'
    ? item.quantity >= 1 && item.quantity <= item.maxQuantity
    : item.status === 'QUANTITY_EXCEEDED' && item.quantity >= 1 && item.quantity <= item.maxQuantity);

  const reconcile = async () => {
    const next = await refreshCart();
    if (next) {
      setLockedForReconciliation(false);
      setMessage('Cart reloaded. Review it before trying again.');
    }
  };
  const save = async () => {
    if (!cart || !dirty || !validDraft || lockedForReconciliation) return;
    setMessage(undefined);
    clearError();
    try {
      await saveDraft(draftItems.map((item) => ({ variantId: item.variantId, quantity: item.quantity })));
      setMessage('Cart updated.');
    } catch (caught: unknown) {
      const mapped = asCartError(caught);
      setMessage(mapped.message);
      if (mapped.uncertainMutation) setLockedForReconciliation(true);
      else if (mapped.code === 'CART_CHANGED' || mapped.code === 'QUANTITY_UNAVAILABLE'
        || mapped.code === 'CART_LIMIT_REACHED' || mapped.code === 'VARIANT_NOT_FOUND') {
        const next = await refreshCart();
        if (next && mapped.code === 'CART_CHANGED') setMessage('Your cart changed. Review it before trying again.');
      }
    }
  };
  const proceedToCheckout = async () => {
    if (!cart || dirty || mutating || lockedForReconciliation) return;
    setMessage(undefined);
    clearError();
    const current = await refreshCart();
    if (!current) {
      setMessage('Unable to connect. Please check your connection and try again.');
      return;
    }
    if (current.items.length === 0) {
      setMessage('Your cart is empty.');
      return;
    }
    if (!current.eligibleForCheckout) {
      setMessage('Some products are no longer eligible for checkout. Review your cart.');
      return;
    }
    navigate('/checkout');
  };

  return <div className="font-public-sans">
    <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb"><div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0"><Link to="/">⌂ Home</Link><span>›</span><span className="text-[#2da5f3]">Shopping Card</span></div></nav>
    <main className="mx-auto min-h-[740px] max-w-[1320px] px-4 py-[72px] xl:px-0">
      {loading && !cart ? <StatePanel text="Loading your cart…" /> : error && !cart ? <StatePanel text={error.message} action="Retry" onAction={() => void refreshCart()} /> : !cart ? <StatePanel text="Unable to load your cart. Please try again." action="Retry" onAction={() => void refreshCart()} /> :
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,872px)_minmax(360px,424px)]">
          <section className="overflow-hidden rounded border border-[#e4e7e9] bg-white" aria-labelledby="cart-heading">
            <h1 id="cart-heading" className="px-6 py-5 text-lg font-medium">Shopping Card</h1>
            {cart.items.length === 0 ? <div className="border-t border-[#e4e7e9] p-12 text-center"><p className="text-lg">Your cart is empty.</p><Link className="mt-6 inline-flex h-12 items-center border-2 border-[#2da5f3] px-6 text-sm font-bold text-[#2da5f3]" to="/shop">←　RETURN TO SHOP</Link></div> : <>
              <div className="hidden grid-cols-[380px_88px_172px_112px] gap-6 border-y border-[#e4e7e9] bg-[#f2f4f5] px-6 py-2.5 text-xs font-medium uppercase text-[#475156] md:grid"><span>Products</span><span>Price</span><span>Quantity</span><span>Sub-Total</span></div>
              <div className="space-y-4 p-6">{cart.items.map((item) => <CartRow key={item.variantId} item={item} quantity={draft[item.variantId]} mutating={mutating || lockedForReconciliation} onRemove={() => setDraft((current) => { const next = { ...current }; delete next[item.variantId]; return next; })} onQuantity={(quantity) => setDraft((current) => ({ ...current, [item.variantId]: quantity }))} />)}</div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e4e7e9] p-6"><Link to="/shop" className="inline-flex h-12 items-center border-2 border-[#2da5f3] px-6 text-sm font-bold text-[#2da5f3]">←　RETURN TO SHOP</Link><button type="button" disabled={!dirty || !validDraft || mutating || lockedForReconciliation} onClick={() => void save()} className="h-12 border-2 border-[#2da5f3] px-6 text-sm font-bold text-[#2da5f3] disabled:cursor-not-allowed disabled:opacity-40">UPDATE CART</button></div>
            </>}
            {dirty && <div className="border-t border-[#e4e7e9] bg-[#fff8f2] px-6 py-4 text-sm text-[#8a3b16]" role="status"><strong>Unsaved cart changes.</strong> {draftItems.length === 0 ? 'Save changes to empty your cart.' : 'Navigating away or reloading discards these edits.'}</div>}
            {(message || error) && <div className="border-t border-[#e4e7e9] px-6 py-4 text-sm" role="status"><p>{message ?? error?.message}</p>{lockedForReconciliation && <button type="button" onClick={() => void reconcile()} className="mt-3 bg-[#2da5f3] px-4 py-2 font-semibold text-white">RELOAD CART</button>}</div>}
          </section>
          <aside className="space-y-6">
            <section className="rounded border border-[#e4e7e9] bg-white p-6" aria-labelledby="totals-heading"><h2 id="totals-heading" className="mb-5 text-lg font-medium">Card Totals</h2><dl className="space-y-3 text-sm"><TotalRow label="Sub-total" value={formatAmount(dirty ? draftSubtotal : cart.totals.subtotal)} /><TotalRow label="Shipping" value="Calculated at checkout" /><TotalRow label="Discount" value={money.format(0)} /><TotalRow label="Tax" value="Calculated at checkout" /></dl><div className="my-5 border-t border-[#e4e7e9]"/><div className="mb-6 flex items-center justify-between"><span>Estimated total</span><strong>{formatAmount(dirty ? draftSubtotal : cart.totals.estimatedTotal)}</strong></div>{dirty && <p className="mb-3 text-sm text-[#8a3b16]">Unsaved changes must be saved before checkout.</p>}<button type="button" disabled={dirty || mutating || lockedForReconciliation || cart.items.length === 0 || !cart.eligibleForCheckout} onClick={() => void proceedToCheckout()} className="h-14 w-full bg-[#fa8232] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">PROCEED TO CHECKOUT　→</button>{cart.items.length > 0 && !cart.eligibleForCheckout && <p className="mt-3 text-sm text-[#b42318]">Review unavailable or ineligible products before checkout.</p>}</section>
            <section className="overflow-hidden rounded border border-[#e4e7e9] bg-white" aria-labelledby="coupon-heading"><h2 id="coupon-heading" className="border-b border-[#e4e7e9] px-6 py-5 text-lg font-medium">Coupon Code</h2><div className="space-y-4 p-6"><input disabled aria-label="Coupon code" placeholder="Coupon code" className="h-11 w-full border border-[#e4e7e9] px-4 disabled:bg-white disabled:opacity-60"/><button type="button" disabled className="h-12 bg-[#2da5f3] px-6 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">APPLY COUPON</button><p className="text-sm text-[#5f6c72]">Coupon application is not available yet.</p></div></section>
          </aside>
        </div>}
    </main>
  </div>;
}

function CartRow({ item, quantity, mutating, onRemove, onQuantity }: { readonly item: CartLine; readonly quantity?: number; readonly mutating: boolean; readonly onRemove: () => void; readonly onQuantity: (value: number) => void }) {
  if (quantity === undefined) return null;
  const editable = item.status === 'AVAILABLE' || item.status === 'QUANTITY_EXCEEDED';
  const options = Object.entries(item.options).filter((entry): entry is [string, string] => entry[1] !== null).map(([key, value]) => `${key}: ${value}`).join(' · ');
  const lineTotal = item.unitPrice === null ? null : item.unitPrice * quantity;
  const content = <><span className="block font-medium text-[#191c1f]">{item.name}</span>{options && <span className="mt-1 block text-xs text-[#77878f]">{options}</span>}<span className={`mt-1 block text-xs ${item.status === 'AVAILABLE' ? 'text-[#2db224]' : 'text-[#b94317]'}`}>{statusLabel(item.status)}</span></>;
  return <div className="grid items-center gap-4 border-b border-[#f2f4f5] pb-4 last:border-0 last:pb-0 md:grid-cols-[380px_88px_172px_112px] md:gap-6"><div className="flex items-center gap-3"><button type="button" disabled={mutating} aria-label={`Remove ${item.name} from cart`} onClick={onRemove} className="flex size-6 shrink-0 items-center justify-center rounded-full border border-[#929fa5] text-[#77878f] hover:border-[#ee5858] hover:text-[#ee5858] disabled:opacity-40">×</button>{item.imageUrl ? <img src={item.imageUrl} alt="" className="size-[72px] shrink-0 rounded-sm object-contain"/> : <div className="flex size-[72px] shrink-0 items-center justify-center rounded-sm bg-[#f2f4f5] text-xs text-[#77878f]">No image</div>}<div className="min-w-0 text-sm">{item.status === 'UNAVAILABLE' ? content : <Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{content}</Link>}</div></div><div className="text-sm text-[#475156]">{formatAmount(item.unitPrice)}{item.compareAtPrice !== null && <span className="ml-1 text-[#929fa5] line-through">{formatAmount(item.compareAtPrice)}</span>}</div><div className="flex h-12 w-[148px] items-center justify-between rounded border border-[#e4e7e9] px-5"><button type="button" disabled={!editable || mutating || quantity <= 1} aria-label={`Decrease quantity for ${item.name}`} onClick={() => onQuantity(quantity - 1)} className="text-xl disabled:opacity-30">−</button><span>{String(quantity).padStart(2, '0')}</span><button type="button" disabled={!editable || mutating || quantity >= item.maxQuantity || item.status === 'QUANTITY_EXCEEDED'} aria-label={`Increase quantity for ${item.name}`} onClick={() => onQuantity(quantity + 1)} className="text-xl disabled:opacity-30">＋</button></div><strong className="text-sm">{formatAmount(lineTotal)}</strong></div>;
}
function TotalRow({ label, value }: { readonly label: string; readonly value: string }) { return <div className="flex items-center justify-between gap-4"><dt className="text-[#5f6c72]">{label}</dt><dd className="text-right font-medium">{value}</dd></div>; }
function StatePanel({ text, action, onAction }: { readonly text: string; readonly action?: string; readonly onAction?: () => void }) { return <div className="rounded border border-[#e4e7e9] p-12 text-center" role="status"><p>{text}</p>{action && onAction && <button type="button" onClick={onAction} className="mt-6 bg-[#2da5f3] px-6 py-3 font-semibold text-white">{action}</button>}</div>; }
function formatAmount(value: number | null): string { return value === null ? '—' : money.format(value / 100); }
function statusLabel(status: CartLine['status']): string { return status === 'AVAILABLE' ? 'Available' : status === 'OUT_OF_STOCK' ? 'Out of stock' : status === 'QUANTITY_EXCEEDED' ? 'Quantity exceeds current availability' : 'Unavailable — remove this item to continue'; }
function sameDraft(cart: Cart, draft: Record<string, number>): boolean { const keys = Object.keys(draft); return keys.length === cart.items.length && cart.items.every((item) => draft[item.variantId] === item.quantity); }
function asCartError(value: unknown): CartUiError { return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value ? value as CartUiError : { kind: 'shape', message: 'Unable to update your cart. Please try again.' }; }
