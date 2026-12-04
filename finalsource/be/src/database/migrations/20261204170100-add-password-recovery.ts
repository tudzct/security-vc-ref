import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPasswordRecovery20261204170100 implements MigrationInterface {
  name = 'AddPasswordRecovery20261204170100';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE customers ADD COLUMN sessions_invalidated_at DATETIME(3) NULL`);
    await queryRunner.query(`CREATE TABLE recovery_links (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      code_hash CHAR(64) NOT NULL,
      issued_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      consumed_at DATETIME(3) NULL,
      invalidated_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_recovery_links PRIMARY KEY (id),
      CONSTRAINT uq_recovery_links_code_hash UNIQUE (code_hash),
      CONSTRAINT fk_recovery_links_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      INDEX idx_recovery_links_customer_state_expiry (customer_id, invalidated_at, consumed_at, expires_at)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE recovery_links');
    await queryRunner.query('ALTER TABLE customers DROP COLUMN sessions_invalidated_at');
  }
}
