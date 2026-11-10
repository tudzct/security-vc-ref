import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { loadProductDetail, toSafeCatalogError, type ProductDetail, type ProductImage, type ProductSummary, type ProductVariant } from '../api/catalog';
import paymentMethods from '../assets/product-detail/payment-methods.png';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useComparison } from '../context/comparison-store';
import { getCurrentSession, toSafeApiError } from '../api/auth';
import { recordProductView } from '../api/browsingHistory';
import { useAuth } from '../context/AuthContext';

type OptionKey = 'color' | 'size' | 'memory' | 'storage';
type TabKey = 'description' | 'additional' | 'specification' | 'review';
const optionLabels: Record<OptionKey, string> = { color: 'Color', size: 'Size', memory: 'Memory', storage: 'Storage' };
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);

function effectiveImages(detail: ProductDetail, variant: ProductVariant | null): ProductImage[] {
  return variant?.images.length ? variant.images : detail.product.images;
}

function selectableOptions(options: ProductVariant['options']): Partial<Record<OptionKey, string>> {
  return Object.fromEntries(
    Object.entries(options).filter((entry): entry is [OptionKey, string] => entry[1] !== null),
  );
}

function ProductList({ title, items }: { readonly title: string; readonly items: readonly ProductSummary[] }) {
  if (items.length === 0) return null;
  return <section className="detail-product-group"><h2>{title}</h2><div>{items.map((item) => <Link to={`/products/${encodeURIComponent(item.slug)}`} key={item.id}><img src={item.imageUrl} alt="" /><span>{item.name}</span><strong>{money(item.price)}</strong></Link>)}</div></section>;
}

export function ProductDetailPage() {
  const { setAuthenticated, clearAuthentication } = useAuth();
  const { addItem } = useCart();
  const { loading: wishlistLoading, error: wishlistError, pendingVariantId, isSaved, setSaved } = useWishlist();
  const { loading: comparisonLoading, error: comparisonError, pendingVariantId: comparisonPending, reconciliationRequired, isIncluded, setIncluded } = useComparison();
  const { slug = '' } = useParams(); const [params, setParams] = useSearchParams();
  const variantQuery = params.get('variant') ?? undefined;
  const [detail, setDetail] = useState<ProductDetail | null>(null); const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Partial<Record<OptionKey, string>>>({}); const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>('description'); const [quantity, setQuantity] = useState(0); const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code: string; message: string } | null>(null); const [retry, setRetry] = useState(0); const [copyFeedback, setCopyFeedback] = useState('');
  const [cartFeedback, setCartFeedback] = useState(''); const [addingToCart, setAddingToCart] = useState(false);
  const [wishlistFeedback, setWishlistFeedback] = useState('');
  const [comparisonFeedback, setComparisonFeedback] = useState('');
  const latestRequest = useRef(0);
  const historyVisit = useRef<string | null>(null);

  useEffect(() => { historyVisit.current = null; }, [slug]);

  useEffect(() => {
    if (!slugPattern.test(slug) || (variantQuery !== undefined && !uuidPattern.test(variantQuery))) { setDetail(null); setError({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' }); setLoading(false); return; }
    const controller = new AbortController(); const requestId = ++latestRequest.current; setLoading(true); setError(null); setDetail(null); setCopyFeedback('');
    void loadProductDetail(slug, variantQuery, controller.signal).then((response) => {
      if (requestId !== latestRequest.current || !response.data?.product || !Array.isArray(response.data.product.variants)) return;
      const next = response.data; const variant = next.product.variants.find((item) => item.id === next.selectedVariantId);
      if (!variant) { setError({ code: 'UNEXPECTED_RESPONSE', message: 'Unable to load product details. Please try again.' }); return; }
      setDetail(next); setSelectedVariant(variant); setSelectedOptions(selectableOptions(variant.options)); setActiveImage(0); setActiveTab('description'); setQuantity(variant.availability === 'IN_STOCK' ? 1 : 0);
    }).catch((caught: unknown) => { const safe = toSafeCatalogError(caught); if (requestId === latestRequest.current && safe.code !== 'CANCELLED') setError({ code: safe.code, message: safe.code === 'UNEXPECTED_RESPONSE' ? 'Unable to load product details. Please try again.' : safe.message }); }).finally(() => { if (requestId === latestRequest.current) setLoading(false); });
    return () => controller.abort();
  }, [slug, variantQuery, retry]);

  useEffect(() => {
    if (!detail || historyVisit.current === slug) return;
    historyVisit.current = slug;
    let active = true;
    void getCurrentSession().then((session) => {
      if (!active) return;
      setAuthenticated(session.data);
      return recordProductView({ productId: detail.product.id });
    }).catch((caught: unknown) => {
      if (!active) return;
      const safe = toSafeApiError(caught);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') clearAuthentication();
    });
    return () => { active = false; };
  }, [clearAuthentication, detail, setAuthenticated, slug]);

  const optionValues = useMemo(() => {
    const result: Record<OptionKey, string[]> = { color: [], size: [], memory: [], storage: [] };
    for (const variant of detail?.product.variants ?? []) for (const key of Object.keys(result) as OptionKey[]) { const value = variant.options[key]; if (value && !result[key].includes(value)) result[key].push(value); }
    return result;
  }, [detail]);
  const images = detail ? effectiveImages(detail, selectedVariant) : [];
  const image = images[activeImage];
  const discount = selectedVariant?.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price ? Math.floor(100 * (selectedVariant.compareAtPrice - selectedVariant.price) / selectedVariant.compareAtPrice) : 0;

  const chooseOption = (key: OptionKey, value: string) => {
    if (!detail) return; const next = { ...selectedOptions, [key]: value }; setSelectedOptions(next);
    const matches = detail.product.variants.find((variant) => (Object.keys(optionLabels) as OptionKey[]).every((name) => variant.options[name] === null || variant.options[name] === next[name]));
    if (!matches) { setSelectedVariant(null); setQuantity(0); setActiveImage(0); setParams({}, { replace: true }); return; }
    setSelectedVariant(matches); setSelectedOptions(selectableOptions(matches.options)); setQuantity(matches.availability === 'IN_STOCK' ? 1 : 0); setActiveImage(0); setCopyFeedback(''); setParams({ variant: matches.id }, { replace: true });
  };
  const useDefault = () => { if (!detail) return; setParams({}, { replace: true }); setRetry((value) => value + 1); };
  const copyLink = async () => {
    if (!detail || !selectedVariant) return; const link = `${window.location.origin}/products/${encodeURIComponent(detail.product.slug)}?variant=${encodeURIComponent(selectedVariant.id)}`;
    try { if (!navigator.clipboard) throw new Error('Clipboard unavailable'); await navigator.clipboard.writeText(link); setCopyFeedback('Product link copied.'); }
    catch { setCopyFeedback(`Copy this product link manually. ${link}`); }
  };
  const addSelectedToCart = async () => {
    if (!selectedVariant || selectedVariant.availability !== 'IN_STOCK' || quantity < 1) return;
    setAddingToCart(true); setCartFeedback('');
    try { await addItem(selectedVariant.id, quantity); setCartFeedback('Added to cart.'); }
    catch (caught: unknown) { const safe = caught as { message?: string }; setCartFeedback(safe.message ?? 'Unable to update your cart. Please try again.'); }
    finally { setAddingToCart(false); }
  };
  const toggleWishlist = async () => {
    if (!selectedVariant || wishlistLoading || wishlistError || pendingVariantId !== null) return;
    setWishlistFeedback('');
    try {
      const outcome = await setSaved(selectedVariant.id, !isSaved(selectedVariant.id));
      setWishlistFeedback(outcome.refreshError ? `${outcome.message} Unable to refresh your wishlist. Please try again.` : outcome.message);
    } catch (caught: unknown) {
      const safe = caught as { message?: string };
      setWishlistFeedback(safe.message ?? 'Unable to update your wishlist. Please try again.');
    }
  };
  const toggleComparison = async () => {
    if (!selectedVariant || comparisonLoading || comparisonError || comparisonPending !== null || reconciliationRequired) return;
    setComparisonFeedback('');
    try {
      const next = !isIncluded(selectedVariant.id);
      const outcome = await setIncluded(selectedVariant.id, next);
      setComparisonFeedback(outcome.refreshError ? `${outcome.message} Saved change, refresh failed. Retry on the comparison page.` : outcome.message);
    } catch (caught: unknown) {
      const safe = caught as { message?: string };
      setComparisonFeedback(safe.message ?? 'Unable to update product comparison. Please try again.');
    }
  };

  const trail = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Shop Grid', to: '/shop' },
    detail ? { label: detail.product.category.name, to: `/shop?category=${encodeURIComponent(detail.product.category.slug)}` } : 'Product',
    detail?.product.name ?? 'Product details',
  ];
  return <CliconAuthLayout trail={trail} mainClassName="product-detail-main">
    {loading ? <div className="detail-status" role="status">Loading product details…</div> : error ? <div className="detail-status" role="alert"><h1>{error.code === 'PRODUCT_NOT_FOUND' ? 'This product is not available.' : error.message}</h1><div>{error.code === 'PRODUCT_NOT_FOUND' ? <Link to="/shop">Back to shop</Link> : error.code === 'VARIANT_NOT_FOUND' || error.code === 'VALIDATION_ERROR' ? <button type="button" onClick={useDefault}>View default configuration</button> : <button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button>}</div></div> : detail ? <div className="product-detail-shell">
      <section className="detail-hero">
        <div className="detail-gallery">
          <div className="detail-main-image">{image ? <img src={image.url} alt={image.alt} onError={(event) => { event.currentTarget.src = '/images/products/raw-002.png'; event.currentTarget.alt = `${detail.product.name} image unavailable`; }} /> : <div role="img" aria-label={`${detail.product.name} image unavailable`}>Image unavailable</div>}</div>
          {images.length > 1 && <div className="detail-thumbnails"><button type="button" aria-label="Previous image" disabled={activeImage === 0} onClick={() => setActiveImage((value) => Math.max(0, value - 1))}>←</button>{images.map((item, index) => <button type="button" className={index === activeImage ? 'active' : ''} key={item.id} onClick={() => setActiveImage(index)} aria-label={`View ${item.alt}`}><img src={item.url} alt="" /></button>)}<button type="button" aria-label="Next image" disabled={activeImage === images.length - 1} onClick={() => setActiveImage((value) => Math.min(images.length - 1, value + 1))}>→</button></div>}
        </div>
        <div className="detail-summary">
          <div className="detail-rating"><span>★★★★★</span><b>{detail.product.ratingAverage === null ? 'No reviews yet.' : `${detail.product.ratingAverage} Star Rating`}</b>{detail.product.reviewCount > 0 && <small>({detail.product.reviewCount.toLocaleString()} User feedback)</small>}</div>
          <h1>{detail.product.name}</h1><dl><div><dt>Sku:</dt><dd>{selectedVariant?.sku ?? '—'}</dd></div><div><dt>Availability:</dt><dd className={selectedVariant?.availability === 'IN_STOCK' ? 'stock' : ''}>{selectedVariant ? selectedVariant.availability === 'IN_STOCK' ? 'In Stock' : 'Out of Stock' : '—'}</dd></div><div><dt>Brand:</dt><dd>{detail.product.brand.name}</dd></div><div><dt>Category:</dt><dd>{detail.product.category.name}</dd></div></dl>
          {selectedVariant ? <div className="detail-price"><strong>{money(selectedVariant.price)}</strong>{selectedVariant.compareAtPrice && <del>{money(selectedVariant.compareAtPrice)}</del>}{discount > 0 && <span>{discount}% OFF</span>}</div> : <p className="configuration-error">This configuration is not available. Choose another option.</p>}
          <div className="detail-options">{(Object.keys(optionLabels) as OptionKey[]).map((key) => optionValues[key].length === 0 ? null : key === 'color' ? <fieldset key={key}><legend>Color</legend><div className="color-options">{optionValues.color.map((value) => { const candidate = detail.product.variants.find((variant) => variant.options.color === value); return <button type="button" key={value} className={selectedOptions.color === value ? 'active' : ''} aria-label={value} title={value} onClick={() => chooseOption('color', value)}><span style={{ backgroundColor: candidate?.colorHex ?? '#dfe3e5' }} /></button>; })}</div></fieldset> : <label key={key}>{optionLabels[key]}<select value={selectedOptions[key] ?? ''} onChange={(event) => chooseOption(key, event.target.value)}>{optionValues[key].map((value) => <option key={value}>{value}</option>)}</select></label>)}</div>
          <div className="detail-actions"><div className="quantity"><button type="button" aria-label="Decrease quantity" disabled={!selectedVariant || quantity <= 1} onClick={() => setQuantity((value) => value - 1)}>−</button><output aria-label="Quantity">{quantity.toString().padStart(2, '0')}</output><button type="button" aria-label="Increase quantity" disabled={!selectedVariant || quantity >= selectedVariant.maxQuantity} onClick={() => setQuantity((value) => value + 1)}>+</button></div><button type="button" className="add-card" disabled={addingToCart || !selectedVariant || selectedVariant.availability !== 'IN_STOCK'} onClick={() => void addSelectedToCart()}>{addingToCart ? 'ADDING…' : 'ADD TO CART 🛒'}</button><button type="button" className="buy-now" disabled title="Buy Now is available in a separate use case">BUY NOW</button></div>
          {cartFeedback && <p className="copy-feedback" aria-live="polite">{cartFeedback} {cartFeedback === 'Added to cart.' && <Link to="/cart">View cart</Link>}</p>}
          <div className="detail-secondary"><button type="button" disabled={!selectedVariant || wishlistLoading || wishlistError !== null || pendingVariantId !== null} onClick={() => void toggleWishlist()}>{selectedVariant && isSaved(selectedVariant.id) ? '♥ Remove from Wishlist' : '♡ Add to Wishlist'}</button><button type="button" disabled={!selectedVariant || comparisonLoading || comparisonError !== null || comparisonPending !== null || reconciliationRequired} onClick={() => void toggleComparison()}>↻ {selectedVariant && isIncluded(selectedVariant.id) ? 'Remove from Compare' : 'Add to Compare'}</button><span>Share product: <button type="button" disabled={!selectedVariant} onClick={() => void copyLink()} aria-label="Copy product link">▣</button> <i aria-hidden>f ● p</i></span></div>{wishlistError && <p className="wishlist-inline-feedback error" role="alert">{wishlistError.message}</p>}{wishlistFeedback && <p className="wishlist-inline-feedback" aria-live="polite">{wishlistFeedback}</p>}{comparisonError && <p className="wishlist-inline-feedback error" role="alert">{comparisonError.message}</p>}{comparisonFeedback && <p className="wishlist-inline-feedback" aria-live="polite">{comparisonFeedback} {comparisonFeedback.startsWith('Added to comparison.') && <Link to="/compare">View comparison</Link>}</p>}{copyFeedback && <p className="copy-feedback" aria-live="polite">{copyFeedback}</p>}
          <div className="safe-checkout"><span>100% Guarantee Safe Checkout</span><img src={paymentMethods} alt="Accepted payment methods" /></div>
        </div>
      </section>
      <section className="detail-information"><div className="detail-tabs" role="tablist">{(['description','additional','specification','review'] as TabKey[]).map((tab) => <button type="button" role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'active' : ''} key={tab} onClick={() => tab !== 'review' && setActiveTab(tab)} disabled={tab === 'review'}>{tab === 'additional' ? 'Additional information' : tab}</button>)}</div>
        {activeTab === 'description' && <div className="description-grid"><div><h2>Description</h2>{detail.product.description.map((text) => <p key={text}>{text}</p>)}</div><div><h2>Feature</h2>{detail.product.features.map((text) => <p key={text}>◉ {text}</p>)}</div><div><h2>Shipping Information</h2>{detail.product.shippingInformation.map((row) => <p key={row.label}><b>{row.label}:</b> {row.value}</p>)}</div></div>}
        {activeTab === 'additional' && <div className="pair-panel">{detail.product.additionalInformation.length ? detail.product.additionalInformation.map((row) => <p key={row.label}><b>{row.label}</b><span>{row.value}</span></p>) : <p>No additional information available.</p>}</div>}
        {activeTab === 'specification' && <div className="pair-panel">{selectedVariant?.specifications.length ? selectedVariant.specifications.map((row) => <p key={row.label}><b>{row.label}</b><span>{row.value}</span></p>) : <p>No specifications available.</p>}</div>}
      </section>
      <div className="detail-groups"><ProductList title="RELATED PRODUCT" items={detail.recommendations.related} /><ProductList title="PRODUCT ACCESSORIES" items={detail.recommendations.accessories} /><ProductList title={`${detail.product.brand.name.toUpperCase()} PRODUCT`} items={detail.recommendations.brandProducts} /><ProductList title="FEATURED PRODUCTS" items={detail.recommendations.featured} /></div>
    </div> : null}
  </CliconAuthLayout>;
}
