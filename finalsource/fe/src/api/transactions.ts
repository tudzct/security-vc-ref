import type { AccountList } from './accounts';
import type { ApiSuccess } from './types';
import { httpClient } from './httpClient';

export type TransactionTab = 'All' | 'Revenue' | 'Expense';
export interface Transaction {
  transactionId: number; accountId: number; transactionDate: string; type: 'Revenue' | 'Expense';
  itemDescription: string; shopName: string; amount: number; paymentMethod: string;
  status: string; receiptId: number | null; createdAt: string;
}
export interface TransactionList { data: Transaction[]; total: number; hasMore: boolean }
export async function getTransactions(type: TransactionTab, limit: number, offset: number, accessToken: string | undefined, signal: AbortSignal): Promise<TransactionList> {
  const response = await httpClient.get<ApiSuccess<TransactionList>>('/v1/transactions', {
    params: { type, limit, offset }, signal,
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  return response.data.data;
}

export interface CreateTransactionInput {
  accountId: number; transactionDate: string; type: 'Revenue' | 'Expense';
  itemDescription: string; category_id: number; amount: number; shopName?: string; paymentMethod?: string;
}
export interface CategoryOption { category_id: number; name: string }
export interface AccountOption { accountId: number; label: string; balance: number }
export async function getTransactionOptions(accessToken: string | undefined, signal: AbortSignal) {
  const config = { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} };
  const [categories, accounts] = await Promise.all([
    httpClient.get<ApiSuccess<CategoryOption[]>>('/v1/categories', config),
    httpClient.get<ApiSuccess<AccountList>>('/v1/accounts', config),
  ]);
  return { categories: categories.data.data, accounts: accounts.data.data.accounts.map((account): AccountOption => ({ accountId: account.id, label: account.bank_name || `Account #${account.id}`, balance: account.balance })) };
}
export async function createTransaction(input: CreateTransactionInput, accessToken: string | undefined, signal: AbortSignal): Promise<Transaction & { category_id: number }> {
  const response = await httpClient.post<ApiSuccess<Transaction & { category_id: number }>>('/v1/transactions', input, {
    signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  return response.data.data;
}
