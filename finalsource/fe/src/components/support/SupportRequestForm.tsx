import { useEffect, useState, type FormEvent } from 'react';
import { submitSupportRequest, type SupportRequestPayload } from '../../api/support';
import { isSupportApiError } from '../../api/support';

type FormStatus = 'idle' | 'submitting' | 'uncertain' | 'rateLimited' | 'success';
type FieldErrors = Record<string, string[]>;

const UNCERTAIN_MESSAGE = 'We could not confirm receipt. Retry this submission to check.';

function codePointLength(value: string): number {
  return Array.from(value).length;
}

export function SupportRequestForm() {
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [feedback, setFeedback] = useState('');
  const [reference, setReference] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const [uncertainPayload, setUncertainPayload] = useState<SupportRequestPayload | null>(null);

  useEffect(() => {
    if (retryAfterSeconds <= 0) return;
    const timer = window.setTimeout(() => setRetryAfterSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [retryAfterSeconds]);

  function clearFieldError(field: string): void {
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function send(payload: SupportRequestPayload): Promise<void> {
    setStatus('submitting');
    setFeedback('');
    setReference('');
    try {
      const result = await submitSupportRequest(payload);
      setStatus('success');
      setFeedback('Your support request has been recorded.');
      setReference(result.request.reference);
      setEmail('');
      setSubject('');
      setMessage('');
      setFieldErrors({});
      setUncertainPayload(null);
      setRetryAfterSeconds(0);
    } catch (error: unknown) {
      if (!isSupportApiError(error)) {
        setStatus('uncertain');
        setUncertainPayload(payload);
        setFeedback(UNCERTAIN_MESSAGE);
        return;
      }
      const { status: responseStatus, data, headers } = error.response;
      const safeMessage = typeof data.message === 'string' ? data.message : 'Unable to complete your request. Please try again later.';
      if (responseStatus === 400) {
        setStatus('idle');
        setFeedback(safeMessage);
        setFieldErrors(data.errors ?? {});
        setUncertainPayload(null);
      } else if (responseStatus === 409) {
        setStatus('idle');
        setFeedback(safeMessage);
        setUncertainPayload(null);
      } else if (responseStatus === 429) {
        const headerValue = headers['retry-after'];
        const headerSeconds = typeof headerValue === 'string' ? Number(headerValue) : 0;
        const bodySeconds = Number(data.retryAfterSeconds ?? 0);
        const seconds = Number.isInteger(bodySeconds) && bodySeconds > 0 ? bodySeconds : headerSeconds;
        setStatus('rateLimited');
        setFeedback(safeMessage);
        setRetryAfterSeconds(Number.isInteger(seconds) && seconds > 0 ? seconds : 0);
        setUncertainPayload(null);
      } else if (responseStatus === 503 || responseStatus === 500) {
        setStatus('idle');
        setFeedback(safeMessage);
        setUncertainPayload(null);
      } else {
        setStatus('uncertain');
        setUncertainPayload(payload);
        setFeedback(UNCERTAIN_MESSAGE);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setReference('');
    if (status === 'uncertain' && uncertainPayload) {
      await send(uncertainPayload);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedSubject = subject.trim();
    const normalizedMessage = message.trim() || null;
    const errors: FieldErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || codePointLength(normalizedEmail) > 254) {
      errors.email = ['Enter a valid email address (maximum 254 characters).'];
    }
    const subjectLength = codePointLength(normalizedSubject);
    if (subjectLength < 3 || subjectLength > 150) errors.subject = ['Subject must contain 3–150 characters.'];
    if (normalizedMessage !== null && codePointLength(normalizedMessage) > 2000) {
      errors.message = ['Message must be 2000 characters or fewer.'];
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFeedback('Please correct the highlighted fields.');
      setStatus('idle');
      return;
    }

    setFieldErrors({});
    await send({
      submissionId: window.crypto.randomUUID(),
      email: normalizedEmail,
      subject: normalizedSubject,
      message: normalizedMessage,
    });
  }

  function startDifferentRequest(): void {
    setEmail('');
    setSubject('');
    setMessage('');
    setFeedback('');
    setReference('');
    setFieldErrors({});
    setUncertainPayload(null);
    setStatus('idle');
  }

  const controlsDisabled = status === 'submitting' || status === 'uncertain';
  const submitDisabled = status === 'submitting' || (status === 'rateLimited' && retryAfterSeconds > 0);

  return (
    <aside id="support" className="h-fit rounded-[4px] bg-[#fbf4ce] p-7">
      <h2 className="text-lg font-semibold">Don’t find your answer, ask for support.</h2>
      <p className="mt-3 text-sm leading-5 text-[#5f6c72]">Send a question about this project. Your request will be recorded.</p>
      <form className="mt-6" onSubmit={(event) => void handleSubmit(event)} noValidate>
        <fieldset disabled={controlsDisabled} className="space-y-3">
          <legend className="sr-only">Submit a support request</legend>
          <label className="sr-only" htmlFor="support-email">Email address</label>
          <input
            id="support-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => { setEmail(event.target.value); clearFieldError('email'); }}
            placeholder="Email address"
            aria-invalid={Boolean(fieldErrors.email?.length)}
            aria-describedby={fieldErrors.email?.length ? 'support-email-error' : undefined}
            className="h-11 w-full border border-[#f3d85e] bg-white px-4 text-sm"
          />
          {fieldErrors.email?.[0] && <p id="support-email-error" className="text-sm text-red-800" role="alert">{fieldErrors.email[0]}</p>}
          <label className="sr-only" htmlFor="support-subject">Subject</label>
          <input
            id="support-subject"
            value={subject}
            onChange={(event) => { setSubject(event.target.value); clearFieldError('subject'); }}
            placeholder="Subject"
            aria-invalid={Boolean(fieldErrors.subject?.length)}
            aria-describedby={fieldErrors.subject?.length ? 'support-subject-error' : undefined}
            className="h-11 w-full border border-[#f3d85e] bg-white px-4 text-sm"
          />
          {fieldErrors.subject?.[0] && <p id="support-subject-error" className="text-sm text-red-800" role="alert">{fieldErrors.subject[0]}</p>}
          <label className="sr-only" htmlFor="support-message">Message (Optional)</label>
          <textarea
            id="support-message"
            value={message}
            onChange={(event) => { setMessage(event.target.value); clearFieldError('message'); }}
            placeholder="Message (Optional)"
            aria-invalid={Boolean(fieldErrors.message?.length)}
            aria-describedby={fieldErrors.message?.length ? 'support-message-error' : undefined}
            className="h-24 w-full resize-y border border-[#f3d85e] bg-white px-4 py-3 text-sm"
          />
          {fieldErrors.message?.[0] && <p id="support-message-error" className="text-sm text-red-800" role="alert">{fieldErrors.message[0]}</p>}
        </fieldset>
        <button
          type="submit"
          disabled={submitDisabled}
          className="mt-5 h-12 rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'submitting' ? 'SENDING…' : status === 'uncertain' ? 'RETRY SUBMISSION' : status === 'rateLimited' && retryAfterSeconds > 0 ? 'TRY AGAIN IN ' + retryAfterSeconds + 'S' : 'SEND MESSAGE'}
          <span aria-hidden="true"> →</span>
        </button>
        {feedback && <p className="mt-4 text-sm leading-5 text-[#475156]" role={status === 'success' ? 'status' : 'alert'}>{feedback}</p>}
        {reference && <p className="mt-2 font-semibold text-[#191c1f]" aria-live="polite">Reference: {reference}</p>}
        {status === 'uncertain' && (
          <div className="mt-3">
            <p className="text-sm text-[#475156]">Starting another request may create a duplicate if the first one succeeded.</p>
            <button type="button" onClick={startDifferentRequest} className="mt-2 text-sm font-semibold text-[#1b6392] underline">Start a different request</button>
          </div>
        )}
      </form>
    </aside>
  );
}
