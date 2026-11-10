import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc019SupportRequests1793580000000 implements MigrationInterface {
  name = 'CreateUc019SupportRequests1793580000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE support_requests (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      submission_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      reference VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
      subject VARCHAR(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
      message VARCHAR(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
      status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'RECEIVED',
      client_ip_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_support_requests PRIMARY KEY (id),
      CONSTRAINT uq_support_requests_submission_id UNIQUE (submission_id),
      CONSTRAINT uq_support_requests_reference UNIQUE (reference),
      CONSTRAINT chk_support_requests_subject CHECK (CHAR_LENGTH(subject) BETWEEN 3 AND 150 AND subject = TRIM(subject)),
      CONSTRAINT chk_support_requests_message CHECK (message IS NULL OR (CHAR_LENGTH(message) BETWEEN 1 AND 2000 AND message = TRIM(message))),
      CONSTRAINT chk_support_requests_status CHECK (status = 'RECEIVED'),
      INDEX idx_support_requests_email_created_at (email, created_at),
      INDEX idx_support_requests_client_ip_hash_created_at (client_ip_hash, created_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE support_request_rate_limit_subjects (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      scope VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      subject_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_support_request_rate_limit_subjects PRIMARY KEY (id),
      CONSTRAINT uq_support_request_rate_limit_subjects_scope_hash UNIQUE (scope, subject_hash),
      CONSTRAINT chk_support_request_rate_limit_subjects_scope CHECK (scope IN ('EMAIL','CLIENT_IP'))
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const requestRows: unknown = await queryRunner.query('SELECT COUNT(*) AS count FROM support_requests');
    const subjectRows: unknown = await queryRunner.query('SELECT COUNT(*) AS count FROM support_request_rate_limit_subjects');
    if (this.readCount(requestRows) > 0 || this.readCount(subjectRows) > 0) {
      throw new Error('Refusing to drop UC-019 support tables while retained data exists.');
    }
    await queryRunner.query('DROP TABLE support_request_rate_limit_subjects');
    await queryRunner.query('DROP TABLE support_requests');
  }

  private readCount(rows: unknown): number {
    if (!Array.isArray(rows) || rows.length !== 1) {
      throw new Error('Unexpected count result while checking UC-019 support tables.');
    }
    const row: unknown = rows[0];
    if (typeof row !== 'object' || row === null || !('count' in row)) {
      throw new Error('Unexpected count row while checking UC-019 support tables.');
    }
    const count: unknown = row.count;
    if (typeof count !== 'string' && typeof count !== 'number') {
      throw new Error('Unexpected count value while checking UC-019 support tables.');
    }
    const parsedCount = Number(count);
    if (!Number.isSafeInteger(parsedCount) || parsedCount < 0) {
      throw new Error('Invalid count value while checking UC-019 support tables.');
    }
    return parsedCount;
  }
}
