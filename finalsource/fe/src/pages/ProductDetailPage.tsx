import axios from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fetchProductDetail } from '../api/catalog';
import type { ProductDetail, ProductDetailUiError, ProductVariant } from '../api/catalog';
import { ProductDetailGallery } from '../components/catalog/ProductDetailGallery';
import { ProductInformationTabs } from '../components/catalog/ProductInformationTabs';
import type { InformationTab } from '../components/catalog/ProductInformationTabs';
import { ProductLinkGroup } from '../components/catalog/ProductLinkGroup';
import { useCart } from '../context/CartContext';
import type { CartUiError } from '../api/cart';
import { useWishlist } from '../context/WishlistContext';
import { useComparison } from '../hooks/useComparison';
import { getCurrentSession } from '../api/auth';
import { isBrowsingHistoryUiError, recordBrowsingHistoryView } from '../api/browsingHistory';
import { useAuthStore } from '../store/authStore';

type OptionKey = 'color' | 'size' | 'memory' | 'storage';
type OptionSelection = Record<OptionKey, string | null>;
const optionKeys: OptionKey[] = ['color', 'size', 'memory', 'storage'];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const route = useMemo(() => parseRoute(slug, location.search), [slug, location.search]);
  const [detail, setDetail] = useState<ProductDetail>();
  const [error, setError] = useState<ProductDetailUiError>();
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>();
  const [options, setOptions] = useState<OptionSelection>(emptyOptions);
  const [invalidCombination, setInvalidCombination] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<InformationTab>('description');
  const [quantity, setQuantity] = useState(0);
  const [copyMessage, setCopyMessage] = useState<string>();
  const [manualLink, setManualLink] = useState<string>();
  const requestSequence = useRef(0);
  const recordedProduct = useRef<string>();
  const suppressNextRoute = useRef(false);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const { cart, loading: cartLoading, mutating: cartMutating, error: cartLoadError, addItem, refreshCart, clearError: clearCartError } = useCart();
  const [cartMessage, setCartMessage] = useState<string>();
  const [cartMutationLocked, setCartMutationLocked] = useState(false);
  const { wishlist, loading: wishlistLoading, mutating: wishlistMutating, error: wishlistError, setSaved, refreshWishlist } = useWishlist();
  const [wishlistMessage, setWishlistMessage] = useState<string>();
  const { loading: comparisonLoading, mutating: comparisonMutating, locked: comparisonLocked, error: comparisonError, isIncluded, setIncluded, refreshComparison } = useComparison();
  const [comparisonMessage, setComparisonMessage] = useState<string>();

  useEffect(() => {
    if (!route.ok) {
      setDetail(undefined);
      setLoading(false);
      setError({ kind: 'validation', message: 'Please correct the highlighted fields.' });
      return;
    }
    if (suppressNextRoute.current) {
      suppressNextRoute.current = false;
      return;
    }
    if (detail?.product.slug === slug) {
      const targetId = route.variant ?? detail.product.defaultVariantId;
      const target = detail.product.variants.find((variant) => variant.id === targetId);
      if (target) {
        applyVariant(target, setSelectedVariantId, setOptions, setQuantity, setActiveImage);
        setInvalidCombination(false);
        setError(undefined);
      }
      return;
    }

    const controller = new AbortController();
    const sequence = ++requestSequence.current;
    setDetail(undefined);
    setError(undefined);
    setLoading(true);
    setCopyMessage(undefined);
    setManualLink(undefined);
    void fetchProductDetail(slug, route.variant, controller.signal)
      .then((result) => {
        if (sequence !== requestSequence.current) return;
        const selected = result.product.variants.find((variant) => variant.id === result.selectedVariantId);
        if (!selected) throw { kind: 'shape', message: 'Unable to load product details. Please try again.' } satisfies ProductDetailUiError;
        setDetail(result);
        applyVariant(selected, setSelectedVariantId, setOptions, setQuantity, setActiveImage);
        setActiveTab('description');
        setInvalidCombination(false);
      })
      .catch((caught: unknown) => {
        if (sequence !== requestSequence.current || axios.isCancel(caught)) return;
        setError(asDetailError(caught));
      })
      .finally(() => { if (sequence === requestSequence.current && !controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [detail, retry, route, slug]);

  useEffect(() => {
    if (!detail || recordedProduct.current === detail.product.id) return;
    const controller = new AbortController();
    const productId = detail.product.id;
    recordedProduct.current = productId;
    void (async () => {
      try {
        if (!useAuthStore.getState().user) {
          const session = await getCurrentSession(controller.signal);
          if (controller.signal.aborted) return;
          setSession(session.data);
        }
        await recordBrowsingHistoryView(productId, controller.signal);
      } catch (caught: unknown) {
        if (axios.isCancel(caught)) return;
        if (isBrowsingHistoryUiError(caught) && caught.kind === 'unauthenticated') clearSession();
      }
    })();
    return () => controller.abort();
  }, [clearSession, detail, setSession]);

  if (loading && !detail) return <PageState title="Loading product details…" busy />;
  if (error && !detail) return <DetailError error={error} onRetry={() => setRetry((value) => value + 1)} onDefault={() => navigate(`/products/${encodeURIComponent(slug)}`)} />;
  if (!detail) return <PageState title="Unable to load product details. Please try again." action="Retry" onAction={() => setRetry((value) => value + 1)} />;

  const selectedVariant = detail.product.variants.find((variant) => variant.id === selectedVariantId);
  const images = selectedVariant?.images.length ? selectedVariant.images : detail.product.images;
  const discount = selectedVariant?.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price
    ? Math.floor(100 * (selectedVariant.compareAtPrice - selectedVariant.price) / selectedVariant.compareAtPrice) : 0;
  const rating = detail.product.ratingAverage;
  const optionValues = Object.fromEntries(optionKeys.map((key) => [key, uniqueOptionValues(detail.product.variants, key)])) as Record<OptionKey, string[]>;

  const changeOption = (key: OptionKey, value: string) => {
    const next: OptionSelection = { ...options, [key]: value };
    setOptions(next);
    const matching = detail.product.variants.find((variant) => optionKeys.every((candidate) => variant.options[candidate] === next[candidate]));
    setCopyMessage(undefined);
    setManualLink(undefined);
    if (!matching) {
      setSelectedVariantId(undefined);
      setInvalidCombination(true);
      setQuantity(0);
      setActiveImage(0);
      suppressNextRoute.current = true;
      navigate(`/products/${encodeURIComponent(detail.product.slug)}`, { replace: true });
      return;
    }
    applyVariant(matching, setSelectedVariantId, setOptions, setQuantity, setActiveImage);
    setInvalidCombination(false);
    suppressNextRoute.current = true;
    navigate(`/products/${encodeURIComponent(detail.product.slug)}?variant=${encodeURIComponent(matching.id)}`);
  };

  const copyProductLink = async () => {
    if (!selectedVariant) return;
    const absolute = `${window.location.origin}/products/${encodeURIComponent(detail.product.slug)}?variant=${encodeURIComponent(selectedVariant.id)}`;
    try {
      await navigator.clipboard.writeText(absolute);
      setManualLink(undefined);
      setCopyMessage('Product link copied.');
    } catch {
      setManualLink(absolute);
      setCopyMessage('Copy this product link manually.');
    }
  };

  const addSelectedToCart = async () => {
    if (!selectedVariant || selectedVariant.availability !== 'IN_STOCK' || quantity < 1 || quantity > selectedVariant.maxQuantity || !cart || cartMutationLocked) return;
    setCartMessage(undefined);
    clearCartError();
    try {
      await addItem(selectedVariant.id, quantity);
      setCartMessage('Added to cart.');
    } catch (caught: unknown) {
      const mapped = asCartMutationError(caught);
      setCartMessage(mapped.message);
      if (mapped.uncertainMutation) setCartMutationLocked(true);
      else if (mapped.code === 'CART_CHANGED' || mapped.code === 'QUANTITY_UNAVAILABLE' || mapped.code === 'CART_LIMIT_REACHED' || mapped.code === 'VARIANT_NOT_FOUND') {
        await refreshCart();
      }
    }
  };

  const toggleWishlist = async () => {
    if (!selectedVariant || !wishlist) return;
    const saved = wishlist.items.some((item) => item.variantId === selectedVariant.id);
    setWishlistMessage(undefined);
    try {
      await setSaved(selectedVariant.id, !saved);
      setWishlistMessage(saved ? 'Removed from wishlist.' : 'Saved to wishlist.');
    } catch (caught: unknown) {
      setWishlistMessage(typeof caught === 'object' && caught !== null && 'message' in caught && typeof caught.message === 'string' ? caught.message : 'Unable to complete your request. Please try again later.');
      await refreshWishlist();
    }
  };

  const toggleComparison = async () => {
    if (!selectedVariant) return;
    const included = isIncluded(selectedVariant.id);
    setComparisonMessage(undefined);
    try {
      const result = await setIncluded(selectedVariant.id, !included);
      setComparisonMessage(result.refreshFailed ? `${included ? 'Removed from' : 'Added to'} comparison. Saved change, refresh failed.` : included ? 'Removed from comparison.' : 'Added to comparison.');
    } catch (caught: unknown) { setComparisonMessage(messageOf(caught)); }
  };

  return <div className="font-public-sans">
    <nav className="bg-[#f2f4f5]" aria-label="Breadcrumb"><div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-3 px-4 text-sm text-[#5f6c72] xl:px-0"><Link to="/">⌂ Home</Link><span>›</span><Link to="/shop">Shop</Link><span>›</span><Link to={`/shop?category=${encodeURIComponent(detail.product.category.slug)}`}>{detail.product.category.name}</Link><span>›</span><span className="text-[#2da5f3]">{detail.product.name}</span></div></nav>
    <main className="mx-auto max-w-[1320px] px-4 pb-20 pt-8 xl:px-0">
      <div className="grid gap-14 lg:grid-cols-2">
        <ProductDetailGallery images={images} activeIndex={Math.min(activeImage, Math.max(0, images.length - 1))} productName={detail.product.name} onActiveIndex={setActiveImage} />
        <section aria-labelledby="product-title">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-sm"><span className="tracking-[-1px] text-[#fa8232]" aria-hidden>{'★'.repeat(rating === null ? 0 : Math.round(rating))}<span className="text-[#e4e7e9]">{'★'.repeat(5 - (rating === null ? 0 : Math.round(rating)))}</span></span><strong>{rating === null ? 'No reviews yet.' : `${rating.toFixed(1)} Star Rating`}</strong>{detail.product.reviewCount > 0 && <span className="text-[#5f6c72]">({detail.product.reviewCount.toLocaleString()} User feedback)</span>}</div>
          <h1 id="product-title" className="mb-5 text-2xl leading-8">{detail.product.name}</h1>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 border-b border-[#e4e7e9] pb-5 text-sm"><div><dt className="inline text-[#5f6c72]">Sku: </dt><dd className="inline font-medium">{selectedVariant?.sku ?? '—'}</dd></div><div><dt className="inline text-[#5f6c72]">Availability: </dt><dd className={`inline font-medium ${selectedVariant?.availability === 'IN_STOCK' ? 'text-[#2db224]' : 'text-[#ee5858]'}`}>{selectedVariant ? (selectedVariant.availability === 'IN_STOCK' ? 'In Stock' : 'Out of Stock') : '—'}</dd></div><div><dt className="inline text-[#5f6c72]">Brand: </dt><dd className="inline font-medium">{detail.product.brand.name}</dd></div><div><dt className="inline text-[#5f6c72]">Category: </dt><dd className="inline font-medium">{detail.product.category.name}</dd></div></dl>
          {selectedVariant ? <div className="flex items-center gap-3 border-b border-[#e4e7e9] py-5"><strong className="text-2xl text-[#2da5f3]">{money.format(selectedVariant.price / 100)}</strong>{selectedVariant.compareAtPrice !== null && <span className="text-lg text-[#929fa5] line-through">{money.format(selectedVariant.compareAtPrice / 100)}</span>}{discount > 0 && <span className="bg-[#ebc80c] px-3 py-1 text-sm font-semibold">{discount}% OFF</span>}</div> : <div className="border-b border-[#e4e7e9] py-5 text-sm text-[#ee5858]">Select an available configuration to see price and stock.</div>}
          <div className="grid grid-cols-2 gap-5 py-6">
            {optionValues.color.length > 0 && <fieldset><legend className="mb-3 text-sm">Color</legend><div className="flex gap-3">{optionValues.color.map((value) => { const variant = detail.product.variants.find((item) => item.options.color === value); return <button key={value} type="button" aria-label={`Color ${value}`} aria-pressed={options.color === value} onClick={() => changeOption('color', value)} className={`size-10 rounded-full border-4 ${options.color === value ? 'border-[#fa8232]' : 'border-white ring-1 ring-[#e4e7e9]'}`} style={{ backgroundColor: variant?.colorHex ?? '#d5d8da' }}><span className="sr-only">{value}</span></button>; })}</div></fieldset>}
            {(['size', 'memory', 'storage'] as OptionKey[]).map((key) => optionValues[key].length > 0 && <label key={key} className="text-sm capitalize">{key}<select value={options[key] ?? ''} onChange={(event) => changeOption(key, event.target.value)} className="mt-2 h-11 w-full border border-[#e4e7e9] bg-white px-4"><option value="" disabled>Select {key}</option>{optionValues[key].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>)}
          </div>
          {invalidCombination && <p className="mb-4 rounded bg-[#fff3ed] p-3 text-sm text-[#b94317]" role="status">This configuration is not available. Choose another option.</p>}
          <div className="grid grid-cols-[164px_1fr_142px] gap-4">
            <div className="flex h-14 items-center justify-between border border-[#e4e7e9] px-5"><button type="button" aria-label="Decrease quantity" disabled={!selectedVariant || quantity <= 1} onClick={() => setQuantity((value) => value - 1)} className="text-xl disabled:opacity-30">−</button><span aria-live="polite">{String(quantity).padStart(2, '0')}</span><button type="button" aria-label="Increase quantity" disabled={!selectedVariant || quantity >= selectedVariant.maxQuantity} onClick={() => setQuantity((value) => value + 1)} className="text-xl disabled:opacity-30">＋</button></div>
            <button type="button" disabled={!selectedVariant || selectedVariant.availability !== 'IN_STOCK' || quantity < 1 || quantity > selectedVariant.maxQuantity || !cart || cartLoading || cartMutating || cartMutationLocked} onClick={() => void addSelectedToCart()} className="h-14 bg-[#fa8232] font-bold text-white disabled:cursor-not-allowed disabled:opacity-70">ADD TO CART　🛒</button>
            <button type="button" disabled title="Buy Now belongs to a separate use case" className="h-14 border-2 border-[#fa8232] font-bold text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-70">BUY NOW</button>
          </div>
          {(cartMessage || cartLoadError) && <div className="mt-4 rounded border border-[#e4e7e9] p-3 text-sm" role="status"><p>{cartMessage ?? cartLoadError?.message}</p>{cartMessage === 'Added to cart.' && <Link to="/cart" className="mt-2 inline-block font-semibold text-[#2da5f3]">View cart</Link>}{cartMutationLocked && <button type="button" onClick={() => void refreshCart().then((result) => { if (result) { setCartMutationLocked(false); setCartMessage('Cart reloaded. Review it before trying again.'); } })} className="mt-2 block font-semibold text-[#2da5f3]">Reload cart</button>}</div>}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm"><div className="flex gap-6"><button type="button" disabled={!selectedVariant || !wishlist || wishlistLoading || wishlistMutating || Boolean(wishlistError)} onClick={() => void toggleWishlist()} className="disabled:cursor-not-allowed disabled:opacity-50">♡ {selectedVariant && wishlist?.items.some((item) => item.variantId === selectedVariant.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}</button><button type="button" disabled={!selectedVariant || comparisonLoading || comparisonMutating || comparisonLocked} onClick={() => void toggleComparison()} className="disabled:cursor-not-allowed disabled:opacity-50">⟳ {selectedVariant && isIncluded(selectedVariant.id) ? 'Remove from Compare' : 'Add to Compare'}</button></div><div className="flex items-center gap-3"><span>Share product:</span><button type="button" disabled={!selectedVariant} onClick={() => void copyProductLink()} aria-label="Copy product link" className="text-lg disabled:opacity-30">▣</button><button type="button" disabled title="External sharing is outside this use case" className="text-[#fa8232] disabled:cursor-not-allowed">●</button><button type="button" disabled title="External sharing is outside this use case" className="disabled:cursor-not-allowed">●</button></div></div>
          {(wishlistMessage || wishlistError) && <div className="mt-3 text-sm" role="status"><p>{wishlistMessage ?? wishlistError?.message}</p>{wishlistError && <button type="button" onClick={() => void refreshWishlist()} className="mt-2 font-semibold text-[#2da5f3]">Retry wishlist</button>}</div>}
          {(comparisonMessage || comparisonError) && <div className="mt-3 text-sm" role="status"><p>{comparisonMessage ?? comparisonError?.message}</p>{comparisonLocked && <button type="button" onClick={() => void refreshComparison()} className="mt-2 font-semibold text-[#2da5f3]">Reload comparison</button>}{comparisonMessage?.startsWith('Added to comparison.') && <Link to="/compare" className="ml-3 font-semibold text-[#2da5f3]">View comparison</Link>}</div>}
          {copyMessage && <div className="mt-3 text-sm" role="status"><p>{copyMessage}</p>{manualLink && <input readOnly value={manualLink} aria-label="Product link for manual copying" className="mt-2 w-full border border-[#e4e7e9] p-2" onFocus={(event) => event.currentTarget.select()} />}</div>}
          <div className="mt-8 rounded border border-[#e4e7e9] p-5"><p className="mb-3 text-sm">100% Guarantee Safe Checkout</p><div className="flex gap-2 text-xs text-[#5f6c72]"><span className="rounded bg-[#f2f4f5] px-3 py-2">VISA</span><span className="rounded bg-[#f2f4f5] px-3 py-2">Mastercard</span><span className="rounded bg-[#f2f4f5] px-3 py-2">PayPal</span><span className="rounded bg-[#f2f4f5] px-3 py-2">AMEX</span></div></div>
        </section>
      </div>
      <ProductInformationTabs activeTab={activeTab} onTab={setActiveTab} description={detail.product.description} features={detail.product.features} shippingInformation={detail.product.shippingInformation} additionalInformation={detail.product.additionalInformation} specifications={selectedVariant?.specifications ?? []} />
      <div className="mt-16 grid gap-6 lg:grid-cols-4"><ProductLinkGroup title="Related Product" products={detail.recommendations.related} /><ProductLinkGroup title="Product Accessories" products={detail.recommendations.accessories} /><ProductLinkGroup title={`${detail.product.brand.name} Product`} products={detail.recommendations.brandProducts} /><ProductLinkGroup title="Featured Products" products={detail.recommendations.featured} /></div>
    </main>
  </div>;
}

function parseRoute(slug: string, search: string): { ok: true; variant?: string } | { ok: false } {
  if (slug.length < 1 || slug.length > 160 || !slugPattern.test(slug)) return { ok: false };
  const params = new URLSearchParams(search);
  if ([...params.keys()].some((key) => key !== 'variant') || params.getAll('variant').length > 1) return { ok: false };
  const variant = params.get('variant') ?? undefined;
  if (variant !== undefined && (!variant || !uuidPattern.test(variant))) return { ok: false };
  return variant ? { ok: true, variant } : { ok: true };
}

function applyVariant(variant: ProductVariant, setId: (value: string) => void, setOptions: (value: OptionSelection) => void, setQuantity: (value: number) => void, setImage: (value: number) => void) {
  setId(variant.id);
  setOptions({ ...variant.options });
  setQuantity(variant.availability === 'IN_STOCK' ? 1 : 0);
  setImage(0);
}
function uniqueOptionValues(variants: ProductVariant[], key: OptionKey): string[] {
  return [...new Set(variants.map((variant) => variant.options[key]).filter((value): value is string => value !== null))];
}
function asDetailError(value: unknown): ProductDetailUiError {
  return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value
    ? value as ProductDetailUiError : { kind: 'shape', message: 'Unable to load product details. Please try again.' };
}
function asCartMutationError(value: unknown): CartUiError { return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value ? value as CartUiError : { kind: 'shape', message: 'We could not confirm the cart change. Reload your cart before trying again.', uncertainMutation: true }; }

function DetailError({ error, onRetry, onDefault }: { readonly error: ProductDetailUiError; readonly onRetry: () => void; readonly onDefault: () => void }) {
  if (error.kind === 'product-not-found') return <PageState title={error.message} action="Back to shop" href="/shop" />;
  if (error.kind === 'validation' || error.kind === 'variant-not-found') return <PageState title={error.message} action="View default configuration" onAction={onDefault} />;
  return <PageState title={error.message} action="Retry" onAction={onRetry} />;
}
function PageState({ title, action, onAction, href, busy = false }: { readonly title: string; readonly action?: string; readonly onAction?: () => void; readonly href?: string; readonly busy?: boolean }) {
  return <main className="mx-auto flex min-h-[520px] max-w-[1320px] items-center justify-center px-4"><div className="w-full rounded border border-[#e4e7e9] bg-[#fafafa] p-12 text-center" role={busy ? 'status' : 'alert'} aria-busy={busy}><p className="text-lg">{title}</p>{action && href && <Link to={href} className="mt-6 inline-block bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</Link>}{action && onAction && <button type="button" onClick={onAction} className="mt-6 bg-[#fa8232] px-6 py-3 font-semibold text-white">{action}</button>}</div></main>;
}

const emptyOptions: OptionSelection = { color: null, size: null, memory: null, storage: null };
function messageOf(value: unknown): string { return typeof value === 'object' && value !== null && 'message' in value && typeof value.message === 'string' ? value.message : 'Unable to complete your request. Please try again later.'; }
