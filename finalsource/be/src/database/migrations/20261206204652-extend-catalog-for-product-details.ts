import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExtendCatalogForProductDetails20261206204652 implements MigrationInterface {
  name = 'ExtendCatalogForProductDetails20261206204652';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE catalog_products
      ADD COLUMN description JSON NULL,
      ADD COLUMN features JSON NULL,
      ADD COLUMN shipping_information JSON NULL,
      ADD COLUMN additional_information JSON NULL,
      ADD COLUMN default_variant_id CHAR(36) NULL`);

    await queryRunner.query(`CREATE TABLE catalog_product_variants (
      id CHAR(36) NOT NULL,
      product_id CHAR(36) NOT NULL,
      sku VARCHAR(100) NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT FALSE,
      options JSON NOT NULL,
      color_hex CHAR(7) NULL,
      price DECIMAL(19,0) UNSIGNED NOT NULL,
      compare_at_price DECIMAL(19,0) UNSIGNED NULL,
      availability VARCHAR(20) NOT NULL,
      max_quantity INT UNSIGNED NOT NULL,
      specifications JSON NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_product_variants PRIMARY KEY (id),
      CONSTRAINT uq_catalog_product_variants_sku UNIQUE (sku),
      CONSTRAINT uq_catalog_product_variants_product_id UNIQUE (product_id, id),
      CONSTRAINT chk_catalog_product_variants_compare_at CHECK (compare_at_price IS NULL OR compare_at_price > price),
      CONSTRAINT chk_catalog_product_variants_availability CHECK ((availability = 'IN_STOCK' AND max_quantity BETWEEN 1 AND 99) OR (availability = 'OUT_OF_STOCK' AND max_quantity = 0)),
      CONSTRAINT chk_catalog_product_variants_color_hex CHECK (color_hex IS NULL OR color_hex REGEXP '^#[0-9A-Fa-f]{6}$'),
      CONSTRAINT fk_catalog_product_variants_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      INDEX idx_catalog_product_variants_product_published_order (product_id, is_published, sort_order, id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE catalog_product_images (
      product_id CHAR(36) NOT NULL,
      image_id VARCHAR(64) NOT NULL,
      url VARCHAR(2048) NOT NULL,
      alt VARCHAR(500) NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_catalog_product_images PRIMARY KEY (product_id, image_id),
      CONSTRAINT fk_catalog_product_images_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      INDEX idx_catalog_product_images_order (product_id, sort_order, image_id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE catalog_variant_images (
      variant_id CHAR(36) NOT NULL,
      image_id VARCHAR(64) NOT NULL,
      url VARCHAR(2048) NOT NULL,
      alt VARCHAR(500) NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_catalog_variant_images PRIMARY KEY (variant_id, image_id),
      CONSTRAINT fk_catalog_variant_images_variants FOREIGN KEY (variant_id) REFERENCES catalog_product_variants(id) ON DELETE CASCADE,
      INDEX idx_catalog_variant_images_order (variant_id, sort_order, image_id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE catalog_product_recommendations (
      source_product_id CHAR(36) NOT NULL,
      group_key VARCHAR(20) NOT NULL,
      target_product_id CHAR(36) NOT NULL,
      sort_order INT UNSIGNED NOT NULL,
      CONSTRAINT pk_catalog_product_recommendations PRIMARY KEY (source_product_id, group_key, target_product_id),
      CONSTRAINT uq_catalog_product_recommendations_order UNIQUE (source_product_id, group_key, sort_order),
      CONSTRAINT chk_catalog_product_recommendations_group CHECK (group_key IN ('related','accessories','brand','featured')),
      CONSTRAINT chk_catalog_product_recommendations_not_self CHECK (source_product_id <> target_product_id),
      CONSTRAINT fk_catalog_product_recommendations_source FOREIGN KEY (source_product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      CONSTRAINT fk_catalog_product_recommendations_target FOREIGN KEY (target_product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      INDEX idx_catalog_product_recommendations_target (target_product_id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`INSERT INTO catalog_product_variants
      (id, product_id, sku, is_published, options, color_hex, price, compare_at_price, availability, max_quantity, specifications, sort_order)
      SELECT UUID(), product.id, product.sku, product.is_published,
        JSON_OBJECT('color', NULL, 'size', NULL, 'memory', NULL, 'storage', NULL),
        NULL, product.price, product.compare_at_price, 'OUT_OF_STOCK', 0, JSON_ARRAY(), 0
      FROM catalog_products product`);

    await queryRunner.query(`UPDATE catalog_products product
      SET description = JSON_ARRAY(),
          features = JSON_ARRAY(),
          shipping_information = JSON_ARRAY(),
          additional_information = JSON_ARRAY(),
          default_variant_id = (SELECT variant.id FROM catalog_product_variants variant WHERE variant.product_id = product.id LIMIT 1)`);

    await queryRunner.query(`INSERT INTO catalog_product_images (product_id, image_id, url, alt, sort_order)
      SELECT id, 'primary', image_url, CONCAT(name, ' product image'), 0 FROM catalog_products WHERE image_url <> ''`);

    await queryRunner.query(`ALTER TABLE catalog_products
      MODIFY COLUMN description JSON NOT NULL,
      MODIFY COLUMN features JSON NOT NULL,
      MODIFY COLUMN shipping_information JSON NOT NULL,
      MODIFY COLUMN additional_information JSON NOT NULL,
      MODIFY COLUMN default_variant_id CHAR(36) NOT NULL,
      ADD CONSTRAINT fk_catalog_products_default_variant_same_product
        FOREIGN KEY (id, default_variant_id) REFERENCES catalog_product_variants(product_id, id) ON DELETE RESTRICT`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE catalog_products DROP FOREIGN KEY fk_catalog_products_default_variant_same_product');
    await queryRunner.query('DROP TABLE catalog_product_recommendations');
    await queryRunner.query('DROP TABLE catalog_variant_images');
    await queryRunner.query('DROP TABLE catalog_product_images');
    await queryRunner.query('DROP TABLE catalog_product_variants');
    await queryRunner.query(`ALTER TABLE catalog_products
      DROP COLUMN default_variant_id,
      DROP COLUMN additional_information,
      DROP COLUMN shipping_information,
      DROP COLUMN features,
      DROP COLUMN description`);
  }
}
