import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCatalog1796500000000 implements MigrationInterface {
  name = 'CreateCatalog1796500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['catalog_categories', 'catalog_brands', 'catalog_tags']) {
      await queryRunner.query(`CREATE TABLE ${table} (
        id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        slug VARCHAR(120) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        name VARCHAR(160) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
        created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
        CONSTRAINT pk_${table} PRIMARY KEY (id), CONSTRAINT uq_${table}_slug UNIQUE (slug),
        INDEX idx_${table}_display_order (display_order, id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    }
    await queryRunner.query(`CREATE TABLE catalog_products (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      slug VARCHAR(160) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      name VARCHAR(255) NOT NULL, sku VARCHAR(120) NOT NULL,
      image_url VARCHAR(1024) NULL DEFAULT NULL, price DECIMAL(19,4) NOT NULL,
      compare_at_price DECIMAL(19,4) NULL DEFAULT NULL,
      currency CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'USD',
      category_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      brand_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      publication_status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      published_at DATETIME(3) NULL DEFAULT NULL, popularity_score DECIMAL(19,4) NOT NULL DEFAULT 0,
      rating_average DECIMAL(8,6) NULL DEFAULT NULL, review_count INT UNSIGNED NOT NULL DEFAULT 0,
      badge VARCHAR(100) NULL DEFAULT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_catalog_products PRIMARY KEY (id),
      CONSTRAINT uq_catalog_products_slug UNIQUE (slug), CONSTRAINT uq_catalog_products_sku UNIQUE (sku),
      CONSTRAINT chk_catalog_products_price CHECK (price >= 0 AND (compare_at_price IS NULL OR compare_at_price >= 0)),
      CONSTRAINT chk_catalog_products_currency CHECK (currency = 'USD'),
      CONSTRAINT chk_catalog_products_publication CHECK (publication_status IN ('DRAFT','PUBLISHED') AND (publication_status <> 'PUBLISHED' OR published_at IS NOT NULL)),
      CONSTRAINT chk_catalog_products_rating CHECK ((review_count = 0 AND rating_average IS NULL) OR (review_count > 0 AND rating_average BETWEEN 0 AND 5)),
      CONSTRAINT fk_catalog_products_categories FOREIGN KEY (category_id) REFERENCES catalog_categories(id) ON DELETE RESTRICT,
      CONSTRAINT fk_catalog_products_brands FOREIGN KEY (brand_id) REFERENCES catalog_brands(id) ON DELETE RESTRICT,
      INDEX idx_catalog_products_publication_popularity (publication_status, popularity_score, id),
      INDEX idx_catalog_products_publication_price (publication_status, price, id),
      INDEX idx_catalog_products_publication_published_at (publication_status, published_at, id),
      INDEX idx_catalog_products_category_id (category_id), INDEX idx_catalog_products_brand_id (brand_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await queryRunner.query(`CREATE TABLE catalog_product_tags (
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      tag_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      CONSTRAINT pk_catalog_product_tags PRIMARY KEY (product_id, tag_id),
      CONSTRAINT fk_catalog_product_tags_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE RESTRICT,
      CONSTRAINT fk_catalog_product_tags_tags FOREIGN KEY (tag_id) REFERENCES catalog_tags(id) ON DELETE RESTRICT,
      INDEX idx_catalog_product_tags_tag_id_product_id (tag_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  }

  down(): Promise<never> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval')); }
}
