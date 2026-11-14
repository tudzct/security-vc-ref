import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ComparisonItem } from '../api/comparison';
import { useCart } from '../context/CartContext';
import { useComparison } from '../hooks/useComparison';
import { useWishlist } from '../context/WishlistContext';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const rows: ReadonlyArray<{ label: string; value: (item: ComparisonItem) => React.ReactNode }> = [
  { label: 'Customer feedback:', value: (item) => item.status === 'UNAVAILABLE' ? '—' : item.reviewCount === 0 ? 'No reviews yet.' : <span><span className="text-[#fa8232]" aria-hidden>{'★'.repeat(Math.round(item.ratingAverage ?? 0))}{'☆'.repeat(5 - Math.round(item.ratingAverage ?? 0))}</span> <span className="text-[#77878f]">({item.reviewCount?.toLocaleString()})</span></span> },
  { label: 'Price:', value: (item) => item.price === null ? '—' : <span className="text-xl font-medium text-[#2da5f3]">{money.format(item.price / 100)}</span> },
  { label: 'Sold by:', value: (item) => item.sellerName ?? '—' },
  { label: 'Brand:', value: (item) => item.brandName ?? '—' },
  { label: 'Model:', value: (item) => item.model ?? '—' },
  { label: 'Stock status:', value: (item) => <span className={`font-semibold ${item.status === 'IN_STOCK' ? 'text-[#2db224]' : 'text-[#ee5858]'}`}>{item.status.replaceAll('_', ' ')}</span> },
  { label: 'Size:', value: (item) => item.size ?? '—' },
  { label: 'Weight:', value: (item) => item.weight ?? '—' },
];

export function ComparePage() {
  const { comparison, loading, mutating, locked, stale, error, refreshComparison, setIncluded } = useComparison();
  const { wishlist, loading: wishlistLoading, mutating: wishlistMutating, error: wishlistError, setSaved, refreshWishlist } = useWishlist();
  const { cart, loading: cartLoading, mutating: cartMutating, addItem, refreshCart } = useCart();
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [activeVariant, setActiveVariant] = useState<string>();
  const [cartLocked, setCartLocked] = useState<Record<string, boolean>>({});
  const items = comparison?.items ?? [];
  const gridWidth = 276 + Math.max(1, items.length) * 336;

  const remove = async (item: ComparisonItem) => {
    setActiveVariant(item.variantId);
    setFeedback((current) => ({ ...current, [item.variantId]: '' }));
    try {
      const result = await setIncluded(item.variantId, false);
      setFeedback((current) => ({ ...current, [item.variantId]: result.refreshFailed ? 'Removed from comparison. Saved change, refresh failed.' : 'Removed from comparison.' }));
    } catch (caught: unknown) { setFeedback((current) => ({ ...current, [item.variantId]: messageOf(caught) })); }
    finally { setActiveVariant(undefined); }
  };
  const toggleWishlist = async (item: ComparisonItem) => {
    if (!wishlist) return;
    const saved = wishlist.items.some((entry) => entry.variantId === item.variantId);
    setActiveVariant(item.variantId);
    try { await setSaved(item.variantId, !saved); setFeedback((current) => ({ ...current, [item.variantId]: saved ? 'Removed from wishlist.' : 'Saved to wishlist.' })); }
    catch (caught: unknown) { setFeedback((current) => ({ ...current, [item.variantId]: messageOf(caught) })); await refreshWishlist(); }
    finally { setActiveVariant(undefined); }
  };
  const addToCart = async (item: ComparisonItem) => {
    setActiveVariant(item.variantId);
    try {
      const current = await refreshCart();
      if (!current) throw { message: 'Unable to load your cart. Please try again.' };
      await addItem(item.variantId, 1, current.revision);
      setFeedback((value) => ({ ...value, [item.variantId]: 'Added to cart.' }));
    } catch (caught: unknown) {
      const mapped = caught as { message?: string; uncertainMutation?: boolean };
      setFeedback((value) => ({ ...value, [item.variantId]: mapped.message ?? 'Unable to complete your request. Please try again later.' }));
      if (mapped.uncertainMutation) setCartLocked((value) => ({ ...value, [item.variantId]: true }));
    } finally { setActiveVariant(undefined); }
  };

  return <div className="font-public-sans">
    <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb"><div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0"><Link to="/">⌂ Home</Link><span>›</span><span className="text-[#2da5f3]">Compare</span></div></nav>
    <main className="mx-auto min-h-[820px] max-w-[1320px] px-4 py-[72px] xl:px-0">
      {loading && !comparison && <PageState message="Loading product comparison…" busy />}
      {error && !comparison && <PageState message={error.message} action="Retry" onAction={() => void refreshComparison()} />}
      {comparison?.itemCount === 0 && !loading && <PageState message="No products to compare." action="Browse products" href="/shop" />}
      {items.length > 0 && <>
        {(error || stale || locked) && <div className="mb-5 flex items-center justify-between border border-[#f4b28d] bg-[#fff3ed] p-4 text-sm" role="status"><span>{locked ? 'Comparison status is uncertain. Reload before trying again.' : stale ? 'A saved change could not be refreshed. Showing confirmed data.' : error?.message}</span><button type="button" className="font-semibold text-[#2da5f3]" onClick={() => void refreshComparison()}>Retry</button></div>}
        {items.length === 1 && <p className="mb-5 text-sm text-[#5f6c72]">Add another product to compare.</p>}
        <div className="overflow-x-auto rounded-[3px] border border-[#e4e7e9]">
          <table className="table-fixed border-collapse text-left text-sm" style={{ minWidth: gridWidth }}>
            <thead><tr><th className="w-[276px] border-r border-[#e4e7e9] bg-white" scope="col"><span className="sr-only">Comparison attributes</span></th>{items.map((item) => <th key={item.variantId} scope="col" className="w-[336px] border-r border-[#e4e7e9] bg-white p-8 align-top font-normal last:border-r-0"><ProductCell item={item} removing={mutating || activeVariant === item.variantId || locked} wishlistDisabled={item.status === 'UNAVAILABLE' || !wishlist || wishlistLoading || wishlistMutating || Boolean(wishlistError) || activeVariant === item.variantId} saved={wishlist?.items.some((entry) => entry.variantId === item.variantId) === true} cartDisabled={item.status !== 'IN_STOCK' || !cart || cartLoading || cartMutating || activeVariant === item.variantId || cartLocked[item.variantId]} onRemove={() => void remove(item)} onWishlist={() => void toggleWishlist(item)} onCart={() => void addToCart(item)} feedback={feedback[item.variantId]} onCartRetry={() => void refreshCart().then((result) => { if (result) setCartLocked((value) => ({ ...value, [item.variantId]: false })); })}/></th>)}</tr></thead>
            <tbody>{rows.map((row, index) => <tr key={row.label} className={index % 2 === 0 ? 'bg-[#f2f4f5]' : 'bg-white'}><th scope="row" className="border-r border-[#e4e7e9] px-6 py-3 font-normal text-[#475156]">{row.label}</th>{items.map((item) => <td key={item.variantId} className="border-r border-[#e4e7e9] px-8 py-3 last:border-r-0">{row.value(item)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </>}
    </main>
  </div>;
}

function ProductCell({ item, removing, wishlistDisabled, saved, cartDisabled, onRemove, onWishlist, onCart, feedback, onCartRetry }: { readonly item: ComparisonItem; readonly removing: boolean; readonly wishlistDisabled: boolean; readonly saved: boolean; readonly cartDisabled: boolean; readonly onRemove: () => void; readonly onWishlist: () => void; readonly onCart: () => void; readonly feedback?: string; readonly onCartRetry: () => void }) {
  const options = Object.entries(item.options).filter((entry): entry is [string, string] => entry[1] !== null).map(([key, value]) => `${key}: ${value}`).join(' · ');
  const content = <><img src={item.imageUrl ?? '/images/products/product-01.png'} onError={(event) => { event.currentTarget.src = '/images/products/product-01.png'; }} alt="" className="mx-auto h-48 w-56 object-contain"/><span className="mt-5 block min-h-12 text-base leading-6">{item.name}</span><span className="mt-2 block min-h-5 text-xs text-[#77878f]">{options || '—'}</span></>;
  return <div className="relative"><button type="button" aria-label={`Remove ${item.name} from comparison`} disabled={removing} onClick={onRemove} className="absolute right-0 top-0 text-2xl text-[#929fa5] disabled:opacity-40">⊗</button>{item.status === 'UNAVAILABLE' ? content : <Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{content}</Link>}<div className="mt-5 grid grid-cols-[1fr_48px] gap-3"><button type="button" disabled={cartDisabled} onClick={onCart} className="h-12 bg-[#fa8232] px-4 font-bold text-white disabled:cursor-not-allowed disabled:bg-[#adb7bc]">ADD TO CARD <span aria-hidden>🛒</span></button><button type="button" aria-label={`${saved ? 'Remove' : 'Add'} ${item.name} ${saved ? 'from' : 'to'} wishlist`} aria-pressed={saved} disabled={wishlistDisabled} onClick={onWishlist} className="h-12 border-2 border-[#fa8232] text-2xl text-[#fa8232] disabled:border-[#e4e7e9] disabled:text-[#adb7bc]">{saved ? '♥' : '♡'}</button></div>{feedback && <p className="mt-3 text-xs" role="status">{feedback} {feedback === 'Added to cart.' && <Link to="/cart" className="font-semibold text-[#2da5f3]">View cart</Link>} {feedback.includes('cart') && cartDisabled && <button type="button" onClick={onCartRetry} className="font-semibold text-[#2da5f3]">Reload cart</button>}</p>}</div>;
}
function PageState({ message, action, href, onAction, busy = false }: { readonly message: string; readonly action?: string; readonly href?: string; readonly onAction?: () => void; readonly busy?: boolean }) { return <div className="rounded border border-[#e4e7e9] bg-[#fafafa] p-14 text-center" role={busy ? 'status' : 'alert'} aria-busy={busy}><p className="text-lg">{message}</p>{action && href && <Link to={href} className="mt-6 inline-block bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</Link>}{action && onAction && <button type="button" onClick={onAction} className="mt-6 bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</button>}</div>; }
function messageOf(value: unknown): string { return typeof value === 'object' && value !== null && 'message' in value && typeof value.message === 'string' ? value.message : 'Unable to complete your request. Please try again later.'; }
