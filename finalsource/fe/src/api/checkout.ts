import axios from 'axios';
import { httpClient } from './httpClient';
import type { ApiError, ApiSuccess } from './types';
export interface Address { firstName:string; lastName:string; company:string|null; addressLine:string; countryCode:string; regionCode:string; cityCode:string; postalCode:string }
export interface CheckoutInput { expectedCartRevision:number; contact:{email:string;phone:string}; billingAddress:Address; shipToDifferentAddress:boolean; shippingAddress:Address|null; paymentMethod:'CASH_ON_DELIVERY'; orderNotes:string|null }
export interface CheckoutItem { variantId:string; productId:string; slug:string; name:string; options:Record<string,string|null>; imageUrl:string|null; quantity:number; unitPrice:number; lineTotal:number }
export interface OrderConfirmation { orderId:string; orderNumber:string; quoteId:string; status:'PLACED'; paymentMethod:'CASH_ON_DELIVERY'; paymentStatus:'UNPAID'; currency:'USD'; total:number; placedAt:string }
export interface CheckoutQuote { quoteId:string; status:'READY'|'EXPIRED'|'PLACED'; accountBinding:'ACCOUNT'|'GUEST'; cartRevision:number; expiresAt:string; contact:{email:string;phone:string}; billingAddress:Address; shippingAddress:Address; paymentMethod:string; orderNotes:string|null; currency:'USD'; items:CheckoutItem[]; totals:{subtotal:number;shipping:number;discount:number;tax:number;total:number}; order:OrderConfirmation|null }
export interface CheckoutOptions { addressHierarchy:Array<{countryCode:string;name:string;regions:Array<{regionCode:string;name:string;cities:Array<{cityCode:string;name:string}>}>}>; paymentMethods:Array<{code:string;label:string;enabled:boolean}>; pricing:{currency:'USD';shipping:number;discount:number;tax:number} }
export interface CheckoutSafeError { code:string; message:string; fieldErrors:Record<string,string[]> }
export const getCheckoutOptions = async () => (await httpClient.get<ApiSuccess<CheckoutOptions>>('/v1/checkout/options')).data;
export const createCheckoutQuote = async (body:CheckoutInput, signal?:AbortSignal) => (await httpClient.post<ApiSuccess<CheckoutQuote>>('/v1/checkout/quotes',body,{signal})).data;
export const getCheckoutQuote = async (id:string) => (await httpClient.get<ApiSuccess<CheckoutQuote>>(`/v1/checkout/quotes/${encodeURIComponent(id)}`)).data;
export const placeOrder = async (quoteId:string) => (await httpClient.post<ApiSuccess<CheckoutQuote>>('/v1/orders',{quoteId})).data;
export function toCheckoutError(error:unknown):CheckoutSafeError { if(!axios.isAxiosError<ApiError>(error)||!error.response) return {code:'NETWORK_ERROR',message:'Unable to connect. Please check your connection and try again.',fieldErrors:{}}; const b=error.response.data; return b&&b.success===false?{code:b.code??'REQUEST_FAILED',message:b.message,fieldErrors:b.errors??{}}:{code:'UNEXPECTED_RESPONSE',message:'Unable to load checkout information. Please try again.',fieldErrors:{}}; }
