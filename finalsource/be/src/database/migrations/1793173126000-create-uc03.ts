import type { MigrationInterface, QueryRunner } from 'typeorm';
export class CreateUc03StreamStartJobs1793173126000 implements MigrationInterface {
  name = 'CreateUc03StreamStartJobs1793173126000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE stream_start_jobs (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      live_stream_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      starting_version INT NOT NULL,
      status ENUM('PENDING','LIVE','FAILED','STALE') NOT NULL DEFAULT 'PENDING',
      deadline_at DATETIME(3) NOT NULL, next_attempt_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL, completed_at DATETIME(3) NULL,
      CONSTRAINT uq_stream_start_jobs_live_stream_id_starting_version UNIQUE(live_stream_id,starting_version),
      INDEX idx_stream_start_jobs_status_next_attempt_at(status,next_attempt_at),
      CONSTRAINT chk_stream_start_jobs_starting_version CHECK(starting_version>0),
      CONSTRAINT chk_stream_start_jobs_deadline CHECK(deadline_at>created_at),
      CONSTRAINT chk_stream_start_jobs_completion CHECK((status='PENDING' AND completed_at IS NULL) OR (status<>'PENDING' AND completed_at IS NOT NULL)),
      CONSTRAINT fk_stream_start_jobs_live_stream FOREIGN KEY(live_stream_id) REFERENCES live_streams(id) ON DELETE RESTRICT ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_cs`);
  }
  down(): Promise<void> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval.')); }
}
