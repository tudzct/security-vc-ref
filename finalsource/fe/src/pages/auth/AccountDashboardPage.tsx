import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { CurrentSession } from '../../api/types';
import { getCurrentSession } from '../../api/auth';
import { getApiError } from './shared';

export function AccountDashboardPage(){
  const navigate=useNavigate();
  const [session,setSession]=useState<CurrentSession|null>(null);
  const [loading,setLoading]=useState(true);
  const [unavailable,setUnavailable]=useState(false);
  const resolve=useCallback(async()=>{
    setLoading(true);setUnavailable(false);
    try{const result=await getCurrentSession();setSession(result.data);}
    catch(error){const api=getApiError(error);if(api?.statusCode===401||api?.code==='UNAUTHENTICATED'){setSession(null);navigate('/sign-in',{replace:true});}else{setSession(null);setUnavailable(true);}}
    finally{setLoading(false);}
  },[navigate]);
  useEffect(()=>{void resolve();},[resolve]);
  return <section className="mx-auto min-h-[704px] px-5 pb-16 pt-14 sm:pb-[100px] sm:pt-[100px]">
    <div className="mx-auto max-w-[760px] rounded border border-[#e4e7e9] bg-white p-8 shadow-[0_8px_40px_rgba(0,0,0,0.08)] sm:p-12">
      <h1 className="text-3xl font-semibold text-[#191c1f]">My Account</h1>
      {loading&&<p className="mt-5 text-[#5f6c72]" role="status">Checking your session…</p>}
      {unavailable&&<div className="mt-5" role="alert"><p className="text-[#b44220]">Unable to check your current session.</p><button type="button" onClick={()=>void resolve()} className="mt-3 font-semibold text-[#1b6392] underline">Retry</button></div>}
      {session&&<div className="mt-6 text-[#5f6c72]"><p>Signed in as</p><p className="mt-2 text-lg font-semibold text-[#191c1f]">{session.user.fullName}</p><p className="mt-1">{session.user.email}</p><Link to="/account/orders" className="mt-8 inline-flex rounded-[2px] bg-[#fa8232] px-6 py-3 font-semibold text-white">Order History</Link><Link to="/account/settings" className="ml-3 mt-8 inline-flex rounded-[2px] border border-[#e4e7e9] px-6 py-3 font-semibold text-[#5f6c72]">Settings</Link><Link to="/" className="ml-3 mt-8 inline-flex rounded-[2px] border border-[#e4e7e9] px-6 py-3 font-semibold text-[#5f6c72]">Back to home</Link></div>}
    </div>
  </section>;
}
