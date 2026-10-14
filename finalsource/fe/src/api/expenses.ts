import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface ExpenseSummaryItem { month: string; totalExpense: number }
export interface ExpenseSummary { data: ExpenseSummaryItem[] }
export async function getExpenseSummary(accessToken: string | undefined, userId: number | undefined, signal: AbortSignal): Promise<ExpenseSummaryItem[]> {
  const response = await httpClient.get<ApiSuccess<ExpenseSummary>>('/v1/expenses/summary', {
    params: { userId }, signal,
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  return response.data.data.data;
}

export interface ExpenseBreakdownItem {
  category: string;
  Total: number;
  changePercent: number | null;
  subCategories: { item_description: string; amount: number; date: string }[];
}
export async function fetchExpensesBreakdown(month: string, accessToken: string | undefined, signal: AbortSignal): Promise<ExpenseBreakdownItem[]> {
  const response = await httpClient.get<ApiSuccess<{ data: ExpenseBreakdownItem[] }>>('/v1/expenses/breakdown', {
    params: { month }, signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  return response.data.data.data;
}
