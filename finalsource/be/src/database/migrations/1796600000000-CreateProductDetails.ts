import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProductDetails1796600000000 implements MigrationInterface {
  name = 'CreateProductDetails1796600000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE catalog_product_variants (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      sku VARCHAR(120) NOT NULL UNIQUE, color VARCHAR(120) NULL, size VARCHAR(120) NULL,
      memory VARCHAR(120) NULL, storage VARCHAR(120) NULL, color_hex CHAR(7) CHARACTER SET ascii COLLATE ascii_bin NULL,
      price DECIMAL(19,4) NOT NULL, compare_at_price DECIMAL(19,4) NULL,
      availability VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      max_quantity TINYINT UNSIGNED NOT NULL, publication_status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      color_key VARCHAR(121) GENERATED ALWAYS AS (CONCAT(IF(color IS NULL, '0', '1'), COALESCE(color, ''))) STORED,
      size_key VARCHAR(121) GENERATED ALWAYS AS (CONCAT(IF(size IS NULL, '0', '1'), COALESCE(size, ''))) STORED,
      memory_key VARCHAR(121) GENERATED ALWAYS AS (CONCAT(IF(memory IS NULL, '0', '1'), COALESCE(memory, ''))) STORED,
      storage_key VARCHAR(121) GENERATED ALWAYS AS (CONCAT(IF(storage IS NULL, '0', '1'), COALESCE(storage, ''))) STORED,
      CONSTRAINT uq_variant_options UNIQUE (product_id, color_key, size_key, memory_key, storage_key),
      CONSTRAINT fk_variants_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE RESTRICT,
      CONSTRAINT chk_variants_price CHECK (price >= 0 AND (compare_at_price IS NULL OR compare_at_price > price)),
      CONSTRAINT chk_variants_stock CHECK ((availability = 'IN_STOCK' AND max_quantity BETWEEN 1 AND 99) OR (availability = 'OUT_OF_STOCK' AND max_quantity = 0)),
      CONSTRAINT chk_variants_publication CHECK (publication_status IN ('DRAFT','PUBLISHED')),
      INDEX idx_variants_product_publication_order (product_id, publication_status, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query(`ALTER TABLE catalog_products ADD COLUMN default_variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
      ADD INDEX idx_products_default_variant (default_variant_id),
      ADD CONSTRAINT fk_products_default_variant FOREIGN KEY (default_variant_id) REFERENCES catalog_product_variants(id) ON DELETE RESTRICT`);
    await q.query(`CREATE TABLE catalog_product_images (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
      url VARCHAR(1024) NOT NULL, alt VARCHAR(255) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE RESTRICT,
      CONSTRAINT fk_product_images_variant FOREIGN KEY (variant_id) REFERENCES catalog_product_variants(id) ON DELETE RESTRICT,
      INDEX idx_product_images_order (product_id, variant_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query(`CREATE TABLE catalog_product_content (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
      section VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, label VARCHAR(255) NULL,
      value TEXT NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT fk_product_content_product FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE RESTRICT,
      CONSTRAINT fk_product_content_variant FOREIGN KEY (variant_id) REFERENCES catalog_product_variants(id) ON DELETE RESTRICT,
      CONSTRAINT chk_product_content_section CHECK (section IN ('DESCRIPTION','FEATURE','SHIPPING','ADDITIONAL','SPECIFICATION')),
      CONSTRAINT chk_product_content_variant CHECK ((section = 'SPECIFICATION' AND variant_id IS NOT NULL) OR (section <> 'SPECIFICATION' AND variant_id IS NULL)),
      CONSTRAINT chk_product_content_label CHECK ((section IN ('DESCRIPTION','FEATURE') AND label IS NULL) OR (section IN ('SHIPPING','ADDITIONAL','SPECIFICATION') AND label IS NOT NULL AND CHAR_LENGTH(label) > 0)),
      INDEX idx_product_content_order (product_id, section, variant_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query(`CREATE TABLE catalog_product_recommendations (
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      recommended_product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      group_name VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, display_order INT UNSIGNED NOT NULL,
      PRIMARY KEY (product_id, group_name, recommended_product_id),
      CONSTRAINT fk_recommendations_product FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE RESTRICT,
      CONSTRAINT fk_recommendations_target FOREIGN KEY (recommended_product_id) REFERENCES catalog_products(id) ON DELETE RESTRICT,
      CONSTRAINT chk_recommendations_group CHECK (group_name IN ('RELATED','ACCESSORIES','BRAND_PRODUCTS','FEATURED')),
      CONSTRAINT chk_recommendations_distinct CHECK (product_id <> recommended_product_id),
      INDEX idx_recommendations_order (product_id, group_name, display_order, recommended_product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  }
  down(): Promise<never> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval')); }
}
