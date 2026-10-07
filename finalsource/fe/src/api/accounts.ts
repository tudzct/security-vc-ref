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

export async function listAccounts(signal: AbortSignal): Promise<AccountListResult> {
  const response = await httpClient.get<ApiSuccess<AccountListResult>>('/v1/accounts', { signal });
  return response.data.data;
}

export async function createAccount(input: CreateAccountInput): Promise<CreateAccountResult> {
  const response = await httpClient.post<ApiSuccess<CreateAccountResult>>('/v1/accounts', input);
  return response.data.data;
}
