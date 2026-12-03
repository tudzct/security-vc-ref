import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { ApiError } from '../../api/types';
import { addCartItem, getCart, publishCartChanged } from '../../api/cart';
import { getWishlist, removeWishlistItem, saveWishlistItem } from '../../api/wishlist';
import { getComparison, includeComparisonItem, removeComparisonItem } from '../../api/comparison';
import { getProductDetails, type ProductDetailCard, type ProductDetailsPayload, type ProductImage, type ProductVariant } from '../../api/catalog/detail';
import { getCurrentSession } from '../../api/auth';
import { recordProductView } from '../../api/browsingHistory';
import medalIcon from '../../assets/figma/uc005/f81e8.svg';
import truckIcon from '../../assets/figma/uc005/12cbc.svg';
import guaranteeIcon from '../../assets/figma/uc005/2319f.svg';
import supportIcon from '../../assets/figma/uc005/40967.svg';
import paymentIcon from '../../assets/figma/uc005/83699.png';
import heartIcon from '../../assets/figma/uc005/1aa4f.svg';
import copyIcon from '../../assets/figma/uc005/d00a0.svg';
import cartIcon from '../../assets/figma/uc005/34ee4.svg';
import facebookIcon from '../../assets/figma/uc005/287b0.svg';
import twitterIcon from '../../assets/figma/uc005/7ae80.svg';
import pinterestIcon from '../../assets/figma/uc005/41066.svg';

type OptionKey = 'color' | 'size' | 'memory' | 'storage';
type TabKey = 'description' | 'additionalInformation' | 'specification';
const OPTION_KEYS: OptionKey[] = ['color', 'size', 'memory', 'storage'];
const TAB_LABELS: Array<{ key: TabKey; label: string }> = [
  { key: 'description', label: 'Description' },
  { key: 'additionalInformation', label: 'Additional Information' },
  { key: 'specification', label: 'Specification' },
];
const KNOWN_ERRORS = new Set([
  'This product is not available.',
  'This product configuration is not available.',
  'Please correct the highlighted fields.',
  'You can compare at most 3 product configurations. Remove one before adding another.',
  'Product comparison is temporarily unavailable. Please try again later.',
  'The product catalog is temporarily unavailable. Please try again later.',
  'Unable to complete your request. Please try again later.',
]);

function money(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function safeError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const message = error.response?.data.message;
    if (typeof message === 'string' && KNOWN_ERRORS.has(message)) return message;
  }
  if (error instanceof Error && error.message === 'Unexpected product details response') {
    return 'Unable to load product details. Please try again.';
  }
  return 'Unable to connect. Please check your connection and try again.';
}

function imagesFor(variant: ProductVariant | null, product: ProductDetailsPayload['product']): ProductImage[] {
  return variant?.images.length ? variant.images : product.images;
}

function findVariant(variants: ProductVariant[], options: Record<OptionKey, string | null>): ProductVariant | undefined {
  return variants.find((variant) => OPTION_KEYS.every((key) => variant.options[key] === options[key]));
}

function RecommendationGroup({ title, items }: { title: string; items: ProductDetailCard[] }) {
  if (items.length === 0) return null;
  return <section className="min-w-0">
    <h2 className="mb-4 text-base font-semibold uppercase leading-6 text-[#191c1f]">{title}</h2>
    <div className="space-y-3">
      {items.slice(0, 3).map((item) => <Link key={item.id} to={'/products/' + encodeURIComponent(item.slug)} className="flex min-h-[104px] gap-3 border border-[#e4e7e9] p-3 transition-colors hover:border-[#fa8232]">
        <img src={item.imageUrl} alt="" className="h-16 w-16 shrink-0 object-contain" loading="lazy" />
        <span className="min-w-0">
          <span className="line-clamp-2 block text-sm leading-5 text-[#191c1f]">{item.name}</span>
          <span className="mt-2 block font-medium text-[#2da5f3]">{money(item.price)}</span>
        </span>
      </Link>)}
    </div>
  </section>;
}

function DetailContent({ payload, variant, activeTab }: {
  payload: ProductDetailsPayload;
  variant: ProductVariant | null;
  activeTab: TabKey;
}) {
  const product = payload.product;
  if (activeTab === 'additionalInformation') {
    return product.additionalInformation.length
      ? <dl className="grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">{product.additionalInformation.map((item, index) => <div key={item.label + index} className="grid grid-cols-[minmax(120px,0.7fr)_1.3fr] gap-3 border-b border-[#e4e7e9] pb-3 text-sm"><dt className="font-medium text-[#191c1f]">{item.label}</dt><dd className="text-[#5f6c72]">{item.value}</dd></div>)}</dl>
      : <p className="text-sm text-[#5f6c72]">No additional information available.</p>;
  }
  if (activeTab === 'specification') {
    const rows = variant?.specifications ?? [];
    return rows.length
      ? <dl className="grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">{rows.map((item, index) => <div key={item.label + index} className="grid grid-cols-[minmax(120px,0.7fr)_1.3fr] gap-3 border-b border-[#e4e7e9] pb-3 text-sm"><dt className="font-medium text-[#191c1f]">{item.label}</dt><dd className="text-[#5f6c72]">{item.value}</dd></div>)}</dl>
      : <p className="text-sm text-[#5f6c72]">No specifications available.</p>;
  }
  const hasContent = product.description.length + product.features.length + product.shippingInformation.length > 0;
  if (!hasContent) return <p className="text-sm text-[#5f6c72]">No description available.</p>;
  return <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.7fr_0.9fr_1fr]">
    <section>
      <h2 className="mb-3 text-base font-semibold text-[#191c1f]">Description</h2>
      <div className="space-y-3 text-sm leading-6 text-[#5f6c72]">{product.description.map((line, index) => <p key={index}>{line}</p>)}</div>
    </section>
    <section>
      <h2 className="mb-3 text-base font-semibold text-[#191c1f]">Feature</h2>
      {product.features.length ? <ul className="space-y-3 text-sm text-[#191c1f]">{product.features.map((feature, index) => <li key={index} className="flex gap-2"><span aria-hidden="true" className="text-[#fa8232]">✓</span><span>{feature}</span></li>)}</ul> : <p className="text-sm text-[#5f6c72]">No features available.</p>}
    </section>
    <section className="border-l-0 border-[#e4e7e9] lg:border-l lg:pl-6">
      <h2 className="mb-3 text-base font-semibold text-[#191c1f]">Shipping Information</h2>
      {product.shippingInformation.length ? <dl className="space-y-3 text-sm">{product.shippingInformation.map((item, index) => <div key={item.label + index}><dt className="inline font-medium text-[#191c1f]">{item.label}: </dt><dd className="inline text-[#5f6c72]">{item.value}</dd></div>)}</dl> : <p className="text-sm text-[#5f6c72]">No shipping information available.</p>}
    </section>
  </div>;
}

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [payload, setPayload] = useState<ProductDetailsPayload | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<OptionKey, string | null>>({ color: null, size: null, memory: null, storage: null });
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>('description');
  const [quantity, setQuantity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [savedVariantIds, setSavedVariantIds] = useState<Set<string>>(() => new Set());
  const [wishlistReady, setWishlistReady] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState<string | null>(null);
  const [wishlistLoadError, setWishlistLoadError] = useState(false);
  const [comparedVariantIds, setComparedVariantIds] = useState<Set<string>>(() => new Set());
  const [comparisonReady, setComparisonReady] = useState(false);
  const [comparisonBusy, setComparisonBusy] = useState(false);
  const [comparisonMessage, setComparisonMessage] = useState<string | null>(null);
  const [comparisonLoadError, setComparisonLoadError] = useState(false);
  const [manualCopyUrl, setManualCopyUrl] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const skipNextSearch = useRef<string | null>(null);
  const recordedProductId = useRef<string | null>(null);
  const requestedVariant = new URLSearchParams(location.search).get('variant');

  useEffect(() => {
    const controller = new AbortController();
    void getWishlist(controller.signal).then((wishlist) => {
      if (controller.signal.aborted) return;
      setSavedVariantIds(new Set(wishlist.items.map((item) => item.variantId)));
      setWishlistReady(true);
      setWishlistLoadError(false);
    }).catch(() => {
      if (controller.signal.aborted) return;
      setWishlistReady(false);
      setWishlistLoadError(true);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void getComparison(controller.signal).then((comparison) => {
      if (controller.signal.aborted) return;
      setComparedVariantIds(new Set(comparison.items.map((item) => item.variantId)));
      setComparisonReady(true);
      setComparisonLoadError(false);
    }).catch(() => {
      if (controller.signal.aborted) return;
      setComparisonReady(false);
      setComparisonLoadError(true);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (skipNextSearch.current === location.search) {
      skipNextSearch.current = null;
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setCopyMessage(null);
    setManualCopyUrl(null);
    setPayload(null);
    setSelectedVariantId(null);
    void getProductDetails(slug, requestedVariant, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setPayload(result);
      setSelectedVariantId(result.selectedVariantId);
      const variant = result.product.variants.find((item) => item.id === result.selectedVariantId) ?? null;
      if (variant) setSelectedOptions({ ...variant.options });
      setQuantity(variant?.availability === 'IN_STOCK' ? 1 : 0);
      setActiveImage(0);
      setActiveTab('description');
      setImageFailed(false);
      setLoading(false);
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      setError(safeError(reason));
      setLoading(false);
    });
    return () => controller.abort();
  }, [location.search, requestedVariant, retryCount, slug]);

  const product = payload?.product ?? null;
  const productId = product?.id;
  useEffect(() => {
    if (!productId || recordedProductId.current === productId) return;
    recordedProductId.current = productId;
    const controller = new AbortController();
    void getCurrentSession(controller.signal).then((result) => {
      if (controller.signal.aborted || !result.data.user?.id) return;
      return recordProductView(productId).catch(() => undefined);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [productId]);
  const selectedVariant = useMemo(
    () => product?.variants.find((variant) => variant.id === selectedVariantId) ?? null,
    [product, selectedVariantId],
  );
  const gallery = product ? imagesFor(selectedVariant, product) : [];
  const currentImage = gallery[activeImage] ?? null;
  const optionValues = selectedOptions;

  function updateVariantUrl(variantId: string | null) {
    const query = new URLSearchParams();
    if (variantId) query.set('variant', variantId);
    const search = query.toString() ? '?' + query.toString() : '';
    skipNextSearch.current = search;
    navigate({ pathname: location.pathname, search }, { replace: true });
  }

  function chooseOption(key: OptionKey, value: string | null) {
    if (!product) return;
    const next = { ...selectedOptions, [key]: value };
    setSelectedOptions(next);
    const match = findVariant(product.variants, next);
    setCopyMessage(null);
    setManualCopyUrl(null);
    if (!match) {
      setSelectedVariantId(null);
      setQuantity(0);
      setActiveImage(0);
      updateVariantUrl(null);
      return;
    }
    setSelectedVariantId(match.id);
    setQuantity(match.availability === 'IN_STOCK' ? 1 : 0);
    setActiveImage(0);
    setImageFailed(false);
    updateVariantUrl(match.id);
  }

  async function copyProductLink() {
    if (!product || !selectedVariant) return;
    const url = window.location.origin + '/products/' + encodeURIComponent(product.slug) + '?variant=' + encodeURIComponent(selectedVariant.id);
    setCopyMessage(null);
    setManualCopyUrl(null);
    try {
      await navigator.clipboard.writeText(url);
      setCopyMessage('Product link copied.');
    } catch {
      setManualCopyUrl(url);
      setCopyMessage('Copy this product link manually.');
    }
  }

  function changeQuantity(delta: number) {
    if (!selectedVariant || selectedVariant.availability !== 'IN_STOCK') return;
    setQuantity((current) => Math.min(selectedVariant.maxQuantity, Math.max(1, current + delta)));
  }

  async function addSelectedToCart() {
    if (!selectedVariant || !inStock || addingToCart) return;
    setAddingToCart(true);
    setCartMessage(null);
    try {
      const current = await getCart();
      await addCartItem({ variantId: selectedVariant.id, quantity, expectedRevision: current.revision });
      setCartMessage('Added to cart.');
      publishCartChanged();
    } catch (reason: unknown) {
      if (axios.isAxiosError<ApiError>(reason)) {
        const message = reason.response?.data.message;
        if (typeof message === 'string' && [
          'Please correct the highlighted fields.',
          'This product configuration is not available.',
          'The requested quantity is not available. Review your cart.',
          'Your cart can contain at most 50 product configurations.',
          'Your cart changed. Review it before trying again.',
          'The product catalog is temporarily unavailable. Please try again later.',
          'Your cart is temporarily unavailable. Please try again later.',
          'Unable to complete your request. Please try again later.',
        ].includes(message)) {
          setCartMessage(message);
        } else {
          setCartMessage('Unable to connect. Please check your connection and try again.');
        }
      } else {
        setCartMessage('Unable to connect. Please check your connection and try again.');
      }
    } finally {
      setAddingToCart(false);
    }
  }

  async function refreshWishlist(): Promise<void> {
    const wishlist = await getWishlist();
    setSavedVariantIds(new Set(wishlist.items.map((item) => item.variantId)));
    setWishlistReady(true);
    setWishlistLoadError(false);
  }

  async function toggleSelectedWishlist(): Promise<void> {
    if (!selectedVariant || !wishlistReady || wishlistBusy) return;
    const variantId = selectedVariant.id;
    const isSaved = savedVariantIds.has(variantId);
    setWishlistBusy(true);
    setWishlistMessage(null);
    try {
      if (isSaved) await removeWishlistItem(variantId);
      else await saveWishlistItem(variantId);
      setSavedVariantIds((current) => {
        const next = new Set(current);
        if (isSaved) next.delete(variantId);
        else next.add(variantId);
        return next;
      });
      try {
        await refreshWishlist();
        setWishlistMessage(isSaved ? 'Removed from wishlist.' : 'Saved to wishlist.');
      } catch {
        setWishlistMessage(isSaved ? 'Removed from wishlist. The list could not be refreshed.' : 'Saved to wishlist. The list could not be refreshed.');
      }
    } catch (reason: unknown) {
      try {
        await refreshWishlist();
        setWishlistMessage(axios.isAxiosError<ApiError>(reason) ? reason.response?.data.message ?? 'Unable to confirm the wishlist change.' : 'Unable to confirm the wishlist change.');
      } catch {
        setWishlistReady(false);
        setWishlistLoadError(true);
        setWishlistMessage('Wishlist state could not be confirmed. Reload before trying again.');
      }
    } finally {
      setWishlistBusy(false);
    }
  }

  async function retryWishlistLoad(): Promise<void> {
    setWishlistLoadError(false);
    try {
      await refreshWishlist();
    } catch {
      setWishlistLoadError(true);
      setWishlistReady(false);
    }
  }

  async function refreshComparisonMembership(): Promise<void> {
    const comparison = await getComparison();
    setComparedVariantIds(new Set(comparison.items.map((item) => item.variantId)));
    setComparisonReady(true);
    setComparisonLoadError(false);
  }

  async function toggleSelectedComparison(): Promise<void> {
    if (!selectedVariant || !comparisonReady || comparisonBusy) return;
    const variantId = selectedVariant.id;
    const included = comparedVariantIds.has(variantId);
    setComparisonBusy(true);
    setComparisonMessage(null);
    try {
      if (included) await removeComparisonItem(variantId);
      else await includeComparisonItem(variantId);
      setComparedVariantIds((current) => {
        const next = new Set(current);
        if (included) next.delete(variantId);
        else next.add(variantId);
        return next;
      });
      try {
        await refreshComparisonMembership();
        setComparisonMessage(included ? 'Removed from comparison.' : 'Added to comparison.');
      } catch {
        setComparisonMessage(included ? 'Removed from comparison. The list could not be refreshed.' : 'Added to comparison. The list could not be refreshed.');
      }
    } catch (reason: unknown) {
      try {
        await refreshComparisonMembership();
        setComparisonMessage(axios.isAxiosError<ApiError>(reason) ? reason.response?.data.message ?? 'Unable to confirm the comparison change.' : 'Unable to confirm the comparison change.');
      } catch {
        setComparisonReady(false);
        setComparisonLoadError(true);
        setComparisonMessage('Comparison state could not be confirmed. Reload before trying again.');
      }
    } finally {
      setComparisonBusy(false);
    }
  }

  const discount = selectedVariant?.compareAtPrice !== null && selectedVariant?.compareAtPrice !== undefined && selectedVariant.compareAtPrice > selectedVariant.price
    ? Math.floor(100 * (selectedVariant.compareAtPrice - selectedVariant.price) / selectedVariant.compareAtPrice)
    : 0;
  const categoryLink = product ? '/shop?category=' + encodeURIComponent(product.category.slug) : '/shop';

  if (loading && !product) return <div className="mx-auto min-h-[600px] max-w-[1320px] px-5 py-12 xl:px-0"><p role="status" className="text-sm text-[#5f6c72]">Loading product details…</p></div>;

  if (error && !product) {
    const variantFailure = error === 'This product configuration is not available.';
    const missingProduct = error === 'This product is not available.';
    return <main className="mx-auto min-h-[560px] max-w-[1320px] px-5 py-16 xl:px-0">
      <div role="alert" className="mx-auto max-w-xl border border-[#e4e7e9] p-8 text-center">
        <h1 className="text-xl font-semibold text-[#191c1f]">{missingProduct ? error : variantFailure ? error : 'Unable to load product details.'}</h1>
        <p className="mt-3 text-sm text-[#5f6c72]">{missingProduct ? 'This product is not available.' : error}</p>
        <div className="mt-6 flex justify-center gap-3">
          {missingProduct ? <Link to="/shop" className="font-semibold text-[#fa8232] underline">Back to shop</Link> : variantFailure ? <button type="button" onClick={() => navigate({ pathname: location.pathname }, { replace: true })} className="font-semibold text-[#fa8232] underline">View default configuration</button> : <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="font-semibold text-[#fa8232] underline">Retry</button>}
        </div>
      </div>
    </main>;
  }

  if (!product || !payload) return null;

  const productRating = product.ratingAverage === null ? 'No reviews yet.' : product.ratingAverage.toFixed(1) + ' Star Rating';
  const optionValuesAvailable = (key: OptionKey) => Array.from(new Set(product.variants.map((variant) => variant.options[key]).filter((value): value is string => value !== null)));
  const groups = [
    { key: 'related', title: 'Related Product', items: payload.recommendations.related },
    { key: 'accessories', title: 'Product Accessories', items: payload.recommendations.accessories },
    { key: 'brand', title: product.brand.name + ' Products', items: payload.recommendations.brandProducts },
    { key: 'featured', title: 'Featured Products', items: payload.recommendations.featured },
  ];
  const inStock = selectedVariant?.availability === 'IN_STOCK';

  return <main className="mx-auto max-w-[1320px] px-5 pb-16 pt-8 xl:px-0" data-node-id="394:8951">
    <div className="grid grid-cols-1 gap-10 xl:grid-cols-[616px_minmax(0,1fr)]">
      <section aria-label="Product image gallery" className="min-w-0">
        <div className="relative grid aspect-[616/465] place-items-center overflow-hidden rounded-[3px] border border-[#e4e7e9] bg-white p-6">
          {currentImage && !imageFailed ? <img key={currentImage.id} src={currentImage.url} alt={currentImage.alt} onError={() => setImageFailed(true)} className="max-h-full w-full object-contain" /> : <div role="img" aria-label="Product image unavailable" className="grid h-full w-full place-items-center bg-[#f2f4f5] px-6 text-center text-sm text-[#5f6c72]">Product image unavailable</div>}
        </div>
        {gallery.length > 0 && <div className="relative mt-6 px-0">
          <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Product thumbnails">
            {gallery.map((image, index) => <button key={image.id} type="button" aria-label={'Show image ' + (index + 1)} aria-pressed={activeImage === index} onClick={() => { setActiveImage(index); setImageFailed(false); }} className={'h-24 min-w-[96px] border p-2 ' + (activeImage === index ? 'border-2 border-[#fa8232]' : 'border-[#e4e7e9]')}>
              <img src={image.url} alt="" className="h-full w-full object-contain" />
            </button>)}
          </div>
          {gallery.length > 1 && <>
            <button type="button" aria-label="Previous image" disabled={activeImage === 0} onClick={() => { setActiveImage((value) => Math.max(0, value - 1)); setImageFailed(false); }} className="absolute -left-5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-[#fa8232] text-2xl text-white disabled:cursor-not-allowed disabled:opacity-40">‹</button>
            <button type="button" aria-label="Next image" disabled={activeImage >= gallery.length - 1} onClick={() => { setActiveImage((value) => Math.min(gallery.length - 1, value + 1)); setImageFailed(false); }} className="absolute -right-5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-[#fa8232] text-2xl text-white disabled:cursor-not-allowed disabled:opacity-40">›</button>
          </>}
        </div>}
      </section>

      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span aria-label={productRating} className="tracking-[2px] text-[#fa8232]">{product.ratingAverage === null ? '☆☆☆☆☆' : '★★★★★'}</span>
          <strong className="text-[#191c1f]">{productRating}</strong>
          <span className="text-[#5f6c72]">({product.reviewCount.toLocaleString('en-US')} User feedback)</span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold leading-8 text-[#191c1f]">{product.name}</h1>
        <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <div><dt className="inline text-[#5f6c72]">Sku: </dt><dd className="inline font-medium text-[#191c1f]">{selectedVariant?.sku ?? '—'}</dd></div>
          <div><dt className="inline text-[#5f6c72]">Availability: </dt><dd className={'inline font-medium ' + (inStock ? 'text-green-600' : 'text-[#5f6c72]')}>{selectedVariant ? (inStock ? 'In Stock' : 'Out of Stock') : '—'}</dd></div>
          <div><dt className="inline text-[#5f6c72]">Brand: </dt><dd className="inline font-medium text-[#191c1f]">{product.brand.name}</dd></div>
          <div><dt className="inline text-[#5f6c72]">Category: </dt><dd className="inline font-medium text-[#191c1f]"><Link to={categoryLink} className="hover:text-[#fa8232]">{product.category.name}</Link></dd></div>
        </dl>

        {selectedVariant ? <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#e4e7e9] pb-5">
          <span className="text-2xl font-semibold text-[#2da5f3]">{money(selectedVariant.price)}</span>
          {selectedVariant.compareAtPrice !== null && selectedVariant.compareAtPrice > selectedVariant.price && <><span className="text-base text-[#77878f] line-through">{money(selectedVariant.compareAtPrice)}</span>{discount > 0 && <span className="rounded-[2px] bg-[#ebc80c] px-2 py-1 text-sm font-semibold">{discount}% OFF</span>}</>}
        </div> : <p role="status" className="mt-6 border-b border-[#e4e7e9] pb-5 text-sm text-[#c43232]">This configuration is not available. Choose another option.</p>}

        <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {optionValuesAvailable('color').length > 0 && <fieldset>
            <legend className="mb-2 text-sm font-medium text-[#191c1f]">Color</legend>
            <div className="flex flex-wrap gap-3">{optionValuesAvailable('color').map((value) => {
              const swatch = product.variants.find((variant) => variant.options.color === value)?.colorHex;
              const active = optionValues.color === value;
              return <button key={value} type="button" aria-label={'Color ' + value} aria-pressed={active} onClick={() => chooseOption('color', value)} className={'grid h-10 w-10 place-items-center rounded-full border-2 ' + (active ? 'border-[#fa8232]' : 'border-transparent')}>
                <span className="h-7 w-7 rounded-full border border-black/10" style={{ backgroundColor: swatch ?? '#d9dddf' }} />
              </button>;
            })}</div>
          </fieldset>}
          {(['size', 'memory', 'storage'] as OptionKey[]).map((key) => {
            const values = optionValuesAvailable(key);
            if (values.length === 0) return null;
            const label = key.charAt(0).toUpperCase() + key.slice(1);
            return <label key={key} className="block text-sm font-medium text-[#191c1f]">{label}
              <select aria-label={label} value={optionValues[key] ?? ''} onChange={(event: ChangeEvent<HTMLSelectElement>) => chooseOption(key, event.target.value || null)} className="mt-2 h-11 w-full border border-[#e4e7e9] bg-white px-3 text-sm font-normal text-[#5f6c72]">
                {values.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>;
          })}
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-[164px_1fr_142px]">
          <div className="flex h-14 items-center justify-between border border-[#e4e7e9] px-3">
            <button type="button" aria-label="Decrease quantity" disabled={!inStock || quantity <= 1} onClick={() => changeQuantity(-1)} className="px-1 text-xl disabled:opacity-40">−</button>
            <span aria-live="polite" className="min-w-8 text-center text-sm">{selectedVariant ? String(quantity).padStart(2, '0') : '—'}</span>
            <button type="button" aria-label="Increase quantity" disabled={!inStock || !selectedVariant || quantity >= selectedVariant.maxQuantity} onClick={() => changeQuantity(1)} className="px-1 text-xl disabled:opacity-40">＋</button>
          </div>
          <button type="button" disabled={!inStock || !selectedVariant || addingToCart} onClick={() => void addSelectedToCart()} className="flex h-14 items-center justify-center gap-3 rounded-[2px] bg-[#fa8232] px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-70">{addingToCart ? 'ADDING…' : 'ADD TO CART'} <img src={cartIcon} alt="" className="h-5 w-5 brightness-0 invert"/></button>
          <button type="button" disabled title="Purchase actions belong to their owning use case" className="h-14 border-2 border-[#fa8232] px-4 text-sm font-bold text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-60">BUY NOW</button>
        </div>
        {cartMessage && <p role="status" aria-live="polite" className="mt-3 text-sm text-[#475156]">{cartMessage}{cartMessage === 'Added to cart.' && <> <Link to="/cart" className="ml-2 font-semibold text-[#2da5f3] underline">View cart</Link></>}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" disabled={!selectedVariant || !wishlistReady || wishlistBusy} aria-pressed={selectedVariant ? savedVariantIds.has(selectedVariant.id) : false} onClick={() => void toggleSelectedWishlist()} className="flex items-center gap-2 text-[#475156] disabled:cursor-not-allowed disabled:opacity-50"><img src={heartIcon} alt="" className="h-5 w-5"/>{wishlistBusy ? 'PLEASE WAIT…' : selectedVariant && savedVariantIds.has(selectedVariant.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}</button>
            <button type="button" disabled={!selectedVariant || !comparisonReady || comparisonBusy} aria-pressed={selectedVariant ? comparedVariantIds.has(selectedVariant.id) : false} onClick={() => void toggleSelectedComparison()} className="flex items-center gap-2 text-[#475156] disabled:cursor-not-allowed disabled:opacity-50"><span aria-hidden="true">↻</span>{comparisonBusy ? 'PLEASE WAIT…' : selectedVariant && comparedVariantIds.has(selectedVariant.id) ? 'Remove from Compare' : 'Add to Compare'}</button>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[#5f6c72]">
            <span>Share product:</span>
            <button type="button" disabled={!selectedVariant} onClick={copyProductLink} aria-label="Copy product link" title="Copy the selected product link" className="disabled:opacity-40"><img src={copyIcon} alt="" className="h-5 w-5"/></button>
            <span aria-label="Facebook sharing is outside this use case"><img src={facebookIcon} alt="" className="h-4 w-4"/></span>
            <span aria-label="Twitter sharing is outside this use case"><img src={twitterIcon} alt="" className="h-4 w-4"/></span>
            <span aria-label="Pinterest sharing is outside this use case"><img src={pinterestIcon} alt="" className="h-4 w-4"/></span>
          </div>
        </div>
        {copyMessage && <p role="status" className="mt-2 text-sm text-[#5f6c72]">{copyMessage}</p>}
        {wishlistMessage && <p role="status" aria-live="polite" className="mt-2 text-sm text-[#5f6c72]">{wishlistMessage} <Link to="/wishlist" className="font-semibold text-[#2da5f3] underline">View wishlist</Link></p>}
        {wishlistLoadError && <p role="alert" className="mt-2 text-sm text-[#5f6c72]">Wishlist status could not be loaded. <button type="button" onClick={() => void retryWishlistLoad()} className="font-semibold text-[#2da5f3] underline">Retry</button></p>}
        {comparisonMessage && <p role="status" aria-live="polite" className="mt-2 text-sm text-[#5f6c72]">{comparisonMessage}{comparisonMessage.startsWith('Added to comparison.') && <> <Link to="/compare" className="font-semibold text-[#2da5f3] underline">View comparison</Link></>}</p>}
        {comparisonLoadError && <p role="alert" className="mt-2 text-sm text-[#5f6c72]">Comparison status could not be loaded. <button type="button" onClick={() => void refreshComparisonMembership().catch(() => setComparisonLoadError(true))} className="font-semibold text-[#2da5f3] underline">Retry</button></p>}
        {manualCopyUrl && <input readOnly aria-label="Product link for manual copying" value={manualCopyUrl} onFocus={(event) => event.currentTarget.select()} className="mt-2 w-full border border-[#e4e7e9] p-2 text-sm" />}

        <section className="mt-8 border border-[#e4e7e9] p-4">
          <p className="mb-3 text-sm font-medium text-[#191c1f]">100% Guarantee Safe Checkout</p>
          <img src={paymentIcon} alt="Payment methods shown in the design" className="h-5 max-w-full object-contain object-left" />
        </section>
      </section>
    </div>

    <section className="mt-16 overflow-hidden rounded-[3px] border border-[#e4e7e9]">
      <div role="tablist" aria-label="Product information" className="flex flex-wrap justify-center border-b border-[#e4e7e9]">
        {TAB_LABELS.map((tab) => <button key={tab.key} type="button" role="tab" aria-selected={activeTab === tab.key} onClick={() => setActiveTab(tab.key)} className={'min-h-14 border-b-2 px-5 text-sm font-medium ' + (activeTab === tab.key ? 'border-[#fa8232] text-[#191c1f]' : 'border-transparent text-[#5f6c72]')}>{tab.label}</button>)}
        <button type="button" role="tab" aria-selected="false" disabled title="Reviews belong to a separate use case" className="min-h-14 border-b-2 border-transparent px-5 text-sm font-medium text-[#5f6c72] disabled:cursor-not-allowed">Review</button>
      </div>
      {activeTab === 'description' && <div className="grid grid-cols-1 gap-5 border-b border-[#e4e7e9] px-6 py-4 sm:grid-cols-2 lg:grid-cols-5">
        {product.features.slice(0, 4).map((feature, index) => {
          const icons = [medalIcon, truckIcon, guaranteeIcon, supportIcon];
          return <div key={feature + index} className="flex items-center gap-2 text-sm text-[#191c1f]"><img src={icons[index]} alt="" className="h-6 w-6"/><span>{feature}</span></div>;
        })}
        {product.features.length < 5 && <div className="flex items-center text-sm text-[#191c1f]">Secure payment method</div>}
      </div>}
      <div role="tabpanel" className="px-6 py-8"><DetailContent payload={payload} variant={selectedVariant} activeTab={activeTab}/></div>
    </section>

    <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {groups.map((group) => <RecommendationGroup key={group.key} title={group.title} items={group.items} />)}
    </div>
    {!selectedVariant && <div className="sr-only" role="status">Selected option combination is unavailable.</div>}
  </main>;
}
