import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAccountOrderAssociation1795190400000 implements MigrationInterface {
  name = 'AddAccountOrderAssociation1795190400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE checkout_quotes
      ADD customer_id CHAR(36) NULL DEFAULT NULL,
      ADD INDEX idx_checkout_quotes_customer_id (customer_id),
      ADD CONSTRAINT fk_checkout_quotes_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE RESTRICT`);
    await queryRunner.query(`ALTER TABLE orders
      ADD customer_id CHAR(36) NULL DEFAULT NULL,
      ADD INDEX idx_orders_customer_placed_at_id (customer_id, placed_at, id),
      ADD CONSTRAINT fk_orders_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE RESTRICT`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE orders DROP FOREIGN KEY fk_orders_customers, DROP INDEX idx_orders_customer_placed_at_id, DROP COLUMN customer_id');
    await queryRunner.query('ALTER TABLE checkout_quotes DROP FOREIGN KEY fk_checkout_quotes_customers, DROP INDEX idx_checkout_quotes_customer_id, DROP COLUMN customer_id');
  }
}
