import axios from 'axios';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createGoal, fetchGoalCategories, type GoalCategory } from '../../api/goals';
import { useAuth } from '../../hooks/useAuth';

type Field = 'goalType' | 'categoryId' | 'targetAmount' | 'startDate' | 'endDate';
const inputClass = 'mt-2 h-14 w-full rounded-md border border-[#d1d1d1] bg-white px-5 text-sm font-normal text-[#525256] focus:border-[#299d91] focus:outline-none focus:ring-2 focus:ring-[#299d91]/20';
function messageOf(failure: unknown) {
  if (axios.isAxiosError(failure)) {
    const message: unknown = failure.response?.data?.message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message) && message.every(item => typeof item === 'string')) return message.join(' ');
  }
  return 'Could not create target at this time. Please try again later.';
}

export function CreateGoalModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { session } = useAuth();
  const [goalType, setGoalType] = useState<'Saving' | 'Expense'>('Saving');
  const [categoryId, setCategoryId] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [categories, setCategories] = useState<GoalCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    element?.showModal();
    return () => { request.current?.abort(); element?.close(); if (previous instanceof HTMLElement) previous.focus(); };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void fetchGoalCategories(session?.accessToken, controller.signal).then(data => {
      if (!controller.signal.aborted) setCategories(data);
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setCategoryError(messageOf(failure));
    }).finally(() => { if (!controller.signal.aborted) setCategoriesLoading(false); });
    return () => controller.abort();
  }, [session?.accessToken]);
  const fieldError = (field: Field) => fieldErrors[field] ? <p id={`${field}-error`} className="mt-1 text-xs text-red-700" role="alert">{fieldErrors[field]}</p> : null;
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending.current) return;
    const errors: Partial<Record<Field, string>> = {};
    if (!/^\d{1,15}(\.\d{1,4})?$/.test(targetAmount) || !(Number(targetAmount) > 0)) errors.targetAmount = 'Target amount must be greater than 0, with at most 15 whole digits and four decimal places.';
    const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value && value >= '1000-01-01';
    if (!validDate(startDate)) errors.startDate = 'Please select a valid start date.';
    if (!validDate(endDate)) errors.endDate = 'Please select a valid end date.';
    else if (!errors.startDate && endDate <= startDate) errors.endDate = 'End date must be after start date.';
    if (goalType === 'Expense' && !categoryId) errors.categoryId = 'Please select an expense category.';
    setFieldErrors(errors); setError('');
    if (Object.keys(errors).length) return;
    const amount = Number(targetAmount);
    if (amount.toFixed(4).replace(/0+$/, '').replace(/\.$/, '') !== targetAmount.replace(/^0+(?=\d)/, '').replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '')) {
      setFieldErrors({ targetAmount: 'This amount cannot be represented exactly. Please use a smaller amount.' }); return;
    }
    pending.current = true; setIsLoading(true);
    const controller = new AbortController(); request.current = controller;
    try {
      await createGoal({ goal_type: goalType, category_id: goalType === 'Expense' ? Number(categoryId) : null,
        target_amount: amount, start_date: startDate, end_date: endDate }, session?.accessToken, controller.signal);
      if (!controller.signal.aborted) onCreated();
    } catch (failure: unknown) {
      if (controller.signal.aborted) return;
      const message = messageOf(failure);
      const lower = message.toLowerCase();
      if (lower.includes('category')) setFieldErrors({ categoryId: message });
      else if (lower.includes('end date') || lower.includes('end_date')) setFieldErrors({ endDate: message });
      else if (lower.includes('start date') || lower.includes('start_date')) setFieldErrors({ startDate: message });
      else if (lower.includes('amount')) setFieldErrors({ targetAmount: message });
      else setError(message);
    } finally { pending.current = false; if (!controller.signal.aborted) setIsLoading(false); }
  }
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); if (!pending.current) onClose(); }} aria-labelledby="create-goal-title" className="goal-modal m-auto max-h-[92vh] w-[488px] max-w-[calc(100vw-32px)] overflow-y-auto rounded-2xl border-0 bg-white px-8 py-8 text-[#525256] md:px-16 md:py-8">
    <button type="button" aria-label="Close" disabled={isLoading} onClick={onClose} className="absolute right-6 top-5 text-3xl leading-none disabled:opacity-40">×</button>
    <form onSubmit={event => void handleSubmit(event)} noValidate className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><h2 id="create-goal-title" className="text-base font-semibold">Add a new goal</h2><label htmlFor="goalType" className="md:w-40"><span className="sr-only">Goal Type</span><select id="goalType" value={goalType} onChange={event => { setGoalType(event.target.value === 'Expense' ? 'Expense' : 'Saving'); setCategoryId(''); }} className={inputClass.replace("mt-2 h-14", "h-8").replace("px-5", "px-2")} disabled={isLoading}><option value="Saving">Overall Savings</option><option value="Expense">Expense Limit</option></select></label></div>
      {goalType === 'Expense' && <div><label className="block text-sm font-semibold" htmlFor="categoryId">Category<select id="categoryId" value={categoryId} onChange={event => setCategoryId(event.target.value)} className={inputClass} disabled={isLoading || categoriesLoading || Boolean(categoryError)} aria-invalid={Boolean(fieldErrors.categoryId)} aria-describedby={fieldErrors.categoryId ? 'categoryId-error' : undefined}><option value="">{categoriesLoading ? 'Loading categories…' : 'Select an expense category'}</option>{categories.map(category => <option key={category.category_id} value={category.category_id}>{category.name}</option>)}</select></label>{fieldError('categoryId')}{categoryError && <p role="alert" className="mt-1 text-xs text-red-700">{categoryError}</p>}{!categoriesLoading && !categoryError && categories.length === 0 && <p className="mt-1 text-xs">No categories are available.</p>}</div>}
      <div><label className="block text-sm font-semibold" htmlFor="targetAmount">Target Amounts<input autoFocus id="targetAmount" value={targetAmount} onChange={event => setTargetAmount(event.target.value)} inputMode="decimal" placeholder="$500000" className={inputClass} disabled={isLoading} aria-invalid={Boolean(fieldErrors.targetAmount)} aria-describedby={fieldErrors.targetAmount ? 'targetAmount-error' : undefined}/></label>{fieldError('targetAmount')}</div>
      <label className="block text-sm font-semibold" htmlFor="presentAmount">Present Amounts<input id="presentAmount" placeholder="Write presents amounts here" className={inputClass} readOnly aria-label="Present Amounts — visual reference only" /></label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div><label className="block text-sm font-semibold" htmlFor="startDate">Start Date<input id="startDate" type="date" value={startDate} onChange={event => setStartDate(event.target.value)} className={inputClass} disabled={isLoading} aria-invalid={Boolean(fieldErrors.startDate)} aria-describedby={fieldErrors.startDate ? 'startDate-error' : undefined}/></label>{fieldError('startDate')}</div>
      <div><label className="block text-sm font-semibold" htmlFor="endDate">End Date<input id="endDate" type="date" value={endDate} onChange={event => setEndDate(event.target.value)} className={inputClass} disabled={isLoading} aria-invalid={Boolean(fieldErrors.endDate)} aria-describedby={fieldErrors.endDate ? 'endDate-error' : undefined}/></label>{fieldError('endDate')}</div></div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex justify-center gap-3 pt-3"><button type="button" onClick={onClose} disabled={isLoading} className="h-12 rounded border border-[#299d91] px-5 text-sm text-[#299d91] disabled:opacity-50">Cancel</button><button type="submit" disabled={isLoading} className="flex h-12 min-w-36 items-center justify-center gap-2 rounded bg-[#299d91] px-6 text-sm font-semibold text-white disabled:opacity-60">{isLoading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true"/>}{isLoading ? 'Saving…' : 'Save'}</button></div>
    </form>
  </dialog>;
}
