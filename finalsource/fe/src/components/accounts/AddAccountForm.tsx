import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { createAccount } from '../../api/accounts';
import { useAuth } from '../../hooks/useAuth';

type Fields = { bank_name: string; account_type: string; branch_name: string; account_number_full: string; balance: string };
type Errors = Partial<Record<keyof Fields, string>>;
const definitions: { key: keyof Fields; label: string; capacity?: number }[] = [
  { key: 'bank_name', label: 'Bank', capacity: 255 }, { key: 'account_type', label: 'Account Type', capacity: 64 },
  { key: 'branch_name', label: 'Branch (optional)', capacity: 255 }, { key: 'account_number_full', label: 'Full Account Number', capacity: 255 },
  { key: 'balance', label: 'Initial Balance' },
];
export function AddAccountForm() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [fields, setFields] = useState<Fields>({ bank_name: '', account_type: '', branch_name: '', account_number_full: '', balance: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const validation: Errors = {};
    if (!fields.bank_name.trim()) validation.bank_name = 'Bank is required.';
    if (!fields.account_number_full.trim()) validation.account_number_full = 'Account Number is required.';
    if (!fields.balance.trim() || !Number.isFinite(Number(fields.balance)) || Number(fields.balance) < 0) validation.balance = 'Initial balance must be a number and >= 0.';
    for (const field of definitions) if (field.capacity && Array.from(fields[field.key]).length > field.capacity) validation[field.key] = `${field.label} must contain at most ${field.capacity} characters.`;
    setErrors(validation); setMessage('');
    if (Object.keys(validation).length) return;
    const controller = new AbortController(); pending.current = controller; setIsLoading(true);
    try {
      await createAccount({ ...fields, balance: Number(fields.balance) }, session?.accessToken, controller.signal);
      if (!controller.signal.aborted) navigate('/accounts', { state: { message: 'Account added successfully' } });
    } catch (failure: unknown) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(failure) ? failure.response?.status : undefined;
      if (status === 400 && isAxiosError(failure)) {
        const body: unknown = failure.response?.data;
        const raw: unknown = body && typeof body === 'object' && 'message' in body ? body.message : undefined;
        const messages = Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : typeof raw === 'string' ? [raw] : [];
        const fieldErrors: Errors = {}; const other: string[] = [];
        for (const text of messages) {
          const field = definitions.find((item) => text.includes(item.key));
          if (field) fieldErrors[field.key] = text; else other.push(text);
        }
        setErrors(fieldErrors); setMessage(other.join(' ') || (messages.length ? '' : 'Please check the account information.'));
      } else setMessage(status === 409 ? 'This account already exists in your list.' : status === 401 ? 'Your session could not be authenticated. Please sign in again.' : 'Unable to add account at this time. Please try again later.');
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }
  return <main className="min-h-screen bg-[#f4f5f7] px-4 py-8 font-[Inter] text-[#191919] md:px-12">
    <div className="mx-auto max-w-2xl"><Link to="/accounts" className="text-[#299d91] underline">Back to accounts</Link>
      <section className="mt-6 rounded-lg bg-white p-6 shadow-sm md:p-8"><h1 className="mb-6 text-2xl font-semibold">Add account</h1>
        <form noValidate onSubmit={(event) => { void handleSubmit(event); }} aria-busy={isLoading} className="space-y-5">
          <fieldset disabled={isLoading} className="space-y-5">{definitions.map((field) => <div key={field.key}>
            <label htmlFor={field.key} className="font-medium">{field.label}</label>
            <input id={field.key} type={field.key === 'balance' ? 'number' : 'text'} min={field.key === 'balance' ? 0 : undefined} step={field.key === 'balance' ? 'any' : undefined} maxLength={field.capacity} value={fields[field.key]} onChange={(event) => setFields((previous) => ({ ...previous, [field.key]: event.target.value }))} aria-invalid={!!errors[field.key]} aria-describedby={errors[field.key] ? `${field.key}-error` : undefined} className="mt-2 block w-full rounded border border-[#e8e8e8] px-4 py-3 focus:border-[#299d91] focus:outline-none focus:ring-2 focus:ring-[#299d91]/20" />
            {errors[field.key] && <p id={`${field.key}-error`} role="alert" className="mt-1 text-sm text-red-600">{errors[field.key]}</p>}
          </div>)}</fieldset>
          {message && <p role="alert" className="rounded bg-red-50 p-3 text-red-700">{message}</p>}
          <button type="submit" disabled={isLoading} className="rounded bg-[#299d91] px-8 py-3 font-bold text-white disabled:opacity-60">{isLoading ? 'Adding account…' : 'Add Account'}</button>
        </form>
      </section>
    </div>
  </main>;
}
