import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc001RegistrationSchema1792340191000 implements MigrationInterface {
  name = 'CreateUc001RegistrationSchema1792340191000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customers (
      id CHAR(36) NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(254) NOT NULL,
      password_hash CHAR(60) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
      email_verified_at DATETIME(3) NOT NULL,
      terms_accepted_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_customers PRIMARY KEY (id),
      CONSTRAINT uq_customers_email UNIQUE (email),
      CONSTRAINT chk_customers_status CHECK (status = 'ACTIVE')
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE pending_registrations (
      id CHAR(36) NOT NULL,
      normalized_email VARCHAR(254) NULL,
      current_email_key CHAR(64) NULL,
      full_name VARCHAR(100) NULL,
      password_hash CHAR(60) NULL,
      terms_accepted_at DATETIME(3) NULL,
      verification_code_digest CHAR(64) NULL,
      state VARCHAR(24) NOT NULL DEFAULT 'PENDING_DELIVERY',
      verification_attempt_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
      code_version INT UNSIGNED NOT NULL DEFAULT 1,
      issued_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      last_send_attempt_at DATETIME(3) NOT NULL,
      resend_available_at DATETIME(3) NOT NULL,
      invalidated_at DATETIME(3) NULL,
      invalidation_reason VARCHAR(32) NULL,
      consumed_at DATETIME(3) NULL,
      cleanup_eligible_at DATETIME(3) NULL,
      secrets_erased_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_pending_registrations PRIMARY KEY (id),
      CONSTRAINT uq_pending_registrations_current_email_key UNIQUE (current_email_key),
      CONSTRAINT chk_pending_registrations_state CHECK (state IN ('PENDING_DELIVERY','PENDING','CONSUMED','INVALIDATED')),
      CONSTRAINT chk_pending_registrations_attempts CHECK (verification_attempt_count BETWEEN 0 AND 5),
      CONSTRAINT chk_pending_registrations_code_version CHECK (code_version >= 1),
      CONSTRAINT chk_pending_registrations_invalidation_reason CHECK (invalidation_reason IS NULL OR invalidation_reason IN ('ATTEMPTS_EXHAUSTED','DELIVERY_FAILED','DELIVERY_UNCERTAIN','SUPERSEDED','EXPIRED')),
      INDEX idx_pending_registrations_state_expires_at (state, expires_at),
      INDEX idx_pending_registrations_cleanup_eligible_at (cleanup_eligible_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE auth_rate_limit_subjects (
      scope VARCHAR(32) NOT NULL,
      subject_hash CHAR(64) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_auth_rate_limit_subjects PRIMARY KEY (scope, subject_hash),
      CONSTRAINT chk_auth_rate_limit_subjects_scope CHECK (scope IN ('VERIFY_REGISTRATION','VERIFY_IP','REGISTER_EMAIL','REGISTER_IP'))
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE auth_rate_limit_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      scope VARCHAR(32) NOT NULL,
      subject_hash CHAR(64) NOT NULL,
      occurred_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_auth_rate_limit_events PRIMARY KEY (id),
      CONSTRAINT fk_auth_rate_limit_events_subject FOREIGN KEY (scope, subject_hash)
        REFERENCES auth_rate_limit_subjects (scope, subject_hash) ON DELETE CASCADE,
      INDEX idx_auth_rate_limit_events_window (scope, subject_hash, occurred_at)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE auth_rate_limit_events');
    await queryRunner.query('DROP TABLE auth_rate_limit_subjects');
    await queryRunner.query('DROP TABLE pending_registrations');
    await queryRunner.query('DROP TABLE customers');
  }
}
