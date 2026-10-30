import { EntitySchema } from 'typeorm';
import type { DbRow } from './session-data';
export const Departures = new EntitySchema<DbRow>({
  name: 'Departures', tableName: 'departures',
  columns: {
    id: { name: 'id', type: 'char', length: 36, primary: true, nullable: false },
    sessionId: { name: 'session_id', type: 'char', length: 36, nullable: false },
    participantId: { name: 'participant_id', type: 'char', length: 36, nullable: false },
    kind: { name: 'kind', type: 'enum', enum: ['LEAVE', 'END'], nullable: false },
    createdAt: { name: 'created_at', type: 'datetime', precision: 3, nullable: false },
  },
});
