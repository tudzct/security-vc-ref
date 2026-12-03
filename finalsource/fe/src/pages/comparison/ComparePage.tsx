import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { addCartItem, getCart, publishCartChanged } from '../../api/cart';
import { getComparison, removeComparisonItem, type Comparison, type ComparisonItem } from '../../api/comparison';
import type { ApiError } from '../../api/types';
import { getWishlist, removeWishlistItem, saveWishlistItem } from '../../api/wishlist';
import cartIcon from '../../assets/figma/uc010/a5f45.svg';
import heartIcon from '../../assets/figma/uc010/ef352.svg';
import removeIcon from '../../assets/figma/uc010/ec3d9.svg';

const KNOWN_ERRORS = new Set([
  'Please correct the highlighted fields.',
  'This product configuration is not available.',
  'You can compare at most 3 product configurations. Remove one before adding another.',
  'The product catalog is temporarily unavailable. Please try again later.',
  'Product comparison is temporarily unavailable. Please try again later.',
  'The cart is temporarily unavailable. Please try again later.',
  'Unable to complete your request. Please try again later.',
]);

function safeError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const message = error.response?.data.message;
    if (typeof message === 'string' && KNOWN_ERRORS.has(message)) return message;
  }
  return 'Unable to connect. Please check your connection and try again.';
}

function money(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function optionSummary(item: ComparisonItem): string {
  return [item.options.color, item.options.size, item.options.memory, item.options.storage].filter((value): value is string => Boolean(value)).join(' · ');
}

function feedbackFor(item: ComparisonItem): string {
  if (item.status === 'UNAVAILABLE') return '—';
  if (item.reviewCount === null || item.reviewCount === 0 || item.ratingAverage === null) return 'No reviews yet.';
  return `${item.ratingAverage.toFixed(1)} / 5 (${item.reviewCount.toLocaleString('en-US')})`;
}

function valueOrDash(value: string | null): string {
  return value?.trim() || '—';
}

export function ComparePage() {
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyVariantId, setBusyVariantId] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(() => new Set());
  const [wishlistReady, setWishlistReady] = useState(false);
  const [wishlistError, setWishlistError] = useState(false);
  const [feedback, setFeedback] = useState<{ variantId: string; message: string; success: boolean } | null>(null);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  const refreshComparison = useCallback(async (signal?: AbortSignal): Promise<Comparison> => {
    const next = await getComparison(signal);
    setComparison(next);
    setLoadError(null);
    return next;
  }, []);

  const refreshWishlist = useCallback(async (): Promise<Set<string>> => {
    const wishlist = await getWishlist();
    const next = new Set(wishlist.items.map((item) => item.variantId));
    setWishlistIds(next);
    setWishlistReady(true);
    setWishlistError(false);
    return next;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void getComparison(controller.signal).then((next) => {
      if (active) {
        setComparison(next);
        setLoadError(null);
      }
    }).catch((error: unknown) => {
      if (active && !controller.signal.aborted) setLoadError(safeError(error));
    }).finally(() => {
      if (active) setLoading(false);
    });
    void getWishlist(controller.signal).then((wishlist) => {
      if (!active) return;
      setWishlistIds(new Set(wishlist.items.map((item) => item.variantId)));
      setWishlistReady(true);
      setWishlistError(false);
    }).catch(() => {
      if (active && !controller.signal.aborted) {
        setWishlistReady(false);
        setWishlistError(true);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  async function retryComparison(): Promise<void> {
    setLoading(true);
    try {
      await refreshComparison();
      setLoadError(null);
    } catch (error) {
      setLoadError(safeError(error));
    } finally {
      setLoading(false);
    }
  }

  async function retryWishlist(): Promise<void> {
    try {
      await refreshWishlist();
    } catch {
      setWishlistReady(false);
      setWishlistError(true);
    }
  }

  async function remove(item: ComparisonItem): Promise<void> {
    if (busyVariantId) return;
    setBusyVariantId(item.variantId);
    setFeedback(null);
    try {
      await removeComparisonItem(item.variantId);
      setComparison((current) => current ? { itemCount: current.items.length - 1, items: current.items.filter((saved) => saved.variantId !== item.variantId) } : current);
      try {
        await refreshComparison();
        setFeedback({ variantId: item.variantId, message: 'Removed from comparison.', success: true });
      } catch {
        setFeedback({ variantId: item.variantId, message: 'Removed from comparison. The table could not be refreshed.', success: true });
      }
    } catch (error) {
      try {
        const current = await refreshComparison();
        const remains = current.items.some((saved) => saved.variantId === item.variantId);
        setFeedback({ variantId: item.variantId, message: remains ? safeError(error) : 'Comparison state reloaded.', success: !remains });
      } catch {
        setLoadError('Comparison state could not be confirmed. Reload before trying another change.');
        setFeedback({ variantId: item.variantId, message: 'Comparison state could not be confirmed. Retry loading before another change.', success: false });
      }
    } finally {
      setBusyVariantId(null);
    }
  }

  async function toggleWishlist(item: ComparisonItem): Promise<void> {
    if (busyVariantId || !wishlistReady || item.status === 'UNAVAILABLE') return;
    const isSaved = wishlistIds.has(item.variantId);
    setBusyVariantId(item.variantId);
    setFeedback(null);
    try {
      if (isSaved) await removeWishlistItem(item.variantId);
      else await saveWishlistItem(item.variantId);
      setWishlistIds((current) => {
        const next = new Set(current);
        if (isSaved) next.delete(item.variantId);
        else next.add(item.variantId);
        return next;
      });
      setFeedback({ variantId: item.variantId, message: isSaved ? 'Removed from wishlist.' : 'Saved to wishlist.', success: true });
      try {
        await refreshWishlist();
      } catch {
        setFeedback({ variantId: item.variantId, message: isSaved ? 'Removed from wishlist. The state could not be refreshed.' : 'Saved to wishlist. The state could not be refreshed.', success: true });
      }
    } catch (error) {
      try {
        const current = await refreshWishlist();
        const remainsSaved = current.has(item.variantId);
        setFeedback({ variantId: item.variantId, message: remainsSaved === isSaved ? safeError(error) : 'Wishlist state reloaded.', success: remainsSaved !== isSaved });
      } catch {
        setWishlistReady(false);
        setWishlistError(true);
        setFeedback({ variantId: item.variantId, message: 'Wishlist state could not be confirmed. Retry loading before another change.', success: false });
      }
    } finally {
      setBusyVariantId(null);
    }
  }

  async function addToCart(item: ComparisonItem): Promise<void> {
    if (busyVariantId || item.status !== 'IN_STOCK') return;
    setBusyVariantId(item.variantId);
    setFeedback(null);
    try {
      const cart = await getCart();
      await addCartItem({ variantId: item.variantId, quantity: 1, expectedRevision: cart.revision });
      publishCartChanged();
      setFeedback({ variantId: item.variantId, message: 'Added to cart.', success: true });
    } catch (error) {
      try {
        const cart = await getCart();
        const present = cart.items.some((line) => line.variantId === item.variantId);
        setFeedback({ variantId: item.variantId, message: present ? 'The cart was refreshed; confirm its current quantity before another add.' : safeError(error), success: present });
      } catch {
        setFeedback({ variantId: item.variantId, message: 'Cart state could not be confirmed. Reload the cart before trying again.', success: false });
      }
    } finally {
      setBusyVariantId(null);
    }
  }

  const items = comparison?.items ?? [];
  const rows: Array<{ label: string; value: (item: ComparisonItem) => string; className?: string }> = [
    { label: 'Customer feedback:', value: feedbackFor },
    { label: 'Price:', value: (item) => item.price === null ? '—' : money(item.price), className: 'font-semibold text-[#2da5f3]' },
    { label: 'Sold by:', value: (item) => item.status === 'UNAVAILABLE' ? '—' : valueOrDash(item.sellerName) },
    { label: 'Brand:', value: (item) => item.status === 'UNAVAILABLE' ? '—' : valueOrDash(item.brandName) },
    { label: 'Model:', value: (item) => item.status === 'UNAVAILABLE' ? '—' : valueOrDash(item.model) },
    { label: 'Stock status:', value: (item) => item.status === 'IN_STOCK' ? 'IN STOCK' : item.status === 'OUT_OF_STOCK' ? 'OUT OF STOCK' : 'UNAVAILABLE', className: 'font-semibold' },
    { label: 'Size:', value: (item) => item.status === 'UNAVAILABLE' ? '—' : valueOrDash(item.size) },
    { label: 'Weight:', value: (item) => item.status === 'UNAVAILABLE' ? '—' : valueOrDash(item.weight) },
  ];

  return <main className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-16 xl:px-0" data-node-id="493:14714">
    {loading && !comparison ? <p role="status" className="min-h-[520px] py-12 text-sm text-[#5f6c72]">Loading comparison…</p> : loadError && !comparison ? <section className="min-h-[520px] py-12" aria-labelledby="comparison-load-error">
      <h1 id="comparison-load-error" className="text-lg font-medium text-[#191c1f]">Unable to load product comparison.</h1>
      <p role="alert" className="mt-2 text-sm text-[#5f6c72]">{loadError}</p>
      <button type="button" onClick={() => void retryComparison()} className="mt-5 h-11 rounded-[2px] bg-[#fa8232] px-5 text-sm font-bold text-white">Retry</button>
    </section> : <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white" aria-labelledby="comparison-title">
      <h1 id="comparison-title" className="sr-only">Compare products</h1>
      {loadError && <p role="status" className="border-b border-[#e4e7e9] bg-[#fffaf5] px-5 py-3 text-sm text-[#5f6c72]">Showing the last confirmed comparison. Current data could not be refreshed: {loadError}</p>}
      {items.length === 0 ? <div className="px-6 pb-10 pt-8" data-node-id="uc010-inference-empty-state">
        <p className="border-t border-[#e4e7e9] py-8 text-center text-sm text-[#5f6c72]">No products to compare.</p>
        <div className="text-center"><Link to="/shop" className="inline-flex h-12 items-center rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold text-white">Browse products</Link></div>
      </div> : <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] table-fixed border-collapse text-left">
          <caption className="sr-only">Product comparison, with one product per column and shared attributes per row.</caption>
          <colgroup><col className="w-[268px]"/>{items.map((item) => <col key={item.variantId}/>)}</colgroup>
          <thead><tr className="align-top">
            <th scope="col" className="border-r border-[#e4e7e9] px-5 py-8 text-sm font-medium text-[#475156]">Products</th>
            {items.map((item) => {
              const unavailable = item.status === 'UNAVAILABLE';
              const outOfStock = item.status === 'OUT_OF_STOCK';
              const optionText = optionSummary(item);
              const feedbackRow = feedback?.variantId === item.variantId ? feedback : null;
              return <th scope="col" key={item.variantId} className="border-r border-[#e4e7e9] px-6 pb-6 pt-6 align-top last:border-r-0">
                <div className="flex min-h-[455px] flex-col items-center">
                  <button type="button" disabled={busyVariantId !== null} onClick={() => void remove(item)} aria-label={'Remove ' + item.name + ' from comparison'} className="mb-3 grid h-6 w-6 place-items-center rounded-full disabled:opacity-50"><img src={removeIcon} alt="" className="h-6 w-6"/></button>
                  <div className="grid h-[210px] w-full place-items-center">
                    {!failedImages.has(item.variantId) && item.imageUrl ? <img src={item.imageUrl} alt="" onError={() => setFailedImages((current) => new Set(current).add(item.variantId))} className="max-h-[200px] max-w-full object-contain"/> : <div aria-hidden="true" className="grid h-40 w-40 place-items-center bg-[#f2f4f5] text-xs text-[#77878f]">Image unavailable</div>}
                  </div>
                  {unavailable ? <span className="mt-3 min-h-[72px] w-full text-left text-sm font-normal leading-6 text-[#191c1f]">{item.name}<span className="mt-1 block text-xs text-[#5f6c72]">This product configuration is unavailable.</span></span> : <Link to={'/products/' + encodeURIComponent(item.slug) + '?variant=' + encodeURIComponent(item.variantId)} className="mt-3 min-h-[72px] w-full text-left text-sm font-normal leading-6 text-[#191c1f] hover:text-[#fa8232]">{item.name}</Link>}
                  <span className="min-h-5 w-full text-left text-xs leading-5 text-[#5f6c72]">{optionText || ' '}</span>
                  <div className="mt-3 flex w-full items-start gap-3">
                    <button type="button" disabled={busyVariantId !== null || outOfStock || unavailable} onClick={() => void addToCart(item)} aria-label={'Add ' + item.name + ' to cart'} className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] px-2 text-xs font-bold tracking-[0.16px] text-white disabled:cursor-not-allowed disabled:bg-[#adb7bc] sm:px-4">
                      {busyVariantId === item.variantId ? 'PLEASE WAIT…' : 'ADD TO CARD'} <img src={cartIcon} alt="" className="h-5 w-5 brightness-0 invert"/>
                    </button>
                    <button type="button" disabled={busyVariantId !== null || !wishlistReady || unavailable} onClick={() => void toggleWishlist(item)} aria-pressed={wishlistIds.has(item.variantId)} aria-label={(wishlistIds.has(item.variantId) ? 'Remove ' : 'Add ') + item.name + (wishlistIds.has(item.variantId) ? ' from wishlist' : ' to wishlist')} className="grid h-12 w-12 shrink-0 place-items-center rounded-[2px] border border-[#ffe7d6] disabled:cursor-not-allowed disabled:opacity-50"><img src={heartIcon} alt="" className="h-6 w-6"/></button>
                  </div>
                  {feedbackRow && <p role={feedbackRow.success ? 'status' : 'alert'} className="mt-2 w-full text-left text-xs font-normal leading-5 text-[#5f6c72]">{feedbackRow.message}{feedbackRow.message === 'Added to cart.' && <> <Link to="/cart" className="font-semibold text-[#2da5f3] underline">View cart</Link></>}</p>}
                </div>
              </th>;
            })}
          </tr></thead>
          <tbody>{rows.map((row, rowIndex) => <tr key={row.label} className={rowIndex % 2 === 0 ? 'bg-[#f2f4f5]' : 'bg-white'}>
            <th scope="row" className="border-r border-[#e4e7e9] px-5 py-3 text-sm font-normal leading-5 text-[#475156]">{row.label}</th>
            {items.map((item) => {
              const value = row.value(item);
              const statusColor = row.label === 'Stock status:' ? item.status === 'IN_STOCK' ? 'text-[#2db224]' : item.status === 'OUT_OF_STOCK' ? 'text-[#ee5858]' : 'text-[#5f6c72]' : '';
              const stars = row.label === 'Customer feedback:' && item.status !== 'UNAVAILABLE' && item.reviewCount !== 0 && item.ratingAverage !== null;
              return <td key={item.variantId} className={'border-r border-[#e4e7e9] px-6 py-3 text-sm leading-5 text-[#191c1f] last:border-r-0 ' + (row.className ?? '') + ' ' + statusColor}>
                {stars && <span aria-hidden="true" className="mr-2 text-[#fa8232]">★★★★★</span>}{value}
              </td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>}
      {items.length > 0 && items.length < 3 && <p className="px-5 pb-5 text-sm text-[#5f6c72]">Add another product to compare.</p>}
      {wishlistError && <p role="alert" className="border-t border-[#e4e7e9] px-5 py-3 text-sm text-[#5f6c72]">Wishlist status could not be loaded. <button type="button" onClick={() => void retryWishlist()} className="font-semibold text-[#2da5f3] underline">Retry</button></p>}
      {feedback && !items.some((item) => item.variantId === feedback.variantId) && <p role={feedback.success ? 'status' : 'alert'} className="border-t border-[#e4e7e9] px-5 py-3 text-sm text-[#5f6c72]">{feedback.message}</p>}
    </section>}
  </main>;
}
