import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRegistrationVerificationSchema1794075000000 implements MigrationInterface {
  name = 'CreateRegistrationVerificationSchema1794075000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customers (
      id CHAR(36) NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(254) NOT NULL,
      normalized_email VARCHAR(254) NOT NULL,
      password_hash VARCHAR(60) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
      email_verified_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_customers PRIMARY KEY (id),
      CONSTRAINT uq_customers_normalized_email UNIQUE (normalized_email),
      CONSTRAINT chk_customers_status CHECK (status IN ('ACTIVE'))
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE pending_registrations (
      id CHAR(36) NOT NULL,
      normalized_email VARCHAR(254) NULL,
      current_email_key VARCHAR(254) NULL,
      full_name VARCHAR(100) NULL,
      password_hash VARCHAR(60) NULL,
      terms_accepted_at DATETIME(3) NULL,
      verification_code_digest BINARY(32) NULL,
      state VARCHAR(24) NOT NULL DEFAULT 'PENDING_DELIVERY',
      issued_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      verification_attempt_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
      code_version INT UNSIGNED NOT NULL DEFAULT 1,
      last_send_attempt_at DATETIME(3) NOT NULL,
      resend_available_at DATETIME(3) NOT NULL,
      invalidated_at DATETIME(3) NULL,
      invalidation_reason VARCHAR(32) NULL,
      consumed_at DATETIME(3) NULL,
      cleanup_eligible_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_pending_registrations PRIMARY KEY (id),
      CONSTRAINT uq_pending_registrations_current_email_key UNIQUE (current_email_key),
      CONSTRAINT chk_pending_registrations_state CHECK (state IN ('PENDING_DELIVERY','PENDING','CONSUMED','INVALIDATED')),
      CONSTRAINT chk_pending_registrations_attempt_count CHECK (verification_attempt_count BETWEEN 0 AND 5),
      INDEX idx_pending_registrations_normalized_email (normalized_email),
      INDEX idx_pending_registrations_state_expires_at (state, expires_at),
      INDEX idx_pending_registrations_cleanup_eligible_at (cleanup_eligible_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE rate_limit_scopes (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      scope_type VARCHAR(24) NOT NULL,
      scope_key_digest BINARY(32) NOT NULL,
      endpoint_group VARCHAR(24) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_rate_limit_scopes PRIMARY KEY (id),
      CONSTRAINT uq_rate_limit_scopes_type_key_group UNIQUE (scope_type, scope_key_digest, endpoint_group)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE rate_limit_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      rate_limit_scope_id BIGINT UNSIGNED NOT NULL,
      occurred_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_rate_limit_events PRIMARY KEY (id),
      CONSTRAINT fk_rate_limit_events_rate_limit_scopes FOREIGN KEY (rate_limit_scope_id) REFERENCES rate_limit_scopes(id) ON DELETE CASCADE,
      INDEX idx_rate_limit_events_scope_occurred_at (rate_limit_scope_id, occurred_at),
      INDEX idx_rate_limit_events_expires_at (expires_at)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE rate_limit_events');
    await queryRunner.query('DROP TABLE rate_limit_scopes');
    await queryRunner.query('DROP TABLE pending_registrations');
    await queryRunner.query('DROP TABLE customers');
  }
}
