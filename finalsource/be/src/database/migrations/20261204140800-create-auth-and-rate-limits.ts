import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuthAndRateLimits20261204140800 implements MigrationInterface {
  name = 'CreateAuthAndRateLimits20261204140800';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customers (
      id CHAR(36) NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(254) NOT NULL,
      password_hash VARCHAR(60) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
      email_verified_at DATETIME(3) NOT NULL,
      terms_accepted_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_customers PRIMARY KEY (id),
      CONSTRAINT uq_customers_email UNIQUE (email),
      CONSTRAINT chk_customers_status CHECK (status IN ('ACTIVE'))
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE pending_registrations (
      id CHAR(36) NOT NULL,
      current_registration_email VARCHAR(254) NULL,
      email VARCHAR(254) NULL,
      full_name VARCHAR(100) NULL,
      password_hash VARCHAR(60) NULL,
      terms_accepted_at DATETIME(3) NULL,
      verification_code_hash CHAR(64) NULL,
      issued_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      verification_attempt_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
      code_version INT UNSIGNED NOT NULL DEFAULT 1,
      last_send_attempt_at DATETIME(3) NULL,
      resend_available_at DATETIME(3) NULL,
      state VARCHAR(24) NOT NULL DEFAULT 'PENDING_DELIVERY',
      invalidated_at DATETIME(3) NULL,
      invalidation_reason VARCHAR(32) NULL,
      consumed_at DATETIME(3) NULL,
      cleanup_eligible_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_pending_registrations PRIMARY KEY (id),
      CONSTRAINT uq_pending_registrations_current_email UNIQUE (current_registration_email),
      CONSTRAINT chk_pending_registrations_state CHECK (state IN ('PENDING_DELIVERY', 'PENDING', 'CONSUMED', 'INVALIDATED')),
      CONSTRAINT chk_pending_registrations_attempt_count CHECK (verification_attempt_count <= 5),
      INDEX idx_pending_registrations_email (email),
      INDEX idx_pending_registrations_state_expiry (state, expires_at),
      INDEX idx_pending_registrations_cleanup (cleanup_eligible_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE rate_limit_keys (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      scope VARCHAR(32) NOT NULL,
      subject_hash CHAR(64) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_rate_limit_keys PRIMARY KEY (id),
      CONSTRAINT uq_rate_limit_keys_scope_subject UNIQUE (scope, subject_hash)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE rate_limit_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      rate_limit_key_id BIGINT UNSIGNED NOT NULL,
      occurred_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_rate_limit_events PRIMARY KEY (id),
      CONSTRAINT fk_rate_limit_events_rate_limit_keys FOREIGN KEY (rate_limit_key_id) REFERENCES rate_limit_keys(id) ON DELETE CASCADE,
      INDEX idx_rate_limit_events_key_time (rate_limit_key_id, occurred_at)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE rate_limit_events');
    await queryRunner.query('DROP TABLE rate_limit_keys');
    await queryRunner.query('DROP TABLE pending_registrations');
    await queryRunner.query('DROP TABLE customers');
  }
}
