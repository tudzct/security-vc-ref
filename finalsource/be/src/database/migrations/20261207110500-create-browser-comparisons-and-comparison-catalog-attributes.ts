import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBrowserComparisonsAndComparisonCatalogAttributes20261207110500 implements MigrationInterface {
  name = 'CreateBrowserComparisonsAndComparisonCatalogAttributes20261207110500';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browser_comparisons (
      id CHAR(36) NOT NULL,
      context_token_hash CHAR(64) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_comparisons PRIMARY KEY (id),
      CONSTRAINT uq_browser_comparisons_context_token_hash UNIQUE (context_token_hash),
      INDEX idx_browser_comparisons_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE browser_comparison_items (
      comparison_id CHAR(36) NOT NULL,
      variant_id CHAR(36) NOT NULL,
      product_id CHAR(36) NOT NULL,
      slug VARCHAR(160) NOT NULL,
      name VARCHAR(255) NOT NULL,
      options JSON NOT NULL,
      image_url VARCHAR(2048) NULL,
      position INT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_comparison_items PRIMARY KEY (comparison_id, variant_id),
      CONSTRAINT fk_browser_comparison_items_browser_comparisons FOREIGN KEY (comparison_id) REFERENCES browser_comparisons(id) ON DELETE CASCADE,
      INDEX idx_browser_comparison_items_comparison_position (comparison_id, position)
    ) ENGINE=InnoDB`);
    await queryRunner.query('ALTER TABLE catalog_products ADD seller_name VARCHAR(255) NULL');
    await queryRunner.query('ALTER TABLE catalog_product_variants ADD model VARCHAR(255) NULL, ADD weight VARCHAR(100) NULL');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_comparison_items');
    await queryRunner.query('DROP TABLE browser_comparisons');
    await queryRunner.query('ALTER TABLE catalog_product_variants DROP COLUMN weight, DROP COLUMN model');
    await queryRunner.query('ALTER TABLE catalog_products DROP COLUMN seller_name');
  }
}
