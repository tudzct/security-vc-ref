import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWishlists1797000000000 implements MigrationInterface {
  name = 'CreateWishlists1797000000000';
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE wishlists (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      browser_token_hash BINARY(32) NOT NULL, expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_wishlists PRIMARY KEY (id),
      CONSTRAINT uq_wishlists_browser_token_hash UNIQUE (browser_token_hash),
      INDEX idx_wishlists_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query(`CREATE TABLE wishlist_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      wishlist_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_slug VARCHAR(160) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_name VARCHAR(255) NOT NULL, color VARCHAR(120) NULL, size VARCHAR(120) NULL,
      memory VARCHAR(120) NULL, storage VARCHAR(120) NULL, image_url VARCHAR(1024) NULL,
      position BIGINT UNSIGNED NOT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_wishlist_items PRIMARY KEY (id),
      CONSTRAINT uq_wishlist_items_wishlist_variant UNIQUE (wishlist_id, variant_id),
      CONSTRAINT uq_wishlist_items_wishlist_position UNIQUE (wishlist_id, position),
      CONSTRAINT fk_wishlist_items_wishlists FOREIGN KEY (wishlist_id) REFERENCES wishlists(id) ON DELETE CASCADE,
      INDEX idx_wishlist_items_wishlist_order (wishlist_id, position)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  }
  down(): Promise<never> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval')); }
}
