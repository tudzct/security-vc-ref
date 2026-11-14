import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { WishlistItem, WishlistUiError } from '../api/wishlist';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function WishlistPage() {
  const { wishlist, loading, mutating, error, refreshWishlist, setSaved } = useWishlist();
  const { cart, loading: cartLoading, mutating: cartMutating, addItem, refreshCart } = useCart();
  const [activeVariant, setActiveVariant] = useState<string>();
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [lockedCart, setLockedCart] = useState<Record<string, boolean>>({});

  useEffect(() => { void refreshWishlist(); }, [refreshWishlist]);

  const remove = async (item: WishlistItem) => {
    setActiveVariant(item.variantId);
    setFeedback((current) => ({ ...current, [item.variantId]: '' }));
    try { await setSaved(item.variantId, false); }
    catch (caught: unknown) { setFeedback((current) => ({ ...current, [item.variantId]: asMessage(caught) })); }
    finally { setActiveVariant(undefined); }
  };

  const addToCart = async (item: WishlistItem) => {
    if (!cart || item.status !== 'IN_STOCK' || lockedCart[item.variantId]) return;
    setActiveVariant(item.variantId);
    setFeedback((current) => ({ ...current, [item.variantId]: '' }));
    try {
      const current = await refreshCart();
      if (!current) throw { message: 'Unable to load your cart. Please try again.' };
      await addItem(item.variantId, 1, current.revision);
      setFeedback((value) => ({ ...value, [item.variantId]: 'Added to cart.' }));
    } catch (caught: unknown) {
      const mapped = caught as Partial<WishlistUiError>;
      setFeedback((value) => ({ ...value, [item.variantId]: asMessage(caught) }));
      if (mapped.uncertainMutation) setLockedCart((value) => ({ ...value, [item.variantId]: true }));
      await Promise.all([refreshCart(), refreshWishlist()]);
    } finally { setActiveVariant(undefined); }
  };

  return <div className="font-public-sans">
    <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb"><div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0"><Link to="/">⌂ Home</Link><span>›</span><span className="text-[#2da5f3]">Wishlist</span></div></nav>
    <main className="mx-auto min-h-[718px] max-w-[1320px] px-4 py-[72px] xl:px-0">
      <section aria-labelledby="wishlist-heading" className="overflow-hidden rounded-[3px] border border-[#e4e7e9]">
        <h1 id="wishlist-heading" className="px-6 py-5 text-lg font-medium">Wishlist</h1>
        {loading && !wishlist && <State message="Loading your wishlist…" busy />}
        {error && !wishlist && <State message={error.message} action="Retry" onAction={() => void refreshWishlist()} />}
        {wishlist?.itemCount === 0 && !loading && <State message="Your wishlist is empty." action="Browse products" href="/shop" />}
        {wishlist && wishlist.itemCount > 0 && <div className="overflow-x-auto">
          <div className="grid min-w-[980px] grid-cols-[minmax(420px,1fr)_224px_224px_244px_48px] bg-[#f2f4f5] px-6 py-3 text-xs font-medium uppercase text-[#475156]"><span>Products</span><span>Price</span><span>Stock Status</span><span>Actions</span><span /></div>
          <ul className="divide-y divide-[#e4e7e9]">{wishlist.items.map((item) => <li key={item.variantId} className="grid min-w-[980px] grid-cols-[minmax(420px,1fr)_224px_224px_244px_48px] items-center px-6 py-6 text-sm">
            <div className="flex items-center gap-5 pr-8"><div className="flex size-20 shrink-0 items-center justify-center bg-[#f7f7f7]"><img alt="" src={item.imageUrl ?? '/images/products/product-01.png'} onError={(event) => { event.currentTarget.src = '/images/products/product-01.png'; }} className="max-h-16 max-w-16 object-contain" /></div><div>{item.status === 'UNAVAILABLE' ? <span>{item.name}</span> : <Link className="hover:text-[#2da5f3]" to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{item.name}</Link>}<p className="mt-1 text-xs text-[#77878f]">{formatOptions(item)}</p></div></div>
            <div>{item.price === null ? <><span>—</span><p className="text-xs text-[#77878f]">Price unavailable</p></> : <span>{item.compareAtPrice !== null && <span className="mr-2 text-[#929fa5] line-through">{money.format(item.compareAtPrice / 100)}</span>}<strong className="font-medium">{money.format(item.price / 100)}</strong></span>}</div>
            <strong className={`font-semibold ${item.status === 'IN_STOCK' ? 'text-[#2db224]' : 'text-[#ee5858]'}`}>{item.status === 'IN_STOCK' ? 'IN STOCK' : item.status === 'OUT_OF_STOCK' ? 'OUT OF STOCK' : 'UNAVAILABLE'}</strong>
            <div><button type="button" disabled={item.status !== 'IN_STOCK' || cartLoading || cartMutating || activeVariant === item.variantId || lockedCart[item.variantId]} onClick={() => void addToCart(item)} className="h-12 bg-[#fa8232] px-6 font-bold text-white disabled:cursor-not-allowed disabled:bg-[#adb7bc]">ADD TO CARD　🛒</button>{feedback[item.variantId] && <p className="mt-2 text-xs" role="status">{feedback[item.variantId]} {feedback[item.variantId] === 'Added to cart.' && <Link className="font-semibold text-[#2da5f3]" to="/cart">View cart</Link>}</p>}</div>
            <button type="button" aria-label={`Remove ${item.name} from wishlist`} disabled={mutating || activeVariant === item.variantId} onClick={() => void remove(item)} className="text-2xl text-[#929fa5] disabled:opacity-40">⊗</button>
          </li>)}</ul>
        </div>}
      </section>
    </main>
  </div>;
}

function State({ message, busy = false, action, href, onAction }: { readonly message: string; readonly busy?: boolean; readonly action?: string; readonly href?: string; readonly onAction?: () => void }) {
  return <div className="flex min-h-72 flex-col items-center justify-center p-10 text-center" role={busy ? 'status' : undefined} aria-busy={busy}><p className="text-lg">{message}</p>{action && href && <Link to={href} className="mt-5 bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</Link>}{action && onAction && <button type="button" onClick={onAction} className="mt-5 bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</button>}</div>;
}
function formatOptions(item: WishlistItem): string { return Object.entries(item.options).filter((entry): entry is [string, string] => typeof entry[1] === 'string').map(([key, value]) => `${key}: ${value}`).join(' · '); }
function asMessage(value: unknown): string { return typeof value === 'object' && value !== null && 'message' in value && typeof value.message === 'string' ? value.message : 'Unable to complete your request. Please try again later.'; }
