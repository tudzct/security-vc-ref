import axios from 'axios';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { type FaqItem, type SupportRequestInput, getFaqs, submitSupportRequest } from '../api/help';

const questionPattern = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/;

type SupportDraft = { email: string; subject: string; message: string };
type SupportField = keyof SupportDraft;
type Feedback = { kind: 'success' | 'error' | 'info'; message: string; reference?: string };

const emptySupportDraft: SupportDraft = { email: '', subject: '', message: '' };

function codePointLength(value: string): number {
  return Array.from(value).length;
}

function normalizeSupportDraft(draft: SupportDraft, submissionId: string): SupportRequestInput {
  const message = draft.message.trim();
  return {
    submissionId,
    email: draft.email.trim().toLowerCase(),
    subject: draft.subject.trim(),
    message: message || null,
  };
}

function validateSupportDraft(draft: SupportDraft): Partial<Record<SupportField, string>> {
  const errors: Partial<Record<SupportField, string>> = {};
  const email = draft.email.trim().toLowerCase();
  const subject = draft.subject.trim();
  const message = draft.message.trim();
  if (email.length === 0 || codePointLength(email) > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (codePointLength(subject) < 3 || codePointLength(subject) > 150) errors.subject = 'Subject must be between 3 and 150 characters.';
  if (codePointLength(message) > 2000) errors.message = 'Message must be 2000 characters or fewer.';
  return errors;
}

function isApiErrorBody(value: unknown): value is { success: false; message?: unknown; errors?: unknown; retryAfterSeconds?: unknown } {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && 'success' in value && value.success === false;
}

function supportError(error: unknown): { uncertain: boolean; message: string; fieldErrors: Partial<Record<SupportField, string>>; retryAfterSeconds: number | null } {
  if (!axios.isAxiosError(error) || !error.response) {
    return { uncertain: true, message: 'We could not confirm receipt. Retry this submission to check.', fieldErrors: {}, retryAfterSeconds: null };
  }
  const body: unknown = error.response.data;
  if (!isApiErrorBody(body) || typeof body.message !== 'string') {
    return { uncertain: true, message: 'We could not confirm receipt. Retry this submission to check.', fieldErrors: {}, retryAfterSeconds: null };
  }
  const fieldErrors: Partial<Record<SupportField, string>> = {};
  if (typeof body.errors === 'object' && body.errors !== null && !Array.isArray(body.errors)) {
    for (const field of ['email', 'subject', 'message'] as const) {
      const value = (body.errors as Record<string, unknown>)[field];
      if (Array.isArray(value) && typeof value[0] === 'string') fieldErrors[field] = value[0];
    }
  }
  const headerValue = error.response.headers['retry-after'];
  const headerSeconds = typeof headerValue === 'string' ? Number.parseInt(headerValue, 10) : Number.NaN;
  const bodySeconds = typeof body.retryAfterSeconds === 'number' ? body.retryAfterSeconds : Number.NaN;
  const retryAfterSeconds = error.response.status === 429 && Number.isInteger(bodySeconds) && bodySeconds > 0
    ? bodySeconds
    : error.response.status === 429 && Number.isInteger(headerSeconds) && headerSeconds > 0 ? headerSeconds : null;
  return { uncertain: false, message: body.message, fieldErrors, retryAfterSeconds };
}

function SupportSlot() {
  const [draft, setDraft] = useState<SupportDraft>(emptySupportDraft);
  const [activeBody, setActiveBody] = useState<SupportRequestInput | null>(null);
  const [pending, setPending] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<SupportField, string>>>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (retryAfterSeconds === null || retryAfterSeconds <= 0) return undefined;
    const timer = window.setInterval(() => setRetryAfterSeconds((current) => current === null || current <= 1 ? null : current - 1), 1000);
    return () => window.clearInterval(timer);
  }, [retryAfterSeconds]);

  function updateDraft(field: SupportField, value: string): void {
    if (uncertain) return;
    setDraft((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    if (activeBody) setActiveBody(null);
    if (feedback?.kind === 'success') setFeedback(null);
  }

  function startDifferentRequest(): void {
    setDraft(emptySupportDraft);
    setActiveBody(null);
    setUncertain(false);
    setFieldErrors({});
    setFeedback(null);
    setRetryAfterSeconds(null);
  }

  async function send(body: SupportRequestInput): Promise<void> {
    setPending(true);
    setFeedback(null);
    setFieldErrors({});
    try {
      const receipt = await submitSupportRequest(body);
      setDraft(emptySupportDraft);
      setActiveBody(null);
      setUncertain(false);
      setRetryAfterSeconds(null);
      setFeedback({ kind: 'success', message: 'Your support request has been recorded.', reference: receipt.reference });
    } catch (error: unknown) {
      const result = supportError(error);
      setFieldErrors(result.fieldErrors);
      setUncertain(result.uncertain);
      setFeedback({ kind: result.uncertain ? 'info' : 'error', message: result.message });
      if (result.retryAfterSeconds !== null) setRetryAfterSeconds(result.retryAfterSeconds);
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (pending || uncertain || (retryAfterSeconds !== null && retryAfterSeconds > 0)) return;
    const errors = validateSupportDraft(draft);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFeedback({ kind: 'error', message: 'Please correct the highlighted fields.' });
      return;
    }
    const submissionId = activeBody?.submissionId ?? crypto.randomUUID();
    const body = activeBody ?? normalizeSupportDraft(draft, submissionId);
    setActiveBody(body);
    void send(body);
  }

  function retry(): void {
    if (!activeBody || pending) return;
    void send(activeBody);
  }

  const disabled = pending || uncertain || (retryAfterSeconds !== null && retryAfterSeconds > 0);
  return <aside className="support-slot" id="support">
    <div className="support-slot-heading"><h2>Don’t find your answer, Ask for support.</h2><p>Send a question about this project. Your request will be recorded.</p></div>
    <form onSubmit={submit} noValidate>
      <div className="support-slot-fields">
        <div className="support-slot-field"><label className="sr-only" htmlFor="support-email">Email address</label><input id="support-email" type="email" value={draft.email} onChange={(event) => updateDraft('email', event.target.value)} placeholder="Email address" disabled={disabled} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'support-email-error' : undefined} />{fieldErrors.email && <span className="support-slot-field-error" id="support-email-error">{fieldErrors.email}</span>}</div>
        <div className="support-slot-field"><label className="sr-only" htmlFor="support-subject">Subject</label><input id="support-subject" value={draft.subject} onChange={(event) => updateDraft('subject', event.target.value)} placeholder="Subject" disabled={disabled} aria-invalid={Boolean(fieldErrors.subject)} aria-describedby={fieldErrors.subject ? 'support-subject-error' : undefined} />{fieldErrors.subject && <span className="support-slot-field-error" id="support-subject-error">{fieldErrors.subject}</span>}</div>
        <div className="support-slot-field"><label className="sr-only" htmlFor="support-message">Message (Optional)</label><textarea id="support-message" value={draft.message} onChange={(event) => updateDraft('message', event.target.value)} placeholder="Message (Optional)" disabled={disabled} aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? 'support-message-error' : undefined} />{fieldErrors.message && <span className="support-slot-field-error" id="support-message-error">{fieldErrors.message}</span>}</div>
      </div>
      <button type="submit" disabled={disabled}>SEND MESSAGE <span aria-hidden="true">→</span></button>
    </form>
    {pending && <p className="support-slot-status" role="status">Submitting your support request…</p>}
    {retryAfterSeconds !== null && retryAfterSeconds > 0 && <p className="support-slot-status" role="status">Try again in {retryAfterSeconds} seconds.</p>}
    {feedback && <div className={`support-slot-feedback support-slot-feedback-${feedback.kind}`} role={feedback.kind === 'success' || feedback.kind === 'error' ? 'alert' : 'status'}><p>{feedback.message}</p>{feedback.reference && <strong>Reference: {feedback.reference}</strong>}{uncertain && <><p>Retry this submission with the same details, or start a different request if you intended to send something else.</p><div className="support-slot-feedback-actions"><button type="button" onClick={retry} disabled={pending}>RETRY SUBMISSION</button><button type="button" onClick={startDifferentRequest}>START A DIFFERENT REQUEST</button></div></>}</div>}
  </aside>;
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
    if (!question || !questionPattern.test(question)) {
      setUnavailableQuestion(false);
      setExpanded(!q && !topic ? items[1]?.id ?? items[0]?.id ?? null : null);
      return;
    }
    const match = items.some((item) => item.id === question);
    setExpanded(match ? question : null); setUnavailableQuestion(!match);
  }, [items, q, question, topic]);

  const hasFilters = Boolean(q || topic);
  const empty = !loading && !error && items.length === 0;
  const clear = () => { setExpanded(null); setSearchParams({}); };
  const title = useMemo(() => topic ? `FAQs about ${topic}` : 'Frequently Asked Questions', [topic]);

  return <main className="faq-page"><div className="breadcrumb-bar"><div className="site-width breadcrumb-content"><span>⌂</span><span>Home</span><span>›</span><span>Pages</span><span>›</span><span aria-current="page">FAQs</span></div></div><section className="faq-layout site-width"><div className="faq-list"><h1>{title}</h1>{q && <p className="filter-summary">Showing results for “{q}”</p>}{loading && <p className="help-muted">Loading FAQs…</p>}{error && <div className="help-inline-alert" role="alert">Help content is temporarily unavailable. Please try again later. <button type="button" onClick={load}>Retry</button></div>}{unavailableQuestion && <div className="unavailable-note">This answer is not available in the current results.</div>}{empty && <div className="empty-state"><strong>No matching answers found.</strong><p>Try clearing the current filters or use the independent support slot.</p>{hasFilters && <button type="button" onClick={clear}>CLEAR FILTERS</button>}</div>} {!loading && !error && items.map((item) => { const isOpen = expanded === item.id; return <article className={`faq-item${isOpen ? ' is-open' : ''}`} key={item.id}><button className="faq-heading" type="button" aria-expanded={isOpen} aria-controls={`answer-${item.id}`} onClick={() => setExpanded(isOpen ? null : item.id)}><span>{item.question}</span><b aria-hidden>{isOpen ? '−' : '+'}</b></button>{isOpen && <div className="faq-answer" id={`answer-${item.id}`}>{item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{item.bullets.length > 0 && <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}{item.links.length > 0 && <div className="faq-links">{item.links.map((link) => <Link key={link.href} to={link.href}>{link.label} →</Link>)}</div>}</div>}</article>; })}</div><SupportSlot /></section></main>;
}
