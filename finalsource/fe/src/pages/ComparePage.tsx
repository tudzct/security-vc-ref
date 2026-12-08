import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ComparisonItem } from '../api/comparison';
import { useComparison } from '../context/comparisonState';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const money = (value: number) => `$${(value / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const imageUrl = (value: string | null) => value && /^\/images\/products\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(value) && !value.includes('..') ? value : '';
const rows: { label: string; value: (item: ComparisonItem) => string }[] = [
  { label: 'Customer feedback:', value: (item) => item.reviewCount === 0 ? 'No reviews yet.' : item.ratingAverage === null ? '—' : `${item.ratingAverage} (${item.reviewCount})` },
  { label: 'Price:', value: (item) => item.price === null ? '—' : money(item.price) },
  { label: 'Sold by:', value: (item) => item.sellerName ?? '—' },
  { label: 'Brand:', value: (item) => item.brandName ?? '—' },
  { label: 'Model:', value: (item) => item.model ?? '—' },
  { label: 'Stock status:', value: (item) => item.status.replaceAll('_', ' ') },
  { label: 'Size:', value: (item) => item.size ?? '—' },
  { label: 'Weight:', value: (item) => item.weight ?? '—' },
];
function ProductImage({ item }: { item: ComparisonItem }) {
  const [failed, setFailed] = useState(false); const source = imageUrl(item.imageUrl);
  return source && !failed ? <img src={source} alt={item.name} onError={() => setFailed(true)} className="h-[272px] w-full object-contain" /> : <div role="img" aria-label={`Image unavailable: ${item.name}`} className="h-[272px] bg-[#f2f4f5]" />;
}
export function ComparePage() {
  const comparison = useComparison(); const cart = useCart(); const wishlist = useWishlist();
  const { refresh } = comparison;
  const [cartNotice, setCartNotice] = useState('');
  useEffect(() => { void refresh(); }, [refresh]);
  const items = comparison.comparison?.items ?? [];
  return <section className="py-[72px] overflow-x-auto" aria-label="Product comparison">
    {comparison.error && <p role="alert">{comparison.error} <button onClick={() => void comparison.refresh()}>Retry</button></p>}
    {comparison.loading && !comparison.comparison && <p role="status">Loading comparison…</p>}
    {comparison.comparison && items.length === 0 && <p>No products to compare. <Link className="text-[#2da5f3]" to="/shop">Browse products</Link></p>}
    {items.length === 1 && <p className="mb-4">Add another product to compare.</p>}
    {items.length > 0 && <table className="border-collapse border border-[#e4e7e9] w-full min-w-[660px] table-fixed text-sm">
      <thead><tr><th scope="col" className="w-1/4"><span className="sr-only">Comparison attribute</span></th>{items.map((item) => {
        const saved = !!wishlist.wishlist?.items.some((entry) => entry.variantId === item.variantId);
        const disabled = item.status === 'UNAVAILABLE';
        const options = Object.values(item.options).filter(Boolean).join(' · ');
        const description = options ? `${item.name}, ${options}` : item.name;
        return <th scope="col" key={item.variantId} className="border border-[#e4e7e9] p-6 align-top text-left font-normal">
          <div className="text-center"><button aria-label={`Remove ${description} from comparison`} disabled={comparison.busy || comparison.stale || comparison.loading} onClick={() => void comparison.change(item.variantId, false)}><img src="/design/uc010/remove.svg" alt="" width="24" height="24" /></button></div>
          <ProductImage item={item} />
          {disabled ? <span>{item.name}</span> : <Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{item.name}</Link>}
          <p className="text-[#77878f]">{options}</p>
          <div className="flex gap-2 mt-4"><button aria-label={`Add ${description} to cart`} className="bg-[#fa8232] text-white font-bold px-4 py-3 disabled:opacity-50 inline-flex items-center gap-2" disabled={item.status !== 'IN_STOCK' || cart.loading || cart.busy || cart.uncertain} onClick={() => void cart.add(item.variantId, 1).then((ok) => { if (ok) setCartNotice(item.variantId); })}>ADD TO CARD <img src="/design/uc010/cart.svg" alt="" width="24" height="24" /></button>
            <button aria-label={`${saved ? 'Remove' : 'Save'} ${description} ${saved ? 'from' : 'to'} wishlist`} aria-pressed={saved} className="border border-[#fa8232] px-3 disabled:opacity-50" disabled={disabled || wishlist.loading || wishlist.busy || wishlist.stale || !wishlist.wishlist} onClick={() => void wishlist.change(item.variantId, !saved)}><img src={disabled ? '/design/uc010/heart-disabled.svg' : '/design/uc010/heart.svg'} alt="" width="24" height="24" />{saved && <span aria-hidden="true">✓</span>}</button></div>
          {cartNotice === item.variantId && <p role="status">Added to cart. <Link to="/cart">View cart</Link></p>}
        </th>;
      })}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={row.label} className={index % 2 === 0 ? 'bg-[#f2f4f5]' : ''}><th scope="row" className="p-3 text-left font-medium">{row.label}</th>{items.map((item) => <td key={item.variantId} className={`border-x border-[#e4e7e9] p-3 ${index === 1 ? 'text-[#2da5f3] font-semibold' : ''}`}>
        {index === 0 && item.ratingAverage !== null && <span aria-hidden="true" className="inline-flex mr-1 align-middle">{Array.from({ length: Math.round(item.ratingAverage) }, (_, star) => <img key={star} src="/design/uc010/rating-star.svg" alt="" width="20" height="20" />)}</span>}
        {row.value(item)}
      </td>)}</tr>)}</tbody>
    </table>}
    {cart.error && <p role="alert">{cart.error} <button onClick={() => void cart.refresh()}>Retry</button></p>}
    {wishlist.error && <p role="alert">{wishlist.error} <button onClick={() => void wishlist.refresh()}>Retry</button></p>}
  </section>;
}
