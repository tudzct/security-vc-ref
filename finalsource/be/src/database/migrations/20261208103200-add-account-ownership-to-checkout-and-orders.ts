import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAccountOwnershipToCheckoutAndOrders20261208103200 implements MigrationInterface {
  name = 'AddAccountOwnershipToCheckoutAndOrders20261208103200';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE checkout_quotes ADD COLUMN account_id CHAR(36) NULL');
    await queryRunner.query('ALTER TABLE checkout_quotes ADD CONSTRAINT fk_checkout_quotes_customers FOREIGN KEY (account_id) REFERENCES customers(id) ON DELETE RESTRICT');
    await queryRunner.query('ALTER TABLE checkout_quotes ADD INDEX idx_checkout_quotes_account_id (account_id)');
    await queryRunner.query('ALTER TABLE orders ADD COLUMN account_id CHAR(36) NULL');
    await queryRunner.query('ALTER TABLE orders ADD CONSTRAINT fk_orders_customers FOREIGN KEY (account_id) REFERENCES customers(id) ON DELETE RESTRICT');
    await queryRunner.query('ALTER TABLE orders ADD INDEX idx_orders_account_placed_id (account_id, placed_at, id)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE orders DROP INDEX idx_orders_account_placed_id, DROP FOREIGN KEY fk_orders_customers, DROP COLUMN account_id');
    await queryRunner.query('ALTER TABLE checkout_quotes DROP INDEX idx_checkout_quotes_account_id, DROP FOREIGN KEY fk_checkout_quotes_customers, DROP COLUMN account_id');
  }
}
