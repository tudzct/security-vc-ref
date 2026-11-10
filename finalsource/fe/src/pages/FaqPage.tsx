import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getFaqs, isHelpTopicId, isQuestionId, toHelpError, unicodeLength, type FaqAnswer, type HelpTopicId } from '../api/help';
import { SupportFormSlot } from '../components/help/SupportFormSlot';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';

type FaqState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly items: readonly FaqAnswer[] }
  | { readonly status: 'error'; readonly message: string; readonly code: string };

export function FaqPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryKey = searchParams.toString();
  const qParam = searchParams.get('q')?.trim() ?? '';
  const topicParam = searchParams.get('topic') ?? '';
  const questionParam = searchParams.get('question') ?? '';
  const [draft, setDraft] = useState(qParam);
  const [state, setState] = useState<FaqState>({ status: 'loading' });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const generation = useRef(0);

  const validationMessage = useMemo(() => {
    if (qParam && unicodeLength(qParam) > 100) return 'Please correct the highlighted fields.';
    if (topicParam && !isHelpTopicId(topicParam)) return 'Please correct the highlighted fields.';
    return '';
  }, [qParam, topicParam]);
  const questionInvalid = Boolean(questionParam) && !isQuestionId(questionParam);

  const load = useCallback(() => {
    if (validationMessage) {
      setState({ status: 'error', message: validationMessage, code: 'VALIDATION_ERROR' });
      return () => undefined;
    }
    const current = ++generation.current;
    const controller = new AbortController();
    setState({ status: 'loading' });
    const query: { q?: string; topic?: HelpTopicId } = {};
    if (qParam) query.q = qParam;
    if (topicParam && isHelpTopicId(topicParam)) query.topic = topicParam;
    getFaqs(query, controller.signal)
      .then((response) => {
        if (generation.current !== current) return;
        setState({ status: 'ready', items: response.data.items });
        if (questionParam && isQuestionId(questionParam) && response.data.items.some((item) => item.id === questionParam)) setExpandedId(questionParam);
        else setExpandedId(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || generation.current !== current) return;
        const safe = toHelpError(error);
        setState({ status: 'error', message: safe.message, code: safe.code });
      });
    return () => controller.abort();
  }, [qParam, questionParam, topicParam, validationMessage]);

  useEffect(() => {
    setDraft(qParam);
    return load();
  }, [load, qParam, queryKey]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = draft.trim();
    if (unicodeLength(next) > 100) {
      setState({ status: 'error', message: 'Please correct the highlighted fields.', code: 'VALIDATION_ERROR' });
      return;
    }
    const params = new URLSearchParams();
    if (next) params.set('q', next);
    if (topicParam && isHelpTopicId(topicParam)) params.set('topic', topicParam);
    setSearchParams(params);
  };

  const questionMissing = Boolean(questionParam) && !questionInvalid && state.status === 'ready' && !state.items.some((item) => item.id === questionParam);

  return (
    <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'Pages', 'FAQs']} mainClassName="faq-main">
      <div className="faq-shell">
        <section className="faq-content">
          <h1>Frequently Asked Questions</h1>
          <form className="faq-filter" onSubmit={submit}>
            <label htmlFor="faq-search">Search published answers</label>
            <div><input id="faq-search" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Search questions and answers" maxLength={200} /><button type="submit" disabled={state.status === 'loading'}>SEARCH</button></div>
            <small>Do not enter passwords, payment details, or other sensitive information.</small>
          </form>
          {(qParam || topicParam || questionParam) && <Link className="faq-clear" to="/faqs">Clear filters</Link>}
          {questionInvalid && <div className="faq-feedback" role="alert">This question link is invalid. <Link to="/faqs">View all FAQs.</Link></div>}
          {questionMissing && <div className="faq-feedback" role="status">This answer is not available in the current results.</div>}
          {state.status === 'loading' && <p className="faq-loading" role="status">Loading FAQs…</p>}
          {state.status === 'error' && <div className="faq-error" role="alert"><p>{state.message}</p><button type="button" onClick={load}>RETRY</button><Link to="/faqs">View all FAQs</Link></div>}
          {state.status === 'ready' && state.items.length === 0 && <div className="faq-empty"><h2>No matching answers</h2><p>Clear the filters to search again or use the support form location.</p><Link to="/faqs">CLEAR FILTERS</Link></div>}
          {state.status === 'ready' && state.items.length > 0 && <div className="faq-list">{state.items.map((item) => {
            const expanded = item.id === expandedId;
            const panelId = `faq-panel-${item.id}`;
            return <article key={item.id} className={expanded ? 'expanded' : ''}><h2><button type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpandedId(expanded ? null : item.id)}><span>{item.question}</span><span aria-hidden="true">{expanded ? '−' : '+'}</span></button></h2><div id={panelId} hidden={!expanded}>{item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{item.bullets.length > 0 && <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}{item.links.length > 0 && <div className="faq-links">{item.links.map((link) => <Link key={link.href} to={link.href}>{link.label} <span aria-hidden="true">→</span></Link>)}</div>}</div></article>;
          })}</div>}
        </section>
        <SupportFormSlot />
      </div>
    </CliconAuthLayout>
  );
}
