import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCheckout1796800000000 implements MigrationInterface {
  name = 'CreateCheckout1796800000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query('ALTER TABLE catalog_product_variants ADD available_inventory INT UNSIGNED NULL');
    await q.query('UPDATE catalog_product_variants SET available_inventory=max_quantity');
    await q.query('ALTER TABLE catalog_product_variants MODIFY available_inventory INT UNSIGNED NOT NULL');
    await q.query(`CREATE TABLE checkout_quotes (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      browser_token_hash BINARY(32) NOT NULL,
      shopping_cart_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      cart_revision BIGINT UNSIGNED NOT NULL,
      form_snapshot JSON NOT NULL, items_snapshot JSON NOT NULL,
      currency CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      subtotal DECIMAL(19,4) NOT NULL, discount DECIMAL(19,4) NOT NULL,
      shipping DECIMAL(19,4) NOT NULL, tax DECIMAL(19,4) NOT NULL, total DECIMAL(19,4) NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_checkout_quotes PRIMARY KEY(id),
      CONSTRAINT chk_checkout_quotes_amounts CHECK(subtotal>=0 AND discount>=0 AND shipping>=0 AND tax>=0 AND total>=0),
      CONSTRAINT chk_checkout_quotes_expiry CHECK(expires_at>created_at),
      INDEX idx_checkout_quotes_browser_token_hash_id(browser_token_hash,id),
      INDEX idx_checkout_quotes_expires_at(expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query(`CREATE TABLE checkout_orders (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      order_number VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      checkout_quote_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      shopping_cart_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      cart_revision BIGINT UNSIGNED NOT NULL,
      form_snapshot JSON NOT NULL, items_snapshot JSON NOT NULL,
      status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      payment_method VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      payment_status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      currency CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      subtotal DECIMAL(19,4) NOT NULL, discount DECIMAL(19,4) NOT NULL,
      shipping DECIMAL(19,4) NOT NULL, tax DECIMAL(19,4) NOT NULL, total DECIMAL(19,4) NOT NULL,
      placed_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_checkout_orders PRIMARY KEY(id),
      CONSTRAINT uq_checkout_orders_order_number UNIQUE(order_number),
      CONSTRAINT uq_checkout_orders_checkout_quote_id UNIQUE(checkout_quote_id),
      CONSTRAINT uq_checkout_orders_shopping_cart_id_cart_revision UNIQUE(shopping_cart_id,cart_revision),
      CONSTRAINT fk_checkout_orders_checkout_quotes FOREIGN KEY(checkout_quote_id) REFERENCES checkout_quotes(id) ON DELETE RESTRICT,
      CONSTRAINT chk_checkout_orders_status CHECK(status='PLACED' AND payment_method='CASH_ON_DELIVERY' AND payment_status='UNPAID' AND currency='USD'),
      CONSTRAINT chk_checkout_orders_amounts CHECK(subtotal>=0 AND discount>=0 AND shipping>=0 AND tax>=0 AND total>=0)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  }

  down(): Promise<never> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval')); }
}
