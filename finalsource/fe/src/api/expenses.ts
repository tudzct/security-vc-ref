import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
export type ExpenseMonth = (typeof monthOrder)[number];

export interface MonthlyExpense {
  month: ExpenseMonth;
  totalExpense: number;
}

export interface ExpenseSummaryPayload {
  data: MonthlyExpense[];
}

export async function getExpenseSummary(signal: AbortSignal): Promise<ExpenseSummaryPayload> {
  const response = await httpClient.get<ApiSuccess<unknown>>('/v1/expenses/summary', { signal });
  return parseExpenseSummary(response.data.data);
}

function parseExpenseSummary(value: unknown): ExpenseSummaryPayload {
  const record = requireExactRecord(value, ['data']);
  if (!Array.isArray(record.data)) throw new Error('Invalid expense summary response');
  const seen = new Set<ExpenseMonth>();
  let previousIndex = -1;
  const data = record.data.map((item) => {
    const row = requireExactRecord(item, ['month', 'totalExpense']);
    if (typeof row.month !== 'string' || !monthOrder.includes(row.month as ExpenseMonth)) throw new Error('Invalid expense summary response');
    const month = row.month as ExpenseMonth;
    const index = monthOrder.indexOf(month);
    if (seen.has(month) || index <= previousIndex) throw new Error('Invalid expense summary response');
    if (typeof row.totalExpense !== 'number' || !Number.isFinite(row.totalExpense) || row.totalExpense < 0) throw new Error('Invalid expense summary response');
    seen.add(month);
    previousIndex = index;
    return { month, totalExpense: row.totalExpense };
  });
  return { data };
}

function requireExactRecord(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('Invalid expense summary response');
  const record = value as Record<string, unknown>;
  const actualKeys = Object.keys(record).sort();
  const expectedKeys = [...keys].sort();
  if (actualKeys.length !== expectedKeys.length || actualKeys.some((key, index) => key !== expectedKeys[index])) throw new Error('Invalid expense summary response');
  return record;
}
