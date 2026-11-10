import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc010ComparisonSchema1793065211088 implements MigrationInterface {
  name = 'CreateUc010ComparisonSchema1793065211088';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE products ADD seller_name VARCHAR(255) NULL');
    await queryRunner.query('ALTER TABLE product_variants ADD model VARCHAR(160) NULL, ADD weight VARCHAR(100) NULL');
    await queryRunner.query(`CREATE TABLE browser_comparisons (
      id CHAR(36) NOT NULL, lookup_token_hash CHAR(64) NOT NULL, expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_comparisons PRIMARY KEY (id),
      CONSTRAINT uq_browser_comparisons_lookup_token_hash UNIQUE (lookup_token_hash),
      INDEX idx_browser_comparisons_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE browser_comparison_items (
      id CHAR(36) NOT NULL, comparison_id CHAR(36) NOT NULL, variant_id CHAR(36) NOT NULL,
      position TINYINT UNSIGNED NOT NULL, last_known_product_id CHAR(36) NOT NULL,
      last_known_slug VARCHAR(160) NOT NULL, last_known_name VARCHAR(255) NOT NULL,
      last_known_color VARCHAR(100) NULL, last_known_size VARCHAR(100) NULL,
      last_known_memory VARCHAR(100) NULL, last_known_storage VARCHAR(100) NULL,
      last_known_image_url VARCHAR(512) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_comparison_items PRIMARY KEY (id),
      CONSTRAINT fk_browser_comparison_items_comparison FOREIGN KEY (comparison_id) REFERENCES browser_comparisons(id) ON DELETE CASCADE,
      CONSTRAINT uq_browser_comparison_items_comparison_variant UNIQUE (comparison_id, variant_id),
      CONSTRAINT uq_browser_comparison_items_comparison_position UNIQUE (comparison_id, position),
      CONSTRAINT chk_browser_comparison_items_position CHECK (position BETWEEN 1 AND 3),
      INDEX idx_browser_comparison_items_variant_id (variant_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_comparison_items');
    await queryRunner.query('DROP TABLE browser_comparisons');
    await queryRunner.query('ALTER TABLE product_variants DROP COLUMN weight, DROP COLUMN model');
    await queryRunner.query('ALTER TABLE products DROP COLUMN seller_name');
  }
}
