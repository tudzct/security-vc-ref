import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBrowserWishlistsAndItems20261207094300 implements MigrationInterface {
  name = 'CreateBrowserWishlistsAndItems20261207094300';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browser_wishlists (
      id CHAR(36) NOT NULL,
      context_token_hash CHAR(64) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_wishlists PRIMARY KEY (id),
      CONSTRAINT uq_browser_wishlists_context_token_hash UNIQUE (context_token_hash),
      INDEX idx_browser_wishlists_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE browser_wishlist_items (
      wishlist_id CHAR(36) NOT NULL,
      variant_id CHAR(36) NOT NULL,
      product_id CHAR(36) NOT NULL,
      slug VARCHAR(160) NOT NULL,
      name VARCHAR(255) NOT NULL,
      options JSON NOT NULL,
      image_url VARCHAR(2048) NULL,
      position INT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_wishlist_items PRIMARY KEY (wishlist_id, variant_id),
      CONSTRAINT uq_browser_wishlist_items_wishlist_position UNIQUE (wishlist_id, position),
      CONSTRAINT fk_browser_wishlist_items_browser_wishlists FOREIGN KEY (wishlist_id) REFERENCES browser_wishlists(id) ON DELETE CASCADE,
      INDEX idx_browser_wishlist_items_wishlist_position (wishlist_id, position)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_wishlist_items');
    await queryRunner.query('DROP TABLE browser_wishlists');
  }
}
