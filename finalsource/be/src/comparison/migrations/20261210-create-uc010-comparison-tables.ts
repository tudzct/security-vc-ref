import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc010ComparisonTables1796947200000 implements MigrationInterface {
  name = 'CreateUc010ComparisonTables1796947200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE products ADD COLUMN comparison_seller_name VARCHAR(160) NULL');
    await queryRunner.query(`CREATE TABLE browser_comparisons (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      browser_token_hash BINARY(32) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_comparisons PRIMARY KEY (id),
      CONSTRAINT uq_browser_comparisons_token_hash UNIQUE (browser_token_hash),
      INDEX idx_browser_comparisons_expires_at (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE browser_comparison_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      comparison_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      last_known_product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      last_known_slug VARCHAR(160) NOT NULL,
      last_known_name VARCHAR(255) NOT NULL,
      last_known_option_color VARCHAR(120) NULL,
      last_known_option_size VARCHAR(120) NULL,
      last_known_option_memory VARCHAR(120) NULL,
      last_known_option_storage VARCHAR(120) NULL,
      last_known_image_url VARCHAR(512) NULL,
      display_order SMALLINT UNSIGNED NOT NULL,
      CONSTRAINT pk_browser_comparison_items PRIMARY KEY (id),
      CONSTRAINT uq_browser_comparison_items_comparison_variant UNIQUE (comparison_id, variant_id),
      CONSTRAINT uq_browser_comparison_items_comparison_order UNIQUE (comparison_id, display_order),
      CONSTRAINT fk_browser_comparison_items_comparison_browser_comparisons
        FOREIGN KEY (comparison_id) REFERENCES browser_comparisons(id) ON DELETE CASCADE ON UPDATE RESTRICT,
      INDEX idx_browser_comparison_items_variant_id (variant_id),
      INDEX idx_browser_comparison_items_comparison_order (comparison_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_comparison_items');
    await queryRunner.query('DROP TABLE browser_comparisons');
    await queryRunner.query('ALTER TABLE products DROP COLUMN comparison_seller_name');
  }
}
