import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBrowserSessions1794156000000 implements MigrationInterface {
  name = 'AddBrowserSessions1794156000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE customers DROP CHECK chk_customers_status');
    await queryRunner.query("ALTER TABLE customers ADD CONSTRAINT chk_customers_status CHECK (status IN ('ACTIVE','INACTIVE'))");
    await queryRunner.query('ALTER TABLE customers MODIFY email_verified_at DATETIME(3) NULL');
    await queryRunner.query(`CREATE TABLE browser_sessions (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      token_digest BINARY(32) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_sessions PRIMARY KEY (id),
      CONSTRAINT uq_browser_sessions_token_digest UNIQUE (token_digest),
      CONSTRAINT fk_browser_sessions_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      INDEX idx_browser_sessions_customer_id (customer_id),
      INDEX idx_browser_sessions_expires_at (expires_at)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_sessions');
    const unverified: unknown = await queryRunner.query('SELECT COUNT(*) AS count FROM customers WHERE email_verified_at IS NULL');
    const inactive: unknown = await queryRunner.query("SELECT COUNT(*) AS count FROM customers WHERE status <> 'ACTIVE'");
    if (readCount(unverified) > 0 || readCount(inactive) > 0) {
      throw new Error('Cannot roll back UC-002 while inactive or unverified customers exist');
    }
    await queryRunner.query('ALTER TABLE customers MODIFY email_verified_at DATETIME(3) NOT NULL');
    await queryRunner.query('ALTER TABLE customers DROP CHECK chk_customers_status');
    await queryRunner.query("ALTER TABLE customers ADD CONSTRAINT chk_customers_status CHECK (status IN ('ACTIVE'))");
  }
}

function readCount(result: unknown): number {
  if (!Array.isArray(result)) return 0;
  const row: unknown = result[0];
  if (typeof row !== 'object' || row === null || !('count' in row)) return 0;
  const count = row.count;
  return typeof count === 'string' || typeof count === 'number' ? Number(count) : 0;
}
