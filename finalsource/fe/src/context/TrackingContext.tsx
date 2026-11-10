import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { trackOrder, toTrackingError, type OrderTracking, type TrackingLookup, type TrackingSafeError } from '../api/tracking';

interface TrackingState {
  input: TrackingLookup;
  submitted: TrackingLookup | null;
  result: OrderTracking | null;
  loading: boolean;
  refreshing: boolean;
  staleMessage: string;
  error: TrackingSafeError | null;
  setInput: (input:TrackingLookup)=>void;
  submit: ()=>Promise<boolean>;
  refresh: ()=>Promise<void>;
  clear: ()=>void;
}

const empty:TrackingLookup = {orderNumber:'',billingEmail:''};
const TrackingContext = createContext<TrackingState|null>(null);

export function TrackingProvider({children}:{readonly children:ReactNode}) {
  const [input,setInput] = useState<TrackingLookup>(empty);
  const [submitted,setSubmitted] = useState<TrackingLookup|null>(null);
  const [result,setResult] = useState<OrderTracking|null>(null);
  const [loading,setLoading] = useState(false);
  const [refreshing,setRefreshing] = useState(false);
  const [staleMessage,setStaleMessage] = useState('');
  const [error,setError] = useState<TrackingSafeError|null>(null);
  const request = useRef(0);

  async function submit():Promise<boolean> {
    const current = ++request.current;
    const lookup = {orderNumber:input.orderNumber.trim(),billingEmail:input.billingEmail.trim().toLowerCase()};
    setSubmitted(lookup); setResult(null); setError(null); setStaleMessage(''); setLoading(true);
    try { const next = await trackOrder(lookup); if(current !== request.current) return false; setResult(next); return true; }
    catch(caught:unknown) { if(current === request.current) setError(toTrackingError(caught)); return false; }
    finally { if(current === request.current) setLoading(false); }
  }

  async function refresh():Promise<void> {
    if(!submitted || !result) return;
    const current = ++request.current; setRefreshing(true); setStaleMessage('Refreshing tracking...');
    try { const next = await trackOrder(submitted); if(current === request.current){setResult(next);setError(null);setStaleMessage('');} }
    catch { if(current === request.current) setStaleMessage('Could not refresh. Showing the previous result.'); }
    finally { if(current === request.current) setRefreshing(false); }
  }

  function clear(){ request.current += 1; setInput(empty); setSubmitted(null); setResult(null); setLoading(false); setRefreshing(false); setStaleMessage(''); setError(null); }
  const value = useMemo(()=>({input,submitted,result,loading,refreshing,staleMessage,error,setInput,submit,refresh,clear}),[input,submitted,result,loading,refreshing,staleMessage,error]);
  return <TrackingContext.Provider value={value}>{children}</TrackingContext.Provider>;
}

export function useTracking(){const value=useContext(TrackingContext);if(!value)throw new Error('TrackingProvider is missing');return value;}
