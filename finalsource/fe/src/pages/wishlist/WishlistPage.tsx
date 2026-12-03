import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import type { ApiError } from '../../api/types';
import { addCartItem, getCart, publishCartChanged } from '../../api/cart';
import { getWishlist, removeWishlistItem, type Wishlist, type WishlistItem } from '../../api/wishlist';
import cartIcon from '../../assets/figma/a5f45.svg';
import removeIcon from '../../assets/figma/uc009/remove.svg';

const KNOWN_ERRORS = new Set([
  'Please correct the highlighted fields.',
  'This product configuration is not available.',
  'Your wishlist can contain at most 50 product configurations.',
  'The product catalog is temporarily unavailable. Please try again later.',
  'Your wishlist is temporarily unavailable. Please try again later.',
  'Your cart changed. Review it before trying again.',
  'The requested quantity is not available. Review your cart.',
  'Your cart can contain at most 50 product configurations.',
  'Your cart is temporarily unavailable. Please try again later.',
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

function optionSummary(item: WishlistItem): string {
  return Object.entries(item.options)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    .map(([key, value]) => `${key}: ${value}`)
    .join(' · ');
}

export function WishlistPage() {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyVariantId, setBusyVariantId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ variantId: string; message: string; success: boolean } | null>(null);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  const refresh = useCallback(async (signal?: AbortSignal): Promise<Wishlist> => {
    const result = await getWishlist(signal);
    if (!signal?.aborted) {
      setWishlist(result);
      setLoadError(null);
    }
    return result;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    void refresh(controller.signal).catch((error: unknown) => {
      if (!controller.signal.aborted) setLoadError(safeError(error));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [refresh]);

  async function remove(item: WishlistItem): Promise<void> {
    if (busyVariantId) return;
    setBusyVariantId(item.variantId);
    setFeedback(null);
    try {
      const result = await removeWishlistItem(item.variantId);
      setWishlist((current) => current ? { ...current, itemCount: result.itemCount, items: current.items.filter((saved) => saved.variantId !== item.variantId) } : current);
      try {
        await refresh();
        setFeedback({ variantId: item.variantId, message: 'Removed from wishlist.', success: true });
      } catch {
        setFeedback({ variantId: item.variantId, message: 'Removed from wishlist. The list could not be refreshed.', success: true });
      }
    } catch (error) {
      try {
        const current = await refresh();
        const stillSaved = current.items.some((saved) => saved.variantId === item.variantId);
        setFeedback({ variantId: item.variantId, message: stillSaved ? safeError(error) : 'Wishlist state reloaded.', success: !stillSaved });
      } catch {
        setLoadError('Unable to confirm the wishlist change. Reload the list before trying again.');
        setFeedback({ variantId: item.variantId, message: 'Wishlist state could not be confirmed. Retry loading before another change.', success: false });
      }
    } finally {
      setBusyVariantId(null);
    }
  }

  async function addToCart(item: WishlistItem): Promise<void> {
    if (busyVariantId || item.status !== 'IN_STOCK') return;
    setBusyVariantId(item.variantId);
    setFeedback(null);
    try {
      const cart = await getCart();
      await addCartItem({ variantId: item.variantId, quantity: 1, expectedRevision: cart.revision });
      publishCartChanged();
      setFeedback({ variantId: item.variantId, message: 'Added to cart.', success: true });
    } catch (error) {
      setFeedback({ variantId: item.variantId, message: safeError(error), success: false });
      try {
        await getCart();
      } catch {
        setLoadError('Cart state could not be confirmed. Reload the cart before trying another add.');
      }
    } finally {
      setBusyVariantId(null);
    }
  }

  async function retryLoading(): Promise<void> {
    setLoading(true);
    setLoadError(null);
    try {
      await refresh();
    } catch (error) {
      setLoadError(safeError(error));
    } finally {
      setLoading(false);
    }
  }

  const items = wishlist?.items ?? [];
  return <main className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-8 xl:px-0" data-node-id="493:16712">
    {loading && !wishlist ? <p role="status" className="min-h-[520px] py-12 text-sm text-[#5f6c72]">Loading wishlist…</p> : loadError && !wishlist ? <section className="min-h-[520px] py-12" aria-labelledby="wishlist-load-error">
      <h1 id="wishlist-load-error" className="text-lg font-medium text-[#191c1f]">Unable to load your wishlist.</h1>
      <p role="alert" className="mt-2 text-sm text-[#5f6c72]">{loadError}</p>
      <button type="button" onClick={() => void retryLoading()} className="mt-5 h-11 rounded-[2px] bg-[#fa8232] px-5 text-sm font-bold text-white">Retry</button>
    </section> : <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white" aria-labelledby="wishlist-title">
      <div className="px-6 py-5"><h1 id="wishlist-title" className="text-lg font-medium leading-6 text-[#191c1f]">Wishlist</h1></div>
      {items.length === 0 ? <div className="px-6 pb-8" data-node-id="uc009-inference-empty-state">
        <p className="border-t border-[#e4e7e9] py-8 text-center text-sm text-[#5f6c72]">Your wishlist is empty.</p>
        <div className="text-center"><Link to="/shop" className="inline-flex h-12 items-center rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold text-white">Browse products</Link></div>
      </div> : <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead><tr className="bg-[#f2f4f5] text-[12px] font-medium uppercase leading-5 text-[#475156]">
            <th scope="col" className="w-[46%] border-y border-[#e4e7e9] px-6 py-[10px]">Products</th>
            <th scope="col" className="w-[16%] border-y border-[#e4e7e9] px-4 py-[10px]">Price</th>
            <th scope="col" className="w-[17%] border-y border-[#e4e7e9] px-4 py-[10px]">Stock Status</th>
            <th scope="col" className="w-[21%] border-y border-[#e4e7e9] px-4 py-[10px]">Actions</th>
          </tr></thead>
          <tbody>{items.map((item) => {
            const options = optionSummary(item);
            const unavailable = item.status === 'UNAVAILABLE';
            const outOfStock = item.status === 'OUT_OF_STOCK';
            const imageFailed = failedImages.has(item.variantId);
            const rowFeedback = feedback?.variantId === item.variantId ? feedback : null;
            return <tr key={item.variantId} className="border-b border-[#e4e7e9] last:border-b-0" data-node-id="493:16721">
              <th scope="row" className="px-6 py-4 font-normal">
                <div className="flex min-w-0 items-center gap-4">
                  {!imageFailed && item.imageUrl ? <img src={item.imageUrl} alt="" onError={() => setFailedImages((current) => new Set(current).add(item.variantId))} className="h-[72px] w-[72px] shrink-0 rounded-[2px] object-contain" /> : <div aria-hidden="true" className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-[2px] bg-[#f2f4f5] text-xs text-[#77878f]">Image</div>}
                  <div className="min-w-0">
                    {unavailable ? <span className="block text-sm leading-5 text-[#475156]">{item.name}</span> : <Link to={'/products/' + encodeURIComponent(item.slug) + '?variant=' + encodeURIComponent(item.variantId)} className="block text-sm leading-5 text-[#475156] hover:text-[#fa8232]">{item.name}</Link>}
                    {options && <span className="mt-1 block text-xs leading-4 text-[#5f6c72]">{options}</span>}
                    {unavailable && <span className="mt-1 block text-xs text-[#5f6c72]">This product configuration is unavailable.</span>}
                  </div>
                </div>
              </th>
              <td className="px-4 py-4 text-sm font-medium text-[#191c1f]">
                {item.price === null ? <span aria-label="Price unavailable">—</span> : <>{item.compareAtPrice !== null && item.compareAtPrice > item.price && <span className="mr-2 text-[#929fa5] line-through">{money(item.compareAtPrice)}</span>}{money(item.price)}</>}
              </td>
              <td className="px-4 py-4 text-sm font-semibold">
                <span className={unavailable ? 'text-[#5f6c72]' : outOfStock ? 'text-[#ee5858]' : 'text-[#2db224]'}>{unavailable ? 'UNAVAILABLE' : outOfStock ? 'OUT OF STOCK' : 'IN STOCK'}</span>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-5">
                  <button type="button" disabled={busyVariantId !== null || outOfStock || unavailable} onClick={() => void addToCart(item)} aria-label={'Add ' + item.name + ' to cart'} className="flex h-12 min-w-[172px] items-center justify-center gap-2 rounded-[2px] bg-[#fa8232] px-5 text-sm font-bold tracking-[0.16px] text-white disabled:cursor-not-allowed disabled:bg-[#adb7bc]">
                    {busyVariantId === item.variantId ? 'PLEASE WAIT…' : 'ADD TO CARD'} <img src={cartIcon} alt="" className="h-5 w-5 brightness-0 invert" />
                  </button>
                  <button type="button" disabled={busyVariantId !== null} onClick={() => void remove(item)} aria-label={'Remove ' + item.name + ' from wishlist'} className="grid h-7 w-7 shrink-0 place-items-center rounded-full disabled:cursor-not-allowed disabled:opacity-50"><img src={removeIcon} alt="" className="h-6 w-6" /></button>
                </div>
                {rowFeedback && <p role={rowFeedback.success ? 'status' : 'alert'} className="mt-2 max-w-[260px] text-xs text-[#5f6c72]">{rowFeedback.message}{rowFeedback.message === 'Added to cart.' && <> <Link to="/cart" className="font-semibold text-[#2da5f3] underline">View cart</Link></>}</p>}
              </td>
            </tr>;
          })}</tbody>
        </table>
      </div>}
    </section>}
  </main>;
}
