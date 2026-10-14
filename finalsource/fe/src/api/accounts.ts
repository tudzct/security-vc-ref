import type { ApiSuccess } from './types';
import { httpClient } from './httpClient';
export interface BankAccount { id: number; bank_name: string; account_type: string; branch_name: string; account_number_last_4: string; balance: number }
export interface AccountList { user_id: number; accounts: BankAccount[] }
export interface DeletedAccount { deleted_account_id: number }
export async function deleteAccount(id: number, accessToken: string | undefined): Promise<DeletedAccount> {
  const response = await httpClient.delete<ApiSuccess<DeletedAccount>>(`/v1/accounts/${id}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  return response.data.data;
}
export interface AccountDetails extends Omit<BankAccount, 'id'> { account_id: number; user_id: number; account_number_full: string | null; updated_at: string }
export interface RecentAccountTransaction { date: string; amount: number; description: string; status: string; receipt_id: string | null; type: 'Revenue' | 'Expense' }
export interface AccountDetailData { id: number; bank_name: string; account_type: string; branch_name: string; account_number_full: string | null; Balance: number; recent_transactions: RecentAccountTransaction[] }
export type EditableAccount = Pick<AccountDetails, 'account_id' | 'bank_name' | 'account_type' | 'branch_name' | 'account_number_full' | 'balance'>;
export interface UpdateAccountInput { bank_name: string; account_type: string; branch_name: string; account_number_full: string; account_number_last_4: string; balance: number }
export async function fetchAccountDetails(id: number, accessToken: string | undefined, signal: AbortSignal): Promise<AccountDetailData> {
  const response = await httpClient.get<ApiSuccess<AccountDetailData>>(`/v1/accounts/${id}`, { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  return response.data.data;
}
export async function updateAccount(id: number, payload: UpdateAccountInput, accessToken: string | undefined, signal: AbortSignal): Promise<AccountDetails> {
  const response = await httpClient.put<ApiSuccess<{ account: AccountDetails }>>(`/v1/accounts/${id}`, payload, { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  return response.data.data.account;
}
export async function fetchAccounts(accessToken: string | undefined, signal: AbortSignal): Promise<AccountList> {
  const response = await httpClient.get<ApiSuccess<AccountList>>('/v1/accounts', { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  return response.data.data;
}

export interface CreateAccountInput { bank_name: string; account_type: string; branch_name: string; account_number_full: string; balance: number }
export async function createAccount(payload: CreateAccountInput, accessToken: string | undefined, signal: AbortSignal): Promise<BankAccount & { user_id: number }> {
  const response = await httpClient.post<ApiSuccess<{ account: BankAccount & { user_id: number } }>>('/v1/accounts', payload, { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  return response.data.data.account;
}
