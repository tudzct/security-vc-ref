import { EntitySchema } from 'typeorm';
import type { DbRow } from '../sessions/session-data';
export const StreamStartJobs = new EntitySchema<DbRow>({ name: 'StreamStartJobs', tableName: 'stream_start_jobs', columns: {
  id: { name: 'id', type: 'char', length: 36, primary: true },
  liveStreamId: { name: 'live_stream_id', type: 'char', length: 36 },
  startingVersion: { name: 'starting_version', type: 'int' },
  status: { name: 'status', type: 'enum', enum: ['PENDING', 'LIVE', 'FAILED', 'STALE'], default: 'PENDING' },
  deadlineAt: { name: 'deadline_at', type: 'datetime', precision: 3 },
  nextAttemptAt: { name: 'next_attempt_at', type: 'datetime', precision: 3 },
  createdAt: { name: 'created_at', type: 'datetime', precision: 3 },
  updatedAt: { name: 'updated_at', type: 'datetime', precision: 3 },
  completedAt: { name: 'completed_at', type: 'datetime', precision: 3, nullable: true },
} });
