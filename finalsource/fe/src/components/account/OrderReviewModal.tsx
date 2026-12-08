import { useEffect, useRef } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { OrderReview } from '../../api/order-review';

type ReviewErrors = { rating?: string; feedback?: string };

interface OrderReviewModalProps {
  review: OrderReview | null;
  rating: number | null;
  feedback: string;
  errors: ReviewErrors;
  pending: boolean;
  outcomeUnknown: boolean;
  reconciling: boolean;
  reconciliationError: string;
  notice: string;
  onRatingChange: (value: number | null) => void;
  onFeedbackChange: (value: string) => void;
  onSubmit: (event: MouseEvent<HTMLButtonElement>) => void;
  onReconcile: () => void;
  onClose: () => void;
}

export function OrderReviewModal({
  review, rating, feedback, errors, pending, outcomeUnknown, reconciling, reconciliationError,
  notice, onRatingChange, onFeedbackChange, onSubmit, onReconcile, onClose,
}: OrderReviewModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!pending) onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
      ));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, pending]);

  const closeFromBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !pending) onClose();
  };

  const stopFormSubmit = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && !review && !pending && !outcomeUnknown) {
      event.preventDefault();
      document.getElementById('order-review-submit')?.click();
    }
  };

  return <div className="order-review-overlay" onMouseDown={closeFromBackdrop}>
    <div className="order-review-dialog" role="dialog" aria-modal="true" aria-labelledby="order-review-title" ref={dialogRef}>
      <header className="order-review-dialog-heading">
        <h2 id="order-review-title">Leave a Rating</h2>
        <button ref={closeRef} className="order-review-close" type="button" aria-label="Close review dialog" onClick={onClose} disabled={pending}>×</button>
      </header>
      <div className="order-review-form-content">
        {notice && <p className="order-review-status" role="alert">{notice}</p>}
        {review ? <div className="order-review-readonly" aria-label="Saved order review">
          <div className="order-review-field">
            <span className="order-review-label">Rating</span>
            <div className="order-review-stars" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, index) => <span key={index} className={index < review.rating ? 'order-review-star-filled' : ''} aria-hidden="true">★</span>)}
              <span className="order-review-rating-text">{review.rating} Star{review.rating === 1 ? '' : 's'}</span>
            </div>
          </div>
          <div className="order-review-field">
            <span className="order-review-label">Feedback</span>
            <div className="order-review-saved-feedback">{review.feedback}</div>
          </div>
          <p className="order-review-saved-note">Submitted {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(review.createdAt))} UTC</p>
        </div> : <>
          <div className="order-review-fields">
            <div className="order-review-field">
              <label className="order-review-label" htmlFor="order-review-rating">Rating</label>
              <div className="order-review-rating-control">
                <span className="order-review-rating-icon" aria-hidden="true">★</span>
                <select
                  id="order-review-rating"
                  value={rating ?? ''}
                  onChange={(event) => onRatingChange(event.target.value ? Number(event.target.value) : null)}
                  disabled={pending || outcomeUnknown}
                  aria-invalid={Boolean(errors.rating)}
                  aria-describedby={errors.rating ? 'order-review-rating-error' : undefined}
                >
                  <option value="">Select a rating</option>
                  {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} Star{value === 1 ? '' : 's'}</option>)}
                </select>
                <span className="order-review-caret" aria-hidden="true">⌄</span>
              </div>
              {errors.rating && <p className="order-review-field-error" id="order-review-rating-error">{errors.rating}</p>}
            </div>
            <div className="order-review-field">
              <label className="order-review-label" htmlFor="order-review-feedback">Feedback</label>
              <textarea
                id="order-review-feedback"
                value={feedback}
                onChange={(event) => onFeedbackChange(event.target.value)}
                onKeyDown={stopFormSubmit}
                placeholder="Write your feedback about this order."
                disabled={pending || outcomeUnknown}
                maxLength={4000}
                aria-invalid={Boolean(errors.feedback)}
                aria-describedby={errors.feedback ? 'order-review-feedback-error' : 'order-review-feedback-count'}
              />
              {errors.feedback && <p className="order-review-field-error" id="order-review-feedback-error">{errors.feedback}</p>}
              <span className="order-review-character-count" id="order-review-feedback-count">{Array.from(feedback.trim()).length}/2000</span>
            </div>
          </div>
          {pending && <p className="order-review-status" role="status">Submitting your review…</p>}
          {outcomeUnknown && <div className="order-review-reconcile" role="status">
            <p>{reconciling ? 'Checking whether your review was saved…' : 'We could not confirm the result. Check your saved review before trying again.'}</p>
            {reconciliationError && <p className="order-review-field-error">{reconciliationError}</p>}
            <button type="button" className="order-review-retry-read" onClick={onReconcile} disabled={reconciling}>Retry review status</button>
          </div>}
          {!outcomeUnknown && <button
            id="order-review-submit"
            className="order-review-submit"
            type="button"
            onClick={onSubmit}
            disabled={pending}
          >{pending ? 'SUBMITTING…' : 'PUBLISH REVIEW'}</button>}
        </>}
      </div>
    </div>
  </div>;
}
