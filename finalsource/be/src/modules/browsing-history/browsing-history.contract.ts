import { HttpException } from '@nestjs/common';
import { IsBoolean, IsUUID } from 'class-validator';

export class HistoryPreferenceDto {
  @IsBoolean()
  enabled!: boolean;
}

export class RecordHistoryViewDto {
  @IsUUID()
  productId!: string;
}

const errors = {
  VALIDATION_ERROR: [400, 'Please correct the highlighted fields.'],
  UNAUTHENTICATED: [401, 'You must sign in to continue.'],
  PRODUCT_NOT_FOUND: [404, 'This product is not available.'],
  HISTORY_CHANGED: [409, 'Your browsing history changed. Reload to see the latest entries.'],
  CATALOG_UNAVAILABLE: [503, 'The product catalog is temporarily unavailable. Please try again later.'],
  HISTORY_UNAVAILABLE: [503, 'Browsing history is temporarily unavailable. Please try again later.'],
} as const;

export function historyError(code: keyof typeof errors): HttpException {
  const [status, message] = errors[code];
  return new HttpException({ code, message }, status);
}

export type HistoryQuery = { q: string; date?: string; page: bigint; revision?: bigint };

function decimal(value: string, positive: boolean): bigint {
  if (!/^\d+$/.test(value)) throw historyError('VALIDATION_ERROR');
  const number = BigInt(value);
  if (positive && number === 0n) throw historyError('VALIDATION_ERROR');
  return number;
}

export function parseHistoryQuery(params: URLSearchParams): HistoryQuery {
  const seen = new Set<string>();
  for (const name of params.keys()) {
    if (!['q', 'date', 'page', 'revision'].includes(name) || seen.has(name)) {
      throw historyError('VALIDATION_ERROR');
    }
    seen.add(name);
  }
  const q = (params.get('q') ?? '').trim();
  if (Array.from(q).length > 100) throw historyError('VALIDATION_ERROR');
  const date = params.get('date') ?? undefined;
  if (date !== undefined) {
    const parsed = new Date(`${date}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000') ||
        !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
      throw historyError('VALIDATION_ERROR');
    }
  }
  const page = decimal(params.get('page') ?? '1', true);
  const revision = params.has('revision') ? decimal(params.get('revision') ?? '', false) : undefined;
  if ((page > 1n) !== (revision !== undefined) || page > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw historyError('VALIDATION_ERROR');
  }
  return { q, date, page, revision };
}
