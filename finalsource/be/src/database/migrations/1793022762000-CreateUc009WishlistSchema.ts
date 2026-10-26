import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc009WishlistSchema1793022762000 implements MigrationInterface {
  name = 'CreateUc009WishlistSchema1793022762000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browser_wishlists (
      id CHAR(36) NOT NULL, lookup_token_hash CHAR(64) NOT NULL, expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_wishlists PRIMARY KEY (id),
      CONSTRAINT uq_browser_wishlists_lookup_token_hash UNIQUE (lookup_token_hash),
      INDEX idx_browser_wishlists_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE browser_wishlist_items (
      id CHAR(36) NOT NULL, wishlist_id CHAR(36) NOT NULL, variant_id CHAR(36) NOT NULL,
      last_known_product_id CHAR(36) NOT NULL, last_known_slug VARCHAR(160) NOT NULL,
      last_known_name VARCHAR(255) NOT NULL, last_known_color VARCHAR(100) NULL,
      last_known_size VARCHAR(100) NULL, last_known_memory VARCHAR(100) NULL,
      last_known_storage VARCHAR(100) NULL, last_known_image_url VARCHAR(512) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_wishlist_items PRIMARY KEY (id),
      CONSTRAINT fk_browser_wishlist_items_wishlist FOREIGN KEY (wishlist_id) REFERENCES browser_wishlists(id) ON DELETE CASCADE,
      CONSTRAINT uq_browser_wishlist_items_wishlist_variant UNIQUE (wishlist_id, variant_id),
      INDEX idx_browser_wishlist_items_wishlist_created_id (wishlist_id, created_at, id),
      INDEX idx_browser_wishlist_items_variant_id (variant_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_wishlist_items');
    await queryRunner.query('DROP TABLE browser_wishlists');
  }
}
