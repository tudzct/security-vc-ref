import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc004CatalogTables1796364000000 implements MigrationInterface {
  name = 'CreateUc004CatalogTables1796364000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE catalog_categories (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      slug VARCHAR(80) NOT NULL,
      name VARCHAR(120) NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_categories PRIMARY KEY (id),
      CONSTRAINT uq_catalog_categories_slug UNIQUE (slug),
      INDEX idx_catalog_categories_display_order (display_order, name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE catalog_brands (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      slug VARCHAR(80) NOT NULL,
      name VARCHAR(120) NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_brands PRIMARY KEY (id),
      CONSTRAINT uq_catalog_brands_slug UNIQUE (slug),
      INDEX idx_catalog_brands_display_order (display_order, name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE catalog_tags (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      slug VARCHAR(80) NOT NULL,
      name VARCHAR(120) NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_tags PRIMARY KEY (id),
      CONSTRAINT uq_catalog_tags_slug UNIQUE (slug),
      INDEX idx_catalog_tags_display_order (display_order, name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE products (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      slug VARCHAR(160) NOT NULL,
      name VARCHAR(200) NOT NULL,
      sku VARCHAR(100) NOT NULL,
      image_url VARCHAR(512) NOT NULL,
      price_cents BIGINT UNSIGNED NOT NULL,
      compare_at_price_cents BIGINT UNSIGNED NULL,
      rating_sum BIGINT UNSIGNED NOT NULL DEFAULT 0,
      review_count INT UNSIGNED NOT NULL DEFAULT 0,
      badge VARCHAR(64) NULL,
      publication_status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      published_at DATETIME(3) NULL,
      popularity_score INT UNSIGNED NOT NULL DEFAULT 0,
      category_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      brand_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_products PRIMARY KEY (id),
      CONSTRAINT uq_products_slug UNIQUE (slug),
      CONSTRAINT uq_products_sku UNIQUE (sku),
      CONSTRAINT chk_products_compare_price_gt_price CHECK (compare_at_price_cents IS NULL OR compare_at_price_cents > price_cents),
      CONSTRAINT chk_products_publication_status CHECK (publication_status IN ('DRAFT','PUBLISHED','UNPUBLISHED')),
      CONSTRAINT chk_products_rating_summary CHECK ((review_count = 0 AND rating_sum = 0) OR (review_count > 0 AND rating_sum <= review_count * 5)),
      CONSTRAINT fk_products_categories FOREIGN KEY (category_id) REFERENCES catalog_categories (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT fk_products_brands FOREIGN KEY (brand_id) REFERENCES catalog_brands (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_products_status_popularity_id (publication_status, popularity_score, id),
      INDEX idx_products_category_status (category_id, publication_status),
      INDEX idx_products_brand_status (brand_id, publication_status),
      INDEX idx_products_price (price_cents),
      INDEX idx_products_published_at (published_at),
      INDEX idx_products_status_rating (publication_status, rating_sum, review_count)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE product_tags (
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      tag_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      CONSTRAINT pk_product_tags_product_tag PRIMARY KEY (product_id, tag_id),
      CONSTRAINT fk_product_tags_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT fk_product_tags_tag FOREIGN KEY (tag_id) REFERENCES catalog_tags (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_product_tags_tag_product (tag_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE product_tags');
    await queryRunner.query('DROP TABLE products');
    await queryRunner.query('DROP TABLE catalog_tags');
    await queryRunner.query('DROP TABLE catalog_brands');
    await queryRunner.query('DROP TABLE catalog_categories');
  }
}
