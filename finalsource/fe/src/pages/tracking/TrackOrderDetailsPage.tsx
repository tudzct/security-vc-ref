import { useEffect } from 'react';
import completedIcon from '../../assets/figma/uc008/result/18085.svg';
import placedIcon from '../../assets/figma/uc008/result/9e7be.svg';
import packageIcon from '../../assets/figma/uc008/result/2a6cc.svg';
import roadIcon from '../../assets/figma/uc008/result/d3fc4.svg';
import deliveredIcon from '../../assets/figma/uc008/result/75852.svg';
import locationIcon from '../../assets/figma/uc008/result/6a21c.svg';
import mapIcon from '../../assets/figma/uc008/result/d7e6f.svg';
import checkIcon from '../../assets/figma/uc008/result/e75f2.svg';
import { useTrackingFlow } from './TrackOrderFlow';
import type { FulfillmentStage, TrackingEvent } from '../../api/tracking';

const stages: Array<{ id: FulfillmentStage; label: string; icon: string }> = [
  { id: 'ORDER_PLACED', label: 'Order Placed', icon: placedIcon },
  { id: 'PACKAGING', label: 'Packaging', icon: packageIcon },
  { id: 'ON_THE_ROAD', label: 'On The Road', icon: roadIcon },
  { id: 'DELIVERED', label: 'Delivered', icon: deliveredIcon },
];
const eventIcons: Record<FulfillmentStage, string> = { ORDER_PLACED: placedIcon, PACKAGING: packageIcon, ON_THE_ROAD: locationIcon, DELIVERED: checkIcon };

function dateTime(value: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(value));
}

function dateOnly(value: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00.000Z`));
}

function eventIcon(event: TrackingEvent): string {
  return eventIcons[event.stage] ?? mapIcon;
}

export function TrackOrderDetailsPage() {
  const flow = useTrackingFlow();
  useEffect(() => {
    if (!flow.tracking) flow.recoverWithoutState();
  }, [flow.tracking, flow.recoverWithoutState]);
  if (!flow.tracking) return null;

  const tracking = flow.tracking;
  const currentIndex = stages.findIndex((stage) => stage.id === tracking.fulfillmentStatus);
  const isDelivered = tracking.fulfillmentStatus === 'DELIVERED';
  const estimatePassed = tracking.expectedDeliveryDate !== null && tracking.expectedDeliveryDate < new Intl.DateTimeFormat('en-CA', { timeZone: tracking.deliveryTimeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const arrival = isDelivered && tracking.deliveredAt
    ? `Delivered on ${dateTime(tracking.deliveredAt, tracking.deliveryTimeZone)}`
    : tracking.expectedDeliveryDate === null
      ? 'Estimated arrival is not available yet.'
      : estimatePassed
        ? 'The estimated arrival date has passed. Check the latest tracking activity.'
        : <>Order expected arrival <span className="font-semibold text-[#191c1f]">{dateOnly(tracking.expectedDeliveryDate)}</span> (estimate)</>;

  return <section className="mx-auto max-w-[1320px] px-5 pb-[72px] pt-[72px] xl:px-0" data-node-id="418:11361">
    <div className="mx-auto max-w-[984px] overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
      <div className="px-6 pb-6 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[3px] border border-[#f2e9a8] bg-[#fdfae7] px-6 py-5">
          <div>
            <h1 className="text-xl font-medium leading-7 text-[#191c1f]">{tracking.orderNumber}</h1>
            <p className="mt-1 text-sm leading-5 text-[#5f6c72]">{tracking.itemCount} {tracking.itemCount === 1 ? 'item' : 'items'} <span className="px-1.5">·</span> Order Placed {dateTime(tracking.placedAt, tracking.deliveryTimeZone)}</p>
          </div>
          <p className="text-[28px] font-medium leading-9 text-[#2da5f3]">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(tracking.total / 100)}</p>
        </div>
        <p className="mt-6 text-sm leading-5 text-[#5f6c72]">{arrival}</p>
        {flow.feedback && <p role="status" aria-live="polite" className="mt-3 text-sm text-[#5f6c72]">{flow.feedback}</p>}
        <div className="relative mt-8" aria-label={`Fulfillment status: ${tracking.fulfillmentStatus}`}>
          <div className="absolute left-[12.5%] right-[12.5%] top-[10px] h-1 bg-[#ffe0cc]" aria-hidden="true"><div className="h-full bg-[#fa8232] transition-[width]" style={{ width: `${isDelivered ? 100 : Math.max(0, currentIndex) / (stages.length - 1) * 100}%` }}/></div>
          <ol className="relative grid grid-cols-4 gap-1">
            {stages.map((stage, index) => {
              const done = isDelivered || index < currentIndex;
              const current = !isDelivered && index === currentIndex;
              return <li key={stage.id} className="flex min-w-0 flex-col items-center text-center">
                <span className={`grid h-[22px] w-[22px] place-items-center rounded-full border-2 ${done ? 'border-[#fa8232] bg-[#fa8232] text-white' : current ? 'border-[#fa8232] bg-white' : 'border-[#fa8232] bg-white'}`}>
                  {done ? <img src={completedIcon} alt="" aria-hidden="true" className="h-3.5 w-3.5"/> : current ? <span className="h-2.5 w-2.5 rounded-full bg-[#fa8232]"/> : null}
                </span>
                <img src={stage.icon} alt="" aria-hidden="true" className={`mt-7 h-7 w-7 ${done || current ? 'opacity-100' : 'opacity-40'}`}/>
                <span className={`mt-3 text-sm leading-5 ${done || current ? 'text-[#191c1f]' : 'text-[#929fa5]'}`}>{stage.label}</span>
                <span className="sr-only">{done ? 'Complete' : current ? 'Current stage' : 'Pending'}</span>
              </li>;
            })}
          </ol>
        </div>
      </div>
      <div className="border-t border-[#e4e7e9] px-6 pb-6 pt-6">
        <h2 className="text-lg font-medium leading-6 text-[#191c1f]">Order Activity</h2>
        <ol className="mt-5 space-y-4">
          {tracking.events.map((event) => <li key={event.id} className="flex items-start gap-4">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-[2px] ${event.stage === 'DELIVERED' || event.stage === 'ORDER_PLACED' ? 'bg-[#eaf7e8]' : 'bg-[#eaf6fd]'}`}>
              <img src={eventIcon(event)} alt="" aria-hidden="true" className="h-6 w-6"/>
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm leading-5 text-[#191c1f]">{event.message}</p>
              <time dateTime={event.occurredAt} className="mt-1 block text-sm leading-5 text-[#77878f]">{dateTime(event.occurredAt, tracking.deliveryTimeZone)} ({tracking.deliveryTimeZone})</time>
            </div>
          </li>)}
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => void flow.refresh()} disabled={flow.refreshing} className="rounded-[3px] bg-[#fa8232] px-5 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70">{flow.refreshing ? 'Refreshing tracking...' : 'Refresh tracking'}</button>
          <button type="button" onClick={flow.startAnother} className="rounded-[3px] border border-[#e4e7e9] px-5 py-3 text-sm font-semibold text-[#191c1f]">Track another order</button>
        </div>
      </div>
    </div>
  </section>;
}
