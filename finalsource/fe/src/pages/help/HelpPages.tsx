import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getFaqs, getHelpTopics, type FaqItem, type HelpTopic, type PopularQuestion } from '../../api/help';
import heroImage from '../../assets/figma/uc018/help/context/dec4d.png';
import truckIcon from '../../assets/figma/uc018/help/context/d3fc4.svg';
import lockIcon from '../../assets/figma/uc018/help/context/27bd6.svg';
import cardIcon from '../../assets/figma/uc018/help/context/b52e1.svg';
import userIcon from '../../assets/figma/uc018/help/context/ff05f.svg';
import stackIcon from '../../assets/figma/uc018/help/context/3a90b.svg';
import notepadIcon from '../../assets/figma/uc018/help/context/a595d.svg';
import storeIcon from '../../assets/figma/uc018/help/context/5acb4.svg';
import cartIcon from '../../assets/figma/uc018/help/context/a5f45.svg';
import phoneIcon from '../../assets/figma/uc018/help/context/8e1d6.svg';
import chatIcon from '../../assets/figma/uc018/help/context/299bb.svg';

const shortcuts: Array<{ label: string; icon: string; to: string; disabled?: boolean; topic?: string }> = [
  { label: 'Track Order', icon: truckIcon, to: '/track-order' },
  { label: 'Reset Password', icon: lockIcon, to: '/forgot-password' },
  { label: 'Payment Option', icon: cardIcon, to: '/faqs?topic=payments' },
  { label: 'User & Account', icon: userIcon, to: '/faqs?topic=account' },
  { label: 'Wishlist & Compare', icon: stackIcon, to: '/faqs?topic=shopping' },
  { label: 'Shipping & Billing', icon: notepadIcon, to: '/faqs?topic=delivery' },
  { label: 'Shopping Cart', icon: cartIcon, to: '/faqs?topic=shopping' },
  { label: 'Sell on Clicon', icon: storeIcon, to: '', disabled: true },
];

function safeApiMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: unknown } } }).response;
    if (typeof response?.data?.message === 'string') return response.data.message;
  }
  return fallback;
}

function isApiValidationError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('response' in error)) return false;
  const response = (error as { response?: { data?: { statusCode?: unknown } } }).response;
  return response?.data?.statusCode === 400;
}

function SearchBox({ initial = '', topic = '' }: { initial?: string; topic?: string }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => setValue(initial), [initial]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = value.trim();
    if (Array.from(q).length > 100) {
      setError('Please correct the highlighted fields.');
      return;
    }
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (topic) params.set('topic', topic);
    const query = params.toString();
    navigate(`/faqs${query ? `?${query}` : ''}`);
  };
  return <div>
    <form onSubmit={submit} className="flex h-[72px] max-w-[536px] items-center gap-3 rounded-[4px] border border-[#e4e7e9] bg-white p-3 sm:p-4">
      <label htmlFor="help-search" className="sr-only">Enter your question or keyword</label>
      <span aria-hidden="true" className="text-2xl leading-none text-[#fa8232]">⌕</span>
      <input id="help-search" value={value} onChange={(event) => { setValue(event.target.value); setError(''); }} placeholder="Enter your question or keyword" className="min-w-0 flex-1 text-sm text-[#191c1f] outline-none placeholder:text-[#77878f]" />
      <button type="submit" className="h-12 rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold text-white hover:bg-[#e97625]">SEARCH</button>
    </form>
    {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
  </div>;
}

function SupportCta() {
  return <section className="bg-[#f2f4f5] px-5 py-16 text-center sm:py-20">
    <Link to="/faqs#support" className="rounded-[2px] bg-[#2da5f3] px-4 py-2 text-sm font-semibold text-white">CONTACT US</Link>
    <h2 className="mx-auto mt-6 max-w-[500px] text-3xl font-semibold leading-10">Don’t find your answer.<br />Contact with us</h2>
    <div className="mx-auto mt-10 grid max-w-[1100px] gap-6 text-left md:grid-cols-2">
      <div className="flex min-h-[190px] items-start gap-5 rounded-[4px] bg-white p-6 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
        <span className="grid h-24 w-24 shrink-0 place-items-center rounded-[3px] bg-[#eaf6ff]" aria-hidden="true"><img src={phoneIcon} alt="" className="h-12 w-12" /></span>
        <div><h3 className="font-semibold">Call us now</h3><p className="mt-3 text-sm leading-5 text-[#5f6c72]">Phone support is not configured for this project.</p><button type="button" disabled className="mt-4 cursor-not-allowed rounded-[2px] bg-[#2da5f3] px-5 py-3 text-sm font-bold text-white opacity-50">CALL NOW</button></div>
      </div>
      <div className="flex min-h-[190px] items-start gap-5 rounded-[4px] bg-white p-6 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
        <span className="grid h-24 w-24 shrink-0 place-items-center rounded-[3px] bg-[#eaf8eb]" aria-hidden="true"><img src={chatIcon} alt="" className="h-12 w-12" /></span>
        <div><h3 className="font-semibold">Send a support request</h3><p className="mt-3 text-sm leading-5 text-[#5f6c72]">Support submission is unavailable in this UC-018-only build.</p><Link to="/faqs#support" className="mt-4 inline-block rounded-[2px] bg-[#2eb224] px-5 py-3 text-sm font-bold text-white">CONTACT US <span aria-hidden="true">→</span></Link></div>
      </div>
    </div>
  </section>;
}

export function HelpCenterPage() {
  const [popular, setPopular] = useState<PopularQuestion[]>([]);
  const [topics, setTopics] = useState<HelpTopic[]>([]);
  const [failure, setFailure] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    void getHelpTopics(controller.signal).then((result) => { setTopics(result.topics); setPopular(result.popularQuestions); }).catch((error: unknown) => {
      if (!controller.signal.aborted) setFailure(safeApiMessage(error, 'Help content is temporarily unavailable. Please try again later.'));
    });
    return () => controller.abort();
  }, []);
  const questionLinks = useMemo(() => popular.map((item) => ({ ...item, href: `/faqs?question=${encodeURIComponent(item.id)}` })), [popular]);
  return <>
    <section className="border-b border-[#e4e7e9] bg-white">
      <div className="mx-auto grid min-h-[332px] max-w-[1320px] items-center gap-8 px-5 py-10 lg:grid-cols-[1fr_500px] xl:px-0">
        <div>
          <span className="inline-flex bg-[#ebc80c] px-4 py-2 text-sm font-semibold">HELP CENTER</span>
          <h1 className="mt-4 text-3xl font-semibold leading-10 sm:text-[32px]">How we can help you!</h1>
          <div className="mt-6"><SearchBox /></div>
        </div>
        <img src={heroImage} alt="" className="hidden h-[300px] w-full object-cover object-[66%_35%] lg:block" />
      </div>
    </section>
    <section className="mx-auto max-w-[1320px] px-5 py-16 xl:px-0">
      <h2 className="text-center text-3xl font-semibold leading-10">What can we assist you with today?</h2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shortcuts.map((item) => item.disabled ? <button key={item.label} type="button" disabled title="Seller features are not part of this project." className="flex min-h-20 cursor-not-allowed items-center gap-4 rounded-[4px] border border-[#ffe7d6] px-5 text-left text-sm opacity-65" aria-disabled="true"><img src={item.icon} alt="" className="h-7 w-7"/><span><span className="block font-medium">{item.label}</span><span className="text-xs">Seller features are not part of this project.</span></span></button> : <Link key={item.label} to={item.to} className="flex min-h-20 items-center gap-4 rounded-[4px] border border-[#ffe7d6] px-5 text-sm hover:border-[#fa8232] hover:shadow-[0_8px_24px_rgba(250,130,50,0.12)]"><img src={item.icon} alt="" className="h-7 w-7"/><span className="font-medium">{item.label}</span></Link>)}
      </div>
      {failure && <p role="alert" className="mt-8 text-center text-sm text-red-700">{failure} <button onClick={() => window.location.reload()} className="underline">Retry</button></p>}
      {!failure && topics.length > 0 && <div className="mt-8 flex flex-wrap justify-center gap-2" aria-label="FAQ topics">{topics.map((topic) => <Link key={topic.id} to={`/faqs?topic=${encodeURIComponent(topic.id)}`} className="rounded-full border border-[#e4e7e9] px-4 py-2 text-sm text-[#5f6c72] hover:border-[#fa8232] hover:text-[#fa8232]">{topic.name}</Link>)}</div>}
    </section>
    <section className="border-y border-[#e4e7e9] px-5 py-16">
      <div className="mx-auto max-w-[1320px]"><h2 className="text-center text-2xl font-semibold">Popular Topics</h2>
        {failure ? <p className="mt-8 text-center text-sm text-[#5f6c72]">Popular questions are temporarily unavailable.</p> : questionLinks.length ? <ul className="mx-auto mt-8 grid max-w-[1120px] gap-x-10 gap-y-5 md:grid-cols-3">{questionLinks.map((item) => <li key={item.id} className="list-inside list-disc text-sm leading-6 marker:text-[#fa8232]"><Link to={item.href} className="hover:text-[#fa8232]">{item.question}</Link></li>)}</ul> : <p className="mt-8 text-center text-sm text-[#5f6c72]">No popular questions are available.</p>}
      </div>
    </section>
    <SupportCta />
  </>;
}

const topicOptions = [
  { id: 'orders', name: 'Orders' }, { id: 'account', name: 'Account' }, { id: 'shopping', name: 'Shopping' }, { id: 'delivery', name: 'Shipping and billing' }, { id: 'payments', name: 'Payments' },
];

export function FaqPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const qValues = params.getAll('q');
  const topicValues = params.getAll('topic');
  const questionValues = params.getAll('question');
  const q = qValues[0] ?? '';
  const topic = topicValues[0] ?? '';
  const questionId = questionValues[0] ?? '';
  const questionIsValid = !questionId || /^[a-z0-9-]{1,80}$/.test(questionId);
  const localQueryError = qValues.length > 1 || topicValues.length > 1 || questionValues.length > 1 || [...params.keys()].some((key) => !['q', 'topic', 'question'].includes(key)) || !questionIsValid;
  const [items, setItems] = useState<FaqItem[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (localQueryError) {
      setStatus('error'); setError('Please correct the highlighted fields.'); setValidationError(true); setItems([]); setExpanded(null); return;
    }
    const controller = new AbortController();
    setStatus('loading'); setError(''); setValidationError(false);
    void getFaqs(q.trim(), topic, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setItems(result.items); setStatus('ready');
      setExpanded(questionId && result.items.some((item) => item.id === questionId) ? questionId : null);
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      setItems([]); setStatus('error'); setError(safeApiMessage(reason, 'Help content is temporarily unavailable. Please try again later.')); setValidationError(isApiValidationError(reason));
    });
    return () => controller.abort();
  }, [q, topic, questionId, localQueryError, retry]);
  const unavailableQuestion = status === 'ready' && Boolean(questionId) && !items.some((item) => item.id === questionId);
  return <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 lg:grid-cols-[minmax(0,760px)_424px] lg:gap-16 xl:px-0">
    <section>
      <h1 className="text-3xl font-semibold leading-10">Frequently Asked Questions</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_250px]">
        <SearchBox initial={q} topic={topic}/>
        <label className="sr-only" htmlFor="faq-topic">Choose a topic</label>
        <select id="faq-topic" value={topic} onChange={(event) => { const next = new URLSearchParams(); if (q.trim()) next.set('q', q.trim()); if (event.target.value) next.set('topic', event.target.value); const query = next.toString(); navigate(`/faqs${query ? `?${query}` : ''}`); }} className="h-[72px] rounded-[4px] border border-[#e4e7e9] bg-white px-4 text-sm">
          <option value="">All topics</option>{topicOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      {unavailableQuestion && <div role="status" className="mt-5 rounded-[4px] bg-[#fff8e1] p-4 text-sm text-[#5f6c72]">This answer is not available in the current results. <Link to="/faqs" className="ml-2 font-semibold text-[#fa8232] underline">Clear filters</Link></div>}
      {status === 'loading' && <p role="status" className="mt-8 text-sm text-[#5f6c72]">Loading FAQs…</p>}
      {status === 'error' && <div role="alert" className="mt-8 rounded-[4px] bg-[#fff1ef] p-4 text-sm text-red-800">{error}{validationError ? <Link to="/faqs" className="ml-3 font-semibold underline">View all FAQs</Link> : <button type="button" onClick={() => setRetry((value) => value + 1)} className="ml-3 font-semibold underline">Retry</button>}</div>}
      {status === 'ready' && !items.length && <div className="mt-8 rounded-[4px] bg-[#f2f4f5] p-6"><p className="font-semibold">No answers match these filters.</p><button type="button" onClick={() => navigate('/faqs')} className="mt-3 text-sm font-semibold text-[#fa8232] underline">Clear filters</button></div>}
      <div className="mt-8 space-y-5">
        {items.map((item) => {
          const isOpen = expanded === item.id;
          const panelId = `faq-answer-${item.id}`;
          return <article key={item.id} className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.04)]">
            <h2><button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setExpanded(isOpen ? null : item.id)} className={'flex min-h-16 w-full items-center justify-between px-5 py-4 text-left text-base font-medium '+(isOpen?'bg-[#fa8232] text-white':'bg-white text-[#191c1f]')}><span>{item.question}</span><span className="ml-4 text-2xl" aria-hidden="true">{isOpen?'−':'+'}</span></button></h2>
            {isOpen && <div id={panelId} className="space-y-4 p-6 text-sm leading-6 text-[#5f6c72]">{item.paragraphs.map((paragraph, index) => <p key={`p-${index}`}>{paragraph}</p>)}{item.bullets.length>0&&<ul className="list-disc space-y-2 pl-5">{item.bullets.map((bullet,index)=><li key={`b-${index}`}>{bullet}</li>)}</ul>}{item.links.length>0&&<ul className="space-y-2">{item.links.map((link,index)=><li key={`${link.href}-${index}`}><Link to={link.href} className="font-medium text-[#1b6392] underline">{link.label}</Link></li>)}</ul>}</div>}
          </article>;
        })}
      </div>
    </section>
    <aside id="support" className="h-fit rounded-[4px] bg-[#fbf4ce] p-7">
      <h2 className="text-lg font-semibold">Don’t find your answer, ask for support.</h2>
      <p className="mt-3 text-sm leading-5 text-[#5f6c72]">Support submission is unavailable in this UC-018-only build.</p>
      <fieldset disabled className="mt-6 space-y-3 opacity-65">
        <legend className="sr-only">UC-19 support request form placeholder</legend>
        <label className="sr-only" htmlFor="support-email">Email address</label><input id="support-email" placeholder="Email address" className="h-11 w-full border border-[#f3d85e] bg-white px-4 text-sm" />
        <label className="sr-only" htmlFor="support-subject">Subject</label><input id="support-subject" placeholder="Subject" className="h-11 w-full border border-[#f3d85e] bg-white px-4 text-sm" />
        <label className="sr-only" htmlFor="support-message">Message (Optional)</label><textarea id="support-message" placeholder="Message (Optional)" className="h-24 w-full resize-y border border-[#f3d85e] bg-white px-4 py-3 text-sm" />
        <button type="button" className="mt-2 h-12 rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold text-white">SEND MESSAGE <span aria-hidden="true">→</span></button>
      </fieldset>
    </aside>
  </div>;
}
