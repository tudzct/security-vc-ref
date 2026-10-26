import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { SafeWishlistError, WishlistItem } from '../api/wishlist';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(cents / 100);
const optionText = (item: WishlistItem) => Object.entries(item.options).filter((entry): entry is [string, string] => entry[1] !== null).map(([key, value]) => `${key[0].toUpperCase()}${key.slice(1)}: ${value}`).join(' · ');

export function WishlistPage() {
  const { wishlist, loading, error, pendingVariantId, refresh, setSaved } = useWishlist();
  const { addItemFresh } = useCart();
  const [cartPending, setCartPending] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { message: string; error: boolean }>>({});

  useEffect(() => { void refresh().catch(() => undefined); }, [refresh]);

  const remove = async (item: WishlistItem) => {
    setFeedback((current) => ({ ...current, [item.variantId]: { message: '', error: false } }));
    try {
      const outcome = await setSaved(item.variantId, false);
      const message = outcome.refreshError ? `${outcome.message} Unable to refresh your wishlist. Please try again.` : outcome.message;
      setFeedback((current) => ({ ...current, [item.variantId]: { message, error: outcome.refreshError !== null } }));
    } catch (caught: unknown) {
      const safe = caught as SafeWishlistError;
      setFeedback((current) => ({ ...current, [item.variantId]: { message: safe.message, error: true } }));
    }
  };

  const addToCart = async (item: WishlistItem) => {
    if (item.status !== 'IN_STOCK' || cartPending !== null) return;
    setCartPending(item.variantId);
    setFeedback((current) => ({ ...current, [item.variantId]: { message: '', error: false } }));
    try {
      await addItemFresh(item.variantId);
      setFeedback((current) => ({ ...current, [item.variantId]: { message: 'Added to cart.', error: false } }));
    } catch (caught: unknown) {
      const safe = caught as { message?: string };
      setFeedback((current) => ({ ...current, [item.variantId]: { message: safe.message ?? 'Unable to update your cart. Please try again.', error: true } }));
    } finally {
      setCartPending(null);
    }
  };

  return <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'Wishlist']} mainClassName="wishlist-main">
    <section className="wishlist-panel" aria-busy={loading || pendingVariantId !== null || cartPending !== null}>
      <h1>Wishlist</h1>
      {loading && !wishlist ? <p className="wishlist-state" role="status">Loading your wishlist…</p> : error && !wishlist ? <div className="wishlist-state" role="alert"><p>{error.message}</p><button type="button" onClick={() => void refresh().catch(() => undefined)}>Retry</button></div> : !wishlist || wishlist.items.length === 0 ? <div className="wishlist-empty"><h2>Your wishlist is empty.</h2><Link to="/shop">Browse products</Link></div> : <>
        <div className="wishlist-heading"><span>PRODUCTS</span><span>PRICE</span><span>STOCK STATUS</span><span>ACTIONS</span></div>
        <div>{wishlist.items.map((item) => {
          const product = <>{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span className="wishlist-image-placeholder" aria-hidden="true" />}<span><b>{item.name}</b>{optionText(item) && <small>{optionText(item)}</small>}</span></>;
          return <article className="wishlist-row" key={item.variantId}>
            <div className="wishlist-product">{item.status === 'UNAVAILABLE' ? <div>{product}</div> : <Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>{product}</Link>}</div>
            <div className="wishlist-price">{item.price === null ? <><strong>—</strong><small>Price unavailable</small></> : <>{item.compareAtPrice !== null && <del>{money(item.compareAtPrice)}</del>}<strong>{money(item.price)}</strong></>}</div>
            <strong className={`wishlist-stock ${item.status.toLowerCase()}`}>{item.status === 'IN_STOCK' ? 'IN STOCK' : item.status === 'OUT_OF_STOCK' ? 'OUT OF STOCK' : 'UNAVAILABLE'}</strong>
            <div className="wishlist-actions"><button type="button" className="wishlist-cart-button" disabled={item.status !== 'IN_STOCK' || cartPending !== null || pendingVariantId !== null} onClick={() => void addToCart(item)}>{cartPending === item.variantId ? 'ADDING…' : 'ADD TO CARD 🛒'}</button><button type="button" className="wishlist-remove" aria-label={`Remove ${item.name}`} disabled={pendingVariantId !== null || cartPending !== null} onClick={() => void remove(item)}>×</button></div>
            {feedback[item.variantId]?.message && <p className={`wishlist-feedback${feedback[item.variantId].error ? ' error' : ''}`} role={feedback[item.variantId].error ? 'alert' : 'status'}>{feedback[item.variantId].message} {feedback[item.variantId].message === 'Added to cart.' && <Link to="/cart">View cart</Link>}</p>}
          </article>;
        })}</div>
      </>}
    </section>
  </CliconAuthLayout>;
}
