import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaqItem, getFaqs } from '../api/help';

const questionPattern = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;

function SupportSlot() {
  return <aside className="support-slot" id="support"><h2>Don’t find your answer, Ask for support.</h2><p>The support request form is reserved for the next supported workflow. It is shown here as a disabled integration slot.</p><input disabled placeholder="Email address" /><input disabled placeholder="Subject" /><textarea disabled placeholder="Message (Optional)" /><button disabled type="button">SEND MESSAGE　→</button><small>Support submission is not part of UC-018.</small></aside>;
}

export function FaqPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') ?? '').trim();
  const topic = searchParams.get('topic') ?? '';
  const question = searchParams.get('question') ?? '';
  const [items, setItems] = useState<FaqItem[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [unavailableQuestion, setUnavailableQuestion] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requestSequence = useRef(0);
  const requestKey = `${q}\u0000${topic}`;

  const load = () => {
    setLoading(true); setError(false); const controller = new AbortController(); const sequence = ++requestSequence.current;
    getFaqs({ q: q || undefined, topic: topic || undefined }, controller.signal).then((result) => { if (sequence === requestSequence.current) setItems(result); }).catch((reason: unknown) => { if (sequence === requestSequence.current && !(reason instanceof DOMException && reason.name === 'AbortError')) setError(true); }).finally(() => { if (sequence === requestSequence.current) setLoading(false); });
    return () => controller.abort();
  };
  useEffect(load, [requestKey]);
  useEffect(() => {
    if (!question || !questionPattern.test(question)) { setUnavailableQuestion(false); setExpanded(null); return; }
    const match = items.some((item) => item.id === question);
    setExpanded(match ? question : null); setUnavailableQuestion(!match);
  }, [items, question]);

  const hasFilters = Boolean(q || topic);
  const empty = !loading && !error && items.length === 0;
  const clear = () => { setExpanded(null); setSearchParams({}); };
  const title = useMemo(() => topic ? `FAQs about ${topic}` : 'Frequently Asked Questions', [topic]);

  return <main className="faq-page"><div className="breadcrumb-bar"><div className="site-width breadcrumb-content"><span>⌂</span><span>Home</span><span>›</span><span>Pages</span><span>›</span><span aria-current="page">FAQs</span></div></div><section className="faq-layout site-width"><div className="faq-list"><h1>{title}</h1>{q && <p className="filter-summary">Showing results for “{q}”</p>}{loading && <p className="help-muted">Loading FAQs…</p>}{error && <div className="help-inline-alert" role="alert">Help content is temporarily unavailable. Please try again later. <button type="button" onClick={load}>Retry</button></div>}{unavailableQuestion && <div className="unavailable-note">This answer is not available in the current results.</div>}{empty && <div className="empty-state"><strong>No matching answers found.</strong><p>Try clearing the current filters or use the independent support slot.</p>{hasFilters && <button type="button" onClick={clear}>CLEAR FILTERS</button>}</div>} {!loading && !error && items.map((item) => { const isOpen = expanded === item.id; return <article className={`faq-item${isOpen ? ' is-open' : ''}`} key={item.id}><button className="faq-heading" type="button" aria-expanded={isOpen} aria-controls={`answer-${item.id}`} onClick={() => setExpanded(isOpen ? null : item.id)}><span>{item.question}</span><b aria-hidden>{isOpen ? '−' : '+'}</b></button>{isOpen && <div className="faq-answer" id={`answer-${item.id}`}>{item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{item.bullets.length > 0 && <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}{item.links.length > 0 && <div className="faq-links">{item.links.map((link) => <Link key={link.href} to={link.href}>{link.label} →</Link>)}</div>}</div>}</article>; })}</div><SupportSlot /></section></main>;
}
