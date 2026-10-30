import { EntitySchema } from 'typeorm';
import type { DbRow } from './session-data';

export const ChatMessages = new EntitySchema<DbRow>({
  name: 'ChatMessages', tableName: 'chat_messages',
  columns: {
    id: { name: 'id', type: 'char', length: 36, primary: true, nullable: false },
    sessionId: { name: 'session_id', type: 'char', length: 36, nullable: false },
    senderParticipantId: { name: 'sender_participant_id', type: 'char', length: 36, nullable: false },
    body: { name: 'body', type: 'text', nullable: false },
    sentAt: { name: 'sent_at', type: 'datetime', precision: 3, nullable: false },
    sequence: { name: 'sequence', type: 'bigint', nullable: false },
  },
});
