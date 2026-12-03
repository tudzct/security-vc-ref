import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { trackOrder, type OrderTracking, type TrackingLookup } from '../../api/tracking';
import type { ApiError } from '../../api/types';

interface FieldErrors { orderNumber?: string; billingEmail?: string }
interface FlowContextValue {
  orderNumber: string;
  billingEmail: string;
  setOrderNumber: (value: string) => void;
  setBillingEmail: (value: string) => void;
  errors: FieldErrors;
  tracking: OrderTracking | null;
  feedback: string;
  loading: boolean;
  refreshing: boolean;
  submit: () => Promise<void>;
  refresh: () => Promise<void>;
  startAnother: () => void;
  recoverWithoutState: () => void;
}

const FlowContext = createContext<FlowContextValue | null>(null);
const NOT_FOUND = 'No matching order is available. Check your order number and billing email in the browser used at checkout.';
const VALIDATION = 'Please correct the highlighted fields.';
const UNAVAILABLE = 'Order tracking is temporarily unavailable. Please try again later.';

function getSafeError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (error.response?.status === 404) return NOT_FOUND;
    if (error.response?.status === 400) return VALIDATION;
    if (error.response?.status === 503) return UNAVAILABLE;
    if (typeof error.response?.data?.message === 'string') return error.response.data.message;
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
  }
  return 'Unable to complete your request. Please try again later.';
}

function validate(input: TrackingLookup): FieldErrors {
  const errors: FieldErrors = {};
  const orderNumber = input.orderNumber.trim();
  if (Array.from(orderNumber).length < 1 || Array.from(orderNumber).length > 100 || /[\u0000-\u001f\u007f-\u009f]/u.test(orderNumber)) {
    errors.orderNumber = 'Enter a valid order number.';
  }
  const email = input.billingEmail.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.billingEmail = 'Enter a valid billing email address.';
  return errors;
}

export function useTrackingFlow(): FlowContextValue {
  const value = useContext(FlowContext);
  if (!value) throw new Error('Tracking flow context is unavailable');
  return value;
}

export function TrackOrderFlow({ children }: PropsWithChildren) {
  const navigate = useNavigate();
  const [orderNumber, setOrderNumber] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [submitted, setSubmitted] = useState<TrackingLookup | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const submit = useCallback(async (): Promise<void> => {
    const input = { orderNumber: orderNumber.trim(), billingEmail: billingEmail.trim().toLowerCase() };
    const fieldErrors = validate(input);
    setErrors(fieldErrors);
    setTracking(null);
    if (Object.keys(fieldErrors).length) {
      setSubmitted(null);
      setFeedback(VALIDATION);
      return;
    }
    setSubmitted(input);
    setFeedback('');
    setLoading(true);
    const currentRequest = ++requestId.current;
    controller.current?.abort();
    controller.current = new AbortController();
    try {
      const result = await trackOrder(input, controller.current.signal);
      if (requestId.current !== currentRequest) return;
      setTracking(result);
      setFeedback('');
      navigate('/track-order/details');
    } catch (error) {
      if (requestId.current !== currentRequest || axios.isCancel(error)) return;
      setSubmitted(null);
      setFeedback(getSafeError(error));
    } finally {
      if (requestId.current === currentRequest) setLoading(false);
    }
  }, [billingEmail, navigate, orderNumber]);

  const refresh = useCallback(async (): Promise<void> => {
    if (!submitted || !tracking || refreshing) return;
    setRefreshing(true);
    setFeedback('Refreshing tracking...');
    const currentRequest = ++requestId.current;
    controller.current?.abort();
    controller.current = new AbortController();
    try {
      const result = await trackOrder(submitted, controller.current.signal);
      if (requestId.current !== currentRequest) return;
      setTracking(result);
      setFeedback('');
    } catch (error) {
      if (requestId.current !== currentRequest || axios.isCancel(error)) return;
      setFeedback('Could not refresh. Showing the previous result.');
    } finally {
      if (requestId.current === currentRequest) setRefreshing(false);
    }
  }, [refreshing, submitted, tracking]);

  const startAnother = useCallback((): void => {
    controller.current?.abort();
    requestId.current += 1;
    setTracking(null);
    setSubmitted(null);
    setErrors({});
    setFeedback('');
    setOrderNumber('');
    setBillingEmail('');
    navigate('/track-order');
  }, [navigate]);

  const recoverWithoutState = useCallback((): void => {
    controller.current?.abort();
    requestId.current += 1;
    setTracking(null);
    setSubmitted(null);
    setFeedback('Enter your order number and billing email to view tracking.');
    navigate('/track-order', { replace: true });
  }, [navigate]);

  const value = useMemo<FlowContextValue>(() => ({ orderNumber, billingEmail, setOrderNumber, setBillingEmail, errors, tracking, feedback, loading, refreshing, submit, refresh, startAnother, recoverWithoutState }), [orderNumber, billingEmail, errors, tracking, feedback, loading, refreshing, submit, refresh, startAnother, recoverWithoutState]);
  return <FlowContext.Provider value={value}>{children ?? <Outlet context={value}/>}</FlowContext.Provider>;
}
