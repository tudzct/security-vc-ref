import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { addCartItem, getCart } from '../api/cart';
import type { WishlistItem } from '../api/wishlist';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import removeIcon from '../assets/clicon/cart/remove.svg';
import './wishlist.css';

function formatPrice(cents: number | null): string {
  if (cents === null) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(cents / 100);
}

function optionSummary(item: WishlistItem): string {
  return Object.entries(item.options)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    .map(([key, value]) => `${key.charAt(0).toUpperCase()}${key.slice(1)}: ${value}`)
    .join(' · ');
}

function safeErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return error instanceof Error ? error.message : 'Unable to complete your request. Please try again later.';
}

function statusLabel(status: WishlistItem['status']): string {
  if (status === 'OUT_OF_STOCK') return 'OUT OF STOCK';
  if (status === 'UNAVAILABLE') return 'UNAVAILABLE';
  return 'IN STOCK';
}

export function WishlistPage() {
  const { wishlist, status, errorMessage, mutatingVariantId, refreshWishlist, ensureMembership } = useWishlist();
  const { setCart, setMutationBlocked, mutationBlocked } = useCart();
  const [cartActionVariantId, setCartActionVariantId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, string>>({});

  useEffect(() => {
    const controller = new AbortController();
    void refreshWishlist(controller.signal).catch(() => undefined);
    return () => controller.abort();
  }, [refreshWishlist]);

  async function removeSavedVariant(item: WishlistItem): Promise<void> {
    setMessages((current) => ({ ...current, [item.variantId]: '' }));
    try {
      await ensureMembership(item.variantId, false);
      setMessages((current) => ({ ...current, [item.variantId]: 'Removed from wishlist.' }));
    } catch (error: unknown) {
      setMessages((current) => ({ ...current, [item.variantId]: safeErrorMessage(error) }));
    }
  }

  async function addSavedVariantToCart(item: WishlistItem): Promise<void> {
    if (item.status !== 'IN_STOCK' || mutationBlocked || cartActionVariantId !== null) return;
    setCartActionVariantId(item.variantId);
    setMessages((current) => ({ ...current, [item.variantId]: '' }));
    try {
      const currentCart = await getCart();
      setCart(currentCart);
      const nextCart = await addCartItem({ variantId: item.variantId, quantity: 1, expectedRevision: currentCart.revision });
      setCart(nextCart);
      setMutationBlocked(false);
      setMessages((current) => ({ ...current, [item.variantId]: 'Added to cart. View cart.' }));
    } catch (error: unknown) {
      const message = safeErrorMessage(error);
      if (!axios.isAxiosError(error) || !error.response) {
        setMutationBlocked(true);
        try {
          await getCart().then((currentCart) => {
            setCart(currentCart);
            setMutationBlocked(false);
          });
        } catch {
          setMutationBlocked(true);
        }
        setMessages((current) => ({ ...current, [item.variantId]: 'Cart result was uncertain. Reload the cart before trying again.' }));
      } else {
        setMessages((current) => ({ ...current, [item.variantId]: message }));
      }
    } finally {
      setCartActionVariantId(null);
    }
  }

  if (status === 'loading' && !wishlist) {
    return <main className="wishlist-state site-width" aria-live="polite"><span className="wishlist-spinner" />Loading your wishlist…</main>;
  }
  if (!wishlist && status === 'error') {
    return <main className="wishlist-state site-width" role="alert"><h1>Unable to load your wishlist.</h1><p>{errorMessage}</p><button type="button" onClick={() => void refreshWishlist().catch(() => undefined)}>Retry</button></main>;
  }
  if (!wishlist) return <main className="wishlist-state site-width" aria-live="polite"><span className="wishlist-spinner" />Loading your wishlist…</main>;

  return (
    <main className="wishlist-page">
      <nav className="wishlist-breadcrumb" aria-label="Breadcrumb"><div className="site-width"><Link to="/">Home</Link><span>›</span><Link to="/shop">Shop</Link><span>›</span><strong>Wishlist</strong></div></nav>
      <div className="site-width wishlist-content">
        <section className="wishlist-card" aria-labelledby="wishlist-heading">
          <h1 id="wishlist-heading">Wishlist</h1>
          {status === 'error' && <div className="wishlist-notice" role="alert">{errorMessage || 'Unable to refresh your wishlist.'}<button type="button" onClick={() => void refreshWishlist().catch(() => undefined)}>Retry</button></div>}
          {wishlist.itemCount === 0 ? (
            <div className="wishlist-empty"><p>Your wishlist is empty.</p><Link to="/shop">Browse products</Link></div>
          ) : (
            <div className="wishlist-table-scroll">
              <table className="wishlist-table">
                <thead><tr><th scope="col">PRODUCTS</th><th scope="col">PRICE</th><th scope="col">STOCK STATUS</th><th scope="col">ACTIONS</th></tr></thead>
                <tbody>
                  {wishlist.items.map((item) => {
                    const unavailable = item.status === 'UNAVAILABLE';
                    const optionText = optionSummary(item);
                    const productHref = `/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`;
                    const actionBlocked = status !== 'ready' || mutatingVariantId !== null;
                    return <tr key={item.variantId}>
                      <td>
                        <div className="wishlist-product">
                          {unavailable ? <span className="wishlist-image"><img src={item.imageUrl || '/product-placeholder.svg'} alt="" onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} /></span>
                            : <Link className="wishlist-image" to={productHref}><img src={item.imageUrl || '/product-placeholder.svg'} alt="" onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} /></Link>}
                          <div>{unavailable ? <span className="wishlist-product-name">{item.name}</span> : <Link className="wishlist-product-name" to={productHref}>{item.name}</Link>}
                            {optionText && <p className="wishlist-options">{optionText}</p>}
                            {unavailable && <p className="wishlist-unavailable-note">Product configuration is no longer available.</p>}
                          </div>
                        </div>
                      </td>
                      <td className="wishlist-price">{item.price === null ? <span aria-label="Price unavailable">—</span> : <><strong>{formatPrice(item.price)}</strong>{item.compareAtPrice !== null && <del>{formatPrice(item.compareAtPrice)}</del>}</>}</td>
                      <td><span className={`wishlist-stock wishlist-stock-${item.status.toLowerCase().replaceAll('_', '-')}`}>{statusLabel(item.status)}</span>{item.status === 'UNAVAILABLE' && <span className="wishlist-price-note">Price unavailable</span>}</td>
                      <td><div className="wishlist-actions">
                        <button className="wishlist-add-cart" type="button" disabled={item.status !== 'IN_STOCK' || actionBlocked || cartActionVariantId !== null || mutationBlocked} onClick={() => void addSavedVariantToCart(item)}>{cartActionVariantId === item.variantId ? 'ADDING…' : 'ADD TO CARD'}<span aria-hidden="true">🛒</span></button>
                        <button className="wishlist-remove" type="button" aria-label={`Remove ${item.name}${optionText ? `, ${optionText}` : ''} from wishlist`} disabled={actionBlocked} onClick={() => void removeSavedVariant(item)}><img src={removeIcon} alt="" /></button>
                      </div>{messages[item.variantId] && <p className="wishlist-row-message" role="status">{messages[item.variantId].includes('View cart.') ? <>Added to cart. <Link to="/cart">View cart</Link></> : messages[item.variantId]}</p>}</td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
