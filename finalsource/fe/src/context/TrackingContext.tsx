import axios from 'axios';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { trackOrder, type OrderTracking, type TrackingLookupInput, type TrackingUiError } from '../api/tracking';

interface TrackingContextValue {
  orderNumber: string;
  billingEmail: string;
  submittedLookup?: TrackingLookupInput;
  tracking?: OrderTracking;
  loading: boolean;
  refreshing: boolean;
  feedback?: TrackingUiError;
  refreshStale: boolean;
  setOrderNumber: (value: string) => void;
  setBillingEmail: (value: string) => void;
  submit: (input: TrackingLookupInput) => Promise<boolean>;
  refresh: () => Promise<void>;
  retry: () => Promise<boolean>;
  clearForAnotherOrder: () => void;
  clearFeedback: () => void;
}

const TrackingContext = createContext<TrackingContextValue | undefined>(undefined);

export function TrackingProvider({ children }: { readonly children: React.ReactNode }) {
  const [orderNumber, setOrderNumber] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [submittedLookup, setSubmittedLookup] = useState<TrackingLookupInput>();
  const [tracking, setTracking] = useState<OrderTracking>();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<TrackingUiError>();
  const [refreshStale, setRefreshStale] = useState(false);
  const requestIdentity = useRef(0);
  const controller = useRef<AbortController>();

  useEffect(() => () => controller.current?.abort(), []);

  const run = useCallback(async (input: TrackingLookupInput, refreshMode: boolean): Promise<boolean> => {
    controller.current?.abort();
    const nextController = new AbortController();
    controller.current = nextController;
    const identity = ++requestIdentity.current;
    if (refreshMode) setRefreshing(true);
    else {
      setLoading(true);
      setTracking(undefined);
      setSubmittedLookup(undefined);
    }
    setFeedback(undefined);
    if (!refreshMode) setRefreshStale(false);
    try {
      const result = await trackOrder(input, nextController.signal);
      if (identity !== requestIdentity.current) return false;
      setTracking(result);
      setSubmittedLookup(input);
      setRefreshStale(false);
      return true;
    } catch (caught: unknown) {
      if (identity !== requestIdentity.current || axios.isCancel(caught)) return false;
      const mapped = asTrackingError(caught);
      setFeedback(mapped);
      if (refreshMode) setRefreshStale(true);
      return false;
    } finally {
      if (identity === requestIdentity.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  const submit = useCallback((input: TrackingLookupInput) => run(input, false), [run]);
  const refresh = useCallback(async () => {
    if (submittedLookup) await run(submittedLookup, true);
  }, [run, submittedLookup]);
  const retry = useCallback(() => run({ orderNumber: orderNumber.trim(), billingEmail: billingEmail.trim().toLowerCase() }, false), [billingEmail, orderNumber, run]);
  const clearForAnotherOrder = useCallback(() => {
    controller.current?.abort();
    requestIdentity.current += 1;
    setTracking(undefined);
    setSubmittedLookup(undefined);
    setFeedback(undefined);
    setRefreshStale(false);
    setLoading(false);
    setRefreshing(false);
  }, []);

  const value = useMemo<TrackingContextValue>(() => ({
    orderNumber, billingEmail, submittedLookup, tracking, loading, refreshing, feedback, refreshStale,
    setOrderNumber, setBillingEmail, submit, refresh, retry, clearForAnotherOrder, clearFeedback: () => setFeedback(undefined),
  }), [billingEmail, clearForAnotherOrder, feedback, loading, orderNumber, refresh, refreshStale, refreshing, retry, submit, submittedLookup, tracking]);
  return <TrackingContext.Provider value={value}>{children}</TrackingContext.Provider>;
}

export function useTracking(): TrackingContextValue {
  const value = useContext(TrackingContext);
  if (!value) throw new Error('useTracking must be used inside TrackingProvider');
  return value;
}

function asTrackingError(value: unknown): TrackingUiError {
  return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value
    ? value as TrackingUiError : { kind: 'shape', message: 'Unable to load tracking information. Please try again.' };
}
