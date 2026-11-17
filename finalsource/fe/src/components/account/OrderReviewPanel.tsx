import axios from 'axios';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { asOrderReviewError, fetchOrderReview, submitOrderReview, type OrderReview, type OrderReviewState, type ReviewFieldErrors } from '../../api/orderReview';
import { useAuthStore } from '../../store/authStore';

interface Props { readonly orderId: string; readonly account: boolean }

export function OrderReviewPanel({ orderId, account }: Props) {
  const navigate = useNavigate();
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [state, setState] = useState<OrderReviewState>();
  const [loading, setLoading] = useState(account);
  const [loadError, setLoadError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [fields, setFields] = useState<ReviewFieldErrors>({});
  const [submissionUncertain, setSubmissionUncertain] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const onOrderUnavailable = useCallback(() => window.dispatchEvent(new Event('order-review-unavailable')), []);

  const signOut = useCallback(() => { clearSession(); navigate('/sign-in', { replace: true }); }, [clearSession, navigate]);
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!account) return;
    setLoading(true); setLoadError(undefined);
    try { setState(await fetchOrderReview(orderId, signal)); setSubmissionUncertain(false); }
    catch (caught: unknown) { if (axios.isCancel(caught)) return; const error = asOrderReviewError(caught); if (error.kind === 'unauthenticated') return signOut(); if (error.kind === 'not-found') return onOrderUnavailable(); setLoadError(error.message); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [account, onOrderUnavailable, orderId, signOut]);

  useEffect(() => {
    setState(undefined); setLoadError(undefined); setNotice(undefined); setOpen(false); setPending(false); setRating(null); setFeedback(''); setFields({}); setSubmissionUncertain(false);
    if (!account) { setLoading(false); return; }
    const controller = new AbortController(); void load(controller.signal); return () => controller.abort();
  }, [account, load, orderId, userId]);

  const close = useCallback(() => { if (pending) return; setOpen(false); setRating(null); setFeedback(''); setFields({}); requestAnimationFrame(() => opener.current?.focus()); }, [pending]);
  const reconcile = useCallback(async () => {
    try {
      const next = await fetchOrderReview(orderId); setState(next); setLoadError(undefined); setSubmissionUncertain(false);
      if (next.review) setOpen(true);
      else if (next.canSubmit) setNotice('No saved review was found. You can retry when ready.');
    }
    catch (caught: unknown) { const error = asOrderReviewError(caught); if (error.kind === 'unauthenticated') return signOut(); setLoadError('Unable to confirm the review. Retry loading the saved review before submitting again.'); }
  }, [orderId, signOut]);

  async function submit(): Promise<void> {
    const selectedRating = rating; const trimmed = feedback.trim(); const nextFields: ReviewFieldErrors = {};
    if (selectedRating === null) nextFields.rating = ['Select a rating from 1 to 5.'];
    if (Array.from(trimmed).length < 1 || Array.from(trimmed).length > 2000) nextFields.feedback = ['Feedback must contain between 1 and 2000 characters.'];
    if (selectedRating === null || nextFields.feedback) { setFields(nextFields); return; }
    setPending(true); setFields({}); setLoadError(undefined);
    try {
      const review = await submitOrderReview(orderId, { rating: selectedRating, feedback: trimmed });
      setState({ canSubmit: false, reason: 'ALREADY_REVIEWED', review }); setNotice('Review submitted.'); setOpen(false); setRating(null); setFeedback(''); requestAnimationFrame(() => opener.current?.focus());
    } catch (caught: unknown) {
      const error = asOrderReviewError(caught);
      if (error.kind === 'unauthenticated') return signOut();
      if (error.kind === 'not-found') { setOpen(false); onOrderUnavailable(); return; }
      if (error.kind === 'validation') { setFields(error.fields ?? {}); setLoadError(error.message); }
      else if (error.kind === 'not-delivered') { setState({ canSubmit: false, reason: 'NOT_DELIVERED', review: null }); setLoadError(error.message); setOpen(false); }
      else if (error.kind === 'already-reviewed' || error.kind === 'network' || error.kind === 'shape' || error.kind === 'unavailable') { setSubmissionUncertain(true); setOpen(false); await reconcile(); }
      else { setOpen(false); setLoadError(error.message); }
    } finally { setPending(false); }
  }

  if (!account) return <div className="text-right"><button disabled className="text-sm font-semibold text-[#2da5f3] opacity-50">Leave a Rating <span aria-hidden>＋</span></button><p className="mt-1 max-w-xs text-xs text-[#77878f]">Reviews require an order linked to your signed-in account.</p></div>;
  const review = state?.review ?? null;
  const disabled = loading || submissionUncertain || Boolean(loadError) || state?.reason === 'NOT_DELIVERED';
  return <div className="text-right">
    <button ref={opener} disabled={disabled} onClick={() => { setNotice(undefined); setOpen(true); }} className="text-sm font-semibold text-[#fa8232] disabled:cursor-not-allowed disabled:opacity-50">{review ? 'View your review' : 'Leave a Rating'} <span aria-hidden>＋</span></button>
    {loading && <p className="mt-1 text-xs text-[#77878f]" role="status">Checking review eligibility…</p>}
    {state?.reason === 'NOT_DELIVERED' && <p className="mt-1 text-xs text-[#77878f]">You can review this order after delivery.</p>}
    {loadError && <p className="mt-1 max-w-sm text-xs text-red-700" role="alert">{loadError} <button onClick={() => void load()} className="font-semibold underline">Retry read</button></p>}
    {notice && <p className="mt-1 text-xs text-green-700" role="status">{notice}</p>}
    {open && <OrderReviewModal review={review} rating={rating} feedback={feedback} fields={fields} pending={pending} summary={loadError} onRating={setRating} onFeedback={setFeedback} onClose={close} onSubmit={() => void submit()} />}
  </div>;
}

interface ModalProps {
  readonly review: OrderReview | null; readonly rating: number | null; readonly feedback: string; readonly fields: ReviewFieldErrors; readonly pending: boolean; readonly summary?: string;
  readonly onRating: (value: number) => void; readonly onFeedback: (value: string) => void; readonly onClose: () => void; readonly onSubmit: () => void;
}
function OrderReviewModal({ review, rating, feedback, fields, pending, summary, onRating, onFeedback, onClose, onSubmit }: ModalProps) {
  const dialog = useRef<HTMLDivElement>(null); const firstRating = useRef<HTMLButtonElement>(null); const feedbackField = useRef<HTMLTextAreaElement>(null); const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { (review ? closeButton.current : firstRating.current)?.focus(); }, [review]);
  useEffect(() => { if (fields.rating?.length) firstRating.current?.focus(); else if (fields.feedback?.length) feedbackField.current?.focus(); }, [fields]);
  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && !pending) { event.preventDefault(); onClose(); return; }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled),textarea:not(:disabled)') ?? []);
    if (focusable.length === 0) return; const first = focusable[0]; const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000cc] px-4 text-left" onMouseDown={(event) => { if (event.target === event.currentTarget && !pending) onClose(); }}>
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="review-title" onKeyDown={keyDown} className="w-full max-w-[472px] rounded bg-white shadow-[0_8px_40px_rgba(0,0,0,0.12)]">
      <header className="flex h-[52px] items-center justify-between border-b border-[#e4e7e9] px-6"><h2 id="review-title" className="text-sm font-medium uppercase text-[#191c1f]">Leave a Rating</h2><button ref={closeButton} disabled={pending} onClick={onClose} className="rounded px-2 py-1 text-xl text-[#5f6c72] hover:bg-[#f2f4f5] disabled:opacity-40" aria-label="Close review dialog">×</button></header>
      <div className="space-y-6 p-6">
        {summary && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{summary}</p>}
        {review ? <><ReadOnlyStars rating={review.rating} /><div><p className="text-sm text-[#191c1f]">Feedback</p><p className="mt-2 min-h-[124px] whitespace-pre-wrap rounded-sm border border-[#e4e7e9] p-4 text-sm leading-5 text-[#475156]">{review.feedback}</p></div><p className="text-xs text-[#77878f]">Saved {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(review.createdAt))}</p></> : <>
          <fieldset><legend className="text-sm text-[#191c1f]">Rating</legend><div className="mt-2 flex min-h-11 items-center gap-1 rounded-sm border border-[#e4e7e9] px-4" aria-describedby={fields.rating ? 'rating-error' : undefined}>{[1,2,3,4,5].map((value) => <button ref={value === 1 ? firstRating : undefined} key={value} type="button" disabled={pending} onClick={() => onRating(value)} aria-label={`${value} star${value === 1 ? '' : 's'}`} aria-pressed={rating === value} className={`text-2xl ${rating !== null && value <= rating ? 'text-[#fa8232]' : 'text-[#adb7bc]'}`}>★</button>)}<span className="ml-3 text-sm text-[#475156]">{rating === null ? 'Select a rating' : `${rating} Star Rating`}</span></div>{fields.rating?.map((message) => <p id="rating-error" key={message} className="mt-1 text-xs text-red-700">{message}</p>)}</fieldset>
          <label className="block text-sm text-[#191c1f]">Feedback<textarea ref={feedbackField} disabled={pending} value={feedback} onChange={(event) => onFeedback(event.target.value)} aria-invalid={Boolean(fields.feedback)} aria-describedby={fields.feedback ? 'feedback-error' : undefined} placeholder="Write down your feedback about our product & services" className="mt-2 h-[124px] w-full resize-none rounded-sm border border-[#e4e7e9] p-4 text-sm outline-none focus:border-[#fa8232]" /></label>{fields.feedback?.map((message) => <p id="feedback-error" key={message} className="mt-1 text-xs text-red-700">{message}</p>)}
          <button disabled={pending} onClick={onSubmit} className="rounded-[3px] bg-[#fa8232] px-8 text-base font-bold uppercase leading-[56px] tracking-[0.192px] text-white disabled:opacity-60">{pending ? 'Publishing…' : 'Publish Review'}</button>
        </>}
      </div>
    </div>
  </div>;
}
function ReadOnlyStars({ rating }: { readonly rating: number }) { return <div><p className="text-sm text-[#191c1f]">Rating</p><div className="mt-2 flex h-11 items-center rounded-sm border border-[#e4e7e9] px-4"><span className="text-2xl text-[#fa8232]">{'★'.repeat(rating)}</span><span className="text-2xl text-[#adb7bc]">{'★'.repeat(5 - rating)}</span><span className="ml-3 text-sm text-[#475156]">{rating} Star Rating</span></div></div>; }
