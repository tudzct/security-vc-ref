import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ComparisonItem, SafeComparisonError } from '../api/comparison';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useCart } from '../context/CartContext';
import { useComparison } from '../context/comparison-store';
import { useWishlist } from '../context/WishlistContext';

const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(cents / 100);
const optionText = (item: ComparisonItem) => Object.entries(item.options).filter((entry): entry is [string, string] => entry[1] !== null).map(([key, value]) => `${key[0].toUpperCase()}${key.slice(1)}: ${value}`).join(' · ');
const display = (value: string | null) => value ?? '—';

export function ComparePage() {
  const { comparison, loading, error, pendingVariantId, reconciliationRequired, refresh, setIncluded } = useComparison();
  const { addItemFresh } = useCart();
  const { loading: wishlistLoading, error: wishlistError, pendingVariantId: wishlistPending, isSaved, setSaved } = useWishlist();
  const [cartPending, setCartPending] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { message: string; error: boolean }>>({});

  useEffect(() => { void refresh().catch(() => undefined); }, [refresh]);

  const remove = async (item: ComparisonItem) => {
    setFeedback((current) => ({ ...current, [item.variantId]: { message: '', error: false } }));
    try {
      const outcome = await setIncluded(item.variantId, false);
      setFeedback((current) => ({ ...current, [item.variantId]: { message: outcome.refreshError ? `${outcome.message} Saved change, refresh failed. Retry to load current comparison.` : outcome.message, error: outcome.refreshError !== null } }));
    } catch (caught: unknown) {
      const safe = caught as SafeComparisonError;
      setFeedback((current) => ({ ...current, [item.variantId]: { message: safe.message, error: true } }));
    }
  };

  const addToCart = async (item: ComparisonItem) => {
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

  const toggleWishlist = async (item: ComparisonItem) => {
    if (item.status === 'UNAVAILABLE' || wishlistLoading || wishlistError || wishlistPending !== null) return;
    setFeedback((current) => ({ ...current, [item.variantId]: { message: '', error: false } }));
    try {
      const outcome = await setSaved(item.variantId, !isSaved(item.variantId));
      setFeedback((current) => ({ ...current, [item.variantId]: { message: outcome.refreshError ? `${outcome.message} Unable to refresh your wishlist. Please try again.` : outcome.message, error: outcome.refreshError !== null } }));
    } catch (caught: unknown) {
      const safe = caught as { message?: string };
      setFeedback((current) => ({ ...current, [item.variantId]: { message: safe.message ?? 'Unable to update your wishlist. Please try again.', error: true } }));
    }
  };

  const items = comparison?.items ?? [];
  return <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'Compare']} mainClassName="compare-main">
    {loading && !comparison ? <p className="compare-state" role="status">Loading product comparison…</p> : error && !comparison ? <div className="compare-state" role="alert"><p>{error.message}</p><button type="button" onClick={() => void refresh().catch(() => undefined)}>Retry</button></div> : items.length === 0 ? <div className="compare-empty"><h1>No products to compare.</h1><Link to="/shop">Browse products</Link></div> : <section className={`compare-panel compare-count-${items.length}`} aria-label="Product comparison" aria-busy={loading || pendingVariantId !== null || cartPending !== null}>
      {items.length < 3 && <p className="compare-hint">Add another product to compare.</p>}
      {(error || reconciliationRequired) && <div className="compare-refresh-warning" role="alert"><span>{error?.message ?? 'Comparison state needs reconciliation.'}</span><button type="button" onClick={() => void refresh().catch(() => undefined)}>Retry</button></div>}
      {wishlistError && <p className="compare-resource-warning" role="alert">Wishlist is unavailable. Comparison and cart actions remain available.</p>}
      <div className="compare-table-wrap"><table className="compare-table">
        <caption className="sr-only">Side-by-side product comparison</caption>
        <thead><tr><th scope="col" aria-label="Comparison attribute" />{items.map((item) => <th scope="col" key={item.variantId}>
          <button type="button" className="compare-remove" aria-label={`Remove ${item.name} from comparison`} disabled={pendingVariantId !== null || reconciliationRequired} onClick={() => void remove(item)}>×</button>
          {item.imageUrl ? <img className="compare-image" src={item.imageUrl} alt="" onError={(event) => { event.currentTarget.src = '/images/products/raw-002.png'; event.currentTarget.alt = `${item.name} image unavailable`; }} /> : <span className="compare-image-placeholder" role="img" aria-label={`${item.name} image unavailable`} />}
          {item.status === 'UNAVAILABLE' ? <div className="compare-name"><strong>{item.name}</strong><small>{optionText(item)}</small></div> : <Link className="compare-name" to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}><strong>{item.name}</strong><small>{optionText(item)}</small></Link>}
          <div className="compare-actions"><button type="button" className="compare-cart" disabled={item.status !== 'IN_STOCK' || cartPending !== null || pendingVariantId !== null} onClick={() => void addToCart(item)}>{cartPending === item.variantId ? 'ADDING…' : 'ADD TO CARD'} <span aria-hidden>🛒</span></button><button type="button" className={`compare-heart${isSaved(item.variantId) ? ' saved' : ''}`} aria-label={`${isSaved(item.variantId) ? 'Remove' : 'Save'} ${item.name} ${isSaved(item.variantId) ? 'from' : 'to'} wishlist`} disabled={item.status === 'UNAVAILABLE' || wishlistLoading || wishlistError !== null || wishlistPending !== null} onClick={() => void toggleWishlist(item)}>{isSaved(item.variantId) ? '♥' : '♡'}</button></div>
          {feedback[item.variantId]?.message && <p className={`compare-feedback${feedback[item.variantId].error ? ' error' : ''}`} role={feedback[item.variantId].error ? 'alert' : 'status'}>{feedback[item.variantId].message} {feedback[item.variantId].message === 'Added to cart.' && <Link to="/cart">View cart</Link>}</p>}
        </th>)}</tr></thead>
        <tbody>
          <CompareRow label="Customer feedback" items={items} render={(item) => item.status === 'UNAVAILABLE' || item.reviewCount === null ? '—' : item.reviewCount === 0 || item.ratingAverage === null ? 'No reviews yet.' : <span className="compare-rating"><span aria-label={`${item.ratingAverage} out of 5 stars`}>{'★'.repeat(Math.round(item.ratingAverage))}{'☆'.repeat(5 - Math.round(item.ratingAverage))}</span> <small>({item.reviewCount.toLocaleString()})</small></span>} />
          <CompareRow label="Price" items={items} render={(item) => item.price === null ? '—' : <strong className="compare-price">{money(item.price)}</strong>} />
          <CompareRow label="Sold by" items={items} render={(item) => display(item.sellerName)} />
          <CompareRow label="Brand" items={items} render={(item) => display(item.brandName)} />
          <CompareRow label="Model" items={items} render={(item) => display(item.model)} />
          <CompareRow label="Stock status" items={items} render={(item) => <strong className={`compare-stock ${item.status.toLowerCase()}`}>{item.status === 'IN_STOCK' ? 'IN STOCK' : item.status === 'OUT_OF_STOCK' ? 'OUT OF STOCK' : 'UNAVAILABLE'}</strong>} />
          <CompareRow label="Size" items={items} render={(item) => display(item.size)} />
          <CompareRow label="Weight" items={items} render={(item) => display(item.weight)} />
        </tbody>
      </table></div>
    </section>}
  </CliconAuthLayout>;
}

function CompareRow({ label, items, render }: { readonly label: string; readonly items: readonly ComparisonItem[]; readonly render: (item: ComparisonItem) => ReactNode }) {
  return <tr><th scope="row">{label}:</th>{items.map((item) => <td key={item.variantId}>{render(item)}</td>)}</tr>;
}
