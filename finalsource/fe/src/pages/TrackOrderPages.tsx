import axios from 'axios';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { lookupTracking, stages } from '../api/tracking';
import type { Tracking } from '../api/tracking';

type Lookup = {orderNumber:string;billingEmail:string};
type Store = {order:string;email:string;setOrder:(v:string)=>void;setEmail:(v:string)=>void;result:Tracking|null;setResult:(v:Tracking|null)=>void;lookup:Lookup|null;setLookup:(v:Lookup|null)=>void};
const Context = createContext<Store|null>(null);
export function TrackingProvider({children}:{children:ReactNode}) {
  const [order,setOrder]=useState(''); const [email,setEmail]=useState(''); const [result,setResult]=useState<Tracking|null>(null); const [lookup,setLookup]=useState<Lookup|null>(null);
  return <Context.Provider value={{order,email,setOrder,setEmail,result,setResult,lookup,setLookup}}>{children}</Context.Provider>;
}
function useTracking():Store { const s=useContext(Context); if(!s) throw new Error('Missing tracking context'); return s; }
const fieldClass='w-full border border-[#e4e7e9] rounded-sm px-4 h-12 text-sm focus:outline-[#fa8232]';
const buttonClass='bg-[#fa8232] text-white px-6 py-4 rounded-sm text-sm font-bold tracking-wide disabled:opacity-60';
function feedback(error:unknown):string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Unable to connect. Please check your connection and try again.';
    const data:unknown=error.response.data;
    if (typeof data==='object' && data!==null && 'message' in data && typeof data.message==='string') return data.message;
  }
  return 'Unable to load tracking information. Please try again.';
}
export function TrackOrderPage() {
  const s=useTracking(); const navigate=useNavigate(); const location=useLocation(); const [errors,setErrors]=useState({order:'',email:''}); const [message,setMessage]=useState(typeof location.state?.message === 'string' ? location.state.message : ''); const [busy,setBusy]=useState(false); const seq=useRef(0);
  useEffect(()=>()=>{seq.current++;},[]);
  async function submit(e:FormEvent) {
    e.preventDefault(); const orderNumber=s.order.trim(); const billingEmail=s.email.trim().toLowerCase();
    const next={order: !orderNumber || [...orderNumber].length>100 || [...orderNumber].some((character) => { const code = character.codePointAt(0) ?? 0; return code <= 31 || (code >= 127 && code <= 159); }) ? 'Enter a valid order number.' : '', email: billingEmail.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingEmail) ? 'Enter a valid billing email address.' : ''};
    setErrors(next); if(next.order || next.email) return;
    const id=++seq.current; s.setResult(null); s.setLookup(null); setMessage(''); setBusy(true);
    try { const result=await lookupTracking(orderNumber,billingEmail); if(id!==seq.current)return; s.setLookup({orderNumber,billingEmail}); s.setResult(result); navigate('/track-order/details'); }
    catch(error) { if(id===seq.current)setMessage(feedback(error)); }
    finally { if(id===seq.current)setBusy(false); }
  }
  return <section className="max-w-[872px]"><h1 className="font-semibold text-2xl mb-3">Track Order</h1><p className="text-sm text-[#5f6c72] mb-6">Enter the order number shown on your checkout confirmation and the email used at checkout.</p><form onSubmit={submit} noValidate><div className="grid sm:grid-cols-2 gap-6"><label className="text-sm">Order ID<input className={fieldClass+' mt-2'} placeholder="ID..." value={s.order} onChange={e=>s.setOrder(e.target.value)} aria-invalid={!!errors.order} />{errors.order && <span className="block text-red-700 mt-1" role="alert">{errors.order}</span>}</label><label className="text-sm">Billing Email<input className={fieldClass+' mt-2'} type="email" placeholder="Email address" value={s.email} onChange={e=>s.setEmail(e.target.value)} aria-invalid={!!errors.email} />{errors.email && <span className="block text-red-700 mt-1" role="alert">{errors.email}</span>}</label></div><p className="text-sm text-[#5f6c72] mt-4">ⓘ &nbsp;Use the order number from your confirmation, for example CL-00001234.</p>{message && <div role="alert" className="text-red-700 mt-4">{message} <Link className="underline" to="/shop">Continue shopping</Link></div>}<button className={buttonClass+' mt-6'} disabled={busy}>{busy?'TRACKING...':'TRACK ORDER'} &nbsp; →</button></form></section>;
}
const dateTime=(s:string)=>new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'}).format(new Date(s));
function estimate(data:Tracking):string {
  if(data.fulfillmentStatus==='DELIVERED' && data.deliveredAt) return 'Delivered on '+dateTime(data.deliveredAt);
  if(!data.expectedDeliveryDate) return 'Estimated arrival is not available yet.';
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(data.expectedDeliveryDate<today)return 'The estimated arrival date has passed. Check the latest tracking activity.';
  return 'Estimated arrival: '+data.expectedDeliveryDate;
}
export function TrackOrderDetailsPage() {
  const s=useTracking(); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const seq=useRef(0);
  useEffect(()=>()=>{seq.current++;},[]);
  if(!s.result || !s.lookup) return <Navigate to="/track-order" replace state={{message:'Enter your order number and billing email to view tracking.'}} />;
  const result=s.result; const lookup=s.lookup; const current=stages.indexOf(result.fulfillmentStatus);
  async function refresh(){const id=++seq.current;setBusy(true);setMessage('Refreshing tracking...');try{const next=await lookupTracking(lookup.orderNumber,lookup.billingEmail);if(id===seq.current){s.setResult(next);setMessage('');}}catch{if(id===seq.current)setMessage('Could not refresh. Showing the previous result.');}finally{if(id===seq.current)setBusy(false);}}
  return <section className="max-w-[984px] mx-auto border border-[#e4e7e9] rounded-sm"><div className="p-6"><div className="bg-[#fdfae7] border border-[#f7e99e] p-6 flex justify-between items-center gap-4"><div><p className="text-xl">#{result.orderNumber}</p><p className="text-sm text-[#475156] mt-2">{result.itemCount} items &nbsp;•&nbsp; Order placed on {dateTime(result.placedAt)}</p></div><strong className="text-2xl text-[#2da5f3]">{new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(result.total/100)}</strong></div><p className="text-sm mt-6">{estimate(result)}</p><ol className="relative grid grid-cols-4 mt-8"><div aria-hidden="true" className="absolute top-[7px] left-[12.5%] right-[12.5%] h-2 bg-[#ffe7d6]"><div className="h-full bg-[#fa8232]" style={{width: `${current / 3 * 100}%`}} /></div>{['Order Placed','Packaging','On The Road','Delivered'].map((label,i)=><li key={label} className="relative text-center text-sm"><div className={'mx-auto w-6 h-6 rounded-full border-2 border-[#fa8232] flex items-center justify-center text-white text-xs '+(i<=current?'bg-[#fa8232]':'bg-white')}>{i<current || result.fulfillmentStatus==='DELIVERED'?'✓':''}</div><img className={'w-8 h-8 mx-auto mt-5 '+(i>current?'opacity-50':'')} src={'/design/uc008/'+['notebook.svg','package.svg','truck.svg','handshake.svg'][i]} alt="" /><span className="block mt-3">{label}</span><span className="block text-xs text-[#5f6c72]">{i<current || result.fulfillmentStatus==='DELIVERED'?'Completed':i===current?'Current':'Pending'}</span></li>)}</ol></div><div className="border-t border-[#e4e7e9] p-6"><h2 className="text-lg font-medium mb-5">Order Activity</h2><ul className="space-y-4">{result.events.map(event=><li key={event.id} className="flex gap-4"><span className={'border rounded-sm p-3 shrink-0 '+(event.stage==='DELIVERED'?'bg-[#eaf7e9] border-[#d5f0d3]':'bg-[#eaf6fe] border-[#d5edfd]')}><img className="w-6 h-6" alt="" src={'/design/uc008/'+({ORDER_PLACED:'activity-placed.svg',PACKAGING:'package.svg',ON_THE_ROAD:'activity-road.svg',DELIVERED:'activity-delivered.svg'}[event.stage])}/></span><div><p className="text-sm">{event.message}</p><p className="text-sm text-[#77878f] mt-1">{dateTime(event.occurredAt)}</p></div></li>)}</ul><div className="flex gap-4 mt-6"><button className={buttonClass} onClick={()=>void refresh()} disabled={busy}>Refresh tracking</button><Link to="/track-order" className="px-4 py-4 underline" onClick={()=>{s.setResult(null);s.setLookup(null);}}>Track another order</Link></div>{message && <p role="status" className="mt-3">{message}</p>}</div></section>;
}
