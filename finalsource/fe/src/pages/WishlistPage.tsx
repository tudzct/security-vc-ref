import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { WishlistItem } from '../api/wishlist';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

const money = (v: number | null) => v === null ? '—' : `$${(v / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function Picture({ item }: { item: WishlistItem }) {
  const [failed, setFailed] = useState(false); const url = item.imageUrl;
  const valid = url && /^\/images\/products\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(url) && !url.includes('..');
  return valid && !failed ? <img src={url} alt="" onError={() => setFailed(true)} className="w-[72px] h-[72px] object-contain" /> : <span role="img" aria-label={`Image unavailable: ${item.name}`} className="w-[72px] h-[72px] shrink-0 bg-[#f2f4f5]" />;
}
export function WishlistPage() {
  const { wishlist, loading, busy, error, stale, refresh, change } = useWishlist(); const cart = useCart();
  const [added, setAdded] = useState('');
  const [cartTarget, setCartTarget] = useState('');
  useEffect(() => { void refresh(); }, [refresh]);
  return (
    <section className="min-w-0 rounded border border-[#e4e7e9]">
      <h1 className="px-6 py-5 text-lg font-medium leading-6">Wishlist</h1>
      {loading && !wishlist ? (
        <p role="status" className="p-6">Loading wishlist…</p>
      ) : !wishlist ? (
        <div role="alert" className="p-6">
          {error} <button className="text-[#2da5f3] underline" onClick={() => void refresh()}>Retry</button>
        </div>
      ) : (
        <>
          {stale && <p className="px-6" role="status">Showing previously loaded information.</p>}
          {error && (
            <p className="px-6 text-red-700" role="alert">
              {error} <button className="underline" onClick={() => void refresh()}>Retry</button>
            </p>
          )}
          {wishlist.items.length === 0 ? (
            <div className="p-6">
              <p>Your wishlist is empty.</p>
              <Link className="text-[#2da5f3]" to="/shop">Browse products</Link>
            </div>
          ) : (
            <div className="relative max-w-full overflow-x-auto pb-6" role="region" aria-label="Wishlist items" tabIndex={0}>
              <table className="w-full min-w-[800px] table-fixed text-left text-sm leading-5">
                <colgroup>
                  <col className="w-[45.75%]" />
                  <col className="w-[17%]" />
                  <col className="w-[17%]" />
                  <col />
                  <col className="w-[56px] xl:w-[5.45%]" />
                </colgroup>
                <thead className="border-y border-[#e4e7e9] bg-[#f2f4f5] text-xs uppercase text-[#475156]">
                  <tr>
                    <th scope="col" className="py-2.5 pl-6 font-medium">Products</th>
                    <th scope="col" className="pl-6 font-medium">Price</th>
                    <th scope="col" className="pl-6 font-medium">Stock Status</th>
                    <th scope="col" className="pl-6 font-medium">Actions</th>
                    <th scope="col"><span className="sr-only">Remove</span></th>
                  </tr>
                </thead>
                <tbody>
                  {wishlist.items.map(item => (
                    <tr key={item.variantId}>
                      <td className="py-2 pl-6 pr-3 [tr:first-child_&]:pt-6">
                        <div className="flex items-center gap-4">
                          <Picture key={item.imageUrl ?? item.variantId} item={item} />
                          <div className="min-w-0 break-words text-[#475156]">
                            {item.status === 'UNAVAILABLE' ? item.name : (
                              <Link to={`/products/${encodeURIComponent(item.slug)}?variant=${encodeURIComponent(item.variantId)}`}>
                                {item.name}
                              </Link>
                            )}
                            <p className="text-xs text-[#77878f]">{Object.values(item.options).filter(Boolean).join(' · ')}</p>
                          </div>
                        </div>
                      </td>
                      <td className="pl-6 font-medium">
                        {item.compareAtPrice !== null && <del className="mr-2 font-normal text-[#929fa5]">{money(item.compareAtPrice)}</del>}
                        {money(item.price)}
                        {item.status === 'UNAVAILABLE' && <span className="sr-only"> Price unavailable</span>}
                      </td>
                      <td className={`pl-6 font-semibold ${item.status === 'IN_STOCK' ? 'text-[#2db224]' : 'text-[#ee5858]'}`}>
                        {item.status.replaceAll('_', ' ')}
                      </td>
                      <td className="py-2 pl-6">
                        <button
                          disabled={item.status !== 'IN_STOCK' || loading || stale || cart.busy || cart.loading || cart.uncertain}
                          onClick={() => {
                            setAdded('');
                            setCartTarget(item.variantId);
                            void cart.add(item.variantId, 1, refresh).then(ok => { if (ok) setAdded(item.variantId); });
                          }}
                          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[#fa8232] px-2 text-xs font-bold tracking-[0.168px] text-white disabled:bg-[#adb7bc] xl:px-6 xl:text-sm"
                        >
                          ADD TO CARD <img src="/design/uc009/cart.svg" alt="" className="size-5 shrink-0" />
                        </button>
                        {added === item.variantId && (
                          <p role="status">Added to cart. <Link to="/cart" className="text-[#2da5f3]">View cart</Link></p>
                        )}
                        {cartTarget === item.variantId && cart.error && (
                          <p role="alert">
                            {cart.error} <button onClick={() => void cart.refresh()}>Retry</button>
                          </p>
                        )}
                      </td>
                      <td className="text-center">
                        <button
                          disabled={busy || loading || stale}
                          aria-label={`Remove ${item.name} ${Object.values(item.options).filter(Boolean).join(' ')}`}
                          onClick={() => void change(item.variantId, false)}
                          className="p-2 text-[#929fa5]"
                        >
                          <img src="/design/uc009/remove.svg" alt="" className="size-6" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
