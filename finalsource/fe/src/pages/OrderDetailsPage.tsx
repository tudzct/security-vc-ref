import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { orderDetailsApi, orderDetailsError, type FulfillmentStage, type OrderAddress, type OrderDetails } from '../api/order-details';
import { orderReviewApi, type OrderReviewState } from '../api/order-review';
import { AccountSidebar } from '../components/account/AccountSidebar';
import { OrderReviewModal } from '../components/account/OrderReviewModal';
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

function reviewErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message === 'MALFORMED_ORDER_REVIEW') return 'Order reviews are temporarily unavailable. Please try again later.';
  if (axios.isAxiosError(error)) {
    const body = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') return body.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return 'Unable to complete your request. Please try again later.';
}

function reviewFieldErrors(error: unknown): { rating?: string; feedback?: string } {
  if (!axios.isAxiosError(error) || !error.response) return {};
  const body: unknown = error.response.data;
  if (typeof body !== 'object' || body === null || !('errors' in body) || typeof body.errors !== 'object' || body.errors === null) return {};
  const errors = body.errors as Record<string, unknown>;
  const first = (value: unknown): string | undefined => Array.isArray(value) && typeof value[0] === 'string' ? value[0] : undefined;
  return { rating: first(errors.rating), feedback: first(errors.feedback) };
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

function OrderReceipt({
  order, backTo, isAccountRoute, reviewState, reviewLoading, reviewLoadError, reviewNotice, onReviewAction, onReviewRetry,
}: {
  order: OrderDetails;
  backTo: string;
  isAccountRoute: boolean;
  reviewState: OrderReviewState | null;
  reviewLoading: boolean;
  reviewLoadError: string;
  reviewNotice: string;
  onReviewAction: (element: HTMLButtonElement) => void;
  onReviewRetry: () => void;
}) {
  const currentStage = MILESTONES.findIndex((milestone) => milestone.stage === order.tracking.fulfillmentStatus);
  const progress = Math.max(0, currentStage) / (MILESTONES.length - 1) * 100;
  const hasReview = reviewState?.review !== null && reviewState?.review !== undefined;
  const notDelivered = reviewState?.reason === 'NOT_DELIVERED';
  const reviewActionLabel = reviewLoading ? 'Checking review status…'
    : reviewLoadError ? 'Retry review status'
      : hasReview ? 'View your review'
        : 'Leave a Rating';
  const reviewActionDisabled = !isAccountRoute || reviewLoading || (!reviewLoadError && !hasReview && !reviewState?.canSubmit);
  const reviewActionHint = !isAccountRoute ? 'Reviews require an order linked to your signed-in account.'
    : reviewLoadError ? reviewLoadError
      : notDelivered ? 'You can review this order after delivery.'
        : reviewNotice;
  return <>
    <header className="order-detail-card-heading">
      <Link className="order-detail-back" to={backTo} aria-label="Return to previous order list">←</Link>
      <h1>Order Details</h1>
      <div className="order-rating-action">
        <button
          className="order-rating-button"
          type="button"
          disabled={reviewActionDisabled}
          aria-describedby="order-review-action-hint"
          onClick={(event) => reviewLoadError ? onReviewRetry() : onReviewAction(event.currentTarget)}
        >{reviewActionLabel} <span aria-hidden="true">{hasReview ? '↗' : '＋'}</span></button>
        {reviewActionHint && <p className="order-review-action-hint" id="order-review-action-hint" role={reviewLoadError || reviewNotice ? 'status' : undefined}>{reviewActionHint}</p>}
      </div>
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
  const { auth, clearAuth } = useAuth();
  const accountId = auth?.user.id ?? '';
  const isAccountRoute = location.pathname.startsWith('/account/orders/');
  const requestKey = `${isAccountRoute ? 'account' : 'checkout'}:${orderId}`;
  const backTo = useMemo(() => isAccountRoute ? returnPath(location.state) : '/shop', [isAccountRoute, location.state]);
  const [loadedKey, setLoadedKey] = useState('');
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [reviewReadVersion, setReviewReadVersion] = useState(0);
  const [reviewState, setReviewState] = useState<OrderReviewState | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewLoadError, setReviewLoadError] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState<number | null>(null);
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewErrors, setReviewErrors] = useState<{ rating?: string; feedback?: string }>({});
  const [reviewPending, setReviewPending] = useState(false);
  const [reviewOutcomeUnknown, setReviewOutcomeUnknown] = useState(false);
  const [reviewReconciling, setReviewReconciling] = useState(false);
  const [reviewReconciliationError, setReviewReconciliationError] = useState('');
  const reviewOpenerRef = useRef<HTMLButtonElement | null>(null);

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
  const currentOrderId = current?.id;
  const currentError = loadedKey === requestKey ? error : '';
  const currentLoading = loading || loadedKey !== requestKey;
  const notFound = currentError === 'This order is not available.';

  useEffect(() => {
    setReviewState(null);
    setReviewLoadError('');
    setReviewNotice('');
    setReviewModalOpen(false);
    setReviewOutcomeUnknown(false);
    setReviewReconciliationError('');
    setReviewRating(null);
    setReviewFeedback('');
    setReviewErrors({});
    if (!isAccountRoute || !currentOrderId) {
      setReviewLoading(false);
      return;
    }
    const controller = new AbortController();
    setReviewLoading(true);
    void orderReviewApi.getState(currentOrderId, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setReviewState(result);
      setReviewLoadError('');
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      if (axios.isAxiosError(reason) && reason.response?.status === 401) {
        clearAuth();
        navigate('/sign-in', { replace: true });
        return;
      }
      setReviewLoadError(reviewErrorMessage(reason));
    }).finally(() => {
      if (!controller.signal.aborted) setReviewLoading(false);
    });
    return () => controller.abort();
  }, [accountId, clearAuth, currentOrderId, isAccountRoute, navigate, reviewReadVersion]);

  const closeReviewModal = () => {
    setReviewModalOpen(false);
    window.requestAnimationFrame(() => reviewOpenerRef.current?.focus());
  };

  const openReviewModal = (opener: HTMLButtonElement) => {
    reviewOpenerRef.current = opener;
    const savedReview = reviewState?.review ?? null;
    setReviewRating(savedReview?.rating ?? null);
    setReviewFeedback(savedReview?.feedback ?? '');
    setReviewErrors({});
    setReviewOutcomeUnknown(false);
    setReviewReconciliationError('');
    setReviewModalOpen(true);
  };

  const handleReviewSessionError = (error: unknown): boolean => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearAuth();
      setReviewState(null);
      setReviewModalOpen(false);
      navigate('/sign-in', { replace: true });
      return true;
    }
    return false;
  };

  const reconcileReview = async () => {
    if (!orderId || !isAccountRoute) return;
    setReviewReconciling(true);
    setReviewReconciliationError('');
    try {
      const result = await orderReviewApi.getState(orderId);
      setReviewState(result);
      setReviewLoadError('');
      setReviewOutcomeUnknown(false);
      if (result.review) {
        setReviewNotice('Review submitted.');
        setReviewModalOpen(false);
        window.requestAnimationFrame(() => reviewOpenerRef.current?.focus());
      } else if (result.reason === 'NOT_DELIVERED') {
        setReviewNotice('You can review this order after delivery.');
        setReviewModalOpen(false);
        window.requestAnimationFrame(() => reviewOpenerRef.current?.focus());
      } else {
        setReviewNotice('No review was found. You can submit your review again when ready.');
      }
    } catch (reason: unknown) {
      if (handleReviewSessionError(reason)) return;
      setReviewOutcomeUnknown(true);
      setReviewReconciliationError(reviewErrorMessage(reason));
    } finally {
      setReviewReconciling(false);
    }
  };

  const submitReview = async () => {
    if (!current || reviewPending || reviewOutcomeUnknown) return;
    const normalizedFeedback = reviewFeedback.trim();
    const nextErrors: { rating?: string; feedback?: string } = {};
    if (!Number.isInteger(reviewRating) || reviewRating === null || reviewRating < 1 || reviewRating > 5) {
      nextErrors.rating = 'Select a rating from 1 to 5.';
    }
    const feedbackLength = Array.from(normalizedFeedback).length;
    if (feedbackLength < 1 || feedbackLength > 2000) {
      nextErrors.feedback = 'Feedback must contain 1–2000 characters.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setReviewErrors(nextErrors);
      return;
    }
    setReviewErrors({});
    setReviewPending(true);
    try {
      const savedReview = await orderReviewApi.create(orderId, { rating: reviewRating as number, feedback: normalizedFeedback });
      setReviewState({ canSubmit: false, reason: 'ALREADY_REVIEWED', review: savedReview });
      setReviewNotice('Review submitted.');
      setReviewOutcomeUnknown(false);
      closeReviewModal();
    } catch (reason: unknown) {
      if (handleReviewSessionError(reason)) return;
      if (axios.isAxiosError(reason) && reason.response?.status === 400) {
        setReviewErrors(reviewFieldErrors(reason));
        setReviewNotice(reviewErrorMessage(reason));
      } else if (axios.isAxiosError(reason) && reason.response?.status === 409) {
        const message = reviewErrorMessage(reason);
        if (message === 'This order already has a review.' || message === REVIEW_ALREADY_EXISTS_MESSAGE) {
          setReviewOutcomeUnknown(true);
          await reconcileReview();
        } else {
          setReviewState({ canSubmit: false, reason: 'NOT_DELIVERED', review: null });
          setReviewNotice(message);
          closeReviewModal();
        }
      } else if (!axios.isAxiosError(reason) || !reason.response || (reason.response.status ?? 0) >= 500) {
        setReviewOutcomeUnknown(true);
        await reconcileReview();
      } else {
        setReviewNotice(reviewErrorMessage(reason));
      }
    } finally {
      setReviewPending(false);
    }
  };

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
              : current ? <OrderReceipt
                order={current}
                backTo={backTo}
                isAccountRoute={isAccountRoute}
                reviewState={reviewState}
                reviewLoading={reviewLoading}
                reviewLoadError={reviewLoadError}
                reviewNotice={reviewNotice}
                onReviewAction={openReviewModal}
                onReviewRetry={() => setReviewReadVersion((value) => value + 1)}
              /> : null}
        </article>
      </div>
    </main>
    {reviewModalOpen && <OrderReviewModal
      review={reviewState?.review ?? null}
      rating={reviewRating}
      feedback={reviewFeedback}
      errors={reviewErrors}
      pending={reviewPending}
      outcomeUnknown={reviewOutcomeUnknown}
      reconciling={reviewReconciling}
      reconciliationError={reviewReconciliationError}
      notice={reviewNotice}
      onRatingChange={(value) => { setReviewRating(value); setReviewErrors((currentErrors) => ({ ...currentErrors, rating: undefined })); }}
      onFeedbackChange={(value) => { setReviewFeedback(value); setReviewErrors((currentErrors) => ({ ...currentErrors, feedback: undefined })); }}
      onSubmit={() => { void submitReview(); }}
      onReconcile={() => { void reconcileReview(); }}
      onClose={closeReviewModal}
    />}
  </>;
}

const REVIEW_ALREADY_EXISTS_MESSAGE = 'This order already has a review.';
