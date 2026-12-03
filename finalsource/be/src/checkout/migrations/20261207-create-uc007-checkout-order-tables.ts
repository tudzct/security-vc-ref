import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc007CheckoutOrderTables1796601600000 implements MigrationInterface {
  name = 'CreateUc007CheckoutOrderTables1796601600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE checkout_quotes (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      origin_cart_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      origin_cart_revision INT UNSIGNED NOT NULL,
      checkout_context_hash BINARY(32) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      expires_at DATETIME(3) NOT NULL,
      result_available_until DATETIME(3) NOT NULL,
      contact_email VARCHAR(254) NOT NULL,
      contact_phone VARCHAR(16) NOT NULL,
      order_notes VARCHAR(500) NULL,
      billing_first_name VARCHAR(100) NOT NULL,
      billing_last_name VARCHAR(100) NOT NULL,
      billing_company VARCHAR(100) NULL,
      billing_address_line VARCHAR(200) NOT NULL,
      billing_country_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      billing_region_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      billing_city_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      billing_postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      ship_to_different_address TINYINT UNSIGNED NOT NULL,
      shipping_first_name VARCHAR(100) NULL,
      shipping_last_name VARCHAR(100) NULL,
      shipping_company VARCHAR(100) NULL,
      shipping_address_line VARCHAR(200) NULL,
      shipping_country_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NULL,
      shipping_region_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NULL,
      shipping_city_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NULL,
      shipping_postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NULL,
      payment_method VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      currency CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      subtotal_amount DECIMAL(19,4) NOT NULL,
      discount_amount DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
      shipping_amount DECIMAL(19,4) NOT NULL,
      tax_amount DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
      total_amount DECIMAL(19,4) NOT NULL,
      CONSTRAINT pk_checkout_quotes PRIMARY KEY (id),
      CONSTRAINT chk_checkout_quotes_shipping_presence CHECK (
        (ship_to_different_address = 0 AND shipping_first_name IS NULL AND shipping_last_name IS NULL AND shipping_company IS NULL AND shipping_address_line IS NULL AND shipping_country_code IS NULL AND shipping_region_code IS NULL AND shipping_city_code IS NULL AND shipping_postal_code IS NULL)
        OR (ship_to_different_address = 1 AND shipping_first_name IS NOT NULL AND shipping_last_name IS NOT NULL AND shipping_address_line IS NOT NULL AND shipping_country_code IS NOT NULL AND shipping_region_code IS NOT NULL AND shipping_city_code IS NOT NULL AND shipping_postal_code IS NOT NULL)
      ),
      CONSTRAINT chk_checkout_quotes_payment CHECK (payment_method = 'CASH_ON_DELIVERY'),
      CONSTRAINT chk_checkout_quotes_currency CHECK (currency = 'USD'),
      CONSTRAINT chk_checkout_quotes_amounts CHECK (subtotal_amount >= 0 AND discount_amount >= 0 AND discount_amount <= subtotal_amount AND shipping_amount >= 0 AND tax_amount >= 0 AND total_amount = subtotal_amount - discount_amount + shipping_amount + tax_amount),
      INDEX idx_checkout_quotes_origin_cart_revision (origin_cart_id, origin_cart_revision),
      INDEX idx_checkout_quotes_result_available_until (result_available_until)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE checkout_quote_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      quote_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_name VARCHAR(200) NOT NULL,
      options_snapshot JSON NOT NULL,
      image_url VARCHAR(512) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      unit_price_amount DECIMAL(19,4) NOT NULL,
      line_total_amount DECIMAL(19,4) NOT NULL,
      CONSTRAINT pk_checkout_quote_items PRIMARY KEY (id),
      CONSTRAINT uq_checkout_quote_items_quote_order UNIQUE (quote_id, display_order),
      CONSTRAINT chk_checkout_quote_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT chk_checkout_quote_items_amounts CHECK (unit_price_amount >= 0 AND line_total_amount = unit_price_amount * quantity),
      CONSTRAINT fk_checkout_quote_items_quote FOREIGN KEY (quote_id) REFERENCES checkout_quotes (id) ON DELETE CASCADE ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE checkout_orders (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      quote_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      origin_cart_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      origin_cart_revision INT UNSIGNED NOT NULL,
      order_number VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      payment_method VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      payment_status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      currency CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      subtotal_amount DECIMAL(19,4) NOT NULL,
      discount_amount DECIMAL(19,4) NOT NULL,
      shipping_amount DECIMAL(19,4) NOT NULL,
      tax_amount DECIMAL(19,4) NOT NULL,
      total_amount DECIMAL(19,4) NOT NULL,
      placed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      contact_email VARCHAR(254) NOT NULL,
      contact_phone VARCHAR(16) NOT NULL,
      billing_first_name VARCHAR(100) NOT NULL,
      billing_last_name VARCHAR(100) NOT NULL,
      billing_company VARCHAR(100) NULL,
      billing_address_line VARCHAR(200) NOT NULL,
      billing_country_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      billing_region_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      billing_city_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      billing_postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      shipping_first_name VARCHAR(100) NOT NULL,
      shipping_last_name VARCHAR(100) NOT NULL,
      shipping_company VARCHAR(100) NULL,
      shipping_address_line VARCHAR(200) NOT NULL,
      shipping_country_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      shipping_region_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      shipping_city_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      shipping_postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      order_notes VARCHAR(500) NULL,
      CONSTRAINT pk_checkout_orders PRIMARY KEY (id),
      CONSTRAINT uq_checkout_orders_quote_id UNIQUE (quote_id),
      CONSTRAINT uq_checkout_orders_origin_cart_revision UNIQUE (origin_cart_id, origin_cart_revision),
      CONSTRAINT uq_checkout_orders_order_number UNIQUE (order_number),
      CONSTRAINT chk_checkout_orders_state CHECK (status = 'PLACED' AND payment_method = 'CASH_ON_DELIVERY' AND payment_status = 'UNPAID' AND currency = 'USD'),
      CONSTRAINT chk_checkout_orders_amounts CHECK (subtotal_amount >= 0 AND discount_amount >= 0 AND discount_amount <= subtotal_amount AND shipping_amount >= 0 AND tax_amount >= 0 AND total_amount = subtotal_amount - discount_amount + shipping_amount + tax_amount)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE checkout_order_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      order_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_name VARCHAR(200) NOT NULL,
      options_snapshot JSON NOT NULL,
      image_url VARCHAR(512) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      unit_price_amount DECIMAL(19,4) NOT NULL,
      line_total_amount DECIMAL(19,4) NOT NULL,
      CONSTRAINT pk_checkout_order_items PRIMARY KEY (id),
      CONSTRAINT uq_checkout_order_items_order_display UNIQUE (order_id, display_order),
      CONSTRAINT chk_checkout_order_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT chk_checkout_order_items_amounts CHECK (unit_price_amount >= 0 AND line_total_amount = unit_price_amount * quantity),
      CONSTRAINT fk_checkout_order_items_order FOREIGN KEY (order_id) REFERENCES checkout_orders (id) ON DELETE RESTRICT ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE checkout_order_items');
    await queryRunner.query('DROP TABLE checkout_orders');
    await queryRunner.query('DROP TABLE checkout_quote_items');
    await queryRunner.query('DROP TABLE checkout_quotes');
  }
}
