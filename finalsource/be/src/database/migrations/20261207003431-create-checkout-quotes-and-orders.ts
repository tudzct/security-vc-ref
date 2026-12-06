import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCheckoutQuotesAndOrders20261207003431 implements MigrationInterface {
  name = 'CreateCheckoutQuotesAndOrders20261207003431';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE catalog_product_variants ADD inventory_quantity INT UNSIGNED NOT NULL DEFAULT 0');
    await queryRunner.query(`CREATE TABLE checkout_quotes (
      id CHAR(36) NOT NULL,
      browser_context_token_hash CHAR(64) NOT NULL,
      cart_id_snapshot CHAR(36) NOT NULL,
      cart_revision INT UNSIGNED NOT NULL,
      contact_snapshot JSON NOT NULL,
      billing_address_snapshot JSON NOT NULL,
      shipping_address_snapshot JSON NULL,
      payment_method VARCHAR(32) NOT NULL,
      order_notes VARCHAR(500) NULL,
      currency CHAR(3) NOT NULL DEFAULT 'USD',
      subtotal_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      discount_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      shipping_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      tax_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      total_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      expires_at DATETIME(3) NOT NULL,
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_checkout_quotes PRIMARY KEY (id),
      CONSTRAINT chk_checkout_quotes_payment_method CHECK (payment_method = 'CASH_ON_DELIVERY'),
      INDEX idx_checkout_quotes_context_created (browser_context_token_hash, created_at),
      INDEX idx_checkout_quotes_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE checkout_quote_items (
      quote_id CHAR(36) NOT NULL,
      position INT UNSIGNED NOT NULL,
      product_id_snapshot CHAR(36) NOT NULL,
      variant_id_snapshot CHAR(36) NOT NULL,
      name_snapshot VARCHAR(255) NOT NULL,
      options_snapshot JSON NOT NULL,
      image_url_snapshot VARCHAR(2048) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      unit_price_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      line_total_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      CONSTRAINT pk_checkout_quote_items PRIMARY KEY (quote_id, position),
      CONSTRAINT fk_checkout_quote_items_checkout_quotes FOREIGN KEY (quote_id) REFERENCES checkout_quotes(id) ON DELETE CASCADE,
      CONSTRAINT chk_checkout_quote_items_quantity CHECK (quantity BETWEEN 1 AND 99)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE orders (
      id CHAR(36) NOT NULL,
      quote_id CHAR(36) NOT NULL,
      browser_context_token_hash CHAR(64) NOT NULL,
      cart_id_snapshot CHAR(36) NOT NULL,
      cart_revision INT UNSIGNED NOT NULL,
      order_number VARCHAR(32) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'PLACED',
      payment_method VARCHAR(32) NOT NULL DEFAULT 'CASH_ON_DELIVERY',
      payment_status VARCHAR(16) NOT NULL DEFAULT 'UNPAID',
      currency CHAR(3) NOT NULL DEFAULT 'USD',
      total_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      contact_snapshot JSON NOT NULL,
      billing_address_snapshot JSON NOT NULL,
      shipping_address_snapshot JSON NOT NULL,
      order_notes VARCHAR(500) NULL,
      placed_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_orders PRIMARY KEY (id),
      CONSTRAINT uq_orders_quote_id UNIQUE (quote_id),
      CONSTRAINT uq_orders_order_number UNIQUE (order_number),
      CONSTRAINT uq_orders_cart_id_revision UNIQUE (cart_id_snapshot, cart_revision),
      CONSTRAINT fk_orders_checkout_quotes FOREIGN KEY (quote_id) REFERENCES checkout_quotes(id) ON DELETE RESTRICT,
      CONSTRAINT chk_orders_status CHECK (status = 'PLACED'),
      CONSTRAINT chk_orders_payment_method CHECK (payment_method = 'CASH_ON_DELIVERY'),
      CONSTRAINT chk_orders_payment_status CHECK (payment_status = 'UNPAID'),
      CONSTRAINT chk_orders_currency CHECK (currency = 'USD'),
      INDEX idx_orders_context_created (browser_context_token_hash, created_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE order_items (
      id CHAR(36) NOT NULL,
      order_id CHAR(36) NOT NULL,
      position INT UNSIGNED NOT NULL,
      product_id_snapshot CHAR(36) NOT NULL,
      variant_id_snapshot CHAR(36) NOT NULL,
      name_snapshot VARCHAR(255) NOT NULL,
      options_snapshot JSON NOT NULL,
      image_url_snapshot VARCHAR(2048) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      unit_price_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      line_total_cents DECIMAL(19,4) UNSIGNED NOT NULL,
      CONSTRAINT pk_order_items PRIMARY KEY (id),
      CONSTRAINT fk_order_items_orders FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      CONSTRAINT uq_order_items_order_position UNIQUE (order_id, position),
      CONSTRAINT chk_order_items_quantity CHECK (quantity BETWEEN 1 AND 99)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE order_items');
    await queryRunner.query('DROP TABLE orders');
    await queryRunner.query('DROP TABLE checkout_quote_items');
    await queryRunner.query('DROP TABLE checkout_quotes');
    await queryRunner.query('ALTER TABLE catalog_product_variants DROP COLUMN inventory_quantity');
  }
}
