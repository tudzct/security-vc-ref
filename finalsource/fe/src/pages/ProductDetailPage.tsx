import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AxiosError } from 'axios';
import { addCartItem } from '../api/cart';
import { authApi } from '../api/auth';
import { browsingHistoryApi } from '../api/browsing-history';
import { ensureComparisonMembership, getComparison } from '../api/comparison';
import { getProductDetails, type CatalogProduct, type ProductDetailImage, type ProductDetailVariant, type ProductDetails } from '../api/catalog';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import { useAuth } from '../context/useAuth';
import paymentMethods from '../assets/clicon/payment-method.png';
import './product-detail.css';

type DetailTab = 'description' | 'additional' | 'specification' | 'review';
type OptionName = 'color' | 'size' | 'memory' | 'storage';

function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(cents / 100);
}

function errorDetails(error: unknown): { status: number | null; message: string } {
  if (error instanceof AxiosError) {
    const body: unknown = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
      return { status: error.response?.status ?? null, message: body.message };
    }
    return { status: error.response?.status ?? null, message: 'Unable to complete your request. Please try again later.' };
  }
  return { status: null, message: 'Unable to connect. Please check your connection and try again.' };
}

function effectiveImages(product: ProductDetails['product'], variant: ProductDetailVariant | null): ProductDetailImage[] {
  return variant && variant.images.length > 0 ? variant.images : product.images;
}

function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <Link className="detail-recommendation-card" to={`/products/${encodeURIComponent(product.slug)}`}>
      <img src={product.imageUrl || '/product-placeholder.svg'} alt={product.name} onError={(event) => { event.currentTarget.src = '/product-placeholder.svg'; }} />
      <span><strong>{product.name}</strong><b>{formatPrice(product.price)}</b></span>
    </Link>
  );
}

function InfoRows({ rows, empty }: { rows: Array<{ label: string; value: string }>; empty: string }) {
  if (rows.length === 0) return <p className="detail-empty-copy">{empty}</p>;
  return <dl className="detail-info-rows">{rows.map((row, index) => <div key={`${row.label}-${index}`}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>;
}

export function ProductDetailPage() {
  const { cart, status: cartStatus, errorMessage: cartLoadError, mutationBlocked, refreshCart, setCart, setMutationBlocked } = useCart();
  const { wishlist, status: wishlistStatus, mutatingVariantId, ensureMembership } = useWishlist();
  const { clearAuth, setAuth } = useAuth();
  const { slug = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [details, setDetails] = useState<ProductDetails | null>(null);
  const detailsRef = useRef<ProductDetails | null>(null);
  const suppressRouteSync = useRef(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<OptionName, string | null>>({ color: null, size: null, memory: null, storage: null });
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');
  const [quantity, setQuantity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ status: number | null; message: string } | null>(null);
  const [manualCopyUrl, setManualCopyUrl] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [cartActionState, setCartActionState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const [wishlistMessage, setWishlistMessage] = useState<string | null>(null);
  const [comparisonVariantIds, setComparisonVariantIds] = useState<Set<string>>(() => new Set());
  const [comparisonStatus, setComparisonStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [comparisonCheckedVariantId, setComparisonCheckedVariantId] = useState<string | null>(null);
  const [comparisonActionVariantId, setComparisonActionVariantId] = useState<string | null>(null);
  const [comparisonMessage, setComparisonMessage] = useState<string | null>(null);
  const [comparisonRetry, setComparisonRetry] = useState(0);
  const selectedVariantIdRef = useRef<string | null>(null);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const search = location.search;
  const locationKey = location.key;
  const requestedVariantId = useMemo(() => new URLSearchParams(search).get('variant'), [search]);

  const selectVariant = useCallback((variant: ProductDetailVariant | null) => {
    setSelectedVariantId(variant?.id ?? null);
    setSelectedOptions(variant?.options ?? { color: null, size: null, memory: null, storage: null });
    setActiveImageId(null);
    setQuantity(variant?.availability === 'IN_STOCK' ? 1 : 0);
    setCartActionState('idle');
    setCartMessage(null);
  }, []);

  useEffect(() => {
    const current = detailsRef.current;
    if (suppressRouteSync.current) {
      suppressRouteSync.current = false;
      return;
    }
    if (current?.product.slug === slug) {
      const requested = requestedVariantId
        ? current.product.variants.find((variant) => variant.id === requestedVariantId)
        : current.product.variants.find((variant) => variant.id === current.product.defaultVariantId);
      if (requested) {
        selectVariant(requested);
        setError(null);
        setLoading(false);
        return;
      }
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setDetails(null);
    detailsRef.current = null;
    setSelectedVariantId(null);
    setActiveImageId(null);
    setQuantity(0);
    setManualCopyUrl(null);
    setCopyMessage(null);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) {
      setError({ status: 400, message: 'Please correct the highlighted fields.' });
      setLoading(false);
      return () => controller.abort();
    }

    getProductDetails(slug, requestedVariantId, controller.signal)
      .then((result) => {
        detailsRef.current = result;
        setDetails(result);
        const variant = result.product.variants.find((item) => item.id === result.selectedVariantId) ?? null;
        selectVariant(variant);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(errorDetails(cause));
        setLoading(false);
      });
    return () => controller.abort();
  }, [slug, requestedVariantId, locationKey, selectVariant]);

  useEffect(() => {
    const productId = details?.product.id;
    if (!productId) return;
    let active = true;
    void authApi.session().then(async (session) => {
      if (!active) return;
      setAuth({ user: session.data.user, session: session.data.session });
      try {
        await browsingHistoryApi.recordView(productId);
      } catch (cause: unknown) {
        if (active && cause instanceof AxiosError && cause.response?.status === 401) clearAuth();
      }
    }).catch((cause: unknown) => {
      if (active && cause instanceof AxiosError && cause.response?.status === 401) clearAuth();
    });
    return () => { active = false; };
  }, [clearAuth, details?.product.id, setAuth, slug]);

  useEffect(() => {
    const targetVariantId = selectedVariantId;
    if (!targetVariantId) {
      setComparisonStatus('ready');
      setComparisonCheckedVariantId(null);
      return;
    }
    const controller = new AbortController();
    setComparisonStatus('loading');
    setComparisonCheckedVariantId(null);
    setComparisonMessage(null);
    getComparison(controller.signal)
      .then((comparison) => {
        if (controller.signal.aborted) return;
        setComparisonVariantIds(new Set(comparison.items.map((item) => item.variantId)));
        setComparisonCheckedVariantId(targetVariantId);
        setComparisonStatus('ready');
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setComparisonMessage(errorDetails(cause).message);
        setComparisonStatus('error');
      });
    return () => controller.abort();
  }, [selectedVariantId, comparisonRetry]);

  const product = details?.product ?? null;
  const selectedVariant = product?.variants.find((variant) => variant.id === selectedVariantId) ?? null;
  selectedVariantIdRef.current = selectedVariantId;
  const selectedVariantSaved = selectedVariant ? Boolean(wishlist?.items.some((item) => item.variantId === selectedVariant.id)) : false;
  const selectedVariantCompared = selectedVariant ? comparisonVariantIds.has(selectedVariant.id) : false;
  const gallery = product ? effectiveImages(product, selectedVariant) : [];
  const activeImageIndex = gallery.findIndex((image) => image.id === activeImageId);
  const activeImage = gallery[activeImageIndex] ?? gallery[0] ?? null;
  const unavailableCombination = Boolean(product && !selectedVariant && selectedOptions.color !== null || product && !selectedVariant && selectedOptions.size !== null || product && !selectedVariant && selectedOptions.memory !== null || product && !selectedVariant && selectedOptions.storage !== null);
  const discount = selectedVariant?.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price
    ? Math.floor(100 * (selectedVariant.compareAtPrice - selectedVariant.price) / selectedVariant.compareAtPrice)
    : 0;
  const effectiveQuantity = selectedVariant?.availability === 'IN_STOCK' ? quantity : 0;
  const optionNames: Array<{ key: OptionName; label: string }> = [
    { key: 'color', label: 'Color' }, { key: 'size', label: 'Size' }, { key: 'memory', label: 'Memory' }, { key: 'storage', label: 'Storage' },
  ];

  function valuesFor(option: OptionName): string[] {
    if (!product) return [];
    return [...new Set(product.variants.map((variant) => variant.options[option]).filter((value): value is string => value !== null))];
  }

  function changeOption(option: OptionName, value: string) {
    if (!product) return;
    const nextOptions = { ...selectedOptions, [option]: value };
    setSelectedOptions(nextOptions);
    const matches = product.variants.filter((variant) => optionNames.every(({ key }) => variant.options[key] === nextOptions[key]));
    const match = matches.length === 1 ? matches[0] : null;
    selectVariant(match);
    const nextSearch = match ? `?variant=${encodeURIComponent(match.id)}` : '';
    if (location.search !== nextSearch) {
      suppressRouteSync.current = true;
      navigate({ pathname: `/products/${encodeURIComponent(product.slug)}`, search: nextSearch }, { replace: !match });
    }
  }

  async function copyProductLink() {
    if (!product || !selectedVariant) return;
    const url = `${window.location.origin}/products/${encodeURIComponent(product.slug)}?variant=${encodeURIComponent(selectedVariant.id)}`;
    setManualCopyUrl(null);
    setCopyMessage(null);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable');
      await navigator.clipboard.writeText(url);
      setCopyMessage('Product link copied.');
    } catch {
      setManualCopyUrl(url);
      setCopyMessage('Copy this product link manually.');
    }
  }

  function moveGallery(direction: -1 | 1) {
    if (gallery.length < 2) return;
    const next = Math.max(0, Math.min(gallery.length - 1, (activeImageIndex < 0 ? 0 : activeImageIndex) + direction));
    setActiveImageId(gallery[next]?.id ?? null);
  }

  async function addSelectedVariantToCart() {
    if (!selectedVariant || !cart || cartStatus !== 'ready' || mutationBlocked || cartActionState === 'submitting') return;
    setCartActionState('submitting');
    setCartMessage(null);
    try {
      const nextCart = await addCartItem({
        variantId: selectedVariant.id,
        quantity: effectiveQuantity,
        expectedRevision: cart.revision,
      });
      setCart(nextCart);
      setCartActionState('success');
      setCartMessage('Added to cart.');
    } catch (cause: unknown) {
      const details = errorDetails(cause);
      if (!(cause instanceof AxiosError) || !cause.response) {
        setMutationBlocked(true);
        setCartMessage('We could not confirm the cart change. Reload your cart before trying again.');
      } else if (cause.response.status === 409 && details.message === 'Your cart changed. Review it before trying again.') {
        try {
          await refreshCart();
        } catch {
          setMutationBlocked(true);
        }
        setCartMessage(details.message);
      } else {
        setCartMessage(details.message);
      }
      setCartActionState('error');
    }
  }

  async function toggleSelectedVariantWishlist() {
    if (!selectedVariant || wishlistStatus !== 'ready' || mutatingVariantId !== null) return;
    setWishlistMessage(null);
    try {
      const result = await ensureMembership(selectedVariant.id, !selectedVariantSaved);
      setWishlistMessage(result.saved ? 'Saved to wishlist.' : 'Removed from wishlist.');
    } catch (cause: unknown) {
      setWishlistMessage(cause instanceof Error ? cause.message : 'Unable to complete your request. Please try again later.');
    }
  }

  async function toggleSelectedVariantComparison() {
    const targetVariantId = selectedVariantId;
    if (!targetVariantId || comparisonStatus !== 'ready' || comparisonCheckedVariantId !== targetVariantId || comparisonActionVariantId !== null) return;
    const desiredIncluded = !comparisonVariantIds.has(targetVariantId);
    setComparisonActionVariantId(targetVariantId);
    setComparisonMessage(null);
    try {
      await ensureComparisonMembership(targetVariantId, desiredIncluded);
      setComparisonVariantIds((current) => {
        const next = new Set(current);
        if (desiredIncluded) next.add(targetVariantId); else next.delete(targetVariantId);
        return next;
      });
      if (selectedVariantIdRef.current === targetVariantId) setComparisonCheckedVariantId(targetVariantId);
      setComparisonMessage(desiredIncluded ? 'Added to comparison.' : 'Removed from comparison.');
      try {
        const refreshed = await getComparison();
        if (selectedVariantIdRef.current === targetVariantId) {
          setComparisonVariantIds(new Set(refreshed.items.map((item) => item.variantId)));
          setComparisonCheckedVariantId(targetVariantId);
          setComparisonStatus('ready');
        }
      } catch {
        setComparisonMessage(`${desiredIncluded ? 'Added to comparison' : 'Removed from comparison'}, but the comparison could not be refreshed. Retry to check for newer changes.`);
      }
    } catch (cause: unknown) {
      if (cause instanceof AxiosError && !cause.response) {
        if (selectedVariantIdRef.current === targetVariantId) setComparisonStatus('loading');
        try {
          const reconciled = await getComparison();
          const included = reconciled.items.some((item) => item.variantId === targetVariantId);
          if (included === desiredIncluded) {
            setComparisonVariantIds((current) => {
              const next = new Set(current);
              if (included) next.add(targetVariantId); else next.delete(targetVariantId);
              return next;
            });
            if (selectedVariantIdRef.current === targetVariantId) {
              setComparisonCheckedVariantId(targetVariantId);
              setComparisonStatus('ready');
            }
            setComparisonMessage(included ? 'Comparison change confirmed.' : 'Comparison change was not saved.');
          } else if (selectedVariantIdRef.current === targetVariantId) {
            setComparisonCheckedVariantId(targetVariantId);
            setComparisonStatus('ready');
            setComparisonMessage('Comparison change was not saved.');
          }
        } catch {
          if (selectedVariantIdRef.current === targetVariantId) {
            setComparisonStatus('error');
            setComparisonMessage('The comparison change is uncertain. Reload comparison state before trying again.');
          }
        }
      } else {
        setComparisonMessage(errorDetails(cause).message);
      }
    } finally {
      setComparisonActionVariantId(null);
    }
  }

  function retry() {
    const query = requestedVariantId ? `?variant=${encodeURIComponent(requestedVariantId)}` : '';
    navigate({ pathname: `/products/${encodeURIComponent(slug)}`, search: query }, { replace: true, state: { retry: Date.now() } });
  }

  if (loading) return <main className="detail-state site-width" aria-live="polite"><span className="detail-spinner" />Loading product details…</main>;
  if (error && !product) {
    const missingProduct = error.status === 404 && !requestedVariantId;
    return <main className="detail-state site-width" role="alert"><h1>{missingProduct ? 'This product is not available.' : error.message}</h1><p>{error.message}</p>{error.status === 404 && requestedVariantId && <button type="button" onClick={() => navigate(`/products/${encodeURIComponent(slug)}`, { replace: true })}>View default configuration</button>}<button type="button" onClick={retry}>Retry</button><Link to="/shop">Back to shop</Link></main>;
  }
  if (!product) return <main className="detail-state site-width" role="alert"><h1>Unable to load product details. Please try again.</h1><button type="button" onClick={retry}>Retry</button><Link to="/shop">Back to shop</Link></main>;

  const productLink = `/products/${encodeURIComponent(product.slug)}`;
  const infoTabs: Array<{ key: DetailTab; label: string }> = [
    { key: 'description', label: 'Description' }, { key: 'additional', label: 'Additional information' },
    { key: 'specification', label: 'Specification' }, { key: 'review', label: 'Review' },
  ];

  return (
    <main className="product-detail-page">
      <nav className="detail-breadcrumb" aria-label="Breadcrumb"><div className="site-width">
        <Link to="/">Home</Link><span>›</span><Link to="/shop">Shop</Link><span>›</span><Link to="/shop">Shop Grid</Link><span>›</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category.slug)}`}>{product.category.name}</Link><span>›</span><strong>{product.name}</strong>
      </div></nav>

      <div className="site-width">
        <section className="detail-overview" aria-labelledby="product-title">
          <div className="detail-gallery">
            <div className="detail-main-image">
              {activeImage && !failedImages.has(activeImage.id)
                ? <img src={activeImage.url} alt={activeImage.alt || product.name} onError={() => setFailedImages((current) => new Set(current).add(activeImage.id))} />
                : <img src="/product-placeholder.svg" alt={`${product.name} image unavailable`} />}
              {gallery.length > 1 && <>
                <button className="gallery-arrow gallery-arrow-left" type="button" aria-label="Previous product image" disabled={activeImageIndex <= 0} onClick={() => moveGallery(-1)}>‹</button>
                <button className="gallery-arrow gallery-arrow-right" type="button" aria-label="Next product image" disabled={activeImageIndex >= gallery.length - 1} onClick={() => moveGallery(1)}>›</button>
              </>}
            </div>
            {gallery.length > 0 && <div className="detail-thumbnails" aria-label="Product images">
              {gallery.map((image, index) => <button className={image.id === (activeImage?.id ?? gallery[0]?.id) ? 'is-active' : ''} key={image.id} type="button" aria-label={`Show product image ${index + 1}`} onClick={() => setActiveImageId(image.id)}>
                <img src={failedImages.has(image.id) ? '/product-placeholder.svg' : image.url} alt="" onError={() => setFailedImages((current) => new Set(current).add(image.id))} />
              </button>)}
            </div>}
          </div>

          <div className="detail-product-info">
            <div className="detail-rating"><span aria-label={product.ratingAverage === null ? 'No reviews yet' : `${product.ratingAverage.toFixed(1)} out of 5 stars`} className="detail-stars" aria-hidden="true">{product.ratingAverage === null ? '☆☆☆☆☆' : '★'.repeat(Math.round(product.ratingAverage)) + '☆'.repeat(5 - Math.round(product.ratingAverage))}</span>
              <strong>{product.ratingAverage === null ? 'No reviews yet.' : `${product.ratingAverage.toFixed(1)} Star Rating`}</strong><span>({product.reviewCount.toLocaleString()} User feedback)</span></div>
            <h1 id="product-title">{product.name}</h1>
            <dl className="detail-meta">
              <div><dt>Sku:</dt><dd>{selectedVariant?.sku ?? '—'}</dd></div>
              <div><dt>Availability:</dt><dd className={selectedVariant?.availability === 'IN_STOCK' ? 'is-in-stock' : 'is-out-stock'}>{selectedVariant?.availability === 'IN_STOCK' ? 'In Stock' : selectedVariant ? 'Out of Stock' : 'Select a configuration'}</dd></div>
              <div><dt>Brand:</dt><dd>{product.brand.name}</dd></div>
              <div><dt>Category:</dt><dd>{product.category.name}</dd></div>
            </dl>
            <div className="detail-price-row">
              {selectedVariant ? <><strong>{formatPrice(selectedVariant.price)}</strong>{selectedVariant.compareAtPrice !== null && selectedVariant.compareAtPrice > selectedVariant.price && <del>{formatPrice(selectedVariant.compareAtPrice)}</del>}{discount > 0 && <span>{discount}% OFF</span>}</>
                : <span className="detail-unavailable-price">{unavailableCombination ? 'This configuration is not available.' : 'Choose an available configuration.'}</span>}
            </div>

            <div className="detail-options">
              {optionNames.map(({ key, label }) => {
                const values = valuesFor(key);
                if (values.length === 0) return null;
                if (key === 'color') return <fieldset className="detail-color-options" key={key}><legend>{label}</legend><div>{values.map((value) => {
                  const colorVariant = product.variants.find((variant) => variant.options.color === value);
                  const color = colorVariant?.colorHex ?? '#d5d8db';
                  return <button key={value} type="button" className={selectedOptions.color === value ? 'is-selected' : ''} aria-label={`Color ${value}`} aria-pressed={selectedOptions.color === value} onClick={() => changeOption('color', value)}><span style={{ backgroundColor: color }} /></button>;
                })}</div></fieldset>;
                return <label className="detail-select-option" key={key}>{label}<select aria-label={label} value={selectedOptions[key] ?? ''} onChange={(event) => changeOption(key, event.target.value)}><option value="" disabled>Select {label.toLowerCase()}</option>{values.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>;
              })}
            </div>

            <div className="detail-purchase-row">
              <div className="detail-quantity" aria-label="Quantity selector"><button type="button" aria-label="Decrease quantity" disabled={!selectedVariant || selectedVariant.availability !== 'IN_STOCK' || quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))}>−</button><output aria-live="polite">{String(effectiveQuantity).padStart(2, '0')}</output><button type="button" aria-label="Increase quantity" disabled={!selectedVariant || selectedVariant.availability !== 'IN_STOCK' || quantity >= selectedVariant.maxQuantity} onClick={() => setQuantity((current) => Math.min(selectedVariant?.maxQuantity ?? 0, current + 1))}>＋</button></div>
              <button className="detail-add-cart" type="button" disabled={!selectedVariant || selectedVariant.availability !== 'IN_STOCK' || effectiveQuantity < 1 || cartStatus !== 'ready' || mutationBlocked || cartActionState === 'submitting'} onClick={() => void addSelectedVariantToCart()}>{cartActionState === 'submitting' ? 'ADDING…' : 'ADD TO CARD 🛒'}</button>
              <button className="detail-buy-now" type="button" disabled title="Purchase actions belong to another use case">BUY NOW</button>
            </div>
            {cartStatus === 'error' && <div className="detail-cart-feedback" role="alert"><p>{cartLoadError}</p><button type="button" onClick={() => { void refreshCart().catch(() => undefined); }}>Reload cart</button></div>}
            {cartStatus === 'loading' && <p className="detail-cart-feedback" role="status">Loading cart…</p>}
            {cartMessage && <p className={'detail-cart-feedback' + (cartActionState === 'success' ? ' is-success' : '')} role="status">{cartMessage}</p>}
            {mutationBlocked && <button className="detail-cart-reload" type="button" onClick={() => { void refreshCart().then(() => setCartMessage(null)).catch(() => undefined); }}>Reload cart before trying again</button>}
            <div className="detail-action-row">
              <button type="button" disabled={!selectedVariant || wishlistStatus !== 'ready' || mutatingVariantId !== null} onClick={() => void toggleSelectedVariantWishlist()}>{mutatingVariantId === selectedVariantId ? 'SAVING…' : selectedVariantSaved ? 'Remove from Wishlist' : '♡ Add to Wishlist'}</button>
              <button type="button" disabled={!selectedVariant || comparisonStatus !== 'ready' || comparisonCheckedVariantId !== selectedVariantId || comparisonActionVariantId !== null} onClick={() => void toggleSelectedVariantComparison()}>{comparisonActionVariantId === selectedVariantId ? 'SAVING…' : selectedVariantCompared ? 'Remove from Compare' : '↻ Add to Compare'}</button>
              <div className="detail-share"><span>Share product:</span><button type="button" aria-label="Copy product link" disabled={!selectedVariant} onClick={copyProductLink}>▢</button><span className="detail-social-glyphs" aria-label="External social sharing is outside this use case">● ♥ p</span></div>
            </div>
            {copyMessage && <p className="detail-copy-message" role="status">{copyMessage}</p>}
            {wishlistStatus === 'error' && <p className="detail-wishlist-message" role="alert">Wishlist state is unavailable. Retry from the wishlist page before changing membership.</p>}
            {wishlistMessage && <p className="detail-wishlist-message" role="status">{wishlistMessage}</p>}
            {comparisonMessage && <p className="detail-wishlist-message" role={comparisonStatus === 'error' ? 'alert' : 'status'}>{comparisonMessage}{comparisonStatus === 'error' && <button className="detail-comparison-retry" type="button" onClick={() => setComparisonRetry((current) => current + 1)}>Retry comparison state</button>}</p>}
            {manualCopyUrl && <input className="detail-manual-copy" aria-label="Select product link to copy manually" readOnly value={manualCopyUrl} onFocus={(event) => event.currentTarget.select()} />}
            {unavailableCombination && <p className="detail-combination-error" role="status">This configuration is not available. Choose another option.</p>}
            {error && error.status === 404 && requestedVariantId && <div className="detail-variant-error" role="alert"><p>This product configuration is not available.</p><button type="button" onClick={() => navigate(productLink, { replace: true })}>View default configuration</button></div>}

            <aside className="detail-checkout-assurance"><p>100% Guarantee Safe Checkout</p><img src={paymentMethods} alt="Payment method logos shown as visual content" /></aside>
          </div>
        </section>

        <section className="detail-information" aria-label="Product information">
          <div className="detail-tabs" role="tablist" aria-label="Product information tabs">
            {infoTabs.map(({ key, label }) => <button key={key} type="button" role="tab" aria-selected={activeTab === key} disabled={key === 'review'} title={key === 'review' ? 'Reviews belong to another use case' : undefined} className={activeTab === key ? 'is-active' : ''} onClick={() => setActiveTab(key)}>{label}</button>)}
          </div>
          <div className="detail-tab-panel" role="tabpanel">
            {activeTab === 'description' && <div className="detail-description-grid">
              <section><h2>Description</h2>{product.description.length ? product.description.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0,20)}`}>{paragraph}</p>) : <p className="detail-empty-copy">No description available.</p>}</section>
              <section><h2>Feature</h2>{product.features.length ? <ul>{product.features.map((feature, index) => <li key={`${index}-${feature.slice(0,20)}`}><span aria-hidden="true">♧</span>{feature}</li>)}</ul> : <p className="detail-empty-copy">No features available.</p>}</section>
              <section><h2>Shipping Information</h2><InfoRows rows={product.shippingInformation} empty="No shipping information available." /></section>
            </div>}
            {activeTab === 'additional' && <section className="detail-simple-panel"><h2>Additional information</h2><InfoRows rows={product.additionalInformation} empty="No additional information available." /></section>}
            {activeTab === 'specification' && <section className="detail-simple-panel"><h2>Specification</h2><InfoRows rows={selectedVariant?.specifications ?? []} empty="No specifications available." /></section>}
            {activeTab === 'review' && <section className="detail-simple-panel"><h2>Reviews</h2><p>Reviews belong to another use case.</p></section>}
          </div>
        </section>

        <section className="detail-recommendation-groups" aria-label="Related products">
          {([
            ['related', 'Related Product'], ['accessories', 'Product Accessories'], ['brandProducts', `${product.brand.name} Product`], ['featured', 'Featured Products'],
          ] as const).map(([key, label]) => {
            const items = details?.recommendations[key] ?? [];
            if (items.length === 0) return null;
            return <section key={key}><h2>{label}</h2><div>{items.slice(0, 3).map((item) => <ProductCard key={item.id} product={item} />)}</div></section>;
          })}
        </section>
      </div>
    </main>
  );
}
