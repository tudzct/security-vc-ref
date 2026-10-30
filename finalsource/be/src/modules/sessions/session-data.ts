import { ServiceUnavailableException } from '@nestjs/common';
import { EntitySchema } from 'typeorm';
import type { EntityManager, SelectQueryBuilder } from 'typeorm';

export type DbRow = Record<string, unknown>;
export const safeMessage = 'The request could not be completed.';
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export function str(row: DbRow, field: string): string {
  const value = row[field];
  if (typeof value !== 'string') throw new ServiceUnavailableException(safeMessage);
  return value;
}
export function nullableString(row: DbRow, field: string): string | null {
  return row[field] === null ? null : str(row, field);
}
export function integer(row: DbRow, field: string): number {
  const raw = row[field];
  const value = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : raw;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1) throw new ServiceUnavailableException(safeMessage);
  return value;
}
export function bool(row: DbRow, field: string): boolean {
  const value = row[field];
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  throw new ServiceUnavailableException(safeMessage);
}
export function date(row: DbRow, field: string): Date {
  const value = row[field];
  if (!(value instanceof Date) || !Number.isFinite(value.getTime())) throw new ServiceUnavailableException(safeMessage);
  return value;
}
export function instant(row: DbRow, field: string): string | null {
  return row[field] === null ? null : date(row, field).toISOString();
}
export function internalQuery(manager: EntityManager, schema: EntitySchema<DbRow>): SelectQueryBuilder<DbRow> {
  return manager.getRepository(schema).createQueryBuilder('r').select(Object.keys(schema.options.columns).map((key) => `r.${key}`));
}
export function publicRow(row: DbRow, fields: readonly string[], idName?: string): DbRow {
  const result: DbRow = {};
  if (idName) result[idName] = str(row, 'id');
  for (const field of fields) {
    const value = row[field];
    if (value === undefined) throw new ServiceUnavailableException(safeMessage);
    result[field] = value instanceof Date ? value.toISOString() : value;
  }
  if ('version' in result) result.version = integer(row, 'version');
  if ('sequence' in result) result.sequence = integer(row, 'sequence');
  return result;
}
