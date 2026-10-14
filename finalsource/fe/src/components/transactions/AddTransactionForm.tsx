import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { createTransaction, getTransactionOptions, type AccountOption, type CategoryOption } from '../../api/transactions';

type Fields = { itemDescription: string; amount: string; categoryId: string; accountId: string; transactionDate: string; type: 'Revenue' | 'Expense'; shopName: string; paymentMethod: string };
const initialFields: Fields = { itemDescription: '', amount: '', categoryId: '', accountId: '', transactionDate: '', type: 'Expense', shopName: '', paymentMethod: '' };
type Errors = Partial<Record<keyof Fields, string>>;
export function AddTransactionForm({ accessToken, onCancel, onSuccess }: { accessToken: string | undefined; onCancel: () => void; onSuccess: () => void }) {
  const [fields, setFields] = useState<Fields>(initialFields);
  const [errors, setErrors] = useState<Errors>({});
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState('');
  const [reload, setReload] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef<AbortController | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  useEffect(() => { nameInput.current?.focus(); return () => pending.current?.abort(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    setOptionsLoading(true); setOptionsError('');
    void getTransactionOptions(accessToken, controller.signal).then((options) => {
      if (!controller.signal.aborted) { setCategories(options.categories); setAccounts(options.accounts); }
    }).catch(() => { if (!controller.signal.aborted) setOptionsError('Cannot load categories and payment accounts. Please try again.'); })
      .finally(() => { if (!controller.signal.aborted) setOptionsLoading(false); });
    return () => controller.abort();
  }, [accessToken, reload]);
  function update<K extends keyof Fields>(key: K, value: Fields[K]) { setFields((previous) => ({ ...previous, [key]: value })); }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const validation: Errors = {};
    if (!fields.itemDescription.trim()) validation.itemDescription = 'Transaction name is required.';
    if (!Number.isFinite(Number(fields.amount)) || Number(fields.amount) <= 0) validation.amount = 'Amount must be greater than zero.';
    else if (!/^\d{1,15}(?:\.\d{1,4})?$/.test(fields.amount)) validation.amount = 'Use at most 15 whole digits and 4 decimal places.';
    if (!fields.categoryId) validation.categoryId = 'Select a category.';
    if (!fields.accountId) validation.accountId = 'Select a payment account.';
    if (!fields.transactionDate || !Number.isFinite(new Date(`${fields.transactionDate}T00:00:00Z`).getTime())) validation.transactionDate = 'Select a valid transaction date.';
    setErrors(validation); setMessage('');
    if (Object.keys(validation).length || optionsLoading || optionsError) return;
    const controller = new AbortController(); pending.current = controller; setIsLoading(true);
    try {
      await createTransaction({ accountId: Number(fields.accountId), category_id: Number(fields.categoryId),
        itemDescription: fields.itemDescription, amount: Number(fields.amount), type: fields.type,
        transactionDate: new Date(`${fields.transactionDate}T00:00:00Z`).toISOString(),
        shopName: fields.shopName, paymentMethod: fields.paymentMethod,
      }, accessToken, controller.signal);
      if (!controller.signal.aborted) { setFields(initialFields); onSuccess(); }
    } catch (error: unknown) {
      if (!controller.signal.aborted) {
        setMessage(isAxiosError(error) && error.response?.status === 401 ? 'Your session could not be authenticated. Please sign in again.' : 'Cannot add transaction at this time. Please try again later.');
        if (isAxiosError(error) && error.response?.status === 400) setErrors({ accountId: 'Check the selected account, category and available balance.' });
      }
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }
  const controlClass = 'mt-2 block w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100';
  function fieldError(key: keyof Fields) { return errors[key] ? <p id={`${key}-error`} className="mt-1 text-sm text-red-600" role="alert">{errors[key]}</p> : null; }
  return <section className="transactions-card max-w-2xl p-6 md:p-8">
    <h2 className="mb-6 text-2xl font-semibold text-gray-800">Add transaction</h2>
    {optionsLoading && <p role="status" className="mb-4 text-gray-600">Loading categories and accounts…</p>}
    {optionsError && <div role="alert" className="mb-4 text-red-600">{optionsError} <button type="button" className="underline" onClick={() => setReload((value) => value + 1)}>Try again</button></div>}
    {!optionsLoading && !optionsError && (!accounts.length || !categories.length) && <p role="status" className="mb-4 text-gray-600">A category and payment account must be available before you can save a transaction.</p>}
    <form noValidate onSubmit={(event) => { void handleSubmit(event); }} aria-busy={isLoading} className="space-y-5">
      <fieldset disabled={isLoading} className="space-y-5">
        <div><label htmlFor="itemDescription" className="font-medium">Transaction Name / Item Description</label><input ref={nameInput} id="itemDescription" value={fields.itemDescription} maxLength={255} onChange={(event) => update('itemDescription', event.target.value)} className={controlClass} aria-invalid={!!errors.itemDescription} aria-describedby={errors.itemDescription ? 'itemDescription-error' : undefined} />{fieldError('itemDescription')}</div>
        <div><label htmlFor="categoryId" className="font-medium">Category</label><select id="categoryId" value={fields.categoryId} onChange={(event) => update('categoryId', event.target.value)} className={controlClass} aria-invalid={!!errors.categoryId} aria-describedby={errors.categoryId ? 'categoryId-error' : undefined}><option value="">Select a category</option>{categories.map((category) => <option key={category.category_id} value={category.category_id}>{category.name}</option>)}</select>{fieldError('categoryId')}</div>
        <div><label htmlFor="amount" className="font-medium">Amount</label><input id="amount" type="number" min="0.0001" step="0.0001" value={fields.amount} onChange={(event) => update('amount', event.target.value)} className={controlClass} aria-invalid={!!errors.amount} aria-describedby={errors.amount ? 'amount-error' : undefined} />{fieldError('amount')}</div>
        <div><label htmlFor="type" className="font-medium">Transaction Type</label><select id="type" value={fields.type} onChange={(event) => update('type', event.target.value === 'Revenue' ? 'Revenue' : 'Expense')} className={controlClass}><option value="Revenue">Revenue</option><option value="Expense">Expense</option></select></div>
        <div><label htmlFor="accountId" className="font-medium">Payment Account</label><select id="accountId" value={fields.accountId} onChange={(event) => update('accountId', event.target.value)} className={controlClass} aria-invalid={!!errors.accountId} aria-describedby={errors.accountId ? 'accountId-error' : undefined}><option value="">Select a payment account</option>{accounts.map((account) => <option key={account.accountId} value={account.accountId}>{account.label} — Balance: {account.balance}</option>)}</select>{fieldError('accountId')}</div>
        <div><label htmlFor="transactionDate" className="font-medium">Transaction Date</label><input id="transactionDate" type="date" value={fields.transactionDate} onChange={(event) => update('transactionDate', event.target.value)} className={controlClass} aria-invalid={!!errors.transactionDate} aria-describedby={errors.transactionDate ? 'transactionDate-error' : undefined} />{fieldError('transactionDate')}</div>
        <div><label htmlFor="shopName" className="font-medium">Shop Name <span className="font-normal text-gray-500">(optional)</span></label><input id="shopName" value={fields.shopName} maxLength={255} onChange={(event) => update('shopName', event.target.value)} className={controlClass} /></div>
        <div><label htmlFor="paymentMethod" className="font-medium">Payment Method <span className="font-normal text-gray-500">(optional)</span></label><input id="paymentMethod" value={fields.paymentMethod} maxLength={100} onChange={(event) => update('paymentMethod', event.target.value)} className={controlClass} /></div>
      </fieldset>
      {message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{message}</p>}
      <div className="flex gap-3 pt-2"><button type="submit" disabled={isLoading || optionsLoading || !!optionsError || !accounts.length || !categories.length} className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{isLoading && <span className="transactions-spinner" aria-hidden="true" />}{isLoading ? 'Saving…' : 'Save'}</button><button type="button" onClick={onCancel} className="rounded-lg border border-gray-200 px-6 py-3 font-medium text-gray-700">Cancel</button></div>
    </form>
  </section>;
}
