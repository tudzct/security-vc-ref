import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { CartLine } from '../api/cart';
import { useCart } from '../context/CartContext';

const money = (value: number | null) => value === null ? '—' : `$${(value / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function CartImage({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? <img src={src} alt="" onError={() => setFailed(true)} className="w-[72px] h-[72px] object-contain" /> : <span role="img" className="w-[72px] h-[72px] shrink-0 bg-[#f2f4f5]" aria-label={`Image unavailable: ${name}`} />;
}
export function CartPage() {
  const navigate = useNavigate();
  const { cart, loading, busy, error, uncertain, priceChanged, refresh, save } = useCart();
  const [draft, setDraft] = useState<CartLine[]>([]); const [notice, setNotice] = useState('');
  useEffect(() => { if (cart) setDraft(cart.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity }))); }, [cart]);
  const dirty = !!cart && JSON.stringify(draft) !== JSON.stringify(cart.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })));
  const visible = useMemo(() => (cart?.items ?? []).filter((item) => draft.some((line) => line.variantId === item.variantId)), [cart, draft]);
  const validDraft = visible.every((item) => {
    const line = draft.find((entry) => entry.variantId === item.variantId);
    return !!line && item.status !== 'UNAVAILABLE' && item.status !== 'OUT_OF_STOCK' && line.quantity >= 1 && line.quantity <= item.maxQuantity;
  });
  const subtotal = visible.some((item) => item.unitPrice === null) ? null : visible.reduce((total, item) => total + (item.unitPrice ?? 0) * (draft.find((line) => line.variantId === item.variantId)?.quantity ?? 0), 0);
  const edit = (id: string, quantity: number) => { setNotice(''); setDraft((items) => items.map((item) => item.variantId === id ? { ...item, quantity } : item)); };
  const submit = async () => { if (cart && await save(draft, cart.revision)) setNotice('Cart updated.'); };
  const checkout = async () => { const current = await refresh(); if (current?.eligibleForCheckout) navigate('/checkout'); };
  return <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
    <section className="border border-[#e4e7e9] rounded-sm h-fit">
      <h1 className="text-lg font-medium p-6">Shopping Card</h1>
      {loading && !cart ? <p className="p-6" role="status">Loading cart…</p> : !cart ? <div className="p-6" role="alert"><p>{error}</p><button className="text-[#2da5f3]" onClick={() => void refresh()}>Retry</button></div> :
        <><div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-[#f2f4f5] text-xs uppercase text-[#475156]"><tr><th className="p-4">Products</th><th>Price</th><th>Quantity</th><th>Sub-Total</th></tr></thead><tbody>
        {visible.map((item) => { const line = draft.find((x) => x.variantId === item.variantId); if (!line) return null; const available = item.status === 'AVAILABLE'; const down = available || item.status === 'QUANTITY_EXCEEDED'; const image = item.imageUrl && /^\/images\/products\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(item.imageUrl) && !item.imageUrl.includes('..') ? item.imageUrl : null;
          return <tr key={item.variantId} className="border-b border-[#e4e7e9]"><td className="p-4"><div className="flex items-center gap-4"><button aria-label={`Remove ${item.name}`} onClick={() => setDraft((items) => items.filter((x) => x.variantId !== item.variantId))}>⊗</button><CartImage key={image ?? item.variantId} src={image} name={item.name} /><div>{available ? <Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{item.name}</Link> : <span>{item.name}</span>}<p className="text-xs text-[#77878f]">{Object.values(item.options).filter(Boolean).join(' · ')}</p>{!available && <p className="text-sm text-red-700">{item.status.replaceAll('_', ' ')}</p>}</div></div></td><td>{money(item.unitPrice)}</td><td><div className="inline-flex border p-2 gap-4"><button aria-label={`Decrease quantity for ${item.name}`} disabled={!down || line.quantity <= 1} onClick={() => edit(item.variantId, line.quantity - 1)}>−</button><span>{line.quantity}</span><button aria-label={`Increase quantity for ${item.name}`} disabled={!available || line.quantity >= item.maxQuantity} onClick={() => edit(item.variantId, line.quantity + 1)}>+</button></div></td><td>{money(item.unitPrice === null ? null : item.unitPrice * line.quantity)}</td></tr>;
        })}</tbody></table></div>
        {visible.length === 0 && <p className="p-6">{dirty ? 'Save changes to empty your cart.' : 'Your cart is empty.'}</p>}
        {dirty && <p className="px-6 pt-4">Unsaved cart changes. Navigating away or reloading discards these changes.</p>}
        {priceChanged && <p className="px-6 pt-4" role="status">Some prices have changed. Review your cart.</p>}
        {error && <p className="px-6 pt-4 text-red-700" role="alert">{error} <button className="underline" onClick={() => void refresh()}>Reload cart</button></p>}
        {notice && <p className="px-6 pt-4" role="status">{notice}</p>}
        <div className="flex justify-between gap-3 p-6"><Link to="/shop" className="border border-[#2da5f3] text-[#2da5f3] px-5 py-3 font-bold">← RETURN TO SHOP</Link><button disabled={!dirty || !validDraft || busy || loading || uncertain} onClick={() => void submit()} className="border border-[#2da5f3] text-[#2da5f3] px-5 py-3 font-bold disabled:opacity-50">UPDATE CART</button></div></>}
    </section>
    <aside className="space-y-6"><section className="border border-[#e4e7e9] rounded-sm p-6"><h2 className="text-lg font-medium mb-4">Card Totals</h2>{dirty && <p>Unsaved changes</p>}<dl className="space-y-3 text-sm"><div className="flex justify-between"><dt>Sub-total</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between"><dt>Shipping</dt><dd>Calculated at checkout</dd></div><div className="flex justify-between"><dt>Discount</dt><dd>$0.00</dd></div><div className="flex justify-between"><dt>Tax</dt><dd>Calculated at checkout</dd></div><div className="flex justify-between border-t pt-4 font-semibold"><dt>Estimated total</dt><dd>{money(subtotal)}</dd></div></dl>{subtotal === null && <p className="text-sm">Some item prices are unavailable.</p>}<button disabled={dirty || busy || loading || uncertain || !cart?.eligibleForCheckout} onClick={() => void checkout()} className="mt-6 w-full bg-[#fa8232] text-white p-4 font-bold disabled:opacity-60">PROCEED TO CHECKOUT →</button></section>
      <section className="border border-[#e4e7e9] rounded-sm"><h2 className="p-5 border-b font-medium">Coupon Code</h2><div className="p-5"><input placeholder="Coupon code" aria-label="Coupon code" disabled className="border p-3 w-full" /><button disabled className="bg-[#2da5f3] text-white px-5 py-3 mt-4 opacity-60">APPLY COUPON</button><p className="text-sm mt-2">Coupon application is not available yet.</p></div></section>
    </aside>
  </div>;
}
