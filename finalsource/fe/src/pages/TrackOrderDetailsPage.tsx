import { Navigate, useNavigate } from 'react-router-dom';
import { TrackingBreadcrumb } from '../components/tracking/TrackingBreadcrumb';
import { trackingStages, type OrderTracking, type TrackingStage } from '../api/tracking';
import { useTracking } from '../context/TrackingContext';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const stageLabels: Record<TrackingStage, string> = { ORDER_PLACED: 'Order Placed', PACKAGING: 'Packaging', ON_THE_ROAD: 'On The Road', DELIVERED: 'Delivered' };
const stageSymbols: Record<TrackingStage, string> = { ORDER_PLACED: '▣', PACKAGING: '◇', ON_THE_ROAD: '▱', DELIVERED: '✓' };

export function TrackOrderDetailsPage() {
  const state = useTracking();
  const navigate = useNavigate();
  if (!state.tracking || !state.submittedLookup) return <Navigate replace to="/track-order" state={{ trackingRecoveryMessage: 'Enter your order number and billing email to view tracking.' }} />;
  const tracking = state.tracking;
  const trackAnother = () => { state.clearForAnotherOrder(); navigate('/track-order'); };
  return <div className="font-public-sans">
    <TrackingBreadcrumb details />
    <div className="mx-auto min-h-[795px] max-w-[1320px] px-4 py-[72px] xl:px-0">
      <section className="mx-auto max-w-[984px] overflow-hidden rounded-sm border border-[#e4e7e9]" aria-labelledby="tracking-summary-title">
        <div className="p-6">
          <div className="flex flex-col gap-4 rounded-sm border border-[#f7e99e] bg-[#fdfae7] p-6 lg:flex-row lg:items-center">
            <div><h1 id="tracking-summary-title" className="text-xl font-medium">{tracking.orderNumber}</h1><p className="mt-2 text-sm text-[#475156]">{tracking.itemCount} {tracking.itemCount === 1 ? 'item' : 'items'}　•　Order placed {formatTimestamp(tracking.placedAt)}</p></div>
            <div className="lg:ml-auto">
              <div className="flex flex-wrap gap-3 lg:flex-nowrap">
                <button type="button" onClick={() => void state.refresh()} disabled={state.refreshing} className="h-11 whitespace-nowrap border-2 border-[#fa8232] px-5 text-sm font-bold text-[#fa8232] disabled:opacity-50">{state.refreshing ? 'REFRESHING…' : 'REFRESH TRACKING'}</button>
                <button type="button" onClick={trackAnother} className="h-11 whitespace-nowrap bg-[#fa8232] px-5 text-sm font-bold text-white">TRACK ANOTHER ORDER</button>
              </div>
              <div className="text-sm" aria-live="polite">
                {state.refreshing && <p className="mt-2 text-[#5f6c72]">Refreshing tracking...</p>}
                {state.refreshStale && <p className="mt-2 text-[#991b1b]">Could not refresh. Showing the previous result. {state.feedback?.message}</p>}
              </div>
            </div>
            <strong className="text-[28px] font-semibold leading-8 text-[#2da5f3] lg:ml-2">{money.format(tracking.total / 100)}</strong>
          </div>
          <p className="mt-7 text-sm text-[#475156]">{arrivalMessage(tracking)}</p>
          <Progress status={tracking.fulfillmentStatus} />
        </div>
        <div className="border-t border-[#e4e7e9] p-6">
          <h2 className="text-lg font-medium">Order Activity</h2>
          <ol className="mt-6 space-y-4">
            {tracking.events.map((event) => <li key={event.id} className="flex gap-4">
              <span className={`flex size-12 shrink-0 items-center justify-center border text-xl ${event.stage === 'DELIVERED' || event.stage === 'ORDER_PLACED' ? 'border-[#d5f0d3] bg-[#eaf7e9] text-[#2db224]' : 'border-[#d5edfd] bg-[#eaf6fe] text-[#2da5f3]'}`} aria-hidden>{stageSymbols[event.stage]}</span>
              <div className="pt-0.5"><p className="text-sm text-[#191c1f]">{event.message}</p><p className="mt-1 text-sm text-[#77878f]">{formatTimestamp(event.occurredAt)}</p><span className="sr-only">{stageLabels[event.stage]}</span></div>
            </li>)}
          </ol>
        </div>
      </section>
    </div>
  </div>;
}

function Progress({ status }: { readonly status: TrackingStage }) {
  const current = trackingStages.indexOf(status);
  return <div className="mt-8" aria-label={`Fulfillment progress: ${stageLabels[status]}`}>
    <div className="relative mx-5">
      <div className="absolute left-0 right-0 top-3 h-2 bg-[#ffe7d6]" aria-hidden />
      <div className="absolute left-0 top-3 h-2 bg-[#fa8232]" style={{ width: `${(current / (trackingStages.length - 1)) * 100}%` }} aria-hidden />
      <ol className="relative grid grid-cols-4 gap-2">
        {trackingStages.map((stage, index) => {
          const state = index < current || status === 'DELIVERED' ? 'complete' : index === current ? 'current' : 'pending';
          return <li key={stage} className="flex flex-col items-center text-center">
            <span className={`flex size-8 items-center justify-center rounded-full border-2 text-xs font-bold ${state === 'complete' ? 'border-[#fa8232] bg-[#fa8232] text-white' : state === 'current' ? 'border-[#fa8232] bg-white text-[#fa8232]' : 'border-[#fa8232] bg-white text-transparent'}`}>{state === 'complete' ? '✓' : '•'}</span>
            <span className={`mt-7 text-2xl ${state === 'complete' ? 'text-[#2db224]' : state === 'current' ? 'text-[#fa8232]' : 'text-[#ffb685]'}`} aria-hidden>{stageSymbols[stage]}</span>
            <span className={`mt-2 text-sm ${state === 'pending' ? 'text-[#929fa5]' : 'text-[#191c1f]'}`}>{stageLabels[stage]}</span>
            <span className="sr-only">{state}</span>
          </li>;
        })}
      </ol>
    </div>
  </div>;
}

function arrivalMessage(tracking: OrderTracking): string {
  if (tracking.fulfillmentStatus === 'DELIVERED' && tracking.deliveredAt) return `Delivered on ${formatTimestamp(tracking.deliveredAt)}`;
  if (tracking.expectedDeliveryDate === null) return 'Estimated arrival is not available yet.';
  if (tracking.expectedDeliveryDate < todayInLosAngeles()) return 'The estimated arrival date has passed. Check the latest tracking activity.';
  return `Estimated arrival ${formatLocalDate(tracking.expectedDeliveryDate)}. This date is an estimate.`;
}
function formatTimestamp(value: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(value));
}
function formatLocalDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'America/Los_Angeles' }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}
function todayInLosAngeles(): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const read = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return `${read('year')}-${read('month')}-${read('day')}`;
}
