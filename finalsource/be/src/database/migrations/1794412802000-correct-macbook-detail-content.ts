import { MigrationInterface, QueryRunner } from 'typeorm';

export class CorrectMacBookDetailContent1794412802000 implements MigrationInterface {
  name = 'CorrectMacBookDetailContent1794412802000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'UPDATE catalog_products SET shipping_information = ? WHERE slug = ?',
      [JSON.stringify([
        { label: 'Packaging', value: 'Protective retail packaging' },
        { label: 'Delivery', value: 'Delivery time depends on destination' },
      ]), 'apple-macbook-air-rose-gold'],
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'UPDATE catalog_products SET shipping_information = ? WHERE slug = ?',
      [JSON.stringify([]), 'apple-macbook-air-rose-gold'],
    );
  }
}
