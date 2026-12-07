import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { getCart, addCartItem } from '../api/cart';
import { getComparison, ensureComparisonMembership, type ComparisonItem, type ComparisonState } from '../api/comparison';
import { getWishlist, ensureWishlistMembership } from '../api/wishlist';
import { useCart } from '../context/useCart';
import './compare.css';

type LoadStatus = 'loading' | 'ready' | 'error';

function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return error instanceof Error ? error.message : 'Unable to complete your request. Please try again later.';
}

function price(cents: number | null): string {
  if (cents === null) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(cents / 100);
}

function optionSummary(item: ComparisonItem): string {
  return Object.entries(item.options)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    .map(([key, value]) => `${key.charAt(0).toUpperCase()}${key.slice(1)}: ${value}`)
    .join(' · ');
}

function productHref(item: ComparisonItem): string {
  return `/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`;
}

export function ComparePage() {
  const { setCart, setMutationBlocked } = useCart();
  const [comparison, setComparison] = useState<ComparisonState | null>(null);
  const [comparisonStatus, setComparisonStatus] = useState<LoadStatus>('loading');
  const [comparisonError, setComparisonError] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [wishlistStatus, setWishlistStatus] = useState<LoadStatus>('loading');
  const [wishlistError, setWishlistError] = useState<string | null>(null);
  const [comparisonBusyId, setComparisonBusyId] = useState<string | null>(null);
  const [comparisonUncertainId, setComparisonUncertainId] = useState<string | null>(null);
  const [wishlistBusyId, setWishlistBusyId] = useState<string | null>(null);
  const [wishlistUncertainId, setWishlistUncertainId] = useState<string | null>(null);
  const [cartBusyId, setCartBusyId] = useState<string | null>(null);
  const [rowMessages, setRowMessages] = useState<Record<string, string>>({});
  const comparisonRequest = useRef(0);
  const wishlistRequest = useRef(0);
  const comparisonLock = useRef(false);
  const wishlistLock = useRef(false);

  const refreshComparison = useCallback(async (signal?: AbortSignal): Promise<ComparisonState> => {
    const requestId = ++comparisonRequest.current;
    setComparisonStatus('loading');
    setComparisonError(null);
    try {
      const next = await getComparison(signal);
      if (!signal?.aborted && requestId === comparisonRequest.current) {
        setComparison(next);
        setComparisonStatus('ready');
      }
      return next;
    } catch (error: unknown) {
      if (!signal?.aborted && requestId === comparisonRequest.current) {
        setComparisonStatus('error');
        setComparisonError(errorMessage(error));
      }
      throw error;
    }
  }, []);

  const refreshWishlist = useCallback(async (signal?: AbortSignal): Promise<Set<string>> => {
    const requestId = ++wishlistRequest.current;
    setWishlistStatus('loading');
    setWishlistError(null);
    try {
      const next = await getWishlist(signal);
      const ids = new Set(next.items.map((item) => item.variantId));
      if (!signal?.aborted && requestId === wishlistRequest.current) {
        setWishlistIds(ids);
        setWishlistStatus('ready');
      }
      return ids;
    } catch (error: unknown) {
      if (!signal?.aborted && requestId === wishlistRequest.current) {
        setWishlistStatus('error');
        setWishlistError(errorMessage(error));
      }
      throw error;
    }
  }, []);

  useEffect(() => {
    const comparisonController = new AbortController();
    const wishlistController = new AbortController();
    void refreshComparison(comparisonController.signal).catch(() => undefined);
    void refreshWishlist(wishlistController.signal).catch(() => undefined);
    return () => {
      comparisonController.abort();
      wishlistController.abort();
    };
  }, [refreshComparison, refreshWishlist]);

  async function removeFromComparison(item: ComparisonItem): Promise<void> {
    if (comparisonLock.current || comparisonUncertainId === item.variantId) return;
    comparisonLock.current = true;
    setComparisonBusyId(item.variantId);
    setRowMessages((current) => ({ ...current, [item.variantId]: '' }));
    try {
      await ensureComparisonMembership(item.variantId, false);
      setComparison((current) => current ? {
        itemCount: Math.max(0, current.itemCount - (current.items.some((candidate) => candidate.variantId === item.variantId) ? 1 : 0)),
        items: current.items.filter((candidate) => candidate.variantId !== item.variantId),
      } : current);
      setComparisonUncertainId(null);
      try {
        await refreshComparison();
      } catch {
        setRowMessages((current) => ({ ...current, [item.variantId]: 'Removed from comparison. The table could not be refreshed; retry to check for newer changes.' }));
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && !error.response) {
        setComparisonUncertainId(item.variantId);
        try {
          const reconciled = await refreshComparison();
          const isIncluded = reconciled.items.some((candidate) => candidate.variantId === item.variantId);
          setComparisonUncertainId(null);
          setRowMessages((current) => ({ ...current, [item.variantId]: isIncluded ? 'The configuration is still in comparison.' : 'Removed from comparison.' }));
        } catch {
          setComparisonError('The comparison change is uncertain. Reload comparison before trying again.');
        }
      } else {
        setRowMessages((current) => ({ ...current, [item.variantId]: errorMessage(error) }));
      }
    } finally {
      comparisonLock.current = false;
      setComparisonBusyId(null);
    }
  }

  async function retryComparisonReconciliation(): Promise<void> {
    try {
      const reconciled = await refreshComparison();
      setComparisonUncertainId(null);
      if (comparisonUncertainId) {
        const included = reconciled.items.some((item) => item.variantId === comparisonUncertainId);
        setRowMessages((current) => ({ ...current, [comparisonUncertainId]: included ? 'The configuration is still in comparison.' : 'Removed from comparison.' }));
      }
    } catch {
      setComparisonError('The comparison change is uncertain. Reload comparison before trying again.');
    }
  }

  async function toggleWishlist(item: ComparisonItem): Promise<void> {
    if (wishlistLock.current || wishlistStatus !== 'ready' || wishlistUncertainId === item.variantId) return;
    const included = wishlistIds.has(item.variantId);
    const desired = !included;
    wishlistLock.current = true;
    setWishlistBusyId(item.variantId);
    setRowMessages((current) => ({ ...current, [`wishlist-${item.variantId}`]: '' }));
    try {
      await ensureWishlistMembership(item.variantId, desired);
      setWishlistIds((current) => {
        const next = new Set(current);
        if (desired) next.add(item.variantId); else next.delete(item.variantId);
        return next;
      });
      setWishlistUncertainId(null);
      setRowMessages((current) => ({ ...current, [`wishlist-${item.variantId}`]: desired ? 'Saved to wishlist.' : 'Removed from wishlist.' }));
      try {
        const refreshed = await getWishlist();
        setWishlistIds(new Set(refreshed.items.map((entry) => entry.variantId)));
        setWishlistStatus('ready');
        setWishlistError(null);
      } catch {
        setWishlistError('Wishlist changed, but could not be refreshed. The confirmed change is shown; retry to check for newer changes.');
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && !error.response) {
        setWishlistUncertainId(item.variantId);
        try {
          const refreshed = await getWishlist();
          const ids = new Set(refreshed.items.map((entry) => entry.variantId));
          setWishlistIds(ids);
          setWishlistStatus('ready');
          setWishlistUncertainId(null);
          setRowMessages((current) => ({ ...current, [`wishlist-${item.variantId}`]: ids.has(item.variantId) === desired ? 'Wishlist change confirmed.' : 'Wishlist change was not saved.' }));
        } catch {
          setWishlistError('The wishlist change is uncertain. Reload wishlist state before trying again.');
        }
      } else {
        setRowMessages((current) => ({ ...current, [`wishlist-${item.variantId}`]: errorMessage(error) }));
      }
    } finally {
      wishlistLock.current = false;
      setWishlistBusyId(null);
    }
  }

  async function reconcileWishlist(): Promise<void> {
    try {
      const ids = await refreshWishlist();
      setWishlistUncertainId(null);
      if (wishlistUncertainId) {
        setRowMessages((current) => ({ ...current, [`wishlist-${wishlistUncertainId}`]: ids.has(wishlistUncertainId) ? 'Wishlist change confirmed.' : 'Wishlist change was not saved.' }));
      }
    } catch {
      setWishlistError('Unable to load your wishlist. Retry before changing a heart.');
    }
  }

  async function addToCart(item: ComparisonItem): Promise<void> {
    if (item.status !== 'IN_STOCK' || cartBusyId !== null) return;
    setCartBusyId(item.variantId);
    setRowMessages((current) => ({ ...current, [`cart-${item.variantId}`]: '' }));
    try {
      const current = await getCart();
      setCart(current);
      const next = await addCartItem({ variantId: item.variantId, quantity: 1, expectedRevision: current.revision });
      setCart(next);
      setMutationBlocked(false);
      setRowMessages((currentMessages) => ({ ...currentMessages, [`cart-${item.variantId}`]: 'Added to cart.' }));
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && !error.response) {
        try {
          await getCart().then(setCart);
          setMutationBlocked(false);
          setRowMessages((current) => ({ ...current, [`cart-${item.variantId}`]: 'Cart response was not received. The cart was reloaded; verify it before adding again.' }));
        } catch {
          setMutationBlocked(true);
          setRowMessages((current) => ({ ...current, [`cart-${item.variantId}`]: 'Cart result is uncertain. Reload the cart before trying again.' }));
        }
      } else {
        setRowMessages((current) => ({ ...current, [`cart-${item.variantId}`]: errorMessage(error) }));
      }
    } finally {
      setCartBusyId(null);
    }
  }

  if (!comparison && comparisonStatus === 'loading') {
    return <main className="compare-state site-width" aria-live="polite"><span className="compare-spinner" />Loading product comparison…</main>;
  }
  if (!comparison && comparisonStatus === 'error') {
    return <main className="compare-state site-width" role="alert"><h1>Unable to load product comparison. Please try again.</h1><p>{comparisonError}</p><button type="button" onClick={() => void refreshComparison().catch(() => undefined)}>Retry</button></main>;
  }
  if (!comparison) return <main className="compare-state site-width" aria-live="polite"><span className="compare-spinner" />Loading product comparison…</main>;

  const items = comparison.items;
  const unavailable = (item: ComparisonItem) => item.status === 'UNAVAILABLE';
  const rows: Array<{ label: string; render: (item: ComparisonItem) => ReactNode }> = [
    { label: 'Customer feedback:', render: (item) => item.reviewCount === null ? <span aria-label="Feedback unavailable">—</span> : item.reviewCount === 0 ? <span>No reviews yet.</span> : <span className="compare-feedback"><span aria-label={`${item.ratingAverage?.toFixed(1) ?? '0'} out of 5 stars`}>{'★'.repeat(Math.round(item.ratingAverage ?? 0))}{'☆'.repeat(5 - Math.round(item.ratingAverage ?? 0))}</span><small>({item.reviewCount.toLocaleString()} User feedback)</small></span> },
    { label: 'Price:', render: (item) => <strong className="compare-price">{price(item.price)}</strong> },
    { label: 'Sold by:', render: (item) => item.sellerName ?? '—' },
    { label: 'Brand:', render: (item) => item.brandName ?? '—' },
    { label: 'Model:', render: (item) => item.model ?? '—' },
    { label: 'Stock status:', render: (item) => <span className={`compare-stock compare-stock-${item.status.toLowerCase().replaceAll('_', '-')}`}>{item.status === 'IN_STOCK' ? 'IN STOCK' : item.status === 'OUT_OF_STOCK' ? 'OUT OF STOCK' : 'UNAVAILABLE'}</span> },
    { label: 'Size:', render: (item) => item.size ?? '—' },
    { label: 'Weight:', render: (item) => item.weight ?? '—' },
  ];

  return (
    <main className="compare-page">
      <nav className="compare-breadcrumb" aria-label="Breadcrumb"><div className="site-width"><Link to="/">Home</Link><span>›</span><strong>Compare</strong></div></nav>
      <div className="site-width compare-content">
        <section className="compare-card" aria-labelledby="compare-heading">
          <h1 id="compare-heading">Compare Products</h1>
          {comparisonStatus === 'error' && <div className="compare-notice" role="alert">{comparisonError || 'Unable to refresh product comparison.'}<button type="button" onClick={() => void retryComparisonReconciliation()}>Retry</button></div>}
          {wishlistError && <div className="compare-notice" role="alert">{wishlistError}<button type="button" onClick={() => void reconcileWishlist()}>Retry wishlist</button></div>}
          {items.length === 0 ? (
            <div className="compare-empty"><p>No products to compare.</p><Link to="/shop">Browse products</Link></div>
          ) : (
            <>
              {items.length === 1 && <p className="compare-partial-hint">Add another product to compare.</p>}
              <div className="compare-table-scroll">
                <table className="compare-table">
                  <thead><tr>
                    <th className="compare-label-column" scope="col"><span className="sr-only">Comparison attributes</span></th>
                    {items.map((item) => {
                      const isUnavailable = unavailable(item);
                      const href = productHref(item);
                      const options = optionSummary(item);
                      return <th key={item.variantId} className="compare-product-column" scope="col">
                        <div className="compare-product-card">
                          <button className="compare-remove" type="button" aria-label={`Remove ${item.name}${options ? `, ${options}` : ''} from comparison`} disabled={comparisonBusyId !== null || comparisonStatus === 'loading' || comparisonUncertainId === item.variantId} onClick={() => void removeFromComparison(item)}>{comparisonBusyId === item.variantId ? '…' : '×'}</button>
                          {isUnavailable ? <span className="compare-image"><img src={item.imageUrl || '/product-placeholder.svg'} alt="" onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} /></span>
                            : <Link className="compare-image" to={href}><img src={item.imageUrl || '/product-placeholder.svg'} alt={item.name} onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} /></Link>}
                          {isUnavailable ? <span className="compare-product-name">{item.name}</span> : <Link className="compare-product-name" to={href}>{item.name}</Link>}
                          {options && <p className="compare-options">{options}</p>}
                          {isUnavailable && <p className="compare-unavailable-note">Product configuration is no longer available.</p>}
                          <div className="compare-product-actions">
                            <button className="compare-cart-button" type="button" disabled={item.status !== 'IN_STOCK' || cartBusyId !== null} onClick={() => void addToCart(item)}>{cartBusyId === item.variantId ? 'ADDING…' : 'ADD TO CARD'}<span aria-hidden="true">🛒</span></button>
                            <button className={`compare-heart-button${wishlistIds.has(item.variantId) ? ' is-saved' : ''}`} type="button" aria-label={`${wishlistIds.has(item.variantId) ? 'Remove' : 'Add'} ${item.name}${options ? `, ${options}` : ''} ${wishlistIds.has(item.variantId) ? 'from' : 'to'} wishlist`} aria-pressed={wishlistIds.has(item.variantId)} disabled={isUnavailable || wishlistStatus !== 'ready' || wishlistBusyId !== null || wishlistUncertainId === item.variantId} onClick={() => void toggleWishlist(item)}>{wishlistBusyId === item.variantId ? '…' : wishlistIds.has(item.variantId) ? '♥' : '♡'}</button>
                          </div>
                          {rowMessages[`cart-${item.variantId}`] && <p className="compare-row-message" role="status">{rowMessages[`cart-${item.variantId}`]}{rowMessages[`cart-${item.variantId}`] === 'Added to cart.' && <> <Link to="/cart">View cart</Link></>}</p>}
                          {rowMessages[`wishlist-${item.variantId}`] && <p className="compare-row-message" role="status">{rowMessages[`wishlist-${item.variantId}`]}</p>}
                          {rowMessages[item.variantId] && <p className="compare-row-message" role="status">{rowMessages[item.variantId]}</p>}
                          {comparisonUncertainId === item.variantId && <button className="compare-reconcile-button" type="button" onClick={() => void retryComparisonReconciliation()}>Reload comparison before retrying</button>}
                          {wishlistUncertainId === item.variantId && <button className="compare-reconcile-button" type="button" onClick={() => void reconcileWishlist()}>Reload wishlist before retrying</button>}
                        </div>
                      </th>;
                    })}
                    {items.length < 3 && <th className="compare-add-column" scope="col"><Link to="/shop">Add another product to compare</Link></th>}
                  </tr></thead>
                  <tbody>{rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{items.map((item) => <td key={item.variantId}>{row.render(item)}</td>)}{items.length < 3 && <td className="compare-add-cell"><span aria-hidden="true">＋</span></td>}</tr>)}</tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
