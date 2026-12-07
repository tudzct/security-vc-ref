import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { lookupOrderTracking, orderTrackingErrorMessage, type FulfillmentStage } from '../api/order-tracking';
import type { OrderTracking } from '../api/order-tracking';
import { Breadcrumb } from '../components/auth/Breadcrumb';
import { useOrderTracking } from '../context/OrderTrackingContext';
import './order-tracking.css';

const stages: FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];
const stageLabels: Record<FulfillmentStage, string> = {
  ORDER_PLACED: 'Order Placed', PACKAGING: 'Packaging', ON_THE_ROAD: 'On The Road', DELIVERED: 'Delivered',
};

function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function formatDateTime(value: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone }).format(new Date(value));
}

function currentDateInZone(timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function expectedDateLabel(value: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone }).format(new Date(`${value}T12:00:00.000Z`));
}

function isEstimatePast(tracking: OrderTracking): boolean {
  return tracking.fulfillmentStatus !== 'DELIVERED' && tracking.expectedDeliveryDate !== null && tracking.expectedDeliveryDate < currentDateInZone(tracking.deliveryTimeZone);
}

function eventIcon(stage: FulfillmentStage): string {
  switch (stage) {
    case 'ORDER_PLACED': return '▤';
    case 'PACKAGING': return '◇';
    case 'ON_THE_ROAD': return '⌖';
    case 'DELIVERED': return '✓';
  }
}

export function TrackOrderDetailsPage() {
  const navigate = useNavigate();
  const { lookup, setLookup, tracking, setTracking, setForm, message, setMessage } = useOrderTracking();
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!tracking || !lookup) setMessage('Enter your order number and billing email to view tracking.');
  }, [tracking, lookup, setMessage]);

  useEffect(() => () => {
    requestId.current += 1;
    controller.current?.abort();
  }, []);

  async function refresh(): Promise<void> {
    if (!lookup) return;
    controller.current?.abort();
    const active = new AbortController();
    controller.current = active;
    const currentRequest = ++requestId.current;
    setRefreshing(true);
    setMessage('Refreshing tracking...');
    try {
      const result = await lookupOrderTracking(lookup, active.signal);
      if (active.signal.aborted || currentRequest !== requestId.current) return;
      setTracking(result);
      setMessage(null);
    } catch (error: unknown) {
      if (!active.signal.aborted && currentRequest === requestId.current) {
        setMessage(`${orderTrackingErrorMessage(error)} Could not refresh. Showing the previous result.`);
      }
    } finally {
      if (currentRequest === requestId.current) setRefreshing(false);
    }
  }

  function trackAnother(): void {
    controller.current?.abort();
    setLookup(null);
    setTracking(null);
    setMessage(null);
    setForm({ orderNumber: '', billingEmail: '' });
    navigate('/track-order');
  }

  if (!tracking || !lookup) return <Navigate to="/track-order" replace />;
  const currentIndex = stages.indexOf(tracking.fulfillmentStatus);
  const pastEstimate = isEstimatePast(tracking);

  return <>
    <Breadcrumb current="Details" ancestors={[{ label: 'Pages', to: '/' }, { label: 'Track Order', to: '/track-order' }]} />
    <main className="tracking-details-main">
      <section className="tracking-result-card" aria-label="Order tracking result">
        {message && <div className={`tracking-result-message${refreshing ? ' is-refreshing' : ''}`} role={refreshing ? 'status' : 'alert'}>{message}</div>}
        <div className="tracking-summary">
          <div><h1>{tracking.orderNumber}</h1><p>{tracking.itemCount} {tracking.itemCount === 1 ? 'item' : 'items'} <span>•</span> Order placed {formatDateTime(tracking.placedAt, tracking.deliveryTimeZone)} ({tracking.deliveryTimeZone})</p></div>
          <strong>{formatPrice(tracking.total)}</strong>
        </div>
        <div className="tracking-arrival" aria-live="polite">
          {tracking.fulfillmentStatus === 'DELIVERED' && tracking.deliveredAt
            ? <>Delivered on <strong>{formatDateTime(tracking.deliveredAt, tracking.deliveryTimeZone)}</strong></>
            : tracking.expectedDeliveryDate
              ? <>Order expected arrival <strong>{expectedDateLabel(tracking.expectedDeliveryDate, tracking.deliveryTimeZone)}</strong>{pastEstimate && <span className="tracking-estimate-note">The estimated arrival date has passed. Check the latest tracking activity.</span>}</>
              : <span>Estimated arrival is not available yet.</span>}
        </div>
        <div className="tracking-progress" aria-label={`Current status: ${stageLabels[tracking.fulfillmentStatus]}`}>
          <div className="tracking-progress-line"><span style={{ width: `${Math.max(0, currentIndex) / (stages.length - 1) * 100}%` }} /></div>
          {stages.map((stage, index) => {
            const done = index < currentIndex || tracking.fulfillmentStatus === 'DELIVERED';
            const active = index === currentIndex && tracking.fulfillmentStatus !== 'DELIVERED';
            return <div className={`tracking-stage${done ? ' is-done' : ''}${active ? ' is-active' : ''}`} key={stage}>
              <span className="tracking-stage-dot" aria-hidden="true">{done ? '✓' : ''}</span>
              <span className="tracking-stage-icon" aria-hidden="true">{eventIcon(stage)}</span>
              <span className="tracking-stage-label">{stageLabels[stage]}</span>
            </div>;
          })}
        </div>
        <section className="tracking-activity" aria-labelledby="tracking-activity-title">
          <div className="tracking-activity-heading"><h2 id="tracking-activity-title">Order Activity</h2><div>
            <button type="button" className="tracking-secondary" onClick={() => void refresh()} disabled={refreshing}>{refreshing ? 'Refreshing…' : 'Refresh tracking'}</button>
            <button type="button" className="tracking-secondary" onClick={trackAnother}>Track another order</button>
          </div></div>
          <ol className="tracking-event-list">
            {tracking.events.map((event) => <li className="tracking-event" key={event.id}>
              <span className={`tracking-event-icon is-${event.stage.toLowerCase().replaceAll('_', '-')}`} aria-hidden="true">{eventIcon(event.stage)}</span>
              <div><p>{event.message}</p><time dateTime={event.occurredAt}>{formatDateTime(event.occurredAt, tracking.deliveryTimeZone)}</time></div>
            </li>)}
          </ol>
        </section>
        <div className="tracking-result-footer"><Link to="/shop">Continue shopping</Link></div>
      </section>
    </main>
  </>;
}
