import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUc015AccountOrderOwnership1793330000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE checkout_quotes ADD account_id char(36) NULL AFTER cart_id, ADD INDEX idx_checkout_quotes_account_id (account_id), ADD CONSTRAINT fk_checkout_quotes_customer_account FOREIGN KEY (account_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE NO ACTION');
    await queryRunner.query('ALTER TABLE orders ADD account_id char(36) NULL AFTER quote_id, ADD INDEX idx_orders_account_placed_id (account_id, placed_at, id), ADD CONSTRAINT fk_orders_customer_account FOREIGN KEY (account_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE NO ACTION');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const quoteRows: unknown = await queryRunner.query('SELECT COUNT(*) AS count FROM checkout_quotes WHERE account_id IS NOT NULL');
    const orderRows: unknown = await queryRunner.query('SELECT COUNT(*) AS count FROM orders WHERE account_id IS NOT NULL');
    if (readCount(quoteRows) > 0 || readCount(orderRows) > 0) {
      throw new Error('Cannot roll back UC-015 while account ownership associations exist.');
    }
    await queryRunner.query('ALTER TABLE orders DROP FOREIGN KEY fk_orders_customer_account, DROP INDEX idx_orders_account_placed_id, DROP COLUMN account_id');
    await queryRunner.query('ALTER TABLE checkout_quotes DROP FOREIGN KEY fk_checkout_quotes_customer_account, DROP INDEX idx_checkout_quotes_account_id, DROP COLUMN account_id');
  }
}

function readCount(value: unknown): number {
  if (!Array.isArray(value) || value.length !== 1) throw new Error('Unable to verify UC-015 ownership associations for rollback.');
  const row: unknown = value[0];
  if (typeof row !== 'object' || row === null || !('count' in row)) throw new Error('Unable to verify UC-015 ownership associations for rollback.');
  const count = Number(row.count);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Unable to verify UC-015 ownership associations for rollback.');
  return count;
}
