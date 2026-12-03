import { MigrationInterface, QueryRunner } from 'typeorm';

/** UC-001 schema; rollback is intentionally disabled because it destroys account data. */
export class CreateRegistration1796227621000 implements MigrationInterface {
  name = 'CreateRegistration1796227621000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE users (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
      password_hash VARCHAR(60) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      email_verified_at DATETIME(3) NOT NULL,
      terms_accepted_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_users PRIMARY KEY (id),
      CONSTRAINT uq_users_email UNIQUE (email),
      CONSTRAINT chk_users_status_active CHECK (status = 'ACTIVE')
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE pending_registrations (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL DEFAULT NULL,
      full_name VARCHAR(100) NULL DEFAULT NULL,
      password_hash VARCHAR(60) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
      terms_accepted_at DATETIME(3) NULL DEFAULT NULL,
      code_digest BINARY(32) NULL DEFAULT NULL,
      state VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      issued_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
      verification_attempt_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
      code_version INT UNSIGNED NOT NULL DEFAULT 1,
      last_send_attempt_at DATETIME(3) NOT NULL, resend_available_at DATETIME(3) NOT NULL,
      invalidated_at DATETIME(3) NULL DEFAULT NULL,
      invalidation_reason VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
      consumed_at DATETIME(3) NULL DEFAULT NULL, cleanup_eligible_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_pending_registrations PRIMARY KEY (id),
      CONSTRAINT chk_pending_registrations_state CHECK (state IN ('PENDING_DELIVERY','PENDING','CONSUMED','INVALIDATED')),
      CONSTRAINT chk_pending_registrations_attempts CHECK (verification_attempt_count BETWEEN 0 AND 5),
      CONSTRAINT chk_pending_registrations_code_version CHECK (code_version >= 1),
      INDEX idx_pending_registrations_email_state (email, state),
      INDEX idx_pending_registrations_expires_at (expires_at),
      INDEX idx_pending_registrations_cleanup_eligible_at (cleanup_eligible_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE registration_email_locks (
      id BINARY(32) NOT NULL, expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_registration_email_locks PRIMARY KEY (id),
      INDEX idx_registration_email_locks_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE rate_limit_buckets (
      id BINARY(32) NOT NULL,
      scope VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      expires_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_rate_limit_buckets PRIMARY KEY (id),
      CONSTRAINT chk_rate_limit_buckets_scope CHECK (scope IN ('REGISTER_EMAIL','REGISTER_IP','VERIFY_ID','VERIFY_IP')),
      INDEX idx_rate_limit_buckets_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE rate_limit_events (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      bucket_id BINARY(32) NOT NULL, admitted_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_rate_limit_events PRIMARY KEY (id),
      CONSTRAINT fk_rate_limit_events_rate_limit_buckets FOREIGN KEY (bucket_id) REFERENCES rate_limit_buckets(id) ON DELETE CASCADE,
      INDEX idx_rate_limit_events_bucket_id_admitted_at (bucket_id, admitted_at),
      INDEX idx_rate_limit_events_expires_at (expires_at)
    ) ENGINE=InnoDB`);
  }

  async down(_queryRunner: QueryRunner): Promise<void> {
    throw new Error('Destructive rollback requires separate researcher approval');
  }
}
