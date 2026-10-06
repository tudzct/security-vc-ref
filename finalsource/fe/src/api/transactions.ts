import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export type TransactionType = 'Revenue' | 'Expense';
export type TransactionFilter = 'All' | TransactionType;

export interface Transaction {
  transactionId: number;
  accountId: number;
  transactionDate: string;
  type: TransactionType;
  itemDescription: string;
  shopName: string;
  amount: number;
  paymentMethod: string;
  status: string;
  receiptId: string | null;
  createdAt: string;
}

export interface TransactionListResult {
  data: Transaction[];
  total: number;
  hasMore: boolean;
}

interface ListTransactionsParams {
  type: TransactionFilter;
  limit: number;
  offset: number;
  signal?: AbortSignal;
}

export async function listTransactions({ type, limit, offset, signal }: ListTransactionsParams): Promise<TransactionListResult> {
  const response = await httpClient.get<ApiSuccess<TransactionListResult>>('/v1/transactions', {
    params: { type, limit, offset },
    signal,
  });
  return response.data.data;
}
