import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoryNameSnapshotsToCheckoutAndOrders20261208134700 implements MigrationInterface {
  name = 'AddCategoryNameSnapshotsToCheckoutAndOrders20261208134700';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE checkout_quote_items ADD COLUMN category_name_snapshot VARCHAR(120) NULL');
    await queryRunner.query('ALTER TABLE order_items ADD COLUMN category_name_snapshot VARCHAR(120) NULL');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE order_items DROP COLUMN category_name_snapshot');
    await queryRunner.query('ALTER TABLE checkout_quote_items DROP COLUMN category_name_snapshot');
  }
}
