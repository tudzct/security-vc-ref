import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateComparisonSchema1794844800000 implements MigrationInterface {
  name = 'CreateComparisonSchema1794844800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE catalog_products ADD seller_name VARCHAR(160) NULL');
    await queryRunner.query('ALTER TABLE catalog_product_variants ADD model VARCHAR(160) NULL, ADD weight VARCHAR(160) NULL');
    await queryRunner.query(`CREATE TABLE comparisons (
      id CHAR(36) NOT NULL,
      token_digest BINARY(32) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_comparisons PRIMARY KEY (id),
      CONSTRAINT uq_comparisons_token_digest UNIQUE (token_digest),
      INDEX idx_comparisons_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE comparison_items (
      comparison_id CHAR(36) NOT NULL,
      variant_id CHAR(36) NOT NULL,
      position TINYINT UNSIGNED NOT NULL,
      last_known_product_id CHAR(36) NOT NULL,
      last_known_slug VARCHAR(191) NOT NULL,
      last_known_name VARCHAR(255) NOT NULL,
      last_known_color VARCHAR(160) NULL,
      last_known_size VARCHAR(160) NULL,
      last_known_memory VARCHAR(160) NULL,
      last_known_storage VARCHAR(160) NULL,
      last_known_image_url VARCHAR(2048) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_comparison_items PRIMARY KEY (comparison_id, variant_id),
      CONSTRAINT uq_comparison_items_comparison_position UNIQUE (comparison_id, position),
      CONSTRAINT chk_comparison_items_position CHECK (position BETWEEN 0 AND 2),
      CONSTRAINT fk_comparison_items_comparisons FOREIGN KEY (comparison_id) REFERENCES comparisons(id) ON DELETE CASCADE,
      INDEX idx_comparison_items_comparison_created (comparison_id, created_at)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE comparison_items');
    await queryRunner.query('DROP TABLE comparisons');
    await queryRunner.query('ALTER TABLE catalog_product_variants DROP COLUMN weight, DROP COLUMN model');
    await queryRunner.query('ALTER TABLE catalog_products DROP COLUMN seller_name');
  }
}
