import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExpandUc005ProductDetailCatalog1796448000000 implements MigrationInterface {
  name = 'ExpandUc005ProductDetailCatalog1796448000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE product_variants (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      sku VARCHAR(100) NOT NULL,
      option_color VARCHAR(120) NULL,
      option_size VARCHAR(120) NULL,
      option_memory VARCHAR(120) NULL,
      option_storage VARCHAR(120) NULL,
      color_hex CHAR(7) CHARACTER SET ascii COLLATE ascii_bin NULL,
      price_cents BIGINT UNSIGNED NOT NULL,
      compare_at_price_cents BIGINT UNSIGNED NULL,
      available_quantity INT UNSIGNED NOT NULL DEFAULT 0,
      publication_status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_variants PRIMARY KEY (id),
      CONSTRAINT uq_product_variants_product_sku UNIQUE (product_id, sku),
      CONSTRAINT uq_product_variants_id_product UNIQUE (id, product_id),
      CONSTRAINT chk_product_variants_compare_price_gt_price CHECK (compare_at_price_cents IS NULL OR compare_at_price_cents > price_cents),
      CONSTRAINT chk_product_variants_publication_status CHECK (publication_status IN ('DRAFT','PUBLISHED','UNPUBLISHED')),
      CONSTRAINT chk_product_variants_color_hex CHECK (color_hex IS NULL OR color_hex REGEXP '^#[0-9A-Fa-f]{6}$'),
      CONSTRAINT chk_product_variants_applicable_option CHECK (option_color IS NOT NULL OR option_size IS NOT NULL OR option_memory IS NOT NULL OR option_storage IS NOT NULL),
      CONSTRAINT fk_product_variants_product_products FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_product_variants_product_status_order (product_id, publication_status, display_order, id),
      INDEX idx_product_variants_product_options (product_id, option_color, option_size, option_memory, option_storage)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`ALTER TABLE products
      ADD COLUMN default_variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
      ADD COLUMN currency CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'USD'`);

    await queryRunner.query(`INSERT INTO product_variants
      (id, product_id, sku, option_size, price_cents, compare_at_price_cents, available_quantity, publication_status, display_order)
      SELECT UUID(), p.id, p.sku, 'single-configuration', p.price_cents, p.compare_at_price_cents, 0, 'PUBLISHED', 0
      FROM products p`);

    await queryRunner.query(`UPDATE products p
      INNER JOIN product_variants v ON v.product_id = p.id AND v.display_order = 0
      SET p.default_variant_id = v.id`);

    await queryRunner.query(`ALTER TABLE products
      MODIFY COLUMN default_variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      ADD CONSTRAINT fk_products_default_variant_products
        FOREIGN KEY (default_variant_id, id) REFERENCES product_variants (id, product_id)
        ON DELETE RESTRICT ON UPDATE RESTRICT`);

    await queryRunner.query(`CREATE TABLE product_images (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      image_url VARCHAR(512) NOT NULL,
      alt_text VARCHAR(500) NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_images PRIMARY KEY (id),
      CONSTRAINT fk_product_images_product_products FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_product_images_product_order (product_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`INSERT INTO product_images (id, product_id, image_url, alt_text, display_order)
      SELECT UUID(), id, image_url, name, 0 FROM products`);

    await queryRunner.query(`CREATE TABLE product_variant_images (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      image_url VARCHAR(512) NOT NULL,
      alt_text VARCHAR(500) NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_variant_images PRIMARY KEY (id),
      CONSTRAINT fk_product_variant_images_variant_variants FOREIGN KEY (variant_id) REFERENCES product_variants (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_product_variant_images_variant_order (variant_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE product_variant_specifications (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      variant_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      label VARCHAR(120) NOT NULL,
      value VARCHAR(500) NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_variant_specifications PRIMARY KEY (id),
      CONSTRAINT fk_variant_specifications_variant_variants FOREIGN KEY (variant_id) REFERENCES product_variants (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_variant_specifications_variant_order (variant_id, display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE product_content_items (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      section VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      item_index SMALLINT UNSIGNED NOT NULL,
      label VARCHAR(120) NULL,
      text_value TEXT NOT NULL,
      CONSTRAINT pk_product_content_items PRIMARY KEY (id),
      CONSTRAINT uq_product_content_product_section_index UNIQUE (product_id, section, item_index),
      CONSTRAINT chk_product_content_section CHECK (section IN ('DESCRIPTION','FEATURE','SHIPPING','ADDITIONAL_INFORMATION')),
      CONSTRAINT fk_product_content_product_products FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE product_recommendations (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      source_product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      target_product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      group_key VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      display_order SMALLINT UNSIGNED NOT NULL,
      CONSTRAINT pk_product_recommendations PRIMARY KEY (id),
      CONSTRAINT uq_product_recommendations_source_group_order UNIQUE (source_product_id, group_key, display_order),
      CONSTRAINT uq_product_recommendations_source_group_target UNIQUE (source_product_id, group_key, target_product_id),
      CONSTRAINT chk_product_recommendations_group CHECK (group_key IN ('RELATED','ACCESSORY','BRAND','FEATURED')),
      CONSTRAINT chk_product_recommendations_not_self CHECK (source_product_id <> target_product_id),
      CONSTRAINT fk_product_recommendations_source_products FOREIGN KEY (source_product_id) REFERENCES products (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT fk_product_recommendations_target_products FOREIGN KEY (target_product_id) REFERENCES products (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_product_recommendations_source_group_order (source_product_id, group_key, display_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE product_recommendations');
    await queryRunner.query('DROP TABLE product_content_items');
    await queryRunner.query('DROP TABLE product_variant_specifications');
    await queryRunner.query('DROP TABLE product_variant_images');
    await queryRunner.query('DROP TABLE product_images');
    await queryRunner.query('ALTER TABLE products DROP FOREIGN KEY fk_products_default_variant_products');
    await queryRunner.query('ALTER TABLE products DROP COLUMN default_variant_id, DROP COLUMN currency');
    await queryRunner.query('DROP TABLE product_variants');
  }
}
