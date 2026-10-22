import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc002SessionSchema1792345000000 implements MigrationInterface {
  name = 'CreateUc002SessionSchema1792345000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE auth_sessions (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      token_digest CHAR(64) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_auth_sessions PRIMARY KEY (id),
      CONSTRAINT uq_auth_sessions_token_digest UNIQUE (token_digest),
      CONSTRAINT fk_auth_sessions_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE,
      INDEX idx_auth_sessions_expires_at (expires_at),
      INDEX idx_auth_sessions_customer_expires_at (customer_id, expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query('ALTER TABLE auth_rate_limit_subjects DROP CHECK chk_auth_rate_limit_subjects_scope');
    await queryRunner.query(`ALTER TABLE auth_rate_limit_subjects ADD CONSTRAINT chk_auth_rate_limit_subjects_scope CHECK (scope IN ('VERIFY_REGISTRATION','VERIFY_IP','REGISTER_EMAIL','REGISTER_IP','LOGIN_EMAIL','LOGIN_IP'))`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DELETE FROM auth_rate_limit_events WHERE scope IN ('LOGIN_EMAIL','LOGIN_IP')");
    await queryRunner.query("DELETE FROM auth_rate_limit_subjects WHERE scope IN ('LOGIN_EMAIL','LOGIN_IP')");
    await queryRunner.query('DROP TABLE auth_sessions');
    await queryRunner.query('ALTER TABLE auth_rate_limit_subjects DROP CHECK chk_auth_rate_limit_subjects_scope');
    await queryRunner.query(`ALTER TABLE auth_rate_limit_subjects ADD CONSTRAINT chk_auth_rate_limit_subjects_scope CHECK (scope IN ('VERIFY_REGISTRATION','VERIFY_IP','REGISTER_EMAIL','REGISTER_IP'))`);
  }
}
