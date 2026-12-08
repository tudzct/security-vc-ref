import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateComparisons1797100000000 implements MigrationInterface {
  name = 'CreateComparisons1797100000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE catalog_products ADD COLUMN seller_name VARCHAR(160) NULL DEFAULT NULL,
      ADD CONSTRAINT chk_catalog_products_seller_name CHECK (seller_name IS NULL OR CHAR_LENGTH(TRIM(seller_name)) > 0)`);
    await queryRunner.query(`ALTER TABLE catalog_product_variants ADD COLUMN model VARCHAR(255) NULL DEFAULT NULL,
      ADD COLUMN weight VARCHAR(120) NULL DEFAULT NULL,
      ADD CONSTRAINT chk_catalog_variants_model CHECK (model IS NULL OR CHAR_LENGTH(TRIM(model)) > 0),
      ADD CONSTRAINT chk_catalog_variants_weight CHECK (weight IS NULL OR CHAR_LENGTH(TRIM(weight)) > 0)`);
    await queryRunner.query(`CREATE TABLE comparisons (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      browser_token_hash BINARY(32) NOT NULL,
      expires_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_comparisons PRIMARY KEY (id),
      CONSTRAINT uq_comparisons_browser_token_hash UNIQUE (browser_token_hash),
      INDEX idx_comparisons_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await queryRunner.query(`CREATE TABLE comparison_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      comparison_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_slug VARCHAR(160) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_name VARCHAR(255) NOT NULL,
      color VARCHAR(120) NULL, size VARCHAR(120) NULL, memory VARCHAR(120) NULL, storage VARCHAR(120) NULL,
      image_url VARCHAR(1024) NULL, position BIGINT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_comparison_items PRIMARY KEY (id),
      CONSTRAINT uq_comparison_items_comparison_variant UNIQUE (comparison_id, variant_id),
      CONSTRAINT uq_comparison_items_comparison_position UNIQUE (comparison_id, position),
      CONSTRAINT fk_comparison_items_comparisons FOREIGN KEY (comparison_id) REFERENCES comparisons(id) ON DELETE CASCADE,
      INDEX idx_comparison_items_comparison_order (comparison_id, position)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  }

  down(): Promise<never> {
    return Promise.reject(new Error('Destructive rollback requires separate researcher approval'));
  }
}
