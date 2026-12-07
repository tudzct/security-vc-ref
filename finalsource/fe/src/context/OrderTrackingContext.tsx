import { createContext, type Dispatch, type ReactNode, type SetStateAction, useContext, useMemo, useState } from 'react';
import type { OrderTracking, OrderTrackingLookup } from '../api/order-tracking';

interface TrackingSession {
  form: OrderTrackingLookup;
  setForm: Dispatch<SetStateAction<OrderTrackingLookup>>;
  lookup: OrderTrackingLookup | null;
  setLookup: Dispatch<SetStateAction<OrderTrackingLookup | null>>;
  tracking: OrderTracking | null;
  setTracking: Dispatch<SetStateAction<OrderTracking | null>>;
  message: string | null;
  setMessage: Dispatch<SetStateAction<string | null>>;
}

const OrderTrackingContext = createContext<TrackingSession | null>(null);

export function OrderTrackingProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<OrderTrackingLookup>({ orderNumber: '', billingEmail: '' });
  const [lookup, setLookup] = useState<OrderTrackingLookup | null>(null);
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const value = useMemo(() => ({ form, setForm, lookup, setLookup, tracking, setTracking, message, setMessage }), [form, lookup, tracking, message]);
  return <OrderTrackingContext.Provider value={value}>{children}</OrderTrackingContext.Provider>;
}

export function useOrderTracking(): TrackingSession {
  const context = useContext(OrderTrackingContext);
  if (!context) throw new Error('Order tracking context is unavailable.');
  return context;
}
