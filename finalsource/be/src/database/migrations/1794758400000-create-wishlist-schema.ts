import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWishlistSchema1794758400000 implements MigrationInterface {
  name = 'CreateWishlistSchema1794758400000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE wishlists (id CHAR(36) NOT NULL, token_digest BINARY(32) NOT NULL, expires_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), CONSTRAINT pk_wishlists PRIMARY KEY (id), CONSTRAINT uq_wishlists_token_digest UNIQUE (token_digest), INDEX idx_wishlists_expires_at (expires_at)) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE wishlist_items (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, wishlist_id CHAR(36) NOT NULL, variant_id CHAR(36) NOT NULL, product_id CHAR(36) NOT NULL, slug VARCHAR(191) NOT NULL, name VARCHAR(255) NOT NULL, color VARCHAR(160) NULL, size VARCHAR(160) NULL, memory VARCHAR(160) NULL, storage VARCHAR(160) NULL, image_url VARCHAR(2048) NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), CONSTRAINT pk_wishlist_items PRIMARY KEY (id), CONSTRAINT uq_wishlist_items_wishlist_variant UNIQUE (wishlist_id, variant_id), CONSTRAINT fk_wishlist_items_wishlists FOREIGN KEY (wishlist_id) REFERENCES wishlists(id) ON DELETE CASCADE, INDEX idx_wishlist_items_wishlist_order (wishlist_id, id)) ENGINE=InnoDB`);
  }
  async down(queryRunner: QueryRunner): Promise<void> { await queryRunner.query('DROP TABLE wishlist_items'); await queryRunner.query('DROP TABLE wishlists'); }
}
