import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { orderDetailsApi, orderDetailsError, type FulfillmentStage, type OrderAddress, type OrderDetails } from '../api/order-details';
import { AccountSidebar } from '../components/account/AccountSidebar';
import { useAuth } from '../context/useAuth';
import './order-details.css';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MILESTONES: Array<{ stage: FulfillmentStage; label: string; icon: string }> = [
  { stage: 'ORDER_PLACED', label: 'Order Placed', icon: '▤' },
  { stage: 'PACKAGING', label: 'Packaging', icon: '⬡' },
  { stage: 'ON_THE_ROAD', label: 'On The Road', icon: '♧' },
  { stage: 'DELIVERED', label: 'Delivered', icon: '◇' },
];

function money(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function dateTime(value: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone }).format(new Date(value));
}

function dateOnly(value: string): string {
  const parsed = new Date(`${value}T12:00:00.000Z`);
  return new Intl.DateTimeFormat('en-US', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parsed);
}

function locationCode(value: string): string {
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (character) => character.toUpperCase());
}

function returnPath(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('from' in state)) return '/account/orders';
  const from = (state as { from?: unknown }).from;
  return typeof from === 'string' && /^\/account\/orders(?:\?page=[1-9][0-9]{0,5})?$/.test(from) ? from : '/account/orders';
}

function AddressBlock({ title, address, contact }: { title: string; address: OrderAddress; contact: OrderDetails['contact'] }) {
  return <section className="order-address-block">
    <h2>{title}</h2>
    <strong>{address.firstName} {address.lastName}</strong>
    {address.company && <span>{address.company}</span>}
    <span>{address.addressLine}</span>
    <span>{locationCode(address.cityCode)}, {locationCode(address.regionCode)} {address.postalCode}</span>
    <span>{locationCode(address.countryCode)}</span>
    <p><b>Order contact</b><br />Phone: {contact.phone}<br />Email: {contact.email}</p>
  </section>;
}

function OrderReceipt({ order, backTo }: { order: OrderDetails; backTo: string }) {
  const currentStage = MILESTONES.findIndex((milestone) => milestone.stage === order.tracking.fulfillmentStatus);
  const progress = Math.max(0, currentStage) / (MILESTONES.length - 1) * 100;
  return <>
    <header className="order-detail-card-heading">
      <Link className="order-detail-back" to={backTo} aria-label="Return to previous order list">←</Link>
      <h1>Order Details</h1>
      <button className="order-rating-disabled" type="button" disabled title="Order reviews are available through the delivered-order rating feature.">Leave a Rating <span aria-hidden="true">＋</span></button>
    </header>
    <section className="order-detail-summary" aria-label="Order summary">
      <div><h2>#{order.orderNumber}</h2><p>{order.itemCount} {order.itemCount === 1 ? 'Product' : 'Products'} <span aria-hidden="true">•</span> Order Placed {dateTime(order.placedAt, order.tracking.deliveryTimeZone)}</p></div>
      <strong>{money(order.totals.total)}</strong>
    </section>
    <section className="order-progress-section" aria-label="Fulfillment progress">
      <p>{order.tracking.expectedDeliveryDate ? <>Order expected arrival <strong>{dateOnly(order.tracking.expectedDeliveryDate)}</strong></> : 'Delivery estimate not available.'}</p>
      <div className="order-progress-track" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <ol className="order-milestones">
        {MILESTONES.map((milestone, index) => {
          const complete = index <= currentStage;
          return <li className={complete ? 'order-milestone order-milestone-complete' : 'order-milestone'} key={milestone.stage} aria-current={index === currentStage ? 'step' : undefined}>
            <span className="order-milestone-icon" aria-hidden="true">{complete && index < currentStage ? '✓' : milestone.icon}</span>
            <span>{milestone.label}</span>
          </li>;
        })}
      </ol>
    </section>
    <section className="order-activity-section">
      <h2>Order Activity</h2>
      <ol className="order-activity-list">
        {order.tracking.events.map((event) => <li key={event.id}>
          <span className={`order-activity-icon order-activity-${event.stage.toLowerCase()}`} aria-hidden="true">{event.stage === 'DELIVERED' ? '✓' : event.stage === 'ORDER_PLACED' ? '▤' : event.stage === 'PACKAGING' ? '⬡' : '⌖'}</span>
          <span><strong>{event.message}</strong><time dateTime={event.occurredAt}>{dateTime(event.occurredAt, order.tracking.deliveryTimeZone)}</time></span>
        </li>)}
      </ol>
    </section>
    <section className="order-products-section">
      <h2>Products <span>({order.items.length} lines)</span></h2>
      <div className="order-products-scroll"><table className="order-products-table">
        <thead><tr><th scope="col">Products</th><th scope="col">Price</th><th scope="col">Quantity</th><th scope="col">Sub-Total</th></tr></thead>
        <tbody>{order.items.map((item, index) => <tr key={`${item.variantId}-${index}`}>
          <td><div className="order-product-cell">
            {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" /> : <div className="order-product-placeholder" aria-hidden="true">▧</div>}
            <div>{item.categoryName && <span className="order-product-category">{item.categoryName}</span>}<strong>{item.name}</strong>
              <small>{[item.options.color, item.options.size, item.options.memory, item.options.storage].filter((value): value is string => Boolean(value)).join(' · ')}</small>
            </div>
          </div></td>
          <td>{money(item.unitPrice)}</td><td>×{item.quantity}</td><td><strong>{money(item.lineTotal)}</strong></td>
        </tr>)}</tbody>
      </table></div>
      <dl className="order-totals-breakdown">
        <div><dt>Subtotal</dt><dd>{money(order.totals.subtotal)}</dd></div>
        <div><dt>Discount</dt><dd>−{money(order.totals.discount)}</dd></div>
        <div><dt>Shipping</dt><dd>{money(order.totals.shipping)}</dd></div>
        <div><dt>Tax</dt><dd>{money(order.totals.tax)}</dd></div>
        <div className="order-total-final"><dt>Order Total</dt><dd>{money(order.totals.total)}</dd></div>
      </dl>
    </section>
    <section className="order-addresses-section">
      <AddressBlock title="Billing Address" address={order.billingAddress} contact={order.contact} />
      <AddressBlock title="Shipping Address" address={order.shippingAddress} contact={order.contact} />
      <section className="order-address-block order-notes-block"><h2>Order Notes</h2><p>{order.orderNotes ?? 'No order notes.'}</p></section>
    </section>
  </>;
}

export function OrderDetailsPage() {
  const { orderId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { clearAuth } = useAuth();
  const isAccountRoute = location.pathname.startsWith('/account/orders/');
  const requestKey = `${isAccountRoute ? 'account' : 'checkout'}:${orderId}`;
  const backTo = useMemo(() => isAccountRoute ? returnPath(location.state) : '/shop', [isAccountRoute, location.state]);
  const [loadedKey, setLoadedKey] = useState('');
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setOrder(null);
    setError('');
    setLoading(true);
    if (!UUID_PATTERN.test(orderId)) {
      setError('Please correct the highlighted fields.');
      setLoadedKey(requestKey);
      setLoading(false);
      return () => controller.abort();
    }
    const request = isAccountRoute
      ? orderDetailsApi.getAccountOrder(orderId, controller.signal)
      : orderDetailsApi.getCheckoutOrder(orderId, controller.signal);
    void request.then((result) => {
      if (controller.signal.aborted) return;
      setOrder(result);
      setLoadedKey(requestKey);
      setLoading(false);
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      if (isAccountRoute && axios.isAxiosError(reason) && reason.response?.status === 401) {
        clearAuth();
        setOrder(null);
        navigate('/sign-in', { replace: true });
        return;
      }
      setError(orderDetailsError(reason));
      setLoadedKey(requestKey);
      setLoading(false);
    });
    return () => controller.abort();
  }, [clearAuth, isAccountRoute, navigate, orderId, requestKey, retry]);

  const current = loadedKey === requestKey ? order : null;
  const currentError = loadedKey === requestKey ? error : '';
  const currentLoading = loading || loadedKey !== requestKey;
  const notFound = currentError === 'This order is not available.';
  return <>
    <div className="order-detail-breadcrumb"><div className="site-width"><Link to="/">Home</Link><span>›</span>{isAccountRoute ? <><Link to="/account/dashboard">User Account</Link><span>›</span><Link to={backTo}>Order History</Link><span>›</span></> : <><Link to="/shop">Shop</Link><span>›</span></>}<strong>Order Details</strong></div></div>
    <main className="order-details-main">
      <div className={isAccountRoute ? 'order-details-layout order-details-layout-account' : 'order-details-layout order-details-layout-guest'}>
        {isAccountRoute && <AccountSidebar active="Order History" />}
        <article className="order-details-card">
          {currentLoading ? <div className="order-detail-state" role="status"><span className="order-detail-spinner" aria-hidden="true" />Loading order details…</div>
            : currentError ? <div className="order-detail-state order-detail-error" role="alert"><h1>{notFound ? 'This order is not available.' : 'Unable to load order details.'}</h1><p>{currentError}</p>
              {!notFound && <button className="order-detail-retry" type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button>}
              <Link to={backTo}>{isAccountRoute ? 'Return to Order History' : 'Continue shopping'}</Link></div>
              : current ? <OrderReceipt order={current} backTo={backTo} /> : null}
        </article>
      </div>
    </main>
  </>;
}
