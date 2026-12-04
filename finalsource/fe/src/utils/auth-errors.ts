import axios from 'axios';
import type { ApiError } from '../api/types';

export function getApiError(error: unknown): ApiError | null {
  if (axios.isAxiosError<ApiError>(error) && error.response?.data && error.response.data.success === false) return error.response.data;
  return null;
}

export function getNetworkErrorMessage(error: unknown): string {
  return axios.isAxiosError(error) && !error.response
    ? 'Unable to connect. Please check your connection and try again.'
    : 'Unable to complete your request. Please try again later.';
}

export function errorMessage(error: ApiError): string {
  return Array.isArray(error.message) ? error.message.join(' ') : error.message;
}
