import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc001RegistrationTables1796118500000 implements MigrationInterface {
  name = 'CreateUc001RegistrationTables1796118500000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customers (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      full_name VARCHAR(100) CHARACTER SET utf8mb4 NOT NULL,
      email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
      password_hash VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      status VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      email_verified_at DATETIME(3) NOT NULL,
      terms_accepted_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id), UNIQUE KEY uq_customers_email (email),
      CONSTRAINT chk_customers_email_lowercase CHECK (email = LOWER(email))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await queryRunner.query(`CREATE TABLE pending_registrations (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      normalized_email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
      full_name VARCHAR(100) CHARACTER SET utf8mb4 NULL,
      password_hash VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL,
      terms_accepted_at DATETIME(3) NULL,
      verification_code_hmac CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
      issued_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
      verification_attempt_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
      code_version INT UNSIGNED NOT NULL DEFAULT 1,
      last_send_attempt_at DATETIME(3) NOT NULL, resend_available_at DATETIME(3) NOT NULL,
      invalidated_at DATETIME(3) NULL, invalidation_reason VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NULL,
      consumed_at DATETIME(3) NULL, cleanup_eligible_at DATETIME(3) NOT NULL,
      state VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      is_current_registration TINYINT(1) NOT NULL DEFAULT 1,
      current_email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin GENERATED ALWAYS AS (CASE WHEN is_current_registration = 1 THEN normalized_email ELSE NULL END) STORED,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id), UNIQUE KEY uq_pending_registrations_current_email (current_email),
      KEY idx_pending_registrations_state_expires_at (state, expires_at), KEY idx_pending_registrations_cleanup_eligible_at (cleanup_eligible_at),
      CONSTRAINT chk_pending_registrations_state CHECK (state IN ('PENDING_DELIVERY','PENDING','CONSUMED','INVALIDATED')),
      CONSTRAINT chk_pending_registrations_attempt_count CHECK (verification_attempt_count <= 5),
      CONSTRAINT chk_pending_registrations_code_version CHECK (code_version >= 1),
      CONSTRAINT chk_pending_registrations_invalidation_reason CHECK (invalidation_reason IS NULL OR invalidation_reason IN ('ATTEMPTS_EXHAUSTED','DELIVERY_FAILED','SUPERSEDED','EXPIRED'))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await queryRunner.query(`CREATE TABLE rate_limit_scopes (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      scope_type VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      key_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id), UNIQUE KEY uq_rate_limit_scopes_type_key (scope_type,key_hash), KEY idx_rate_limit_scopes_updated_at (updated_at),
      CONSTRAINT chk_rate_limit_scopes_type CHECK (scope_type IN ('IP','EMAIL','REGISTRATION'))
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE rate_limit_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, rate_limit_scope_id BIGINT UNSIGNED NOT NULL,
      action_group VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      occurred_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
      PRIMARY KEY (id), KEY idx_rate_limit_events_scope_group_time (rate_limit_scope_id,action_group,occurred_at), KEY idx_rate_limit_events_expires_at (expires_at),
      CONSTRAINT fk_rate_limit_events_scope FOREIGN KEY (rate_limit_scope_id) REFERENCES rate_limit_scopes(id) ON DELETE CASCADE,
      CONSTRAINT chk_rate_limit_events_action_group CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY'))
    ) ENGINE=InnoDB`);
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE rate_limit_events');
    await queryRunner.query('DROP TABLE rate_limit_scopes');
    await queryRunner.query('DROP TABLE pending_registrations');
    await queryRunner.query('DROP TABLE customers');
  }
}
