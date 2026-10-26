import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { CartLine } from '../api/cart';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useCart } from '../context/CartContext';

const money = (cents: number | null) => cents === null ? 'Unavailable' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const details = (item: CartLine) => Object.values(item.options).filter((value): value is string => Boolean(value)).join(' · ');

export function CartPage() {
  const { cart, loading, error, saveItems, refresh } = useCart();
  const [draft, setDraft] = useState<Record<string, number>>({}); const [feedback, setFeedback] = useState('');
  useEffect(() => { setDraft(Object.fromEntries((cart?.items ?? []).map((item) => [item.variantId, item.quantity]))); }, [cart]);
  const setQuantity = (item: CartLine, quantity: number) => setDraft((current) => ({ ...current, [item.variantId]: Math.max(1, Math.min(item.maxQuantity || 99, quantity)) }));
  const persist = async (removeVariantId?: string) => {
    if (!cart) return; setFeedback('');
    const items = cart.items.filter((item) => item.variantId !== removeVariantId).map((item) => ({ variantId: item.variantId, quantity: draft[item.variantId] ?? item.quantity }));
    try { await saveItems(items); setFeedback(removeVariantId ? 'Item removed.' : 'Shopping cart updated.'); } catch { /* safe context error is rendered */ }
  };
  return <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, { label: 'Shopping Cart', to: '/cart' }]} mainClassName="cart-main">
    <div className="cart-shell">
      <section className="cart-table-panel">
        <h1>SHOPPING CART</h1>
        {loading && !cart ? <p role="status" className="cart-notice">Loading your cart…</p> : error && !cart ? <div role="alert" className="cart-notice"><p>{error.message}</p><button type="button" onClick={() => void refresh()}>Retry</button></div> : !cart || cart.items.length === 0 ? <div className="cart-empty"><h2>Your cart is empty.</h2><p>Browse the catalog and add a product configuration to get started.</p><Link to="/shop">RETURN TO SHOP</Link></div> : <>
          <div className="cart-table-heading"><span>PRODUCTS</span><span>PRICE</span><span>QUANTITY</span><span>SUB-TOTAL</span></div>
          <div>{cart.items.map((item) => <article className="cart-row" key={item.variantId}>
            <div className="cart-product"><button type="button" aria-label={`Remove ${item.name}`} onClick={() => void persist(item.variantId)}>×</button><Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span className="cart-image-placeholder" />}</Link><div><Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{item.name}</Link>{details(item) && <small>{details(item)}</small>}{item.status !== 'AVAILABLE' && <strong className="cart-warning">{item.status === 'QUANTITY_EXCEEDED' ? 'Reduce quantity to continue.' : 'Currently unavailable.'}</strong>}</div></div>
            <span>{money(item.unitPrice)}</span>
            <div className="cart-quantity"><button type="button" disabled={draft[item.variantId] <= 1} onClick={() => setQuantity(item, draft[item.variantId] - 1)}>−</button><output>{String(draft[item.variantId] ?? item.quantity).padStart(2, '0')}</output><button type="button" disabled={item.maxQuantity < 1 || draft[item.variantId] >= item.maxQuantity} onClick={() => setQuantity(item, draft[item.variantId] + 1)}>+</button></div>
            <strong>{money(item.lineTotal === null ? null : item.unitPrice === null ? null : item.unitPrice * (draft[item.variantId] ?? item.quantity))}</strong>
          </article>)}</div>
          <div className="cart-table-actions"><Link to="/shop">← RETURN TO SHOP</Link><button type="button" disabled={loading} onClick={() => void persist()}>UPDATE CART</button></div>
        </>}
      </section>
      <aside className="cart-summary"><h2>CART TOTALS</h2><dl><div><dt>Sub-total</dt><dd>{money(cart?.totals.subtotal ?? 0)}</dd></div><div><dt>Shipping</dt><dd>Calculated later</dd></div><div><dt>Discount</dt><dd>{money(cart?.totals.discount ?? 0)}</dd></div><div><dt>Tax</dt><dd>Calculated later</dd></div><div className="cart-total"><dt>Total</dt><dd>{money(cart?.totals.estimatedTotal ?? 0)}</dd></div></dl>{cart?.eligibleForCheckout?<Link className="cart-checkout-link" to="/checkout" onClick={(event)=>{if(loading)event.preventDefault();}}>PROCEED TO CHECKOUT →</Link>:<button type="button" disabled>PROCEED TO CHECKOUT →</button>}</aside>
      {(error || feedback) && <p className={error ? 'cart-feedback error' : 'cart-feedback'} role={error ? 'alert' : 'status'}>{error?.message ?? feedback}</p>}
    </div>
  </CliconAuthLayout>;
}
