import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';
export interface TrackingEvent { id:string; sequence:number; stage:FulfillmentStage; occurredAt:string; message:string }
export interface OrderTracking { orderNumber:string; orderStatus:'PLACED'; placedAt:string; itemCount:number; currency:'USD'; total:number; fulfillmentStatus:FulfillmentStage; expectedDeliveryDate:string|null; deliveryTimeZone:'America/Los_Angeles'; deliveredAt:string|null; events:TrackingEvent[] }
export interface TrackingLookup { orderNumber:string; billingEmail:string }
export interface TrackingSafeError { code:string; message:string; fieldErrors:Record<string,string[]> }

const stages: readonly FulfillmentStage[] = ['ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED'];
const isObject = (value:unknown):value is Record<string,unknown> => typeof value === 'object' && value !== null;
const isIso = (value:unknown):value is string => typeof value === 'string' && Number.isFinite(Date.parse(value));

function isTracking(value:unknown):value is OrderTracking {
  if (!isObject(value) || typeof value.orderNumber !== 'string' || value.orderStatus !== 'PLACED' || !isIso(value.placedAt) || !Number.isSafeInteger(value.itemCount) || Number(value.itemCount) <= 0 || value.currency !== 'USD' || !Number.isSafeInteger(value.total) || Number(value.total) < 0 || !stages.includes(value.fulfillmentStatus as FulfillmentStage) || value.deliveryTimeZone !== 'America/Los_Angeles' || (value.expectedDeliveryDate !== null && (typeof value.expectedDeliveryDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.expectedDeliveryDate))) || (value.deliveredAt !== null && !isIso(value.deliveredAt)) || !Array.isArray(value.events) || value.events.length === 0) return false;
  const ascending = [...value.events].reverse();
  let previousStage = 0; let previousTime = -1; let firstDelivered:string|null = null;
  for(let index=0;index<ascending.length;index+=1){const event=ascending[index];if(!isObject(event)||typeof event.id!=='string'||Number(event.sequence)!==index+1||!stages.includes(event.stage as FulfillmentStage)||!isIso(event.occurredAt)||typeof event.message!=='string'||Array.from(event.message).length<1||Array.from(event.message).length>500)return false;const stage=stages.indexOf(event.stage as FulfillmentStage);const time=Date.parse(event.occurredAt);if(stage<previousStage||stage>previousStage+1||time<previousTime)return false;if(event.stage==='DELIVERED'&&firstDelivered===null)firstDelivered=event.occurredAt;previousStage=stage;previousTime=time;}
  const first=ascending[0]; const latest=ascending.at(-1);
  if(first?.stage!=='ORDER_PLACED'||Date.parse(first.occurredAt)!==Date.parse(value.placedAt)||latest?.stage!==value.fulfillmentStatus)return false;
  return value.fulfillmentStatus==='DELIVERED' ? value.deliveredAt!==null&&firstDelivered!==null&&Date.parse(value.deliveredAt)===Date.parse(firstDelivered) : value.deliveredAt===null&&firstDelivered===null;
}

export async function trackOrder(input:TrackingLookup, signal?:AbortSignal):Promise<OrderTracking> {
  const response = await httpClient.post<ApiSuccess<{tracking:unknown}>>('/v1/orders/track', input, { signal });
  const tracking = response.data?.data?.tracking;
  if (!isTracking(tracking)) throw new Error('INVALID_TRACKING_RESPONSE');
  return tracking;
}

export function toTrackingError(error:unknown):TrackingSafeError {
  if (error instanceof Error && error.message === 'INVALID_TRACKING_RESPONSE') return {code:'INVALID_RESPONSE',message:'Unable to load tracking information. Please try again.',fieldErrors:{}};
  if (!axios.isAxiosError<ApiError>(error) || !error.response) return {code:'NETWORK_ERROR',message:'Unable to connect. Please check your connection and try again.',fieldErrors:{}};
  const body = error.response.data;
  return body && body.success === false ? {code:body.code ?? 'REQUEST_FAILED',message:body.message,fieldErrors:body.errors ?? {}} : {code:'INVALID_RESPONSE',message:'Unable to load tracking information. Please try again.',fieldErrors:{}};
}
