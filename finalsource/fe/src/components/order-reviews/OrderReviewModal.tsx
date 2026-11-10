import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { getOrderReview, submitOrderReview, toOrderReviewError, type OrderReview } from '../../api/orderReviews';

interface Props {
  readonly orderId: string;
  readonly review: OrderReview | null;
  readonly onSaved: (review: OrderReview) => void;
  readonly onUnauthenticated: () => void;
  readonly onClose: () => void;
}

type Phase = 'idle' | 'submitting' | 'reconciling' | 'read_failed';

export function OrderReviewModal({ orderId, review, onSaved, onUnauthenticated, onClose }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const firstControl = useRef<HTMLSelectElement>(null);
  const [rating, setRating] = useState('');
  const [feedback, setFeedback] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [fieldErrors, setFieldErrors] = useState<Readonly<Record<string, readonly string[]>>>({});
  const [message, setMessage] = useState('');
  const busy = phase === 'submitting' || phase === 'reconciling';

  useEffect(() => {
    const target = review ? dialog.current?.querySelector<HTMLElement>('[data-review-close]') : firstControl.current;
    target?.focus();
  }, [review]);

  const close = () => { if (!busy) onClose(); };
  const onBackdrop = (event: MouseEvent<HTMLDivElement>) => { if (event.target === event.currentTarget) close(); };
  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab' || !dialog.current) return;
    const controls = [...dialog.current.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled), textarea:not(:disabled)')];
    if (controls.length === 0) return;
    const first = controls[0];
    const last = controls.at(-1) ?? first;
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const reconcile = async () => {
    setPhase('reconciling');
    setMessage('Checking whether your review was saved…');
    try {
      const result = await getOrderReview(orderId);
      if (result.data.review) {
        onSaved(result.data.review);
        return;
      }
      setPhase('idle');
      setMessage('No saved review was found. You can deliberately publish again when ready.');
    } catch (error: unknown) {
      const safe = toOrderReviewError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        onUnauthenticated();
        return;
      }
      setPhase('read_failed');
      setMessage('Unable to read the saved review. Retry the read before publishing again.');
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || review) return;
    const normalized = feedback.trim();
    const nextErrors: Record<string, string[]> = {};
    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) nextErrors.rating = ['Select a rating from 1 to 5.'];
    const feedbackLength = Array.from(normalized).length;
    if (feedbackLength < 1 || feedbackLength > 2000) nextErrors.feedback = ['Feedback must contain 1 to 2000 characters.'];
    setFieldErrors(nextErrors);
    setMessage('');
    if (Object.keys(nextErrors).length > 0) return;
    setPhase('submitting');
    try {
      const result = await submitOrderReview(orderId, { rating: numericRating, feedback: normalized });
      onSaved(result.data.review);
    } catch (error: unknown) {
      const safe = toOrderReviewError(error);
      if (safe.statusCode === 401 || safe.code === 'UNAUTHENTICATED') {
        onUnauthenticated();
        return;
      }
      if (safe.code === 'VALIDATION_ERROR' && safe.errors) {
        setFieldErrors(safe.errors);
        setMessage(safe.message);
        setPhase('idle');
        return;
      }
      if (safe.code === 'ORDER_NOT_DELIVERED' || safe.code === 'ORDER_NOT_FOUND') {
        setMessage(safe.message);
        setPhase('idle');
        return;
      }
      await reconcile();
    }
  };

  return <div className="review-overlay" onMouseDown={onBackdrop}>
    <div ref={dialog} className="review-modal" role="dialog" aria-modal="true" aria-labelledby="review-title" aria-busy={busy} onKeyDown={onDialogKeyDown}>
      <header><h2 id="review-title">Leave a Rating</h2><button data-review-close type="button" aria-label="Close review dialog" disabled={busy} onClick={close}>×</button></header>
      {review ? <div className="review-readonly">
        <div><span>Rating</span><strong aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} <small>{review.rating} Star Rating</small></strong></div>
        <div><span>Feedback</span><p>{review.feedback}</p></div>
        <time dateTime={review.createdAt}>Submitted {new Date(review.createdAt).toLocaleString()}</time>
      </div> : <form onSubmit={(event) => void submit(event)} noValidate>
        <label>Rating
          <select ref={firstControl} value={rating} disabled={busy || phase === 'read_failed'} aria-invalid={fieldErrors.rating ? true : undefined} aria-describedby={fieldErrors.rating ? 'review-rating-error' : undefined} onChange={(event) => setRating(event.target.value)}>
            <option value="">Select a rating</option>
            {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{'★'.repeat(value)} {value} Star Rating</option>)}
          </select>
        </label>
        {fieldErrors.rating && <p id="review-rating-error" className="review-field-error">{fieldErrors.rating[0]}</p>}
        <label>Feedback
          <textarea value={feedback} maxLength={2000} disabled={busy || phase === 'read_failed'} aria-invalid={fieldErrors.feedback ? true : undefined} aria-describedby={fieldErrors.feedback ? 'review-feedback-error' : undefined} placeholder="Write down your feedback about our product & services" onChange={(event) => setFeedback(event.target.value)} />
        </label>
        {fieldErrors.feedback && <p id="review-feedback-error" className="review-field-error">{fieldErrors.feedback[0]}</p>}
        {message && <p className="review-status" role="status">{message}</p>}
        {phase === 'read_failed' ? <button className="review-retry" type="button" onClick={() => void reconcile()}>RETRY READ</button> : <button className="review-publish" type="submit" disabled={busy}>{busy ? 'CHECKING REVIEW…' : 'PUBLISH REVIEW'}</button>}
      </form>}
    </div>
  </div>;
}
