import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getOrderDetail, toOrderDetailError, type OrderAddress, type OrderDetail, type OrderDetailItem } from '../api/orderDetails';
import { getOrderReview, toOrderReviewError, type OrderReviewState } from '../api/orderReviews';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import { OrderReviewModal } from '../components/order-reviews/OrderReviewModal';
import { useAuth } from '../context/AuthContext';
import dashboardIcon from '../assets/clicon/4c7c7.svg';
import orderIcon from '../assets/clicon/a3686.svg';
import trackIcon from '../assets/clicon/d08ff.svg';
import cartIcon from '../assets/clicon/e3259.svg';
import wishlistIcon from '../assets/clicon/13dd3.svg';
import compareIcon from '../assets/clicon/5ef30.svg';
import addressIcon from '../assets/clicon/562c1.svg';
import historyIcon from '../assets/clicon/648f7.svg';
import settingsIcon from '../assets/clicon/ca5f6.svg';
import logoutIcon from '../assets/clicon/e7c66.svg';

type Props = { readonly access: 'account' | 'browser' };
type LoadState = 'loading' | 'ready' | 'missing' | 'failed';
type ReviewSurfaceState = { readonly kind: 'guest' | 'loading' } | { readonly kind: 'failed'; readonly message: string } | { readonly kind: 'ready'; readonly data: OrderReviewState };
const milestones = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'] as const;
const milestoneLabels = ['Order Placed', 'Packaging', 'On The Road', 'Delivered'] as const;
const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const dateTime = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export function OrderDetailPage({ access }: Props) {
  const { orderId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { session, clearAuthentication } = useAuth();
  const sequence = useRef(0);
  const [state, setState] = useState<LoadState>('loading');
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [message, setMessage] = useState('');
  const [retry, setRetry] = useState(0);
  const account = access === 'account';
  const defaultBack = account ? '/account/orders' : '/shop';
  const backTo = useMemo(() => account && validHistoryPath(location.state) ? location.state.from : defaultBack, [account, defaultBack, location.state]);

  const load = useCallback(async (signal: AbortSignal, current: number) => {
    setOrder(null);
    setMessage('');
    setState('loading');
    try {
      const response = await getOrderDetail(orderId, access, signal);
      if (signal.aborted || sequence.current !== current) return;
      setOrder(response.data.order);
      setState('ready');
    } catch (error: unknown) {
      if (signal.aborted || sequence.current !== current) return;
      const safe = toOrderDetailError(error);
      setOrder(null);
      if (account && (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED')) {
        clearAuthentication();
        navigate('/sign-in', { replace: true });
        return;
      }
      if (safe.statusCode === 404 || safe.code === 'ORDER_NOT_FOUND') {
        setMessage('This order is not available.');
        setState('missing');
        return;
      }
      setMessage(safe.message);
      setState('failed');
    }
  }, [access, account, clearAuthentication, navigate, orderId]);

  useEffect(() => {
    const current = ++sequence.current;
    const controller = new AbortController();
    void load(controller.signal, current);
    return () => controller.abort();
  }, [load, retry]);

  const trail = account
    ? [{ label: 'Home', to: '/' }, 'User Account', { label: 'Order History', to: '/account/orders' }, 'Order Details'] as const
    : [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, 'Order Details'] as const;

  return <CliconAuthLayout trail={trail} mainClassName={`order-detail-main ${account ? 'account-detail' : 'guest-detail'}`}>
    <div className={`order-detail-shell ${account ? '' : 'guest'}`}>
      {account && <AccountSidebar />}
      <section className="order-detail-content" aria-live="polite" aria-busy={state === 'loading'}>
        {state === 'loading' && <DetailState message="Loading order details…" />}
        {state === 'missing' && <DetailState message={message}><Link to={defaultBack}>{account ? 'RETURN TO ORDER HISTORY' : 'RETURN TO SHOP'}</Link></DetailState>}
        {state === 'failed' && <DetailState message={message}><button type="button" onClick={() => setRetry((value) => value + 1)}>RETRY CURRENT ORDER</button></DetailState>}
        {state === 'ready' && order && (account
          ? <ReviewReceipt key={`${order.id}-${session?.user.id ?? 'anonymous'}`} order={order} backTo={backTo} onUnauthenticated={() => { clearAuthentication(); navigate('/sign-in', { replace: true }); }} />
          : <Receipt order={order} backTo={backTo} reviewState={{ kind: 'guest' }} onReviewChange={() => undefined} onRetry={() => undefined} onUnauthenticated={() => undefined} />)}
      </section>
    </div>
  </CliconAuthLayout>;
}

function ReviewReceipt({ order, backTo, onUnauthenticated }: { readonly order: OrderDetail; readonly backTo: string; readonly onUnauthenticated: () => void }) {
  const sequence = useRef(0);
  const [state, setState] = useState<ReviewSurfaceState>({ kind: 'loading' });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const current = ++sequence.current;
    const controller = new AbortController();
    setState({ kind: 'loading' });
    void getOrderReview(order.id, controller.signal).then((result) => {
      if (!controller.signal.aborted && sequence.current === current) setState({ kind: 'ready', data: result.data });
    }).catch((error: unknown) => {
      if (controller.signal.aborted || sequence.current !== current) return;
      const safe = toOrderReviewError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        onUnauthenticated();
        return;
      }
      setState({ kind: 'failed', message: safe.message });
    });
    return () => controller.abort();
  }, [onUnauthenticated, order.id, retry]);
  return <Receipt order={order} backTo={backTo} reviewState={state} onReviewChange={(data) => setState({ kind: 'ready', data })} onRetry={() => setRetry((value) => value + 1)} onUnauthenticated={onUnauthenticated} />;
}

function Receipt({ order, backTo, reviewState, onReviewChange, onRetry, onUnauthenticated }: { readonly order: OrderDetail; readonly backTo: string; readonly reviewState: ReviewSurfaceState; readonly onReviewChange: (data: OrderReviewState) => void; readonly onRetry: () => void; readonly onUnauthenticated: () => void }) {
  const current = milestones.indexOf(order.tracking.fulfillmentStatus);
  const opener = useRef<HTMLButtonElement>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const review = reviewState.kind === 'ready' ? reviewState.data.review : null;
  const canOpen = reviewState.kind === 'ready' && (reviewState.data.canSubmit || review !== null);
  const actionLabel = review ? 'VIEW YOUR REVIEW' : 'LEAVE A RATING';
  const closeModal = () => {
    setModalOpen(false);
    requestAnimationFrame(() => opener.current?.focus());
  };
  const saved = (value: NonNullable<OrderReviewState['review']>) => {
    onReviewChange({ canSubmit: false, reason: 'ALREADY_REVIEWED', review: value });
    setNotice('Review submitted.');
    closeModal();
  };
  return <>
  <article className="order-detail-card">
    <header className="order-detail-heading"><Link to={backTo} aria-label="Back">←</Link><h1>ORDER DETAILS</h1><button ref={opener} type="button" disabled={!canOpen} onClick={() => { setNotice(''); setModalOpen(true); }}>{actionLabel}</button></header>
    <section className="order-summary"><div><h2>#{order.orderNumber}</h2><p>{order.itemCount} {order.itemCount === 1 ? 'product' : 'products'} · Order placed {dateTime.format(new Date(order.placedAt))}</p></div><strong>{money(order.totals.total)}</strong></section>
    <section className="order-totals" aria-label="Order total breakdown"><span>Subtotal <b>{money(order.totals.subtotal)}</b></span><span>Discount <b>−{money(order.totals.discount)}</b></span><span>Shipping <b>{money(order.totals.shipping)}</b></span><span>Tax <b>{money(order.totals.tax)}</b></span><span>Total <b>{money(order.totals.total)}</b></span></section>
    <section className="order-progress" aria-labelledby="progress-heading"><h2 id="progress-heading">Order progress</h2><div className="progress-track" aria-label={`Current status: ${milestoneLabels[current]}`}>{milestones.map((stage, index) => <div key={stage} className={index <= current ? 'reached' : ''}><i aria-hidden="true">{index < current ? '✓' : index + 1}</i><span>{milestoneLabels[index]}</span></div>)}</div>{order.tracking.expectedDeliveryDate && <p>Expected delivery: {order.tracking.expectedDeliveryDate} ({order.tracking.deliveryTimeZone})</p>}</section>
    <section className="order-activity" aria-labelledby="activity-heading"><h2 id="activity-heading">ORDER ACTIVITY</h2><ol>{[...order.tracking.events].reverse().map((event) => <li key={event.id}><i aria-hidden="true">✓</i><div><strong>{event.message}</strong><time dateTime={event.occurredAt}>{dateTime.format(new Date(event.occurredAt))}</time></div></li>)}</ol></section>
    <section className="order-products" aria-labelledby="products-heading"><h2 id="products-heading">PRODUCT ({order.items.length})</h2><div className="order-product-table" role="table" aria-label="Purchased products"><div className="product-row product-head" role="row"><span role="columnheader">PRODUCT</span><span role="columnheader">PRICE</span><span role="columnheader">QUANTITY</span><span role="columnheader">SUB-TOTAL</span></div>{order.items.map((item) => <ProductRow key={`${item.productId}-${item.variantId}`} item={item} />)}</div></section>
    <section className="order-address-grid"><AddressBlock title="BILLING ADDRESS" address={order.billingAddress} contact={order.contact} /><AddressBlock title="SHIPPING ADDRESS" address={order.shippingAddress} contact={order.contact} /><div><h2>ORDER NOTES</h2><p>{order.orderNotes ?? 'No order notes.'}</p></div></section>
    <div className="review-entry-status" aria-live="polite">
      <p>{notice || reviewSurfaceMessage(reviewState)}</p>
      {reviewState.kind === 'failed' && <button type="button" onClick={onRetry}>RETRY REVIEW STATE</button>}
    </div>
  </article>
  {modalOpen && reviewState.kind === 'ready' && <OrderReviewModal orderId={order.id} review={reviewState.data.review} onSaved={saved} onUnauthenticated={onUnauthenticated} onClose={closeModal} />}
  </>;
}

function reviewSurfaceMessage(state: ReviewSurfaceState): string {
  switch (state.kind) {
    case 'guest': return 'Reviews require an order linked to your signed-in account.';
    case 'loading': return 'Loading review availability…';
    case 'failed': return state.message;
    case 'ready':
      if (state.data.review) return 'Your saved order review is available.';
      if (state.data.reason === 'NOT_DELIVERED') return 'You can review this order after delivery.';
      return 'Share one rating and feedback for this delivered order.';
  }
}

function ProductRow({ item }: { readonly item: OrderDetailItem }) {
  const options = Object.entries(item.options).filter((entry): entry is [string, string] => entry[1] !== null && entry[1].length > 0);
  return <div className="product-row" role="row"><div className="product-identity" role="cell">{item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span className="image-placeholder" aria-label="Product image unavailable">No image</span>}<div>{item.categoryName && <small>{item.categoryName}</small>}<strong>{item.name}</strong>{options.length > 0 && <p>{options.map(([key, value]) => `${label(key)}: ${value}`).join(' · ')}</p>}</div></div><span role="cell" data-label="Price">{money(item.unitPrice)}</span><span role="cell" data-label="Quantity">x{item.quantity}</span><strong role="cell" data-label="Sub-total">{money(item.lineTotal)}</strong></div>;
}

function AddressBlock({ title, address, contact }: { readonly title: string; readonly address: OrderAddress; readonly contact: OrderDetail['contact'] }) {
  return <div><h2>{title}</h2><strong>{address.firstName} {address.lastName}</strong>{address.company && <p>{address.company}</p>}<p>{address.addressLine}<br />{address.cityCode}, {address.regionCode} {address.postalCode}<br />{address.countryCode}</p><dl><dt>Order contact</dt><dd>{contact.email}</dd><dd>{contact.phone}</dd></dl></div>;
}

function DetailState({ message, children }: { readonly message: string; readonly children?: React.ReactNode }) { return <div className="order-detail-state"><p>{message}</p>{children}</div>; }
function validHistoryPath(state: unknown): state is { readonly from: string } { return typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string' && /^\/account\/orders(?:\?page=[1-9]\d{0,6})?$/.test(state.from); }
function label(value: string): string { return value.replace(/([A-Z])/g, ' $1').replace(/^./, (character) => character.toUpperCase()); }

function AccountSidebar() {
  const items = [
    ['Dashboard', dashboardIcon, '/account/dashboard'], ['Order History', orderIcon, '/account/orders'], ['Track Order', trackIcon, '/track-order'], ['Shopping Cart', cartIcon, '/cart'], ['Wishlist', wishlistIcon, '/wishlist'], ['Compare', compareIcon, '/compare'], ['Cards & Address', addressIcon, ''], ['Browsing History', historyIcon, '/account/browsing-history'], ['Setting', settingsIcon, '/account/settings'], ['Log-out', logoutIcon, ''],
  ] as const;
  return <aside className="account-sidebar" aria-label="Account navigation">{items.map(([name, icon, to]) => to ? <Link key={name} to={to} aria-current={name === 'Order History' ? 'page' : undefined} className={name === 'Order History' ? 'active' : ''}><img src={icon} alt="" />{name}</Link> : <button key={name} type="button" disabled><img src={icon} alt="" />{name}</button>)}</aside>;
}
