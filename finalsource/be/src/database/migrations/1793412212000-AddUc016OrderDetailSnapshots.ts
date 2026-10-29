import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUc016OrderDetailSnapshots1793412212000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE orders ADD billing_address json NULL AFTER contact, ADD subtotal_cents bigint UNSIGNED NULL AFTER currency, ADD discount_cents bigint UNSIGNED NULL AFTER subtotal_cents, ADD shipping_cents bigint UNSIGNED NULL AFTER discount_cents, ADD tax_cents bigint UNSIGNED NULL AFTER shipping_cents');
    await queryRunner.query('ALTER TABLE checkout_quote_items ADD category_name varchar(255) NULL AFTER name');
    await queryRunner.query('ALTER TABLE order_items ADD category_name varchar(255) NULL AFTER name');
    await queryRunner.query('UPDATE orders o INNER JOIN checkout_quotes q ON q.id = o.quote_id SET o.billing_address = q.billing_address, o.subtotal_cents = q.subtotal_cents, o.discount_cents = q.discount_cents, o.shipping_cents = q.shipping_cents, o.tax_cents = q.tax_cents');
    const invalid: unknown = await queryRunner.query('SELECT COUNT(*) AS count FROM orders WHERE billing_address IS NULL OR subtotal_cents IS NULL OR discount_cents IS NULL OR shipping_cents IS NULL OR tax_cents IS NULL OR discount_cents > subtotal_cents OR total_cents <> subtotal_cents - discount_cents + shipping_cents + tax_cents OR subtotal_cents > 9007199254740991 OR shipping_cents > 9007199254740991 OR tax_cents > 9007199254740991 OR total_cents > 9007199254740991');
    if (readCount(invalid) !== 0) throw new Error('UC-016 snapshot backfill validation failed.');
    await queryRunner.query('ALTER TABLE orders MODIFY billing_address json NOT NULL, MODIFY subtotal_cents bigint UNSIGNED NOT NULL, MODIFY discount_cents bigint UNSIGNED NOT NULL, MODIFY shipping_cents bigint UNSIGNED NOT NULL, MODIFY tax_cents bigint UNSIGNED NOT NULL');
    await queryRunner.query('ALTER TABLE orders ADD CONSTRAINT chk_orders_subtotal_safe CHECK (subtotal_cents <= 9007199254740991), ADD CONSTRAINT chk_orders_discount_safe CHECK (discount_cents <= subtotal_cents), ADD CONSTRAINT chk_orders_shipping_safe CHECK (shipping_cents <= 9007199254740991), ADD CONSTRAINT chk_orders_tax_safe CHECK (tax_cents <= 9007199254740991), ADD CONSTRAINT chk_orders_total_arithmetic CHECK (total_cents = subtotal_cents - discount_cents + shipping_cents + tax_cents AND total_cents <= 9007199254740991)');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE orders DROP CHECK chk_orders_total_arithmetic, DROP CHECK chk_orders_tax_safe, DROP CHECK chk_orders_shipping_safe, DROP CHECK chk_orders_discount_safe, DROP CHECK chk_orders_subtotal_safe');
    await queryRunner.query('ALTER TABLE order_items DROP COLUMN category_name');
    await queryRunner.query('ALTER TABLE checkout_quote_items DROP COLUMN category_name');
    await queryRunner.query('ALTER TABLE orders DROP COLUMN tax_cents, DROP COLUMN shipping_cents, DROP COLUMN discount_cents, DROP COLUMN subtotal_cents, DROP COLUMN billing_address');
  }
}

function readCount(value: unknown): number {
  if (!Array.isArray(value) || value.length !== 1) throw new Error('Unable to validate UC-016 snapshot backfill.');
  const row: unknown = value[0];
  if (typeof row !== 'object' || row === null || !('count' in row)) throw new Error('Unable to validate UC-016 snapshot backfill.');
  const count = Number(row.count);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Unable to validate UC-016 snapshot backfill.');
  return count;
}
