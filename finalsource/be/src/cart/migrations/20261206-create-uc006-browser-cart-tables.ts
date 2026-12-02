import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc006BrowserCartTables1796515200000 implements MigrationInterface {
  name = 'CreateUc006BrowserCartTables1796515200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browser_carts (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      browser_token_hash BINARY(32) NOT NULL,
      revision INT UNSIGNED NOT NULL DEFAULT 0,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_carts PRIMARY KEY (id),
      CONSTRAINT uq_browser_carts_token_hash UNIQUE (browser_token_hash),
      CONSTRAINT chk_browser_carts_revision_nonnegative CHECK (revision >= 0),
      INDEX idx_browser_carts_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE browser_cart_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      cart_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      last_known_product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      last_known_slug VARCHAR(160) NOT NULL,
      last_known_name VARCHAR(255) NOT NULL,
      last_known_option_color VARCHAR(120) NULL,
      last_known_option_size VARCHAR(120) NULL,
      last_known_option_memory VARCHAR(120) NULL,
      last_known_option_storage VARCHAR(120) NULL,
      last_known_image_url VARCHAR(512) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL,
      CONSTRAINT pk_browser_cart_items PRIMARY KEY (id),
      CONSTRAINT uq_browser_cart_items_cart_variant UNIQUE (cart_id, variant_id),
      CONSTRAINT uq_browser_cart_items_cart_order UNIQUE (cart_id, display_order),
      CONSTRAINT chk_browser_cart_items_quantity_range CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT fk_browser_cart_items_cart_browser_carts FOREIGN KEY (cart_id) REFERENCES browser_carts(id) ON DELETE CASCADE ON UPDATE RESTRICT,
      INDEX idx_browser_cart_items_cart_order (cart_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_cart_items');
    await queryRunner.query('DROP TABLE browser_carts');
  }
}
