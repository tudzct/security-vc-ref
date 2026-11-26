import { FormEvent, ReactNode, useEffect, useState } from 'react';
import {
  readSupportRequestFailure,
  submitSupportRequest,
  SupportRequestInput,
  SupportRequestReceipt,
} from '../../api/help';

type FormPhase = 'idle' | 'pending' | 'uncertain' | 'conflict' | 'rate-limited' | 'confirmed';
type FieldErrors = Record<string, string[]>;

interface FormValues {
  email: string;
  subject: string;
  message: string;
}

const emptyValues: FormValues = { email: '', subject: '', message: '' };

function validate(values: FormValues): { payload?: Omit<SupportRequestInput, 'submissionId'>; errors: FieldErrors } {
  const email = values.email.trim().toLocaleLowerCase('en-US');
  const subject = values.subject.trim();
  const message = values.message.trim() || null;
  const errors: FieldErrors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || Array.from(email).length > 254) errors.email = ['Enter a valid email address of 254 characters or fewer.'];
  const subjectLength = Array.from(subject).length;
  if (subjectLength < 3 || subjectLength > 150) errors.subject = ['Subject must contain between 3 and 150 characters.'];
  if (message !== null && Array.from(message).length > 2000) errors.message = ['Message must contain 2000 characters or fewer.'];
  return Object.keys(errors).length > 0 ? { errors } : { payload: { email, subject, message }, errors };
}

export function SupportSlot() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [phase, setPhase] = useState<FormPhase>('idle');
  const [feedback, setFeedback] = useState('');
  const [frozen, setFrozen] = useState<SupportRequestInput | null>(null);
  const [receipt, setReceipt] = useState<SupportRequestReceipt | null>(null);
  const [retryAfter, setRetryAfter] = useState(0);

  useEffect(() => {
    if (phase !== 'rate-limited' || retryAfter <= 0) return;
    const timer = window.setInterval(() => setRetryAfter((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase, retryAfter]);

  useEffect(() => {
    if (phase === 'rate-limited' && retryAfter === 0) setPhase('idle');
  }, [phase, retryAfter]);

  const send = async (payload: SupportRequestInput) => {
    setPhase('pending');
    setFeedback('Recording your support request…');
    setFieldErrors({});
    try {
      const result = await submitSupportRequest(payload);
      setReceipt(result);
      setFrozen(null);
      setValues(emptyValues);
      setFeedback('Your support request has been recorded.');
      setPhase('confirmed');
    } catch (error: unknown) {
      const failure = readSupportRequestFailure(error);
      setFeedback(failure.message);
      if (failure.kind === 'validation') {
        setFieldErrors(failure.errors);
        setFrozen(null);
        setPhase('idle');
      } else if (failure.kind === 'rate-limit') {
        setRetryAfter(failure.retryAfterSeconds);
        setFrozen(null);
        setPhase('rate-limited');
      } else if (failure.kind === 'definite') {
        setFrozen(null);
        setPhase('idle');
      } else {
        setPhase(failure.kind);
      }
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const checked = validate(values);
    if (!checked.payload) {
      setFieldErrors(checked.errors);
      setFeedback('Please correct the highlighted fields.');
      return;
    }
    const payload: SupportRequestInput = { submissionId: crypto.randomUUID(), ...checked.payload };
    setFrozen(payload);
    void send(payload);
  };

  const startDifferentRequest = () => {
    setFrozen(null);
    setReceipt(null);
    setFieldErrors({});
    setPhase('idle');
    setFeedback('Starting a different request may create a duplicate if the previous request was recorded.');
  };

  const locked = phase === 'pending' || phase === 'uncertain' || phase === 'conflict' || phase === 'confirmed' || (phase === 'rate-limited' && retryAfter > 0);
  const fieldError = (name: keyof FormValues) => fieldErrors[name]?.[0];

  return <aside id="support" className="scroll-mt-8 rounded border border-[#f7e99d] bg-[#fff9df] p-8 font-public-sans lg:p-10" aria-labelledby="support-title">
    <p className="mb-3 inline-block rounded-sm bg-[#ebc80c] px-3 py-1 text-sm font-semibold text-[#191c1f]">CONTACT US</p>
    <h2 id="support-title" className="text-2xl font-semibold text-[#191c1f]">Don&apos;t find your answer, Ask for support.</h2>
    <p className="mt-3 text-sm leading-6 text-[#5f6c72]">Send a question about this project. Your request will be recorded.</p>
    <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
      <SupportField id="support-email" label="Email address" error={fieldError('email')}>
        <input aria-describedby={fieldError('email') ? 'support-email-error' : undefined} aria-invalid={Boolean(fieldError('email'))} className="mt-2 h-11 w-full rounded-sm border border-[#e4e7e9] bg-white px-3 outline-none focus:border-[#fa8232] focus:ring-2 focus:ring-[#fa8232]/25 disabled:bg-[#f2f4f5]" disabled={locked} id="support-email" type="email" autoComplete="email" value={values.email} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} />
      </SupportField>
      <SupportField id="support-subject" label="Subject" error={fieldError('subject')}>
        <input aria-describedby={fieldError('subject') ? 'support-subject-error' : undefined} aria-invalid={Boolean(fieldError('subject'))} className="mt-2 h-11 w-full rounded-sm border border-[#e4e7e9] bg-white px-3 outline-none focus:border-[#fa8232] focus:ring-2 focus:ring-[#fa8232]/25 disabled:bg-[#f2f4f5]" disabled={locked} id="support-subject" value={values.subject} onChange={(event) => setValues((current) => ({ ...current, subject: event.target.value }))} />
      </SupportField>
      <SupportField id="support-message" label="Message (Optional)" error={fieldError('message')}>
        <textarea aria-describedby={fieldError('message') ? 'support-message-error' : undefined} aria-invalid={Boolean(fieldError('message'))} className="mt-2 min-h-28 w-full rounded-sm border border-[#e4e7e9] bg-white p-3 outline-none focus:border-[#fa8232] focus:ring-2 focus:ring-[#fa8232]/25 disabled:bg-[#f2f4f5]" disabled={locked} id="support-message" value={values.message} onChange={(event) => setValues((current) => ({ ...current, message: event.target.value }))} />
      </SupportField>
      <button className="inline-flex items-center gap-2 rounded-sm bg-[#fa8232] px-6 py-3 font-bold text-white outline-none focus:ring-2 focus:ring-[#191c1f] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60" disabled={locked} type="submit">
        {phase === 'pending' ? 'SENDING…' : 'SEND MESSAGE'} <span aria-hidden>→</span>
      </button>
    </form>
    {feedback && <div className={`mt-5 rounded border p-4 text-sm ${phase === 'confirmed' ? 'border-green-200 bg-green-50 text-green-900' : phase === 'pending' ? 'border-[#f7e99d] bg-white text-[#5f6c72]' : 'border-red-200 bg-red-50 text-red-900'}`} role={phase === 'pending' || phase === 'confirmed' ? 'status' : 'alert'} aria-live="polite">
      <p className="font-medium">{feedback}</p>
      {phase === 'confirmed' && receipt && <p className="mt-2">Reference: <strong>{receipt.reference}</strong></p>}
      {phase === 'rate-limited' && retryAfter > 0 && <p className="mt-2">Try again in {retryAfter} second{retryAfter === 1 ? '' : 's'}.</p>}
      {phase === 'uncertain' && frozen && <button className="mt-3 rounded-sm bg-[#fa8232] px-4 py-2 font-bold text-white" type="button" onClick={() => void send(frozen)}>Retry this submission</button>}
      {(phase === 'uncertain' || phase === 'conflict') && <button className="ml-0 mt-3 block font-semibold text-[#191c1f] underline sm:ml-4 sm:inline-block" type="button" onClick={startDifferentRequest}>Start a different request</button>}
      {phase === 'confirmed' && <button className="mt-3 block font-semibold text-[#191c1f] underline" type="button" onClick={() => { setReceipt(null); setFeedback(''); setPhase('idle'); }}>Start a new request</button>}
    </div>}
  </aside>;
}

function SupportField({ id, label, error, children }: { readonly id: string; readonly label: string; readonly error?: string; readonly children: ReactNode }) {
  return <div>
    <label className="block text-sm font-medium text-[#191c1f]" htmlFor={id}>{label}</label>
    {children}
    {error && <p className="mt-1 text-sm text-red-700" id={`${id}-error`}>{error}</p>}
  </div>;
}
