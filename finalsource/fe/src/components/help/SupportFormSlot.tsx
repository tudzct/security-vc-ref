import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { submitSupportRequest, toSupportError, type SupportReceipt, type SupportRequestPayload } from '../../api/support';

interface Draft {
  readonly email: string;
  readonly subject: string;
  readonly message: string;
}

type Feedback =
  | { readonly kind: 'idle' }
  | { readonly kind: 'success'; readonly receipt: SupportReceipt }
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'uncertain'; readonly message: string }
  | { readonly kind: 'rate_limited'; readonly message: string; readonly retryAt: number };

const emptyDraft: Draft = { email: '', subject: '', message: '' };

export function SupportFormSlot() {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [fieldErrors, setFieldErrors] = useState<Readonly<Record<string, readonly string[]>>>({});
  const [activePayload, setActivePayload] = useState<SupportRequestPayload | null>(null);
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'idle' });
  const [pending, setPending] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (feedback.kind !== 'rate_limited') return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [feedback.kind]);

  const retrySeconds = feedback.kind === 'rate_limited' ? Math.max(0, Math.ceil((feedback.retryAt - now) / 1000)) : 0;
  const editingLocked = pending || feedback.kind === 'uncertain';
  const submitDisabled = pending || feedback.kind === 'uncertain' || retrySeconds > 0;
  const canRetry = activePayload !== null && !pending && (feedback.kind === 'uncertain' || (feedback.kind === 'rate_limited' && retrySeconds === 0));

  const describedBy = useMemo(() => {
    const ids = ['support-help'];
    if (feedback.kind !== 'idle') ids.push('support-feedback');
    return ids.join(' ');
  }, [feedback.kind]);

  const updateDraft = (field: keyof Draft, value: string) => {
    if (editingLocked) return;
    setDraft((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setActivePayload(null);
    if (feedback.kind !== 'idle') setFeedback({ kind: 'idle' });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = normalizeDraft(draft);
    const errors = validateDraft(normalized);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFeedback({ kind: 'error', message: 'Please correct the highlighted fields.' });
      return;
    }
    const payload: SupportRequestPayload = { submissionId: crypto.randomUUID(), ...normalized };
    setActivePayload(payload);
    void send(payload);
  };

  const send = async (payload: SupportRequestPayload) => {
    setPending(true);
    setFieldErrors({});
    try {
      const result = await submitSupportRequest(payload);
      setDraft(emptyDraft);
      setActivePayload(null);
      setFeedback({ kind: 'success', receipt: result.data.request });
    } catch (error: unknown) {
      const safe = toSupportError(error);
      setFieldErrors(safe.fieldErrors);
      if (safe.outcome === 'uncertain') {
        setFeedback({ kind: 'uncertain', message: safe.message });
      } else if (safe.statusCode === 429 && safe.retryAfterSeconds) {
        const currentTime = Date.now();
        setNow(currentTime);
        setFeedback({ kind: 'rate_limited', message: safe.message, retryAt: currentTime + safe.retryAfterSeconds * 1000 });
      } else {
        setActivePayload(null);
        setFeedback({ kind: 'error', message: safe.message });
      }
    } finally {
      setPending(false);
    }
  };

  const startDifferentRequest = () => {
    setActivePayload(null);
    setFieldErrors({});
    setFeedback({ kind: 'idle' });
  };

  return (
    <aside className="faq-support" id="support" aria-labelledby="faq-support-title">
      <h2 id="faq-support-title">Don’t find your answer? Ask for support.</h2>
      <p id="support-help">Send a question about this project. Your request will be recorded.</p>
      <form onSubmit={submit} noValidate aria-describedby={describedBy}>
        <label><span className="sr-only">Email address</span><input type="email" value={draft.email} onChange={(event) => updateDraft('email', event.target.value)} placeholder="Email address" autoComplete="email" maxLength={254} disabled={editingLocked} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'support-email-error' : undefined} /></label>
        {fieldErrors.email && <small id="support-email-error" className="support-field-error">{fieldErrors.email.join(' ')}</small>}
        <label><span className="sr-only">Subject</span><input type="text" value={draft.subject} onChange={(event) => updateDraft('subject', event.target.value)} placeholder="Subject" maxLength={300} disabled={editingLocked} aria-invalid={Boolean(fieldErrors.subject)} aria-describedby={fieldErrors.subject ? 'support-subject-error' : undefined} /></label>
        {fieldErrors.subject && <small id="support-subject-error" className="support-field-error">{fieldErrors.subject.join(' ')}</small>}
        <label><span className="sr-only">Message (Optional)</span><textarea value={draft.message} onChange={(event) => updateDraft('message', event.target.value)} placeholder="Message (Optional)" maxLength={4000} disabled={editingLocked} aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? 'support-message-error' : undefined} /></label>
        {fieldErrors.message && <small id="support-message-error" className="support-field-error">{fieldErrors.message.join(' ')}</small>}

        {feedback.kind !== 'idle' && <div id="support-feedback" className={`support-feedback ${feedback.kind}`} role={feedback.kind === 'success' ? 'status' : 'alert'}>
          {feedback.kind === 'success' ? <><strong>Your support request has been recorded.</strong><span>Reference: <b>{feedback.receipt.reference}</b></span></> : <span>{feedback.message}</span>}
          {feedback.kind === 'rate_limited' && retrySeconds > 0 && <span>Try again in {retrySeconds} second{retrySeconds === 1 ? '' : 's'}.</span>}
          {feedback.kind === 'uncertain' && <span>Starting another request may create a duplicate if the first request succeeded.</span>}
        </div>}

        <div className="support-actions">
          <button type="submit" disabled={submitDisabled}>{pending ? 'SENDING…' : 'SEND MESSAGE'} <span aria-hidden="true">→</span></button>
          {canRetry && <button className="support-secondary" type="button" onClick={() => activePayload && void send(activePayload)}>RETRY THIS SUBMISSION</button>}
          {feedback.kind === 'uncertain' && <button className="support-link" type="button" onClick={startDifferentRequest}>START A DIFFERENT REQUEST</button>}
        </div>
      </form>
    </aside>
  );
}

function normalizeDraft(draft: Draft): Omit<SupportRequestPayload, 'submissionId'> {
  const message = draft.message.trim();
  return {
    email: draft.email.trim().toLowerCase(),
    subject: draft.subject.trim(),
    message: message.length === 0 ? null : message,
  };
}

function validateDraft(draft: Omit<SupportRequestPayload, 'submissionId'>): Record<string, readonly string[]> {
  const errors: Record<string, readonly string[]> = {};
  if (draft.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) errors.email = ['Enter a valid email address.'];
  const subjectLength = Array.from(draft.subject).length;
  if (subjectLength < 3 || subjectLength > 150) errors.subject = ['Subject must contain between 3 and 150 characters.'];
  if (draft.message !== null) {
    const messageLength = Array.from(draft.message).length;
    if (messageLength < 1 || messageLength > 2000) errors.message = ['Message must contain at most 2000 characters.'];
  }
  return errors;
}
