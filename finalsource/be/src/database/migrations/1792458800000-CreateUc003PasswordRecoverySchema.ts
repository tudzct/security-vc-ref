import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc003PasswordRecoverySchema1792458800000 implements MigrationInterface {
  name = 'CreateUc003PasswordRecoverySchema1792458800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE password_recovery_requests (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      current_customer_id CHAR(36) NULL,
      token_digest CHAR(64) NOT NULL,
      state VARCHAR(24) NOT NULL DEFAULT 'PENDING_DELIVERY',
      issued_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      consumed_at DATETIME(3) NULL,
      invalidated_at DATETIME(3) NULL,
      invalidation_reason VARCHAR(32) NULL,
      cleanup_eligible_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_password_recovery_requests PRIMARY KEY (id),
      CONSTRAINT uq_password_recovery_requests_current_customer_id UNIQUE (current_customer_id),
      CONSTRAINT uq_password_recovery_requests_token_digest UNIQUE (token_digest),
      CONSTRAINT fk_password_recovery_requests_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE,
      CONSTRAINT chk_password_recovery_requests_state CHECK (state IN ('PENDING_DELIVERY','ACTIVE','CONSUMED','INVALIDATED')),
      CONSTRAINT chk_password_recovery_requests_invalidation_reason CHECK (invalidation_reason IS NULL OR invalidation_reason IN ('SUPERSEDED','DELIVERY_FAILED','DELIVERY_UNCERTAIN','ACCOUNT_INELIGIBLE','PASSWORD_RESET')),
      CONSTRAINT chk_password_recovery_requests_current_customer CHECK ((state IN ('PENDING_DELIVERY','ACTIVE') AND current_customer_id = customer_id) OR (state IN ('CONSUMED','INVALIDATED') AND current_customer_id IS NULL)),
      INDEX idx_password_recovery_requests_state_expires_at (state, expires_at),
      INDEX idx_password_recovery_requests_customer_state_expires_at (customer_id, state, expires_at),
      INDEX idx_password_recovery_requests_cleanup_eligible_at (cleanup_eligible_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query('ALTER TABLE auth_rate_limit_subjects DROP CHECK chk_auth_rate_limit_subjects_scope');
    await queryRunner.query(`ALTER TABLE auth_rate_limit_subjects ADD CONSTRAINT chk_auth_rate_limit_subjects_scope CHECK (scope IN ('VERIFY_REGISTRATION','VERIFY_IP','REGISTER_EMAIL','REGISTER_IP','LOGIN_EMAIL','LOGIN_IP','RECOVERY_EMAIL','RECOVERY_REQUEST_IP','RECOVERY_TOKEN','RECOVERY_RESET_IP'))`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DELETE FROM auth_rate_limit_events WHERE scope IN ('RECOVERY_EMAIL','RECOVERY_REQUEST_IP','RECOVERY_TOKEN','RECOVERY_RESET_IP')");
    await queryRunner.query("DELETE FROM auth_rate_limit_subjects WHERE scope IN ('RECOVERY_EMAIL','RECOVERY_REQUEST_IP','RECOVERY_TOKEN','RECOVERY_RESET_IP')");
    await queryRunner.query('DROP TABLE password_recovery_requests');
    await queryRunner.query('ALTER TABLE auth_rate_limit_subjects DROP CHECK chk_auth_rate_limit_subjects_scope');
    await queryRunner.query(`ALTER TABLE auth_rate_limit_subjects ADD CONSTRAINT chk_auth_rate_limit_subjects_scope CHECK (scope IN ('VERIFY_REGISTRATION','VERIFY_IP','REGISTER_EMAIL','REGISTER_IP','LOGIN_EMAIL','LOGIN_IP'))`);
  }
}
