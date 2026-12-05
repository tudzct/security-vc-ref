import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShoppingCart1796700000000 implements MigrationInterface {
  name = 'CreateShoppingCart1796700000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE shopping_carts (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      browser_token_hash BINARY(32) NOT NULL,
      revision BIGINT UNSIGNED NOT NULL DEFAULT 0,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL,
      updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_shopping_carts PRIMARY KEY (id),
      CONSTRAINT uq_shopping_carts_browser_token_hash UNIQUE (browser_token_hash),
      INDEX idx_shopping_carts_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query(`CREATE TABLE shopping_cart_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      shopping_cart_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_slug VARCHAR(160) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_name VARCHAR(255) NOT NULL,
      color VARCHAR(120) NULL DEFAULT NULL, size VARCHAR(120) NULL DEFAULT NULL,
      memory VARCHAR(120) NULL DEFAULT NULL, storage VARCHAR(120) NULL DEFAULT NULL,
      image_url VARCHAR(1024) NULL DEFAULT NULL,
      quantity TINYINT UNSIGNED NOT NULL, position INT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_shopping_cart_items PRIMARY KEY (id),
      CONSTRAINT uq_shopping_cart_items_cart_variant UNIQUE (shopping_cart_id, variant_id),
      CONSTRAINT uq_shopping_cart_items_cart_position UNIQUE (shopping_cart_id, position),
      CONSTRAINT chk_shopping_cart_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT fk_shopping_cart_items_carts FOREIGN KEY (shopping_cart_id) REFERENCES shopping_carts(id) ON DELETE CASCADE,
      INDEX idx_shopping_cart_items_cart_order (shopping_cart_id, position)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  }

  down(): Promise<never> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval')); }
}
