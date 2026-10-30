import type { MigrationInterface, QueryRunner } from 'typeorm';
export class CreateUc17Departures1793384400000 implements MigrationInterface {
  name = 'CreateUc17Departures1793384400000';
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE departures (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      session_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      participant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      kind ENUM('LEAVE','END') NOT NULL,
      created_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_departures PRIMARY KEY (id),
      INDEX idx_departures_session_id_participant_id_created_at (session_id,participant_id,created_at),
      CONSTRAINT fk_departures_sessions FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT fk_departures_participants FOREIGN KEY (session_id,participant_id) REFERENCES participants(session_id,id) ON DELETE RESTRICT ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_cs`);
  }
  async down(runner: QueryRunner): Promise<void> { await runner.query('DROP TABLE departures'); }
}
