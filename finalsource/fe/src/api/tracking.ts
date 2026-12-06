import { httpClient } from './httpClient';

export const stages = ['ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED'] as const;
export type Stage = typeof stages[number];
export type Tracking = {orderNumber:string;orderStatus:'PLACED';placedAt:string;itemCount:number;currency:'USD';total:number;fulfillmentStatus:Stage;expectedDeliveryDate:string|null;deliveryTimeZone:string;deliveredAt:string|null;events:{id:string;sequence:number;stage:Stage;occurredAt:string;message:string}[]};
const object = (v:unknown):v is Record<string,unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const time = (v:unknown):v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(v)) return false;
  const parsed = new Date(v);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,19) === v.slice(0,19);
};
const stage = (v:unknown):v is Stage => typeof v === 'string' && stages.some(s => s === v);
export function validateTracking(v:unknown):Tracking {
  if (!object(v) || typeof v.orderNumber !== 'string' || !v.orderNumber || v.orderStatus !== 'PLACED' || !time(v.placedAt) || !Number.isSafeInteger(v.itemCount) || Number(v.itemCount) < 1 || v.currency !== 'USD' || !Number.isSafeInteger(v.total) || Number(v.total) < 0 || !stage(v.fulfillmentStatus) || v.deliveryTimeZone !== 'America/Los_Angeles' || (v.deliveredAt !== null && !time(v.deliveredAt)) || (v.expectedDeliveryDate !== null && (typeof v.expectedDeliveryDate !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(v.expectedDeliveryDate) || !Number.isFinite(Date.parse(v.expectedDeliveryDate+'T00:00:00Z')) || new Date(v.expectedDeliveryDate+'T00:00:00Z').toISOString().slice(0,10) !== v.expectedDeliveryDate)) || !Array.isArray(v.events) || !v.events.length) throw new Error('Invalid tracking response');
  let lastSequence = Infinity; let nextStage: number = stages.length; let nextTime = Infinity; const ids = new Set<string>(); let delivered:string|null = null;
  for (const event of v.events as unknown[]) {
    if (!object(event) || typeof event.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(event.id) || ids.has(event.id) || !Number.isSafeInteger(event.sequence) || Number(event.sequence) <= 0 || Number(event.sequence) >= lastSequence || !stage(event.stage) || !time(event.occurredAt) || Date.parse(event.occurredAt) > nextTime || typeof event.message !== 'string' || !event.message.trim() || [...event.message].length > 500) throw new Error('Invalid tracking response');
    const i=stages.indexOf(event.stage); if (nextStage !== stages.length && (i>nextStage || nextStage-i>1)) throw new Error('Invalid tracking response'); ids.add(event.id); lastSequence=Number(event.sequence); nextStage=i; nextTime=Date.parse(event.occurredAt); if(i===3) delivered=event.occurredAt;
  }
  const first=v.events[0] as Record<string,unknown>; const last=v.events[v.events.length-1] as Record<string,unknown>;
  if(first.stage !== v.fulfillmentStatus || last.sequence !== 1 || last.stage !== 'ORDER_PLACED' || last.occurredAt !== v.placedAt || delivered !== v.deliveredAt) throw new Error('Invalid tracking response');
  return v as Tracking;
}
export async function lookupTracking(orderNumber:string,billingEmail:string):Promise<Tracking> {
  const response=await httpClient.post<unknown>('/v1/orders/track',{orderNumber,billingEmail});
  if (!object(response.data) || response.data.success !== true || !object(response.data.data)) throw new Error('Invalid tracking response');
  return validateTracking(response.data.data.tracking);
}
