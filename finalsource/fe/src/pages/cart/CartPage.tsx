import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { getCart, publishCartChanged, updateCart, type CartLine, type CartResponse } from '../../api/cart';
import removeIcon from '../../assets/figma/uc006/7cb76.svg';
import minusIcon from '../../assets/figma/uc006/15611.svg';
import plusIcon from '../../assets/figma/uc006/c7a10.svg';
import arrowLeft from '../../assets/figma/uc006/85b5c.svg';
import arrowRight from '../../assets/figma/uc006/61646.svg';

const SAFE_MESSAGES = new Set([
  'Please correct the highlighted fields.',
  'This product configuration is not available.',
  'The requested quantity is not available. Review your cart.',
  'Your cart can contain at most 50 product configurations.',
  'Your cart changed. Review it before trying again.',
  'The product catalog is temporarily unavailable. Please try again later.',
  'Your cart is temporarily unavailable. Please try again later.',
  'Unable to complete your request. Please try again later.',
]);
const CART_CHANGED = 'Your cart changed. Review it before trying again.';

function money(cents: number | null): string {
  return cents === null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function safeMessage(error: unknown): string | null {
  if (!axios.isAxiosError(error)) return null;
  const body: unknown = error.response?.data;
  const message = typeof body === 'object' && body !== null && 'message' in body ? body.message : undefined;
  return typeof message === 'string' && SAFE_MESSAGES.has(message) ? message : null;
}

function optionsText(line: CartLine): string {
  return Object.entries(line.options)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    .map(([key, value]) => `${key[0].toUpperCase()}${key.slice(1)}: ${value}`)
    .join(' · ');
}

function priceChanged(before: CartResponse, after: CartResponse): boolean {
  const previous = new Map(before.items.map((line) => [line.variantId, line.unitPrice]));
  return after.items.some((line) => previous.has(line.variantId) && previous.get(line.variantId) !== line.unitPrice);
}

export function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [draft, setDraft] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uncertainOutcome, setUncertainOutcome] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCart = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    setError(null);
    try {
      const current = await getCart();
      setCart(current);
      setDraft(current.items);
      setUncertainOutcome(false);
      if (!quiet) setMessage(null);
      publishCartChanged();
    } catch {
      setError('Unable to load your cart. Please try again.');
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => { void loadCart(); }, [loadCart]);

  const hasDraftChanges = cart !== null && (
    draft.length !== cart.items.length || draft.some((line, index) => {
      const saved = cart.items[index];
      return !saved || saved.variantId !== line.variantId || saved.quantity !== line.quantity;
    })
  );

  function changeQuantity(variantId: string, delta: number) {
    setDraft((current) => current.map((line) => {
      if (line.variantId !== variantId || line.status === 'OUT_OF_STOCK' || line.status === 'UNAVAILABLE') return line;
      const ceiling = line.status === 'QUANTITY_EXCEEDED' ? line.maxQuantity : line.maxQuantity;
      return { ...line, quantity: Math.min(ceiling, Math.max(1, line.quantity + delta)) };
    }));
    setMessage('Unsaved cart changes.');
  }

  function removeLine(variantId: string) {
    setDraft((current) => current.filter((line) => line.variantId !== variantId));
    setMessage('Unsaved cart changes.');
  }

  async function saveDraft() {
    if (!cart || saving || uncertainOutcome) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const updated = await updateCart({
        expectedRevision: cart.revision,
        items: draft.map(({ variantId, quantity }) => ({ variantId, quantity })),
      });
      const changed = priceChanged(cart, updated);
      setCart(updated);
      setDraft(updated.items);
      setMessage(changed ? 'Cart updated. Some prices have changed. Review your cart.' : 'Cart updated.');
      publishCartChanged();
    } catch (reason: unknown) {
      const safe = safeMessage(reason);
      if (safe === CART_CHANGED) {
        await loadCart(true);
        setMessage(CART_CHANGED);
      } else if (safe === 'Please correct the highlighted fields.' || safe === 'This product configuration is not available.' || safe === 'The requested quantity is not available. Review your cart.' || safe === 'Your cart can contain at most 50 product configurations.') {
        await loadCart(true);
        setMessage(safe);
      } else if (!axios.isAxiosError(reason) || !reason.response) {
        setUncertainOutcome(true);
        setMessage('We could not confirm the cart change. Reload your cart before trying again.');
      } else {
        setMessage(safe ?? 'Unable to complete your request. Please try again later.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function proceedToCheckout() {
    if (!cart || hasDraftChanges || saving || uncertainOutcome) return;
    setMessage(null);
    setError(null);
    try {
      const current = await getCart();
      setCart(current);
      setDraft(current.items);
      publishCartChanged();
      if (!current.items.length) {
        setError('Your cart is empty.');
      } else if (!current.eligibleForCheckout) {
        setError('Review your cart before checkout.');
      } else {
        navigate('/checkout');
      }
    } catch {
      setError('Your cart is temporarily unavailable. Please try again later.');
    }
  }

  if (loading && !cart) return <main className="mx-auto min-h-[640px] max-w-[1320px] px-5 py-16 xl:px-0"><p role="status" className="text-sm text-[#5f6c72]">Loading your cart…</p></main>;
  if (error && !cart) return <main className="mx-auto min-h-[640px] max-w-[1320px] px-5 py-16 xl:px-0"><section role="alert" className="mx-auto max-w-xl border border-[#e4e7e9] p-8 text-center"><h1 className="text-xl font-medium">Unable to load your cart.</h1><button type="button" onClick={() => void loadCart()} className="mt-5 font-semibold text-[#2da5f3] underline">Retry</button></section></main>;
  if (!cart) return null;

  const draftSubtotal = draft.some((line) => line.status === 'UNAVAILABLE') ? null : draft.reduce((sum, line) => sum + (line.unitPrice ?? 0) * line.quantity, 0);
  const allRemoved = draft.length === 0 && cart.items.length > 0;

  return <main className="mx-auto min-h-[640px] max-w-[1320px] px-5 py-[72px] xl:px-0" data-node-id="493:14954">
    {message && <p role="status" aria-live="polite" className="mb-4 text-sm text-[#475156]">{message}</p>}
    {error && <p role="alert" className="mb-4 text-sm text-[#b42318]">{error}</p>}
    {hasDraftChanges && <p className="mb-4 text-sm text-[#475156]">Unsaved cart changes. Navigating away or reloading discards these edits.</p>}
    {uncertainOutcome && <button type="button" onClick={() => void loadCart()} className="mb-4 text-sm font-semibold text-[#2da5f3] underline">Reload cart</button>}
    {cart.items.length === 0 && draft.length === 0 ? <section className="mx-auto max-w-2xl border border-[#e4e7e9] px-8 py-16 text-center">
      <h1 className="text-2xl font-medium text-[#191c1f]">Your cart is empty.</h1>
      <Link to="/shop" className="mt-6 inline-flex min-h-12 items-center justify-center border-2 border-[#2da5f3] px-6 text-sm font-bold uppercase tracking-wide text-[#2da5f3]">Return to Shop</Link>
    </section> : <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2.06fr)_minmax(360px,1fr)]">
      <section className="min-w-0 overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
        <h1 className="border-b border-[#e4e7e9] px-6 py-5 text-[18px] font-medium leading-6 text-[#191c1f]">Shopping Card</h1>
        <div className="hidden grid-cols-[minmax(0,1fr)_112px_148px_96px] items-center bg-[#f2f4f5] px-6 py-3 text-[12px] font-medium uppercase leading-4 text-[#475156] md:grid">
          <span>Products</span><span>Price</span><span className="text-center">Quantity</span><span className="text-right">Sub-total</span>
        </div>
        {draft.length === 0 ? <div className="px-6 py-10 text-sm text-[#5f6c72]">{allRemoved ? 'Save changes to empty your cart.' : 'Your cart is empty.'}</div> : <ul className="divide-y divide-[#e4e7e9]">
          {draft.map((line) => <li key={line.variantId} className="grid min-h-[120px] grid-cols-1 items-center gap-3 px-4 py-4 text-sm md:grid-cols-[minmax(0,1fr)_112px_148px_96px] md:gap-2 md:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" aria-label={`Remove ${line.name} ${optionsText(line)}`} disabled={uncertainOutcome} onClick={() => removeLine(line.variantId)} className="grid h-6 w-6 shrink-0 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2da5f3] disabled:opacity-40"><img src={removeIcon} alt="" className="h-6 w-6" /></button>
              {line.imageUrl && !failedImages[line.variantId] ? <Link to={line.status === 'AVAILABLE' ? `/products/${encodeURIComponent(line.slug)}?variant=${encodeURIComponent(line.variantId)}` : '/cart'} aria-disabled={line.status !== 'AVAILABLE'} onClick={(event) => { if (line.status !== 'AVAILABLE') event.preventDefault(); }} className="h-[72px] w-[72px] shrink-0"><img src={line.imageUrl} alt="" className="h-full w-full rounded-[2px] object-contain" onError={() => setFailedImages((current) => ({ ...current, [line.variantId]: true }))} /></Link> : <div aria-hidden="true" className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-[2px] bg-[#f2f4f5] text-xs text-[#5f6c72]">No image</div>}
              <div className="min-w-0"><Link to={line.status === 'AVAILABLE' ? `/products/${encodeURIComponent(line.slug)}?variant=${encodeURIComponent(line.variantId)}` : '/cart'} aria-disabled={line.status !== 'AVAILABLE'} onClick={(event) => { if (line.status !== 'AVAILABLE') event.preventDefault(); }} className="line-clamp-2 text-sm leading-5 text-[#191c1f] hover:text-[#fa8232]">{line.name}</Link>
                {optionsText(line) && <p className="mt-1 line-clamp-2 text-xs leading-4 text-[#5f6c72]">{optionsText(line)}</p>}
                {line.status !== 'AVAILABLE' && <p className="mt-1 text-xs font-medium text-[#b42318]">{line.status.replaceAll('_', ' ')}</p>}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 text-[#475156] md:block">
              <span className="text-xs text-[#5f6c72] md:hidden">Price</span>
              <span className="flex min-w-0 flex-wrap items-center gap-x-1 md:flex-col md:items-start md:gap-0">
                {line.unitPrice !== null && line.compareAtPrice !== null && line.compareAtPrice > line.unitPrice && <span className="text-[#929fa5] line-through">{money(line.compareAtPrice)}</span>}
                <span>{money(line.unitPrice)}</span>
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 md:justify-center">
              <span className="text-xs text-[#5f6c72] md:hidden">Quantity</span>
              <div className="flex h-12 w-[148px] items-center justify-between rounded-[3px] border border-[#e4e7e9] px-3">
                <button type="button" aria-label={`Decrease ${line.name} quantity`} disabled={line.status === 'OUT_OF_STOCK' || line.status === 'UNAVAILABLE' || line.quantity <= 1 || uncertainOutcome} onClick={() => changeQuantity(line.variantId, -1)} className="grid h-8 w-8 place-items-center disabled:opacity-40"><img src={minusIcon} alt="" className="h-4 w-4" /></button>
                <span aria-live="polite" className="min-w-8 text-center text-base text-[#475156]">{String(line.quantity).padStart(2, '0')}</span>
                <button type="button" aria-label={`Increase ${line.name} quantity`} disabled={line.status !== 'AVAILABLE' || line.quantity >= line.maxQuantity || uncertainOutcome} onClick={() => changeQuantity(line.variantId, 1)} className="grid h-8 w-8 place-items-center disabled:opacity-40"><img src={plusIcon} alt="" className="h-4 w-4" /></button>
              </div>
            </div>
            <p className="flex items-center justify-between gap-3 font-medium text-[#191c1f] md:block md:text-right"><span className="text-xs font-normal text-[#5f6c72] md:hidden">Sub-total</span><span>{line.lineTotal === null ? '—' : money(line.unitPrice === null ? null : line.unitPrice * line.quantity)}</span></p>
          </li>)}
        </ul>}
        <div className="flex min-h-[96px] flex-col gap-3 border-t border-[#e4e7e9] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <Link to="/shop" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[2px] border-2 border-[#2da5f3] px-5 text-sm font-bold uppercase tracking-wide text-[#2da5f3]"><img src={arrowLeft} alt="" className="h-5 w-5" />Return to Shop</Link>
          <button type="button" onClick={() => void saveDraft()} disabled={!hasDraftChanges || saving || uncertainOutcome} className="min-h-12 rounded-[2px] border-2 border-[#2da5f3] px-5 text-sm font-bold uppercase tracking-wide text-[#2da5f3] disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'Saving…' : 'Update Cart'}</button>
        </div>
      </section>

      <aside className="space-y-6">
        <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
          <h2 className="border-b border-[#e4e7e9] px-6 py-5 text-[18px] font-medium leading-6 text-[#191c1f]">Card Totals</h2>
          <div className="space-y-4 px-6 py-5 text-sm">
            <div className="flex justify-between"><span className="text-[#5f6c72]">Sub-total</span><span className="font-medium text-[#191c1f]">{money(draftSubtotal)}</span></div>
            <div className="flex justify-between"><span className="text-[#5f6c72]">Shipping</span><span className="text-right text-[#191c1f]">Calculated at checkout</span></div>
            <div className="flex justify-between"><span className="text-[#5f6c72]">Discount</span><span className="text-[#191c1f]">{money(0)}</span></div>
            <div className="flex justify-between"><span className="text-[#5f6c72]">Tax</span><span className="text-right text-[#191c1f]">Calculated at checkout</span></div>
            <div className="flex justify-between border-t border-[#e4e7e9] pt-4 text-base"><span className="text-[#191c1f]">Estimated total</span><span className="font-semibold text-[#191c1f]">{money(draftSubtotal)}</span></div>
            <button type="button" onClick={() => void proceedToCheckout()} disabled={!cart?.eligibleForCheckout || hasDraftChanges || saving || uncertainOutcome} className="flex min-h-14 w-full items-center justify-center gap-3 rounded-[3px] bg-[#fa8232] px-5 text-base font-bold uppercase tracking-wide text-white disabled:cursor-not-allowed disabled:opacity-55">Proceed to Checkout <img src={arrowRight} alt="" className="h-6 w-6 brightness-0 invert" /></button>
            {hasDraftChanges && <p className="text-center text-xs text-[#5f6c72]">Save your cart changes before checkout.</p>}
          </div>
        </section>
        <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
          <h2 className="border-b border-[#e4e7e9] px-6 py-5 text-[18px] font-medium leading-6 text-[#191c1f]">Coupon Code</h2>
          <div className="space-y-4 p-6">
            <label htmlFor="cart-coupon" className="sr-only">Coupon code</label>
            <input id="cart-coupon" disabled placeholder="Coupon code" title="Coupon application is not available yet." className="h-11 w-full rounded-[2px] border border-[#e4e7e9] px-4 text-sm placeholder:text-[#77878f] disabled:bg-white" />
            <button type="button" disabled title="Coupon application is not available yet." className="min-h-12 rounded-[2px] bg-[#2da5f3] px-6 text-sm font-bold uppercase tracking-wide text-white disabled:cursor-not-allowed disabled:opacity-55">Apply Coupon</button>
            <p className="text-xs text-[#5f6c72]">Coupon application is not available yet.</p>
          </div>
        </section>
      </aside>
    </div>}
  </main>;
}
