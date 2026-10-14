import { useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { deleteAccount } from '../../api/accounts';
import { useAuth } from '../../hooks/useAuth';

interface DeleteAccountModalProps {
  readonly account: { id: number; bank_name: string; account_number_last_4: string };
  readonly onCancel: () => void;
  readonly onDeleted: (accountId: number) => void;
}

export function DeleteAccountModal({ account, onCancel, onDeleted }: DeleteAccountModalProps) {
  const { session } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const element = dialog.current;
    element?.showModal();
    return () => { mounted.current = false; element?.close(); };
  }, []);

  async function handleDeleteAccount(accountId: number) {
    if (pending.current) return;
    pending.current = true; setIsLoading(true); setError('');
    try {
      const result = await deleteAccount(accountId, session?.accessToken);
      if (mounted.current) onDeleted(result.deleted_account_id);
    } catch (failure: unknown) {
      if (!mounted.current) return;
      const message: unknown = isAxiosError(failure) ? failure.response?.data?.message : undefined;
      setError(typeof message === 'string' ? message : 'Unable to connect. Please try again.');
    } finally {
      pending.current = false;
      if (mounted.current) setIsLoading(false);
    }
  }

  return <dialog ref={dialog} aria-labelledby="delete-account-title" aria-describedby="delete-account-warning"
    onCancel={(event) => { event.preventDefault(); if (!pending.current) onCancel(); }}
    onClick={(event) => { if (event.target === event.currentTarget && !pending.current) onCancel(); }}
    className="w-[calc(100%-2rem)] max-w-lg rounded-lg bg-white p-6 font-[Inter] text-[#191919] shadow-xl backdrop:bg-black/50 md:p-8">
    <div className="mb-4 flex items-center gap-3">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8 shrink-0 text-red-700" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 3 2 21h20L12 3Z" /><path d="M12 9v5m0 3v1" />
      </svg>
      <h2 id="delete-account-title" className="text-xl font-semibold">Account Deletion Confirmation</h2>
    </div>
    <p id="delete-account-warning" className="mb-6 break-words text-sm leading-6 text-red-800 motion-safe:animate-pulse">
      WARNING: Are you sure you want to delete account {account.bank_name} - [**** {account.account_number_last_4}]? This action will PERMANENTLY delete the account and ALL related transactions.
    </p>
    {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
    <div className="flex justify-end gap-3">
      <button type="button" autoFocus disabled={isLoading} onClick={onCancel} className="rounded border border-[#e8e8e8] px-4 py-3 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#299d91] disabled:opacity-50">Cancel</button>
      <button type="button" disabled={isLoading} onClick={() => void handleDeleteAccount(account.id)} className="flex items-center gap-2 rounded bg-red-700 px-4 py-3 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700 disabled:opacity-50">
        {isLoading && <span role="status" aria-label="Deleting account" className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
        Confirm Delete
      </button>
    </div>
  </dialog>;
}
