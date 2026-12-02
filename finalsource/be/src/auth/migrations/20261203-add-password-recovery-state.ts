import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPasswordRecoveryState1796260000000 implements MigrationInterface {
  name = 'AddPasswordRecoveryState1796260000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE customers
      ADD COLUMN session_version INT UNSIGNED NOT NULL DEFAULT 0`);
    await queryRunner.query(`CREATE TABLE password_recovery_links (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      customer_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      code_hmac CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      issued_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      terminal_at DATETIME(3) NULL,
      cleanup_eligible_at DATETIME(3) NOT NULL,
      PRIMARY KEY (id),
      UNIQUE KEY uq_password_recovery_links_code_hmac (code_hmac),
      KEY idx_password_recovery_links_customer_status_issued (customer_id, status, issued_at),
      KEY idx_password_recovery_links_expires_at (expires_at),
      KEY idx_password_recovery_links_cleanup_eligible_at (cleanup_eligible_at),
      CONSTRAINT fk_password_recovery_links_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      CONSTRAINT chk_password_recovery_links_status CHECK (status IN ('ACTIVE','SUPERSEDED','CONSUMED','EXPIRED'))
    ) ENGINE=InnoDB`);
    await queryRunner.query(`ALTER TABLE rate_limit_events
      DROP CHECK chk_rate_limit_events_action_group,
      ADD CONSTRAINT chk_rate_limit_events_action_group
      CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY','LOGIN','RECOVERY_REQUEST','RECOVERY_RESET'))`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE rate_limit_events
      DROP CHECK chk_rate_limit_events_action_group,
      ADD CONSTRAINT chk_rate_limit_events_action_group
      CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY','LOGIN'))`);
    await queryRunner.query('DROP TABLE password_recovery_links');
    await queryRunner.query('ALTER TABLE customers DROP COLUMN session_version');
  }
}
