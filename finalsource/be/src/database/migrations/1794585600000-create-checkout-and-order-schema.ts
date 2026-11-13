import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCheckoutAndOrderSchema1794585600000 implements MigrationInterface {
  name = 'CreateCheckoutAndOrderSchema1794585600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE checkout_quotes (
      id CHAR(36) NOT NULL,
      cart_id CHAR(36) NOT NULL,
      cart_revision INT UNSIGNED NOT NULL,
      owner_token_digest BINARY(32) NOT NULL,
      state VARCHAR(16) NOT NULL DEFAULT 'READY',
      contact_email VARCHAR(254) NOT NULL,
      contact_phone VARCHAR(16) NOT NULL,
      billing_address JSON NOT NULL,
      shipping_address JSON NOT NULL,
      ship_to_different_address BOOLEAN NOT NULL DEFAULT FALSE,
      payment_method VARCHAR(32) NOT NULL,
      order_notes VARCHAR(500) NULL,
      currency CHAR(3) NOT NULL DEFAULT 'USD',
      subtotal_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      discount_amount DECIMAL(19,4) UNSIGNED NOT NULL DEFAULT 0.0000,
      shipping_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      tax_amount DECIMAL(19,4) UNSIGNED NOT NULL DEFAULT 0.0000,
      total_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      retain_until DATETIME(3) NOT NULL,
      placed_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_checkout_quotes PRIMARY KEY (id),
      CONSTRAINT chk_checkout_quotes_state CHECK (state IN ('READY','PLACED')),
      CONSTRAINT chk_checkout_quotes_payment_method CHECK (payment_method IN ('CASH_ON_DELIVERY','VENMO','PAYPAL','AMAZON_PAY','CARD')),
      CONSTRAINT chk_checkout_quotes_currency CHECK (currency = 'USD'),
      CONSTRAINT fk_checkout_quotes_carts FOREIGN KEY (cart_id) REFERENCES shopping_carts(id) ON DELETE RESTRICT,
      INDEX idx_checkout_quotes_cart_revision (cart_id, cart_revision),
      INDEX idx_checkout_quotes_owner_expiry (owner_token_digest, expires_at),
      INDEX idx_checkout_quotes_retain_until (retain_until)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE checkout_quote_items (
      quote_id CHAR(36) NOT NULL,
      position TINYINT UNSIGNED NOT NULL,
      product_id CHAR(36) NOT NULL,
      variant_id CHAR(36) NOT NULL,
      name VARCHAR(255) NOT NULL,
      options JSON NOT NULL,
      image_url VARCHAR(2048) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      unit_price_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      line_total_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      CONSTRAINT pk_checkout_quote_items PRIMARY KEY (quote_id, position),
      CONSTRAINT chk_checkout_quote_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT fk_checkout_quote_items_quotes FOREIGN KEY (quote_id) REFERENCES checkout_quotes(id) ON DELETE CASCADE,
      INDEX idx_checkout_quote_items_variant_id (variant_id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE orders (
      id CHAR(36) NOT NULL,
      order_number VARCHAR(32) NOT NULL,
      quote_id CHAR(36) NOT NULL,
      cart_id CHAR(36) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'PLACED',
      payment_method VARCHAR(32) NOT NULL DEFAULT 'CASH_ON_DELIVERY',
      payment_status VARCHAR(16) NOT NULL DEFAULT 'UNPAID',
      contact_email VARCHAR(254) NOT NULL,
      contact_phone VARCHAR(16) NOT NULL,
      billing_address JSON NOT NULL,
      shipping_address JSON NOT NULL,
      order_notes VARCHAR(500) NULL,
      currency CHAR(3) NOT NULL DEFAULT 'USD',
      subtotal_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      discount_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      shipping_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      tax_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      total_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      placed_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_orders PRIMARY KEY (id),
      CONSTRAINT uq_orders_order_number UNIQUE (order_number),
      CONSTRAINT uq_orders_quote_id UNIQUE (quote_id),
      CONSTRAINT chk_orders_status CHECK (status = 'PLACED'),
      CONSTRAINT chk_orders_payment_method CHECK (payment_method = 'CASH_ON_DELIVERY'),
      CONSTRAINT chk_orders_payment_status CHECK (payment_status = 'UNPAID'),
      CONSTRAINT fk_orders_quotes FOREIGN KEY (quote_id) REFERENCES checkout_quotes(id) ON DELETE RESTRICT,
      INDEX idx_orders_cart_id (cart_id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE order_items (
      order_id CHAR(36) NOT NULL,
      position TINYINT UNSIGNED NOT NULL,
      product_id CHAR(36) NOT NULL,
      variant_id CHAR(36) NOT NULL,
      name VARCHAR(255) NOT NULL,
      options JSON NOT NULL,
      image_url VARCHAR(2048) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      unit_price_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      line_total_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      CONSTRAINT pk_order_items PRIMARY KEY (order_id, position),
      CONSTRAINT chk_order_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT fk_order_items_orders FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE order_items');
    await queryRunner.query('DROP TABLE orders');
    await queryRunner.query('DROP TABLE checkout_quote_items');
    await queryRunner.query('DROP TABLE checkout_quotes');
  }
}
