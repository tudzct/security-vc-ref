import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { apiError, getOrderDetails, getOrderReview, submitOrderReview, type FulfillmentStage, type OrderDetails, type OrderReviewState } from '../../api/orderDetails';
import { AccountNavigation } from '../../components/account/AccountNavigation';
import progressLine from '../../assets/figma/uc016/context/17adb.svg';
import orderPlacedIcon from '../../assets/figma/uc016/context/9e7be.svg';
import packagingIcon from '../../assets/figma/uc016/context/2a6cc.svg';
import truckIcon from '../../assets/figma/uc016/context/d3fc4.svg';
import deliveredIcon from '../../assets/figma/uc016/context/75852.svg';
import userEventIcon from '../../assets/figma/uc016/context/e36d6.svg';
import mapEventIcon from '../../assets/figma/uc016/context/6a21c.svg';
import checkEventIcon from '../../assets/figma/uc016/context/e75f2.svg';
import noteEventIcon from '../../assets/figma/uc016/context/4255c.svg';

const stages: FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];
const stageLabels: Record<FulfillmentStage, string> = { ORDER_PLACED: 'Order Placed', PACKAGING: 'Packaging', ON_THE_ROAD: 'On The Road', DELIVERED: 'Delivered' };
const stageIcons: Record<FulfillmentStage, string> = { ORDER_PLACED: orderPlacedIcon, PACKAGING: packagingIcon, ON_THE_ROAD: truckIcon, DELIVERED: deliveredIcon };
const eventIcons: Record<FulfillmentStage, string> = { ORDER_PLACED: noteEventIcon, PACKAGING: userEventIcon, ON_THE_ROAD: mapEventIcon, DELIVERED: checkEventIcon };
const safeMessages = new Set(['Please correct the highlighted fields.', 'You must sign in to continue.', 'This order is not available.', 'Order details are temporarily unavailable. Please try again later.', 'Unable to complete your request. Please try again later.']);

function money(cents: number): string { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100); }
function localDate(value: string, timeZone: string): string { return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone }).format(new Date(value)); }
function safeImage(value: string | null): string | null {
  if (!value) return null;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try { const url = new URL(value); return url.protocol === 'https:' ? url.toString() : null; } catch { return null; }
}
function AddressCard({ title, address, order }: { title: string; address: OrderDetails['billingAddress']; order: OrderDetails }) {
  const name = `${address.firstName} ${address.lastName}`.trim();
  return <section className="min-w-0 p-5 sm:p-6"><h2 className="mb-6 text-lg font-medium text-[#191c1f]">{title}</h2><address className="space-y-2 text-sm not-italic leading-5 text-[#5f6c72]">
    <p className="font-medium text-[#191c1f]">{name}</p>{address.company && <p>{address.company}</p>}<p>{address.addressLine}</p><p>{address.cityCode}, {address.regionCode} {address.postalCode}</p><p>{address.countryCode}</p>
    <p><span className="font-medium text-[#191c1f]">Order contact:</span> {order.contact.phone}</p><p className="break-all"><span className="font-medium text-[#191c1f]">Email:</span> {order.contact.email}</p>
  </address></section>;
}

export function OrderDetailsPage() {
  const { orderId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isAccount = location.pathname.startsWith('/account/orders/');
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requestNumber, setRequestNumber] = useState(0);
  const [reviewState, setReviewState] = useState<OrderReviewState | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewLoadError, setReviewLoadError] = useState<string | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewReadOnly, setReviewReadOnly] = useState(false);
  const [reviewRating, setReviewRating] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewFormError, setReviewFormError] = useState<string | null>(null);
  const [reviewPending, setReviewPending] = useState(false);
  const [reviewReadBlocked, setReviewReadBlocked] = useState(false);
  const [reviewUncertain, setReviewUncertain] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const reviewOpener = useRef<HTMLButtonElement>(null);
  const reviewDialog = useRef<HTMLDivElement>(null);
  const returnTo = useMemo(() => {
    const from = (location.state as { from?: unknown } | null)?.from;
    return isAccount && typeof from === 'string' && /^\/account\/orders(?:\?page=\d+)?$/.test(from) ? from : isAccount ? '/account/orders' : '/shop';
  }, [isAccount, location.state]);

  useEffect(() => {
    const controller = new AbortController();
    setOrder(null); setLoading(true); setErrorMessage(null);
    void getOrderDetails(orderId, isAccount ? 'account' : 'checkout', controller.signal).then((result) => {
      if (!controller.signal.aborted) setOrder(result);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      const api = apiError(error);
      if (isAccount && (api.status === 401 || api.code === 'UNAUTHENTICATED')) { navigate('/sign-in', { replace: true }); return; }
      setErrorMessage(api.message && safeMessages.has(api.message) ? api.message : api.connected ? 'Unable to load order details. Please try again.' : 'Unable to connect. Please check your connection and try again.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [isAccount, navigate, orderId, requestNumber]);

  useEffect(() => {
    setReviewState(null); setReviewLoadError(null); setReviewNotice(null); setReviewModalOpen(false);
    setReviewRating(''); setReviewFeedback(''); setReviewReadBlocked(false); setReviewUncertain(false);
    if (!isAccount) { setReviewLoading(false); return undefined; }
    const controller = new AbortController();
    setReviewLoading(true);
    void getOrderReview(orderId, controller.signal).then((state) => {
      if (!controller.signal.aborted) setReviewState(state);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      const api = apiError(error);
      if (api.status === 401 || api.code === 'UNAUTHENTICATED') { navigate('/sign-in', { replace: true }); return; }
      setReviewLoadError('Unable to load review status. The order receipt is still available.');
    }).finally(() => { if (!controller.signal.aborted) setReviewLoading(false); });
    return () => controller.abort();
  }, [isAccount, navigate, orderId]);

  useEffect(() => {
    if (!reviewModalOpen) return undefined;
    const frame = window.requestAnimationFrame(() => reviewDialog.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !reviewPending) closeReview(); };
    window.addEventListener('keydown', onKeyDown);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('keydown', onKeyDown); };
  }, [reviewModalOpen, reviewPending]);

  const openReview = (readOnly: boolean) => {
    setReviewReadOnly(readOnly); setReviewFormError(null); setReviewUncertain(false); setReviewReadBlocked(false);
    setReviewRating(''); setReviewFeedback(''); setReviewModalOpen(true);
  };
  const closeReview = () => {
    if (reviewPending) return;
    setReviewModalOpen(false);
    window.requestAnimationFrame(() => reviewOpener.current?.focus());
  };
  const reconcileReview = async (): Promise<OrderReviewState> => {
    const state = await getOrderReview(orderId);
    setReviewState(state); setReviewReadBlocked(false); setReviewLoadError(null);
    if (state.review) { setReviewNotice('Review submitted.'); setReviewModalOpen(false); window.requestAnimationFrame(() => reviewOpener.current?.focus()); }
    return state;
  };
  const retryReviewRead = async () => {
    setReviewPending(true); setReviewFormError(null);
    try { const state = await reconcileReview(); setReviewUncertain(!state.review); }
    catch { setReviewReadBlocked(true); setReviewFormError('Unable to confirm the review status. Retry reading the saved review before submitting again.'); }
    finally { setReviewPending(false); }
  };
  const publishReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const feedback = reviewFeedback.trim();
    const codePoints = Array.from(feedback).length;
    if (!reviewRating || !Number.isInteger(Number(reviewRating)) || Number(reviewRating) < 1 || Number(reviewRating) > 5 || codePoints < 1 || codePoints > 2000) {
      setReviewFormError('Choose a rating from 1 to 5 and enter feedback from 1 to 2000 characters.'); return;
    }
    if (reviewReadBlocked || !isAccount) return;
    setReviewPending(true); setReviewFormError(null);
    try {
      const review = await submitOrderReview(orderId, { rating: Number(reviewRating), feedback });
      setReviewState({ canSubmit: false, reason: 'ALREADY_REVIEWED', review }); setReviewNotice('Review submitted.'); setReviewModalOpen(false);
      window.requestAnimationFrame(() => reviewOpener.current?.focus());
    } catch (error) {
      const api = apiError(error);
      if (api.status === 401 || api.code === 'UNAUTHENTICATED') { setReviewModalOpen(false); navigate('/sign-in', { replace: true }); return; }
      if (api.status === 409 || !api.connected) {
        try {
          const state = await reconcileReview();
          if (state.review) return;
          setReviewUncertain(!api.connected);
          setReviewFormError(api.status === 409 ? 'This order already has a review. Review status was refreshed.' : 'We found no saved review. You may deliberately retry publishing.');
        } catch {
          setReviewReadBlocked(true); setReviewFormError('Unable to confirm the review status. Retry reading the saved review before submitting again.');
        }
        return;
      }
      setReviewFormError(api.message && ['Please correct the highlighted fields.', 'This order is not available.', 'You can review this order after delivery.', 'Order reviews are temporarily unavailable. Please try again later.', 'Unable to complete your request. Please try again later.'].includes(api.message) ? api.message : 'Unable to submit this review. Please try again.');
    } finally { setReviewPending(false); }
  };

  const dateZone = order?.tracking.deliveryTimeZone ?? 'America/Los_Angeles';
  const currentStage = order ? stages.indexOf(order.tracking.fulfillmentStatus) : -1;
  const orderDate = order ? localDate(order.placedAt, dateZone) : '';
  const expectedDate = order?.tracking.expectedDeliveryDate ? new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: dateZone }).format(new Date(`${order.tracking.expectedDeliveryDate}T12:00:00`)) : null;

  return <section className="mx-auto max-w-[1320px] px-5 pb-20 pt-10 xl:px-0">
    <div className={isAccount ? 'grid items-start gap-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-[72px]' : ''}>
      {isAccount && <AccountNavigation active="order-history" />}
      <main className="min-w-0 overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
        <header className="flex min-h-[52px] items-center justify-between gap-4 border-b border-[#e4e7e9] px-5 sm:px-6">
          <Link to={returnTo} className="inline-flex min-h-12 items-center gap-3 text-sm font-medium uppercase text-[#191c1f]" aria-label="Return to order history"><span aria-hidden="true" className="text-2xl leading-none">←</span>Order Details</Link>
          <button ref={reviewOpener} type="button" disabled={!isAccount || reviewLoading || !reviewState || (!reviewState.canSubmit && !reviewState.review)} onClick={() => openReview(Boolean(reviewState?.review))} title={!isAccount ? 'Reviews require an order linked to your signed-in account.' : reviewState?.reason === 'NOT_DELIVERED' ? 'You can review this order after delivery.' : undefined} className="inline-flex items-center gap-2 text-sm text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-60">{reviewState?.review ? 'View your review' : 'Leave a Rating'} <span aria-hidden="true" className="text-xl">{reviewState?.review ? '›' : '＋'}</span></button>
        </header>
        {!isAccount && <p className="border-b border-[#e4e7e9] px-5 py-3 text-sm text-[#5f6c72]" role="status">Reviews require an order linked to your signed-in account.</p>}
        {isAccount && reviewState?.reason === 'NOT_DELIVERED' && <p className="border-b border-[#e4e7e9] px-5 py-3 text-sm text-[#5f6c72]" role="status">You can review this order after delivery.</p>}
        {reviewLoadError && isAccount && <p className="border-b border-[#e4e7e9] px-5 py-3 text-sm text-[#5f6c72]" role="status">{reviewLoadError} <button type="button" className="font-semibold text-[#1b6392] underline" onClick={() => { setReviewLoadError(null); setReviewLoading(true); void getOrderReview(orderId).then(setReviewState).catch(() => setReviewLoadError('Unable to load review status. The order receipt is still available.')).finally(() => setReviewLoading(false)); }}>Retry review status</button></p>}
        {reviewNotice && <p className="border-b border-[#e4e7e9] px-5 py-3 text-sm text-[#276749]" role="status">{reviewNotice}</p>}
        {loading && <p role="status" className="px-6 py-16 text-center text-sm text-[#5f6c72]">Loading order details…</p>}
        {!loading && errorMessage && <div role="alert" className="px-6 py-16 text-center"><p className="text-sm text-[#5f6c72]">{errorMessage}</p><div className="mt-5 flex flex-wrap justify-center gap-4"><button type="button" onClick={() => setRequestNumber((value) => value + 1)} className="font-semibold text-[#1b6392] underline">Retry this order</button><Link to={returnTo} className="font-semibold text-[#1b6392] underline">{isAccount ? 'Return to account history' : 'Return to shop'}</Link></div></div>}
        {!loading && order && <>
          <section className="border-b border-[#e4e7e9] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-5 rounded-[4px] border border-[#f3e4a5] bg-[#fffceb] px-5 py-5 sm:px-6">
              <div><p className="text-xl font-medium text-[#191c1f]">#{order.orderNumber}</p><p className="mt-2 text-sm text-[#5f6c72]">{order.itemCount} Products <span className="mx-2">•</span> Order Placed in {orderDate}</p></div>
              <p className="text-3xl font-medium text-[#2da5f3]">{money(order.totals.total)}</p>
            </div>
            {expectedDate && <p className="mt-6 text-sm text-[#5f6c72]">Order expected arrival <strong className="font-medium text-[#191c1f]">{expectedDate}</strong></p>}
            <div className="relative mt-8 grid grid-cols-4 gap-1">
              <img src={progressLine} alt="" aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[13px] h-3 w-3/4" />
              {stages.map((stage, index) => {
                const complete = index < currentStage; const active = index === currentStage;
                return <div key={stage} className="relative flex min-w-0 flex-col items-center text-center">
                  <span aria-label={stageLabels[stage] + (complete ? ', complete' : active ? ', current' : '')} className={'z-10 grid h-7 w-7 place-items-center rounded-full border-2 bg-white ' + (complete ? 'border-[#fa8232] bg-[#fa8232] text-white' : active ? 'border-[#fa8232] bg-[#fa8232]' : 'border-[#fa8232]')}>{complete ? <span aria-hidden="true">✓</span> : <span className="h-4 w-4 rounded-full bg-transparent" />}</span>
                  <img src={stageIcons[stage]} alt="" aria-hidden="true" className={'mt-5 h-7 w-7 ' + (index <= currentStage ? 'opacity-100' : 'opacity-55')} />
                  <span className={'mt-3 text-xs sm:text-sm ' + (index <= currentStage ? 'text-[#191c1f]' : 'text-[#77878f]')}>{stageLabels[stage]}</span>
                </div>;
              })}
            </div>
          </section>
          <section className="border-b border-[#e4e7e9] px-5 py-7 sm:px-6">
            <h2 className="mb-5 text-lg font-medium text-[#191c1f]">Order Activity</h2>
            <ol className="space-y-3">
              {[...order.tracking.events].reverse().map((event) => <li key={event.id} className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[2px] border border-[#d7edff] bg-[#f0f8ff]"><img src={eventIcons[event.stage]} alt="" aria-hidden="true" className="h-6 w-6" /></span>
                <div className="min-w-0 pt-0.5"><p className="text-sm text-[#191c1f]">{event.message}</p><time dateTime={event.occurredAt} className="mt-1 block text-sm text-[#77878f]">{localDate(event.occurredAt, dateZone)}</time></div>
              </li>)}
            </ol>
          </section>
          <section className="border-b border-[#e4e7e9]">
            <h2 className="px-5 py-6 text-lg font-medium text-[#191c1f]">Product <span className="text-[#5f6c72]">({String(order.items.length).padStart(2, '0')})</span></h2>
            <div className="overflow-x-auto"><table className="w-full min-w-[640px] border-collapse text-left">
              <thead className="bg-[#f2f4f5] text-xs font-medium uppercase text-[#475156]"><tr><th scope="col" className="px-5 py-3">Products</th><th scope="col" className="px-4 py-3">Price</th><th scope="col" className="px-4 py-3">Quantity</th><th scope="col" className="px-5 py-3">Sub-total</th></tr></thead>
              <tbody>{order.items.map((item) => <tr key={item.variantId} className="border-t border-[#e4e7e9]">
                <td className="flex min-w-[300px] items-center gap-4 px-5 py-4"><div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded bg-[#f2f4f5]">{safeImage(item.imageUrl) ? <img src={safeImage(item.imageUrl) ?? undefined} alt="" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.display = 'none'; }} className="h-full w-full object-contain" /> : <span aria-hidden="true" className="text-xl text-[#929fa5]">▧</span>}</div><div className="min-w-0">{item.categoryName && <p className="mb-1 truncate text-xs font-medium uppercase text-[#2da5f3]">{item.categoryName}</p>}<p className="text-sm leading-5 text-[#191c1f]">{item.name}</p><p className="mt-1 text-xs text-[#77878f]">{Object.entries(item.options).filter(([, value]) => value !== null).map(([key, value]) => `${key}: ${value}`).join(' · ')}</p></div></td>
                <td className="whitespace-nowrap px-4 py-4 text-sm text-[#5f6c72]">{money(item.unitPrice)}</td><td className="whitespace-nowrap px-4 py-4 text-sm text-[#5f6c72]">×{item.quantity}</td><td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#191c1f]">{money(item.lineTotal)}</td>
              </tr>)}</tbody>
            </table></div>
            <dl className="ml-auto max-w-sm space-y-2 border-t border-[#e4e7e9] px-5 py-5 text-sm sm:px-6"><div className="flex justify-between gap-4"><dt className="text-[#5f6c72]">Subtotal</dt><dd>{money(order.totals.subtotal)}</dd></div><div className="flex justify-between gap-4"><dt className="text-[#5f6c72]">Discount</dt><dd>−{money(order.totals.discount)}</dd></div><div className="flex justify-between gap-4"><dt className="text-[#5f6c72]">Shipping</dt><dd>{money(order.totals.shipping)}</dd></div><div className="flex justify-between gap-4"><dt className="text-[#5f6c72]">Tax</dt><dd>{money(order.totals.tax)}</dd></div><div className="flex justify-between gap-4 border-t border-[#e4e7e9] pt-3 font-semibold"><dt>Total</dt><dd className="text-[#2da5f3]">{money(order.totals.total)}</dd></div></dl>
          </section>
          <div className="grid divide-y divide-[#e4e7e9] md:grid-cols-3 md:divide-x md:divide-y-0">
            <AddressCard title="Billing Address" address={order.billingAddress} order={order} /><AddressCard title="Shipping Address" address={order.shippingAddress} order={order} />
            <section className="min-w-0 p-5 sm:p-6"><h2 className="mb-6 text-lg font-medium text-[#191c1f]">Order Notes</h2><p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#5f6c72]">{order.orderNotes ?? 'No order notes.'}</p></section>
          </div>
        </>}
      </main>
    </div>
    {reviewModalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6" onMouseDown={(event) => { if (event.target === event.currentTarget && !reviewPending) closeReview(); }}>
      <div ref={reviewDialog} role="dialog" aria-modal="true" aria-labelledby="order-review-title" tabIndex={-1} className="w-full max-w-[472px] rounded-[4px] bg-white text-[#191c1f] shadow-2xl outline-none">
        <header className="flex min-h-[52px] items-center justify-between border-b border-[#e4e7e9] px-6">
          <h2 id="order-review-title" className="text-sm font-medium uppercase">Leave a Rating</h2>
          <button type="button" aria-label="Close review dialog" disabled={reviewPending} onClick={closeReview} className="grid h-10 w-10 place-items-center text-2xl text-[#5f6c72] disabled:opacity-50">×</button>
        </header>
        {reviewReadOnly && reviewState?.review ? <div className="space-y-5 p-6">
          <div><p className="mb-2 text-sm">Rating</p><p className="text-lg text-[#fa8232]" aria-label={`${reviewState.review.rating} out of 5 stars`}>{'★'.repeat(reviewState.review.rating)}<span className="text-sm text-[#5f6c72]"> {reviewState.review.rating} Star Rating</span></p></div>
          <div><p className="mb-2 text-sm">Feedback</p><p className="min-h-24 whitespace-pre-wrap break-words border border-[#e4e7e9] p-4 text-sm text-[#5f6c72]">{reviewState.review.feedback}</p><time className="mt-2 block text-xs text-[#77878f]" dateTime={reviewState.review.createdAt}>{new Date(reviewState.review.createdAt).toLocaleString()}</time></div>
        </div> : <form onSubmit={(event) => void publishReview(event)} className="space-y-5 p-6">
          <div><label htmlFor="order-review-rating" className="mb-2 block text-sm">Rating</label><select id="order-review-rating" value={reviewRating} onChange={(event) => setReviewRating(event.target.value)} disabled={reviewPending} className="h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-3 text-sm outline-none focus:border-[#fa8232]"><option value="">Select a rating</option>{[1,2,3,4,5].map((value) => <option key={value} value={value}>{'★'.repeat(value)} {value} Star Rating</option>)}</select></div>
          <div><label htmlFor="order-review-feedback" className="mb-2 block text-sm">Feedback</label><textarea id="order-review-feedback" value={reviewFeedback} onChange={(event) => setReviewFeedback(event.target.value)} disabled={reviewPending} aria-describedby="order-review-feedback-count" placeholder="Share your feedback about this order" className="min-h-[124px] w-full resize-y rounded-[2px] border border-[#e4e7e9] p-4 text-sm outline-none placeholder:text-[#929fa5] focus:border-[#fa8232] disabled:bg-[#f7f8f9]" /><p id="order-review-feedback-count" className="mt-1 text-right text-xs text-[#77878f]">{Array.from(reviewFeedback.trim()).length}/2000</p></div>
          {reviewFormError && <p role="alert" className="text-sm text-[#b44220]">{reviewFormError}</p>}
          {reviewReadBlocked && <button type="button" disabled={reviewPending} onClick={() => void retryReviewRead()} className="text-sm font-semibold text-[#1b6392] underline disabled:opacity-50">{reviewPending ? 'Checking…' : 'Retry reading saved review'}</button>}
          {reviewUncertain && !reviewReadBlocked && <p role="status" className="text-sm text-[#8a5a00]">A prior submission had an uncertain response. The latest read found no review; submit again only if you choose to retry.</p>}
          <button type="submit" disabled={reviewPending || reviewReadBlocked || !isAccount} className="min-h-14 rounded-[2px] bg-[#fa8232] px-8 text-sm font-bold uppercase text-white hover:bg-[#ef7629] disabled:cursor-not-allowed disabled:opacity-60">{reviewPending ? 'Submitting…' : 'PUBLISH REVIEW'}</button>
        </form>}
      </div>
    </div>}
  </section>;
}
