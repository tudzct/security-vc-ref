import axios from 'axios';
import { httpClient } from './httpClient';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';

export interface OrderAddress {
  firstName: string;
  lastName: string;
  company: string | null;
  addressLine: string;
  countryCode: string;
  regionCode: string;
  cityCode: string;
  postalCode: string;
}

export interface OrderDetailItem {
  productId: string;
  variantId: string;
  name: string;
  categoryName: string | null;
  options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderDetailEvent {
  id: string;
  sequence: number;
  stage: FulfillmentStage;
  occurredAt: string;
  message: string;
}

export interface OrderDetails {
  id: string;
  orderNumber: string;
  orderStatus: 'PLACED';
  paymentMethod: 'CASH_ON_DELIVERY';
  paymentStatus: 'UNPAID';
  placedAt: string;
  currency: 'USD';
  itemCount: number;
  items: OrderDetailItem[];
  totals: { subtotal: number; discount: number; shipping: number; tax: number; total: number };
  billingAddress: OrderAddress;
  shippingAddress: OrderAddress;
  contact: { email: string; phone: string };
  orderNotes: string | null;
  tracking: {
    fulfillmentStatus: FulfillmentStage;
    expectedDeliveryDate: string | null;
    deliveryTimeZone: string;
    deliveredAt: string | null;
    events: OrderDetailEvent[];
  };
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FULFILLMENT_STAGES: readonly FulfillmentStage[] = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'];

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringOrNull(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function nonNegativeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) >= 0;
}

function validIso(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

function validAddress(value: unknown): value is OrderAddress {
  if (!record(value)) return false;
  return ['firstName', 'lastName', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode']
    .every((key) => typeof value[key] === 'string' && value[key].trim().length > 0) && stringOrNull(value.company);
}

function validItem(value: unknown): value is OrderDetailItem {
  if (!record(value) || !record(value.options)) return false;
  const options = value.options;
  const quantity = value.quantity;
  const unitPrice = value.unitPrice;
  const lineTotal = value.lineTotal;
  return typeof value.productId === 'string' && UUID_PATTERN.test(value.productId) &&
    typeof value.variantId === 'string' && UUID_PATTERN.test(value.variantId) &&
    typeof value.name === 'string' && value.name.trim().length > 0 && stringOrNull(value.categoryName) &&
    ['color', 'size', 'memory', 'storage'].every((key) => stringOrNull(options[key])) && stringOrNull(value.imageUrl) &&
    nonNegativeInteger(quantity) && quantity > 0 &&
    nonNegativeInteger(unitPrice) && nonNegativeInteger(lineTotal) && lineTotal === quantity * unitPrice;
}

function validEvent(value: unknown): value is OrderDetailEvent {
  if (!record(value)) return false;
  const sequence = value.sequence;
  return typeof value.id === 'string' && UUID_PATTERN.test(value.id) &&
    nonNegativeInteger(sequence) && sequence > 0 &&
    FULFILLMENT_STAGES.includes(value.stage as FulfillmentStage) && validIso(value.occurredAt) &&
    typeof value.message === 'string' && value.message.trim().length > 0;
}

function validOrder(value: unknown): value is OrderDetails {
  if (!record(value) || !record(value.totals) || !record(value.contact) || !record(value.tracking)) return false;
  const totals = value.totals;
  const tracking = value.tracking;
  const subtotal = totals.subtotal;
  const discount = totals.discount;
  const shipping = totals.shipping;
  const tax = totals.tax;
  const total = totals.total;
  const itemCount = value.itemCount;
  if (!nonNegativeInteger(subtotal) || !nonNegativeInteger(discount) || !nonNegativeInteger(shipping) ||
    !nonNegativeInteger(tax) || !nonNegativeInteger(total) || !nonNegativeInteger(itemCount)) return false;
  if (!Array.isArray(value.items) || value.items.length === 0 || !value.items.every(validItem)) return false;
  if (itemCount <= 0 || itemCount !== value.items.reduce((sum, item) => sum + item.quantity, 0) ||
    subtotal !== value.items.reduce((sum, item) => sum + item.lineTotal, 0) ||
    total !== subtotal - discount + shipping + tax) return false;
  if (!Array.isArray(tracking.events) || tracking.events.length === 0 || !tracking.events.every(validEvent)) return false;
  for (let index = 1; index < tracking.events.length; index += 1) {
    if (tracking.events[index - 1].sequence <= tracking.events[index].sequence ||
      Date.parse(tracking.events[index - 1].occurredAt) < Date.parse(tracking.events[index].occurredAt)) return false;
  }
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: String(tracking.deliveryTimeZone) });
  } catch {
    return false;
  }
  return typeof value.id === 'string' && UUID_PATTERN.test(value.id) &&
    typeof value.orderNumber === 'string' && value.orderNumber.trim().length > 0 &&
    value.orderStatus === 'PLACED' && value.paymentMethod === 'CASH_ON_DELIVERY' && value.paymentStatus === 'UNPAID' &&
    validIso(value.placedAt) && value.currency === 'USD' && validAddress(value.billingAddress) && validAddress(value.shippingAddress) &&
    typeof value.contact.email === 'string' && value.contact.email.trim().length > 0 &&
    typeof value.contact.phone === 'string' && value.contact.phone.trim().length > 0 && stringOrNull(value.orderNotes) &&
    FULFILLMENT_STAGES.includes(tracking.fulfillmentStatus as FulfillmentStage) &&
    (tracking.expectedDeliveryDate === null || (typeof tracking.expectedDeliveryDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(tracking.expectedDeliveryDate))) &&
    (tracking.deliveredAt === null || validIso(tracking.deliveredAt));
}

function readOrder(value: unknown): OrderDetails {
  if (!record(value) || value.success !== true || !record(value.data) || !record(value.data.order) || !validOrder(value.data.order)) {
    throw new Error('MALFORMED_ORDER_DETAILS');
  }
  return value.data.order;
}

export const orderDetailsApi = {
  async getAccountOrder(orderId: string, signal: AbortSignal): Promise<OrderDetails> {
    const response = await httpClient.get<unknown>(`/v1/account/orders/${encodeURIComponent(orderId)}`, { signal, withCredentials: true });
    return readOrder(response.data);
  },
  async getCheckoutOrder(orderId: string, signal: AbortSignal): Promise<OrderDetails> {
    const response = await httpClient.get<unknown>(`/v1/checkout/orders/${encodeURIComponent(orderId)}`, { signal, withCredentials: true });
    return readOrder(response.data);
  },
};

export function orderDetailsError(error: unknown): string {
  if (error instanceof Error && error.message === 'MALFORMED_ORDER_DETAILS') return 'Unable to load order details. Please try again.';
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) return 'This order is not available.';
    if (error.response?.status === 503) return 'Order details are temporarily unavailable. Please try again later.';
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
    const body = error.response.data;
    if (record(body) && typeof body.message === 'string') return body.message;
  }
  return 'Unable to complete your request. Please try again later.';
}
