import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderDetailCategorySnapshots1795276800000 implements MigrationInterface {
  name = 'AddOrderDetailCategorySnapshots1795276800000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE checkout_quote_items ADD category_name VARCHAR(160) NULL DEFAULT NULL');
    await queryRunner.query('ALTER TABLE order_items ADD category_name VARCHAR(160) NULL DEFAULT NULL');
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE order_items DROP COLUMN category_name');
    await queryRunner.query('ALTER TABLE checkout_quote_items DROP COLUMN category_name');
  }
}
