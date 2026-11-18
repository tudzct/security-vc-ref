import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaqItem, getFaqs, HelpTopicId, readHelpError } from '../api/help';
import { HelpBreadcrumb } from '../components/help/HelpBreadcrumb';
import { SupportSlot } from '../components/help/SupportSlot';

const topicIds = new Set<HelpTopicId>(['orders', 'account', 'shopping', 'delivery', 'payments']);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface ParsedFilters { q?: string; topic?: HelpTopicId; question?: string; invalid: boolean }

function parseFilters(search: string): ParsedFilters {
  const params = new URLSearchParams(search);
  const allowed = new Set(['q', 'topic', 'question']);
  if ([...params.keys()].some((key) => !allowed.has(key))) return { invalid: true };
  if ([...allowed].some((key) => params.getAll(key).length > 1)) return { invalid: true };
  const rawQ = params.get('q');
  const q = rawQ?.trim() || undefined;
  const rawTopic = params.get('topic');
  const topic = rawTopic || undefined;
  const rawQuestion = params.get('question');
  const question = rawQuestion || undefined;
  const invalid = Boolean(
    (q && Array.from(q).length > 100)
    || (topic && !topicIds.has(topic as HelpTopicId))
    || (question && (question.length > 80 || !slugPattern.test(question))),
  );
  return { q, topic: topic as HelpTopicId | undefined, question, invalid };
}

export function FaqPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const filters = useMemo(() => parseFilters(location.search), [location.search]);
  const [items, setItems] = useState<FaqItem[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(!filters.invalid);
  const [failure, setFailure] = useState('');
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    if (filters.invalid) { setLoading(false); setItems([]); setExpanded(null); return; }
    const controller = new AbortController();
    setLoading(true); setFailure('');
    getFaqs({ q: filters.q, topic: filters.topic }, controller.signal).then((data) => {
      if (controller.signal.aborted) return;
      setItems(data.items);
      setExpanded(filters.question && data.items.some((item) => item.id === filters.question) ? filters.question : null);
    }).catch((error) => {
      if (controller.signal.aborted) return;
      const result = readHelpError(error); if (result.message) setFailure(result.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters.invalid, filters.q, filters.question, filters.topic, requestVersion]);

  const missingQuestion = Boolean(filters.question && !loading && !failure && !items.some((item) => item.id === filters.question));
  const clear = () => navigate('/faqs');
  return <main className="font-public-sans text-[#191c1f]">
    <HelpBreadcrumb current="FAQs" />
    <section className="mx-auto max-w-[1320px] px-4 py-16 xl:px-0"><div className="mb-10"><p className="text-sm font-semibold uppercase tracking-wide text-[#fa8232]">Help center</p><h1 className="mt-2 text-4xl font-semibold">Frequently Asked Questions</h1><p className="mt-3 max-w-2xl leading-7 text-[#5f6c72]">Browse accurate answers about the shopping and account features available in Clicon.</p></div>
      {filters.invalid?<ValidationState />:<div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_424px]">
        <div>
          {(filters.q||filters.topic)&&<div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded bg-[#f2f4f5] px-5 py-4"><p className="text-sm text-[#5f6c72]">Showing filtered help answers{filters.q?` for “${filters.q}”`:''}{filters.topic?` in ${filters.topic}`:''}.</p><button className="font-semibold text-[#fa8232] hover:underline" onClick={clear}>Clear filters</button></div>}
          {missingQuestion&&<div className="mb-5 rounded border border-[#f7e99d] bg-[#fff9df] p-4" role="status">This answer is not available in the current results.</div>}
          {loading?<div className="rounded border border-[#e4e7e9] p-8 text-center text-[#5f6c72]" role="status">Loading frequently asked questions…</div>:failure?<ErrorState message={failure} retry={()=>setRequestVersion((value)=>value+1)}/>:items.length===0?<NoMatches clear={clear}/>:<div className="space-y-4">{items.map((item)=><FaqRow item={item} key={item.id} expanded={expanded===item.id} onToggle={()=>setExpanded((current)=>current===item.id?null:item.id)}/>)}</div>}
        </div>
        <SupportSlot />
      </div>}
    </section>
  </main>;
}

function FaqRow({ item, expanded, onToggle }: { readonly item: FaqItem; readonly expanded: boolean; readonly onToggle: () => void }) {
  const generated = useId().replace(/:/g, '');
  const buttonId = `faq-button-${generated}`;
  const panelId = `faq-panel-${generated}`;
  return <article className={`overflow-hidden rounded border ${expanded?'border-[#fa8232]':'border-[#e4e7e9]'}`}>
    <h2><button id={buttonId} aria-controls={panelId} aria-expanded={expanded} onClick={onToggle} className={`flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium ${expanded?'bg-[#fa8232] text-white':'bg-white hover:bg-[#f8f9fa]'}`}><span>{item.question}</span><span aria-hidden className="text-2xl font-light">{expanded?'−':'+'}</span></button></h2>
    {expanded&&<div id={panelId} role="region" aria-labelledby={buttonId} className="space-y-4 px-6 py-6 leading-7 text-[#5f6c72]">{item.paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}{item.bullets.length>0&&<ul className="list-disc space-y-2 pl-5">{item.bullets.map((bullet,index)=><li key={index}>{bullet}</li>)}</ul>}{item.links.length>0&&<div className="flex flex-wrap gap-4">{item.links.map((link)=><Link className="font-semibold text-[#2da5f3] hover:underline" key={`${link.href}-${link.label}`} to={link.href}>{link.label} →</Link>)}</div>}</div>}
  </article>;
}

function ValidationState() {
  return <div className="rounded border border-red-200 bg-red-50 p-6" role="alert"><h2 className="font-semibold text-red-900">Please correct the highlighted fields.</h2><p className="mt-2 text-sm text-red-800">The FAQ link contains an unsupported or malformed filter.</p><Link className="mt-4 inline-block font-semibold text-[#fa8232] hover:underline" to="/faqs">View all FAQs</Link></div>;
}

function ErrorState({ message, retry }: { readonly message: string; readonly retry: () => void }) {
  return <div className="rounded border border-red-200 bg-red-50 p-6 text-center" role="alert"><p>{message}</p><button className="mt-4 rounded-sm bg-[#fa8232] px-6 py-2 font-bold text-white" onClick={retry}>Retry</button></div>;
}

function NoMatches({ clear }: { readonly clear: () => void }) {
  return <div className="rounded border border-[#e4e7e9] p-8 text-center"><h2 className="text-xl font-semibold">No help answers match these filters.</h2><p className="mt-2 text-[#5f6c72]">Try another keyword or view all published answers.</p><button className="mt-5 rounded-sm bg-[#fa8232] px-6 py-2 font-bold text-white" onClick={clear}>Clear filters</button></div>;
}
