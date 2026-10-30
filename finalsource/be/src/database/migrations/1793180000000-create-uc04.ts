import type { MigrationInterface, QueryRunner } from 'typeorm';
export class CreateUc04StreamStopJobs1793180000000 implements MigrationInterface {
  name = 'CreateUc04StreamStopJobs1793180000000';
  async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['sessions', 'participants', 'live_streams', 'content_shares', 'stage_requests', 'recordings', 'stream_start_jobs', 'idempotency_records', 'mutation_responses']) {
      if (!(await queryRunner.hasTable(table))) throw new Error('Approved inherited schema is required.');
    }
    await queryRunner.query(`CREATE TABLE stream_stop_jobs (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      live_stream_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      stopped_version INT NOT NULL,
      status ENUM('PENDING','DONE') NOT NULL DEFAULT 'PENDING',
      next_attempt_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL,
      updated_at DATETIME(3) NOT NULL, completed_at DATETIME(3) NULL,
      CONSTRAINT uq_stream_stop_jobs_stream_version UNIQUE(live_stream_id,stopped_version),
      CONSTRAINT chk_stream_stop_jobs_version CHECK(stopped_version>0),
      INDEX idx_stream_stop_jobs_status_next_attempt(status,next_attempt_at),
      CONSTRAINT fk_stream_stop_jobs_live_stream FOREIGN KEY(live_stream_id) REFERENCES live_streams(id) ON DELETE RESTRICT ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_cs`);
  }
  down(): Promise<void> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval.')); }
}
