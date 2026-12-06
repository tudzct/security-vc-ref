import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCatalogTables20261206192737 implements MigrationInterface {
  name = 'CreateCatalogTables20261206192737';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE catalog_categories (
      id CHAR(36) NOT NULL,
      slug VARCHAR(100) NOT NULL,
      name VARCHAR(120) NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_categories PRIMARY KEY (id),
      CONSTRAINT uq_catalog_categories_slug UNIQUE (slug),
      INDEX idx_catalog_categories_sort_order_id (sort_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_brands (
      id CHAR(36) NOT NULL,
      slug VARCHAR(100) NOT NULL,
      name VARCHAR(120) NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_brands PRIMARY KEY (id),
      CONSTRAINT uq_catalog_brands_slug UNIQUE (slug),
      INDEX idx_catalog_brands_sort_order_id (sort_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_tags (
      id CHAR(36) NOT NULL,
      slug VARCHAR(100) NOT NULL,
      name VARCHAR(120) NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_tags PRIMARY KEY (id),
      CONSTRAINT uq_catalog_tags_slug UNIQUE (slug),
      INDEX idx_catalog_tags_sort_order_id (sort_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_products (
      id CHAR(36) NOT NULL,
      slug VARCHAR(160) NOT NULL,
      name VARCHAR(255) NOT NULL,
      sku VARCHAR(100) NOT NULL,
      image_url VARCHAR(2048) NOT NULL,
      price DECIMAL(19,0) UNSIGNED NOT NULL,
      compare_at_price DECIMAL(19,0) UNSIGNED NULL,
      category_id CHAR(36) NOT NULL,
      brand_id CHAR(36) NOT NULL,
      rating_average DECIMAL(19,10) UNSIGNED NULL,
      review_count INT UNSIGNED NOT NULL DEFAULT 0,
      badge VARCHAR(40) NULL,
      is_published BOOLEAN NOT NULL DEFAULT FALSE,
      published_at DATETIME(3) NULL,
      popularity_score DECIMAL(19,6) UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_products PRIMARY KEY (id),
      CONSTRAINT uq_catalog_products_slug UNIQUE (slug),
      CONSTRAINT uq_catalog_products_sku UNIQUE (sku),
      CONSTRAINT chk_catalog_products_price CHECK (price >= 0),
      CONSTRAINT chk_catalog_products_compare_at_price CHECK (compare_at_price IS NULL OR compare_at_price > price),
      CONSTRAINT chk_catalog_products_rating_summary CHECK ((review_count = 0 AND rating_average IS NULL) OR (review_count > 0 AND rating_average IS NOT NULL AND rating_average BETWEEN 0 AND 5)),
      CONSTRAINT chk_catalog_products_publication_time CHECK (is_published = FALSE OR published_at IS NOT NULL),
      CONSTRAINT fk_catalog_products_categories FOREIGN KEY (category_id) REFERENCES catalog_categories(id) ON DELETE RESTRICT,
      CONSTRAINT fk_catalog_products_brands FOREIGN KEY (brand_id) REFERENCES catalog_brands(id) ON DELETE RESTRICT,
      INDEX idx_catalog_products_name (name),
      INDEX idx_catalog_products_sku (sku),
      INDEX idx_catalog_products_category_id (category_id),
      INDEX idx_catalog_products_brand_id (brand_id),
      INDEX idx_catalog_products_is_published_popularity_id (is_published, popularity_score, id),
      INDEX idx_catalog_products_is_published_price_id (is_published, price, id),
      INDEX idx_catalog_products_is_published_published_at_id (is_published, published_at, id),
      INDEX idx_catalog_products_is_published_rating_average_id (is_published, rating_average, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_product_tags (
      product_id CHAR(36) NOT NULL,
      tag_id CHAR(36) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_product_tags PRIMARY KEY (product_id, tag_id),
      CONSTRAINT fk_catalog_product_tags_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      CONSTRAINT fk_catalog_product_tags_tags FOREIGN KEY (tag_id) REFERENCES catalog_tags(id) ON DELETE RESTRICT,
      INDEX idx_catalog_product_tags_tag_product (tag_id, product_id)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE catalog_product_tags');
    await queryRunner.query('DROP TABLE catalog_products');
    await queryRunner.query('DROP TABLE catalog_tags');
    await queryRunner.query('DROP TABLE catalog_brands');
    await queryRunner.query('DROP TABLE catalog_categories');
  }
}
