import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc09ChatMessages1793278285876 implements MigrationInterface {
  name = 'CreateUc09ChatMessages1793278285876';
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE chat_messages (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      session_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      sender_participant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      body TEXT NOT NULL,
      sent_at DATETIME(3) NOT NULL,
      sequence BIGINT NOT NULL,
      PRIMARY KEY (id),
      CONSTRAINT uq_chat_messages_session_id_sequence UNIQUE (session_id, sequence),
      INDEX idx_chat_messages_session_id_sender_participant_id (session_id, sender_participant_id),
      CONSTRAINT chk_chat_messages_body_shape CHECK (body = TRIM(body) AND CHAR_LENGTH(body) BETWEEN 1 AND 1000),
      CONSTRAINT chk_chat_messages_sequence_positive CHECK (sequence > 0),
      CONSTRAINT fk_chat_messages_sessions FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT fk_chat_messages_participants FOREIGN KEY (session_id, sender_participant_id) REFERENCES participants(session_id, id) ON DELETE RESTRICT ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_cs`);
  }
  down(): Promise<void> {
    throw new Error('Destructive rollback requires separate researcher authorization.');
  }
}
