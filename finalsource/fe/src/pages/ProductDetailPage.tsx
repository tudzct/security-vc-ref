import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { currentSession } from '../api/session';
import { historyHttpStatus, recordHistoryView } from '../api/browsingHistory';
import { loadProductDetail } from '../api/productDetail';
import type { ItemPair, ProductDetail, Variant } from '../api/productDetail';
import type { CatalogProduct } from '../api/catalog';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import { useComparison } from '../context/comparisonState';

type Dimension = keyof Variant['options'];
const dimensions: Dimension[] = ['color', 'size', 'memory', 'storage'];
const money = (value: number) => `$${(value / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const safeImage = (url: string) => /^\/images\/products\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(url) && !url.includes('..') ? url : '';
const unavailable = 'Available in a separate feature';
function Rows({ rows, empty }: { rows: ItemPair[]; empty: string }) { return rows.length ? <dl>{rows.map((row, index) => <div key={`${row.label}-${index}`} className="flex gap-3 py-2 border-b"><dt className="font-semibold">{row.label}</dt><dd>{row.value}</dd></div>)}</dl> : <p>{empty}</p>; }
function RecommendationImage({ item }: { item: CatalogProduct }) { const [failed, setFailed] = useState(false); const source = safeImage(item.imageUrl); return source && !failed ? <img src={source} alt={item.name} onError={() => setFailed(true)} className="h-20 w-20 shrink-0 object-contain" /> : <span role="img" aria-label={`Image unavailable: ${item.name}`} className="h-20 w-20 shrink-0 bg-[#f2f4f5]" />; }
function Recommendations({ title, items }: { title: string; items: CatalogProduct[] }) { return items.length ? <section><h2 className="text-lg font-semibold mb-4">{title}</h2><div className="space-y-3">{items.map((x) => <Link className="flex gap-3 items-center border p-3" key={x.id} to={`/products/${encodeURIComponent(x.slug)}`}><RecommendationImage item={x} /><span className="flex flex-col gap-2"><span>{x.name}</span><strong className="text-[#2da5f3]">{money(x.price)}</strong></span></Link>)}</div></section> : null; }

export function ProductDetailPage() {
  const cart = useCart();
  const wishlist = useWishlist();
  const comparison = useComparison();
  const [comparisonNotice, setComparisonNotice] = useState('');
  const [added, setAdded] = useState(false);
  const [wishlistNotice, setWishlistNotice] = useState('');
  const { slug = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const [data, setData] = useState<ProductDetail | null>(null);
  const [selection, setSelection] = useState<Variant['options'] | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(0);
  const [tab, setTab] = useState<'Description' | 'Additional information' | 'Specification'>('Description');
  const [error, setError] = useState('');
  const [variantError, setVariantError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [copyStatus, setCopyStatus] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const recordingVisit = useRef<{ controller: AbortController; attempted: boolean } | null>(null);
  useEffect(() => {
    const visit = { controller: new AbortController(), attempted: false };
    recordingVisit.current = visit;
    return () => visit.controller.abort();
  }, [slug]);
  const renderedProductId = !loading && !error && selection && data?.product.slug === slug ? data.product.id : null;
  useEffect(() => {
    const visit = recordingVisit.current;
    if (!visit || visit.attempted || !renderedProductId) return;
    visit.attempted = true;
    const { signal } = visit.controller;
    void currentSession(signal)
      .then(() => signal.aborted ? undefined : recordHistoryView(renderedProductId, signal))
      .catch((error: unknown) => {
        if (historyHttpStatus(error) === 401) {
          visit.controller.abort();
          if (recordingVisit.current === visit) recordingVisit.current = null;
        }
      });
  }, [renderedProductId]);

  const skipQuery = useRef<string | null>(null);
  const thumbnailStrip = useRef<HTMLDivElement>(null);
  const thumbnails = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const strip = thumbnailStrip.current;
    const active = thumbnails.current[imageIndex];
    if (!strip || !active) return;
    const container = strip.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.left < container.left) strip.scrollLeft += item.left - container.left;
    else if (item.right > container.right) strip.scrollLeft += item.right - container.right;
  }, [imageIndex, data, selection]);
  useEffect(() => {
    if (skipQuery.current === `${slug}?${query}`) { skipQuery.current = null; return; }
    const controller = new AbortController(); setLoading(true); setData(null); setError(''); setVariantError(false);
    loadProductDetail(slug, query, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      const selected = result.product.variants.find((x) => x.id === result.selectedVariantId);
      if (!selected) throw new Error('Missing selected variant');
      setData(result); setSelection(selected.options); setQuantity(selected.availability === 'IN_STOCK' ? 1 : 0); setImageIndex(0); setImageFailed(false); setTab('Description');
    }).catch((e: unknown) => {
      if (controller.signal.aborted) return;
      const body = axios.isAxiosError(e) ? e.response?.data as { code?: string; message?: string } | undefined : undefined;
      setVariantError(body?.code === 'VARIANT_NOT_FOUND' || (body?.code === 'VALIDATION_ERROR' && params.has('variant')));
      setError(body?.message ?? 'Unable to complete your request. Please try again later.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, query, attempt, params]);
  if (loading) return <p role="status">Loading product…</p>;
  if (error || !data || !selection) return <section role="alert" className="py-12"><p>{error || 'This product is not available.'}</p>{variantError ? <button className="text-[#2da5f3]" onClick={() => setParams({})}>View default configuration</button> : error === 'This product is not available.' ? <Link to="/shop">Back to shop</Link> : <button onClick={() => setAttempt((x) => x + 1)}>Retry</button>}</section>;
  const product = data.product;
  const selected = product.variants.find((v) => dimensions.every((key) => v.options[key] === selection[key]));
  const saved = !!selected && !!wishlist.wishlist?.items.some((item) => item.variantId === selected.id);
  const compared = !!selected && (comparison.confirmedMembership[selected.id] ?? !!comparison.comparison?.items.some((item) => item.variantId === selected.id));
  const images = selected?.images.length ? selected.images : product.images;
  const activeImage = images[imageIndex];
  const choose = (key: Dimension, value: string) => {
    setWishlistNotice('');
    const next = { ...selection, [key]: value };
    const match = product.variants.find((v) => dimensions.every((name) => v.options[name] === next[name]));
    setSelection(next); setImageIndex(0); setImageFailed(false); setCopyStatus(''); setQuantity(match?.availability === 'IN_STOCK' ? 1 : 0);
    const updated = new URLSearchParams(); if (match) updated.set('variant', match.id);
    skipQuery.current = `${slug}?${updated.toString()}`; setParams(updated);
  };
  const url = selected ? `${window.location.origin}/products/${encodeURIComponent(product.slug)}?variant=${encodeURIComponent(selected.id)}` : '';
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopyStatus('Product link copied.'); } catch { setCopyStatus('Copy this product link manually.'); } };
  const discount = selected?.compareAtPrice ? Math.floor(100 * (selected.compareAtPrice - selected.price) / selected.compareAtPrice) : 0;
  return <div className="space-y-16 pb-16">
    <nav className="text-sm text-[#5f6c72]"><Link to="/">Home</Link> › <Link to="/shop">Shop</Link> › <Link to={`/shop?category=${encodeURIComponent(product.category.slug)}`}>{product.category.name}</Link> › {product.name}</nav>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
      <section aria-label="Product gallery"><div className="border h-[464px] flex items-center justify-center">{activeImage && safeImage(activeImage.url) && !imageFailed ? <img className="object-contain max-h-full max-w-full" src={safeImage(activeImage.url)} alt={activeImage.alt} onError={() => setImageFailed(true)} /> : <span role="img" aria-label={`Image unavailable: ${product.name}`}>Image unavailable</span>}</div><div className="flex items-center gap-3 mt-4">{images.length > 1 && <button aria-label="Previous image" className="shrink-0 rounded-full bg-[#fa8232] text-white w-10 h-10 disabled:opacity-50" disabled={imageIndex === 0} onClick={() => { setImageIndex(imageIndex - 1); setImageFailed(false); }}>←</button>}<div ref={thumbnailStrip} className="flex overflow-x-auto gap-2">{images.map((x, i) => <button ref={(node) => { thumbnails.current[i] = node; }} key={x.id} aria-label={`Show image ${i + 1}`} aria-pressed={i === imageIndex} onClick={() => { setImageIndex(i); setImageFailed(false); }} className="border p-1 aria-pressed:border-[#fa8232] w-20 h-20 shrink-0">{safeImage(x.url) && <img src={safeImage(x.url)} alt={x.alt} className="object-contain w-full h-full" />}</button>)}</div>{images.length > 1 && <button aria-label="Next image" className="shrink-0 rounded-full bg-[#fa8232] text-white w-10 h-10 disabled:opacity-50" disabled={imageIndex >= images.length - 1} onClick={() => { setImageIndex(imageIndex + 1); setImageFailed(false); }}>→</button>}</div></section>
      <section><p className="text-[#fa8232]">{'★'.repeat(Math.round(product.ratingAverage ?? 0))} <span className="text-[#5f6c72]">{product.reviewCount ? `${product.ratingAverage} (${product.reviewCount} User feedback)` : 'No reviews yet.'}</span></p><h1 className="text-xl mt-2">{product.name}</h1><div className="grid grid-cols-2 gap-2 mt-5 text-sm"><p>Sku: <strong>{selected?.sku ?? '—'}</strong></p><p>Availability: <strong>{selected ? selected.availability === 'IN_STOCK' ? 'In Stock' : 'Out of Stock' : '—'}</strong></p><p>Brand: {product.brand.name}</p><p>Category: {product.category.name}</p></div>{selected && <div className="flex items-center gap-3 mt-5"><strong className="text-2xl text-[#2da5f3]">{money(selected.price)}</strong>{selected.compareAtPrice !== null && <del className="text-gray-400">{money(selected.compareAtPrice)}</del>}{discount > 0 && <span className="bg-yellow-300 p-1">{discount}% OFF</span>}</div>}<hr className="my-5" />
        <div className="grid grid-cols-2 gap-4">{dimensions.map((key) => { const values = [...new Set(product.variants.map((v) => v.options[key]).filter((x): x is string => x !== null))]; if (!values.length) return null; if (key === 'color') return <fieldset key={key}><legend>Color</legend><div className="flex flex-wrap gap-3 mt-2">{values.map((value) => { const color = product.variants.find((v) => v.options.color === value)?.colorHex; const backgroundColor = color && /^#[0-9a-f]{6}$/i.test(color) ? color : '#d0d5d8'; return <button key={value} type="button" aria-label={value} aria-pressed={selection.color === value} title={value} onClick={() => choose('color', value)} className="rounded-full border-2 p-1 aria-pressed:border-[#fa8232]"><span aria-hidden="true" className="block rounded-full w-8 h-8" style={{ backgroundColor }} /></button>; })}</div></fieldset>; return <label key={key} className="capitalize">{key}<select className="border block p-3 w-full mt-2" value={selection[key] ?? ''} onChange={(e) => choose(key, e.target.value)}>{values.map((x) => <option key={x} value={x}>{x}</option>)}</select></label>; })}</div>
        {!selected && <p role="alert" className="text-red-700 mt-4">This configuration is not available. Choose another option.</p>}
        <div className="flex gap-3 mt-6"><div className="border flex items-center"><button aria-label="Decrease quantity" disabled={!selected || quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="px-4">−</button><span>{quantity}</span><button aria-label="Increase quantity" disabled={!selected || quantity >= selected.maxQuantity} onClick={() => setQuantity(quantity + 1)} className="px-4">+</button></div><button disabled={!selected || selected.availability !== 'IN_STOCK' || cart.loading || cart.busy || cart.uncertain} onClick={() => { if (selected) void cart.add(selected.id, quantity).then(setAdded); }} className="bg-[#fa8232] text-white font-bold px-8 py-4 disabled:opacity-50">ADD TO CARD</button><button disabled title={unavailable} className="border border-[#fa8232] text-[#fa8232] px-5">BUY NOW</button></div>
        {added && <p role="status">Added to cart. <Link className="text-[#2da5f3]" to="/cart">View cart</Link></p>}{cart.error && <p role="alert">{cart.error} <button onClick={() => void cart.refresh()}>Reload cart</button></p>}
        <div className="flex gap-5 mt-5 text-sm"><button disabled={!selected || wishlist.loading || wishlist.busy || wishlist.stale || !wishlist.wishlist} onClick={() => { if (selected) { const id = selected.id; setWishlistNotice(''); void wishlist.change(id, !saved).then((ok) => { if (ok && !saved) setWishlistNotice(id); }); } }}>♡ {saved ? 'Remove from Wishlist' : 'Add to Wishlist'}</button><button disabled={!selected || comparison.loading || comparison.busy || comparison.stale || !comparison.comparison} onClick={() => { if (selected) { const id = selected.id; void comparison.change(id, !compared).then((ok) => { if (ok && !compared) setComparisonNotice(id); }); } }}>⇄ {compared ? 'Remove from Compare' : 'Add to Compare'}</button></div>{selected && wishlistNotice === selected.id && <p role="status">Saved to wishlist.</p>}{selected && comparisonNotice === selected.id && <p role="status">Added to comparison. <Link to="/compare">View comparison</Link></p>}{comparison.error && <p role="alert">{comparison.error} <button onClick={() => void comparison.refresh()}>Retry</button></p>}{wishlist.error && <p role="alert">{wishlist.error} <button onClick={() => void wishlist.refresh()}>Retry</button></p>}<div className="flex gap-3 mt-5">Share product: <button disabled={!selected} onClick={() => void copy()}>Copy</button><button disabled title={unavailable}>Facebook</button><button disabled title={unavailable}>Twitter</button><button disabled title={unavailable}>Pinterest</button></div><p aria-live="polite">{copyStatus}</p>{copyStatus === 'Copy this product link manually.' && <input readOnly aria-label="Product link" value={url} onFocus={(e) => e.currentTarget.select()} className="border w-full p-2" />}<div className="border p-5 mt-6"><p>100% Guarantee Safe Checkout</p><img src="/design/uc005/payment-method.png" alt="Accepted payment method logos" className="mt-3 max-w-full h-auto" /></div>
      </section>
    </div>
    <section className="border"><div className="flex justify-center flex-wrap border-b">{(['Description', 'Additional information', 'Specification'] as const).map((name) => <button key={name} onClick={() => setTab(name)} className={`px-5 py-4 uppercase ${tab === name ? 'border-b-2 border-[#fa8232]' : ''}`}>{name}</button>)}<button disabled title={unavailable} className="px-5 uppercase">Review</button></div><div className="p-10">{tab === 'Description' ? <div className="grid md:grid-cols-3 gap-8"><div><h2 className="font-semibold mb-3">Description</h2>{product.description.map((x, i) => <p key={i} className="mb-3 text-[#5f6c72]">{x}</p>)}</div><div><h2 className="font-semibold mb-3">Feature</h2>{product.features.map((x, i) => <p key={i} className="mb-2">{x}</p>)}</div><div><h2 className="font-semibold mb-3">Shipping Information</h2><Rows rows={product.shippingInformation} empty="No additional information available." /></div></div> : tab === 'Additional information' ? <Rows rows={product.additionalInformation} empty="No additional information available." /> : <Rows rows={selected?.specifications ?? []} empty="No specifications available." />}</div></section>
    <div className="grid md:grid-cols-4 gap-6"><Recommendations title="Related Product" items={data.recommendations.related} /><Recommendations title="Product Accessories" items={data.recommendations.accessories} /><Recommendations title={`${product.brand.name} Product`} items={data.recommendations.brandProducts} /><Recommendations title="Featured Products" items={data.recommendations.featured} /></div>
  </div>;
}
