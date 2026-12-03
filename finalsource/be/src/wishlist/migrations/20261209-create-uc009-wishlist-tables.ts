import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc009WishlistTables1796860800000 implements MigrationInterface {
  name = 'CreateUc009WishlistTables1796860800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browser_wishlists (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      browser_token_hash BINARY(32) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_wishlists PRIMARY KEY (id),
      CONSTRAINT uq_browser_wishlists_token_hash UNIQUE (browser_token_hash),
      INDEX idx_browser_wishlists_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE browser_wishlist_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      wishlist_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      last_known_product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      last_known_slug VARCHAR(160) NOT NULL,
      last_known_name VARCHAR(255) NOT NULL,
      last_known_option_color VARCHAR(120) NULL,
      last_known_option_size VARCHAR(120) NULL,
      last_known_option_memory VARCHAR(120) NULL,
      last_known_option_storage VARCHAR(120) NULL,
      last_known_image_url VARCHAR(512) NULL,
      display_order BIGINT UNSIGNED NOT NULL,
      CONSTRAINT pk_browser_wishlist_items PRIMARY KEY (id),
      CONSTRAINT uq_browser_wishlist_items_wishlist_variant UNIQUE (wishlist_id, variant_id),
      CONSTRAINT uq_browser_wishlist_items_wishlist_order UNIQUE (wishlist_id, display_order),
      CONSTRAINT fk_browser_wishlist_items_wishlist_browser_wishlists FOREIGN KEY (wishlist_id) REFERENCES browser_wishlists(id) ON DELETE CASCADE ON UPDATE RESTRICT,
      INDEX idx_browser_wishlist_items_variant_id (variant_id),
      INDEX idx_browser_wishlist_items_wishlist_order (wishlist_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_wishlist_items');
    await queryRunner.query('DROP TABLE browser_wishlists');
  }
}
