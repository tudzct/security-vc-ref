import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface BankAccount {
  id: number;
  bank_name: string;
  account_type: string;
  branch_name: string;
  account_number_last_4: string;
  balance: number;
}

export interface AccountListResult {
  user_id: number;
  accounts: BankAccount[];
}

export interface CreateAccountInput {
  bank_name: string;
  account_type: string;
  branch_name?: string;
  account_number_full: string;
  balance: number;
}

export interface CreateAccountResult {
  account: BankAccount & { user_id: number };
}

export interface UpdateAccountInput {
  bank_name: string;
  account_type: string;
  branch_name?: string;
  account_number_full?: string;
  balance: number;
}

export interface UpdatedAccount {
  account_id: number;
  user_id: number;
  bank_name: string;
  account_type: string;
  branch_name: string;
  account_number_last_4: string;
  balance: number;
  updated_at: string;
}

export interface UpdateAccountResult {
  account: UpdatedAccount;
}

export interface DeleteAccountResult {
  deleted_account_id: number;
}

export async function listAccounts(signal: AbortSignal): Promise<AccountListResult> {
  const response = await httpClient.get<ApiSuccess<AccountListResult>>('/v1/accounts', { signal });
  return response.data.data;
}

export async function createAccount(input: CreateAccountInput): Promise<CreateAccountResult> {
  const response = await httpClient.post<ApiSuccess<CreateAccountResult>>('/v1/accounts', input);
  return response.data.data;
}

export async function updateAccount(accountId: number, input: UpdateAccountInput): Promise<UpdateAccountResult> {
  const response = await httpClient.put<ApiSuccess<UpdateAccountResult>>(`/v1/accounts/${encodeURIComponent(String(accountId))}`, input);
  return response.data.data;
}

export async function deleteAccount(accountId: number): Promise<DeleteAccountResult> {
  const response = await httpClient.delete<ApiSuccess<DeleteAccountResult>>(`/v1/accounts/${encodeURIComponent(String(accountId))}`);
  return response.data.data;
}
