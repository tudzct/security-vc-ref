import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc006CartSchema1792912050000 implements MigrationInterface {
  name = 'CreateUc006CartSchema1792912050000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browser_carts (
      id CHAR(36) NOT NULL, lookup_token_hash CHAR(64) NOT NULL, revision BIGINT UNSIGNED NOT NULL DEFAULT 0,
      expires_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_carts PRIMARY KEY (id),
      CONSTRAINT uq_browser_carts_lookup_token_hash UNIQUE (lookup_token_hash),
      INDEX idx_browser_carts_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE browser_cart_items (
      id CHAR(36) NOT NULL, cart_id CHAR(36) NOT NULL, variant_id CHAR(36) NOT NULL,
      quantity TINYINT UNSIGNED NOT NULL, position TINYINT UNSIGNED NOT NULL,
      last_known_product_id CHAR(36) NOT NULL, last_known_slug VARCHAR(160) NOT NULL,
      last_known_name VARCHAR(255) NOT NULL, last_known_color VARCHAR(100) NULL,
      last_known_size VARCHAR(100) NULL, last_known_memory VARCHAR(100) NULL,
      last_known_storage VARCHAR(100) NULL, last_known_image_url VARCHAR(512) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_cart_items PRIMARY KEY (id),
      CONSTRAINT fk_browser_cart_items_cart FOREIGN KEY (cart_id) REFERENCES browser_carts(id) ON DELETE CASCADE,
      CONSTRAINT fk_browser_cart_items_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE RESTRICT,
      CONSTRAINT uq_browser_cart_items_cart_variant UNIQUE (cart_id, variant_id),
      CONSTRAINT uq_browser_cart_items_cart_position UNIQUE (cart_id, position),
      CONSTRAINT chk_browser_cart_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT chk_browser_cart_items_position CHECK (position BETWEEN 0 AND 49),
      INDEX idx_browser_cart_items_variant_id (variant_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_cart_items');
    await queryRunner.query('DROP TABLE browser_carts');
  }
}
