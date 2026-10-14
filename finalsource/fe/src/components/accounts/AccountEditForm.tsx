import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';
import { updateAccount, type AccountDetails, type EditableAccount } from '../../api/accounts';
import { useAuth } from '../../hooks/useAuth';

type Fields = { bank_name: string; account_type: string; branch_name: string; account_number_full: string; balance: string };
type Errors = Partial<Record<keyof Fields, string>>;
const definitions: { key: keyof Fields; label: string; capacity?: number }[] = [
  { key: 'bank_name', label: 'Bank', capacity: 255 }, { key: 'account_type', label: 'Account Type', capacity: 64 },
  { key: 'branch_name', label: 'Branch', capacity: 255 }, { key: 'account_number_full', label: 'Full Account Number', capacity: 255 },
  { key: 'balance', label: 'Current Balance (VND)' },
];
export function AccountEditForm({ account, onSaved, onCancel }: { account: EditableAccount; onSaved: (account: AccountDetails) => void; onCancel: () => void }) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Fields>({ bank_name: account.bank_name, account_type: account.account_type,
    branch_name: account.branch_name, account_number_full: account.account_number_full ?? '', balance: String(account.balance) });
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); return () => pending.current?.abort(); }, []);
  async function handleSaveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const validation: Errors = {};
    if (!formData.bank_name.trim()) validation.bank_name = 'Bank is required.';
    if (!formData.account_type.trim()) validation.account_type = 'Account Type is required.';
    if (!formData.account_number_full.trim()) validation.account_number_full = 'Full Account Number is required.';
    const amount = Number(formData.balance);
    if (!formData.balance.trim() || !Number.isFinite(amount) || amount < 0 || amount >= 1e15) validation.balance = 'Current balance must be a number >= 0 and less than 1,000,000,000,000,000.';
    for (const field of definitions) if (field.capacity && Array.from(formData[field.key]).length > field.capacity) validation[field.key] = `${field.label} must contain at most ${field.capacity} characters.`;
    setErrors(validation); setError(''); setToast('');
    if (Object.keys(validation).length) return;
    const controller = new AbortController(); pending.current = controller; setIsLoading(true);
    try {
      const updated = await updateAccount(account.account_id, { ...formData, balance: amount,
        account_number_last_4: Array.from(formData.account_number_full).slice(-4).join('') }, session?.accessToken, controller.signal);
      if (!controller.signal.aborted) onSaved(updated);
    } catch (failure: unknown) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(failure) ? failure.response?.status : undefined;
      if (status === 400 && isAxiosError(failure)) {
        const body: unknown = failure.response?.data;
        const raw: unknown = body && typeof body === 'object' && 'message' in body ? body.message : undefined;
        const messages = Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : typeof raw === 'string' ? [raw] : [];
        const fieldErrors: Errors = {}; const other: string[] = [];
        for (const text of messages) {
          const field = text.includes('account_number_last_4') ? definitions.find((item) => item.key === 'account_number_full') : definitions.find((item) => text.includes(item.key));
          if (field) fieldErrors[field.key] = [fieldErrors[field.key], text].filter(Boolean).join(' '); else other.push(text);
        }
        setErrors(fieldErrors); setError(other.join(' ') || (messages.length ? '' : 'Please check the account information.'));
      } else if (status === 409) setErrors({ account_number_full: 'This account already exists in your list.' });
      else if (status === 401) { signOut(); navigate('/login', { state: { message: 'Please log in again.' } }); }
      else if (status === 404) setError('This account is no longer available.');
      else setToast(status === 403 ? 'You do not have permission to edit this account information.' : 'An error occurred while saving data. Please try again later.');
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }
  return <section className="mt-6 rounded-lg bg-white p-6 shadow-sm md:p-8" aria-labelledby="edit-account-title">
    {toast && <div role="alert" className="fixed right-4 top-6 z-50 max-w-[calc(100vw-2rem)] rounded-lg bg-red-700 px-6 py-4 text-white shadow-lg">{toast}</div>}
    <h2 id="edit-account-title" ref={heading} tabIndex={-1} className="mb-6 text-2xl font-semibold">Edit {account.bank_name} Account</h2>
    <form noValidate onSubmit={(event) => { void handleSaveChanges(event); }} aria-busy={isLoading} className="space-y-5">
      <fieldset disabled={isLoading} className="space-y-5">{definitions.map((field) => <div key={field.key}>
        <label htmlFor={`edit-${field.key}`} className="font-medium">{field.label}</label>
        <input id={`edit-${field.key}`} type={field.key === 'balance' ? 'number' : 'text'} min={field.key === 'balance' ? 0 : undefined} step={field.key === 'balance' ? 'any' : undefined} maxLength={field.capacity} value={formData[field.key]} onChange={(event) => setFormData((previous) => ({ ...previous, [field.key]: event.target.value }))} aria-invalid={!!errors[field.key]} aria-describedby={errors[field.key] ? `edit-${field.key}-error` : undefined} className="mt-2 block w-full rounded border border-[#e8e8e8] px-4 py-3 focus:border-[#299d91] focus:outline-none focus:ring-2 focus:ring-[#299d91]/20" />
        {errors[field.key] && <p id={`edit-${field.key}-error`} role="alert" className="mt-1 text-sm text-red-600">{errors[field.key]}</p>}
      </div>)}</fieldset>
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={isLoading} onClick={onCancel} className="rounded border border-[#e8e8e8] px-6 py-3 disabled:opacity-60">Cancel</button>
        <button type="submit" disabled={isLoading} className="flex items-center gap-2 rounded bg-[#299d91] px-6 py-3 font-bold text-white disabled:opacity-60">{isLoading && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}{isLoading ? 'Saving…' : 'Save Changes'}</button>
      </div>
    </form>
  </section>;
}
