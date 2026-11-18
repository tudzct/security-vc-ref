import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getHelpTopics, PopularQuestion, readHelpError } from '../api/help';
import { HelpBreadcrumb } from '../components/help/HelpBreadcrumb';
import agentImage from '../assets/help/dec4d.png';
import trackIcon from '../assets/help/d3fc4.svg';
import lockIcon from '../assets/help/27bd6.svg';
import accountIcon from '../assets/help/b52e1.svg';
import wishlistIcon from '../assets/help/ff05f.svg';
import sellerIcon from '../assets/help/3a90b.svg';
import deliveryIcon from '../assets/help/a595d.svg';
import cartIcon from '../assets/help/5acb4.svg';
import paymentIcon from '../assets/help/299bb.svg';

const cards = [
  { title: 'Track Order', icon: trackIcon, to: '/track-order' },
  { title: 'Reset Password', icon: lockIcon, to: '/forgot-password' },
  { title: 'User & Account', icon: accountIcon, to: '/faqs?topic=account' },
  { title: 'Wishlist & Compare', icon: wishlistIcon, to: '/faqs?topic=shopping' },
  { title: 'Sell on Clicon', icon: sellerIcon, disabled: true },
  { title: 'Shipping & Billing', icon: deliveryIcon, to: '/faqs?topic=delivery' },
  { title: 'Shopping Cart', icon: cartIcon, to: '/faqs?topic=shopping' },
  { title: 'Payment Option', icon: paymentIcon, to: '/faqs?topic=payments' },
] as const;

export function HelpCenterPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [questions, setQuestions] = useState<PopularQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState('');
  const load = () => {
    const controller = new AbortController();
    setLoading(true); setFailure('');
    getHelpTopics(controller.signal).then((data) => setQuestions(data.popularQuestions)).catch((error) => {
      const result = readHelpError(error); if (result.message) setFailure(result.message);
    }).finally(() => setLoading(false));
    return () => controller.abort();
  };
  useEffect(load, []);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const phrase = search.trim();
    if (Array.from(phrase).length > 100) { setFieldError('Search must be 100 characters or fewer.'); return; }
    setFieldError('');
    navigate(phrase ? `/faqs?q=${encodeURIComponent(phrase)}` : '/faqs');
  };
  return <main className="font-public-sans text-[#191c1f]">
    <HelpBreadcrumb current="Customer Support" />
    <section className="bg-[#f2f4f5]"><div className="mx-auto grid max-w-[1320px] items-end gap-10 px-4 pt-14 md:grid-cols-[1fr_460px] xl:px-0">
      <div className="self-center pb-16"><p className="mb-4 inline-block rounded-sm bg-[#ebc80c] px-4 py-2 text-sm font-semibold">HELP CENTER</p><h1 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">How we can help you!</h1>
        <form className="mt-8 max-w-[620px]" onSubmit={submit}><div className="flex rounded-sm bg-white p-2 shadow-[0_8px_24px_rgba(25,28,31,.08)]"><input aria-describedby={fieldError ? 'help-search-error' : undefined} aria-invalid={Boolean(fieldError)} className="min-w-0 flex-1 px-4 outline-none" placeholder="Enter your question or keyword" value={search} onChange={(e)=>setSearch(e.target.value)}/><button disabled={loading} className="rounded-sm bg-[#fa8232] px-7 py-3 font-bold text-white disabled:opacity-60">SEARCH</button></div>{fieldError&&<p id="help-search-error" className="mt-2 text-sm text-red-700">{fieldError}</p>}</form>
      </div><img alt="Customer support representative" className="mx-auto max-h-[410px] w-auto object-contain" src={agentImage}/>
    </div></section>
    <section className="mx-auto max-w-[1320px] px-4 py-20 xl:px-0"><h2 className="text-center text-3xl font-semibold">What can we assist you with today?</h2><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{cards.map((card)=>'disabled' in card?<div key={card.title} aria-disabled="true" title="Seller features are not part of this project." className="flex min-h-40 cursor-not-allowed flex-col items-center justify-center rounded border border-[#e4e7e9] bg-[#f8f9fa] p-6 text-center opacity-65"><img alt="" className="h-12 w-12" src={card.icon}/><h3 className="mt-5 font-semibold">{card.title}</h3><p className="mt-2 text-xs text-[#5f6c72]">Seller features are not part of this project.</p></div>:<Link key={card.title} to={card.to} className="flex min-h-40 flex-col items-center justify-center rounded border border-[#e4e7e9] p-6 text-center transition hover:border-[#fa8232] hover:shadow-lg"><img alt="" className="h-12 w-12" src={card.icon}/><h3 className="mt-5 font-semibold">{card.title}</h3></Link>)}</div></section>
    <section className="bg-[#f2f4f5]"><div className="mx-auto max-w-[1320px] px-4 py-20 xl:px-0"><h2 className="text-center text-3xl font-semibold">Popular questions</h2>{loading?<p className="mt-10 text-center text-[#5f6c72]" role="status">Loading popular questions…</p>:failure?<div className="mt-10 text-center"><p role="alert">{failure}</p><button className="mt-4 rounded bg-[#fa8232] px-5 py-2 font-semibold text-white" onClick={load}>Retry</button></div>:<div className="mt-10 grid gap-x-12 gap-y-4 md:grid-cols-2">{questions.map((item)=><Link className="group flex items-start gap-3 rounded bg-white px-5 py-4 hover:text-[#fa8232]" key={item.id} to={`/faqs?question=${encodeURIComponent(item.id)}`}><span className="text-[#fa8232]">•</span><span className="group-hover:underline">{item.question}</span></Link>)}</div>}</div></section>
    <section className="mx-auto max-w-[1320px] px-4 py-20 xl:px-0"><div className="grid gap-6 md:grid-cols-2"><div className="rounded bg-[#eaf6fe] p-10"><p className="text-sm font-semibold text-[#2da5f3]">CONTACT US</p><h2 className="mt-3 text-3xl font-semibold">Send a support request</h2><p className="mt-3 leading-7 text-[#5f6c72]">The support form is reserved for a separate feature and is currently disabled.</p><Link className="mt-6 inline-flex rounded-sm bg-[#2da5f3] px-6 py-3 font-bold text-white" to="/faqs#support">VIEW SUPPORT AREA</Link></div><div className="rounded bg-[#fff4e8] p-10"><p className="text-sm font-semibold text-[#fa8232]">PHONE SUPPORT</p><h2 className="mt-3 text-3xl font-semibold">Call now</h2><p className="mt-3 leading-7 text-[#5f6c72]">Phone support is not configured for this project.</p><button disabled className="mt-6 rounded-sm bg-[#fa8232] px-6 py-3 font-bold text-white opacity-50">CALL NOW</button></div></div></section>
  </main>;
}
