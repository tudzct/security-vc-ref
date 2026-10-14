import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';

export interface GoalsOverview {
  savingGoal: { goal_id: number; goal_type: 'Saving'; target_amount: number; target_achieved: number; start_date: string; end_date: string } | null;
  expenseGoals: { goal_id: number; category: string; target_amount: number }[];
}
export interface CreateGoalInput {
  goal_type: 'Saving' | 'Expense'; category_id: number | null; target_amount: number; start_date: string; end_date: string;
}
export interface GoalCategory { category_id: number; name: string }
export async function fetchGoalCategories(accessToken: string | undefined, signal: AbortSignal): Promise<GoalCategory[]> {
  const response = await httpClient.get<ApiSuccess<GoalCategory[]>>('/v1/categories', { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  return response.data.data;
}
export async function createGoal(input: CreateGoalInput, accessToken: string | undefined, signal: AbortSignal): Promise<{ goal_id: number }> {
  const response = await httpClient.post<ApiSuccess<{ goal_id: number }>>('/v1/goals', input, { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  return response.data.data;
}
export async function fetchGoals(accessToken: string | undefined, signal: AbortSignal): Promise<GoalsOverview> {
  const response = await httpClient.get<ApiSuccess<GoalsOverview>>('/v1/goals', { signal, headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
  return response.data.data;
}
