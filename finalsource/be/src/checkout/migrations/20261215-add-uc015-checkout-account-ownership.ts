import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUc015CheckoutAccountOwnership1797292800000 implements MigrationInterface {
  name = 'AddUc015CheckoutAccountOwnership1797292800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE checkout_quotes ADD COLUMN customer_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL');
    await queryRunner.query('ALTER TABLE checkout_quotes ADD INDEX idx_checkout_quotes_customer_id (customer_id)');
    await queryRunner.query('ALTER TABLE checkout_quotes ADD CONSTRAINT fk_checkout_quotes_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE RESTRICT');
    await queryRunner.query('ALTER TABLE checkout_orders ADD COLUMN customer_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL');
    await queryRunner.query('ALTER TABLE checkout_orders ADD INDEX idx_checkout_orders_customer_placed_id (customer_id, placed_at, id)');
    await queryRunner.query('ALTER TABLE checkout_orders ADD CONSTRAINT fk_checkout_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE RESTRICT');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE checkout_orders DROP FOREIGN KEY fk_checkout_orders_customer');
    await queryRunner.query('ALTER TABLE checkout_orders DROP INDEX idx_checkout_orders_customer_placed_id');
    await queryRunner.query('ALTER TABLE checkout_orders DROP COLUMN customer_id');
    await queryRunner.query('ALTER TABLE checkout_quotes DROP FOREIGN KEY fk_checkout_quotes_customer');
    await queryRunner.query('ALTER TABLE checkout_quotes DROP INDEX idx_checkout_quotes_customer_id');
    await queryRunner.query('ALTER TABLE checkout_quotes DROP COLUMN customer_id');
  }
}
