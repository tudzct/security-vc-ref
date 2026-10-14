import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface UpcomingBill {
  billId: number;
  userId: number;
  itemDescription: string;
  logoUrl: string;
  dueDate: string;
  lastChargeDate: string;
  Amount: number;
}

export async function fetchUpcomingBills(accessToken: string | undefined, signal: AbortSignal): Promise<UpcomingBill[]> {
  const response = await httpClient.get<ApiSuccess<UpcomingBill[]>>('/v1/bills', {
    signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  return response.data.data;
}
