import { MigrationInterface, QueryRunner } from 'typeorm';

interface ProductSeedRow { id: string; slug: string; name: string; sku: string; image_url: string; price_cents: string; compare_at_price_cents: string | null }

export class ExtendCatalogForUc005ProductDetails1792905167163 implements MigrationInterface {
  name = 'ExtendCatalogForUc005ProductDetails1792905167163';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE product_variants (
      id CHAR(36) NOT NULL, product_id CHAR(36) NOT NULL, sku VARCHAR(100) NOT NULL,
      color VARCHAR(100) NULL, size VARCHAR(100) NULL, memory VARCHAR(100) NULL, storage VARCHAR(100) NULL, color_hex CHAR(7) NULL,
      price_cents DECIMAL(19,0) UNSIGNED NOT NULL, compare_at_price_cents DECIMAL(19,0) UNSIGNED NULL,
      availability VARCHAR(16) NOT NULL DEFAULT 'OUT_OF_STOCK', max_quantity TINYINT UNSIGNED NOT NULL DEFAULT 0,
      publication_status VARCHAR(16) NOT NULL DEFAULT 'DRAFT', is_default BOOLEAN NOT NULL DEFAULT FALSE,
      default_product_marker CHAR(36) GENERATED ALWAYS AS (CASE WHEN is_default = 1 THEN product_id ELSE NULL END) STORED,
      display_order INT UNSIGNED NOT NULL DEFAULT 0, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_product_variants PRIMARY KEY (id), CONSTRAINT uq_product_variants_sku UNIQUE (sku), CONSTRAINT uq_product_variants_one_default UNIQUE (default_product_marker),
      CONSTRAINT fk_product_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
      CONSTRAINT chk_product_variants_price CHECK (price_cents BETWEEN 0 AND 100000000),
      CONSTRAINT chk_product_variants_compare CHECK (compare_at_price_cents IS NULL OR (compare_at_price_cents > price_cents AND compare_at_price_cents <= 100000000)),
      CONSTRAINT chk_product_variants_availability CHECK (availability IN ('IN_STOCK','OUT_OF_STOCK')),
      CONSTRAINT chk_product_variants_quantity CHECK ((availability='IN_STOCK' AND max_quantity BETWEEN 1 AND 99) OR (availability='OUT_OF_STOCK' AND max_quantity=0)),
      CONSTRAINT chk_product_variants_publication CHECK (publication_status IN ('DRAFT','PUBLISHED')),
      INDEX idx_product_variants_product_publication_order(product_id,publication_status,display_order,id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE product_content_items (
      id CHAR(36) NOT NULL, product_id CHAR(36) NOT NULL, section VARCHAR(24) NOT NULL, label VARCHAR(160) NULL, value TEXT NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_content_items PRIMARY KEY(id), CONSTRAINT fk_product_content_items_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE,
      CONSTRAINT uq_product_content_items_position UNIQUE(product_id,section,display_order), CONSTRAINT chk_product_content_items_section CHECK(section IN ('DESCRIPTION','FEATURE','SHIPPING','ADDITIONAL')),
      INDEX idx_product_content_items_product_section_order(product_id,section,display_order,id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE product_images (
      product_id CHAR(36) NOT NULL, id VARCHAR(100) NOT NULL, url VARCHAR(512) NOT NULL, alt VARCHAR(255) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_images PRIMARY KEY(product_id,id), CONSTRAINT fk_product_images_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE,
      CONSTRAINT uq_product_images_position UNIQUE(product_id,display_order), INDEX idx_product_images_product_order(product_id,display_order,id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE product_variant_images (
      variant_id CHAR(36) NOT NULL, id VARCHAR(100) NOT NULL, url VARCHAR(512) NOT NULL, alt VARCHAR(255) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_variant_images PRIMARY KEY(variant_id,id), CONSTRAINT fk_product_variant_images_variant FOREIGN KEY(variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
      CONSTRAINT uq_product_variant_images_position UNIQUE(variant_id,display_order), INDEX idx_product_variant_images_variant_order(variant_id,display_order,id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE product_variant_specifications (
      id CHAR(36) NOT NULL, variant_id CHAR(36) NOT NULL, label VARCHAR(160) NOT NULL, value VARCHAR(500) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_product_variant_specifications PRIMARY KEY(id), CONSTRAINT fk_product_variant_specifications_variant FOREIGN KEY(variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
      CONSTRAINT uq_product_variant_specifications_position UNIQUE(variant_id,display_order), INDEX idx_product_variant_specifications_variant_order(variant_id,display_order,id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE product_associations (
      source_product_id CHAR(36) NOT NULL, group_type VARCHAR(24) NOT NULL, target_product_id CHAR(36) NOT NULL, display_order TINYINT UNSIGNED NOT NULL,
      CONSTRAINT pk_product_associations PRIMARY KEY(source_product_id,group_type,target_product_id),
      CONSTRAINT fk_product_associations_source FOREIGN KEY(source_product_id) REFERENCES products(id) ON DELETE CASCADE,
      CONSTRAINT fk_product_associations_target FOREIGN KEY(target_product_id) REFERENCES products(id) ON DELETE CASCADE,
      CONSTRAINT uq_product_associations_position UNIQUE(source_product_id,group_type,display_order),
      CONSTRAINT chk_product_associations_group CHECK(group_type IN ('RELATED','ACCESSORIES','BRAND_PRODUCTS','FEATURED')),
      CONSTRAINT chk_product_associations_order CHECK(display_order BETWEEN 0 AND 2), INDEX idx_product_associations_target(target_product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    const products = await queryRunner.query(`SELECT id,slug,name,sku,image_url,price_cents,compare_at_price_cents FROM products WHERE publication_status='PUBLISHED' ORDER BY id`) as ProductSeedRow[];
    for (let index = 0; index < products.length; index += 1) {
      const product = products[index];
      const suffix = product.id.slice(-12);
      const variantId = `50000000-0000-4000-8000-${suffix}`;
      await queryRunner.query(`INSERT INTO product_variants (id,product_id,sku,color,size,memory,storage,color_hex,price_cents,compare_at_price_cents,availability,max_quantity,publication_status,is_default,display_order) VALUES (?,?,?,?,?,?,?,?,?,?,'IN_STOCK',5,'PUBLISHED',TRUE,0)`, [variantId, product.id, `${product.sku}-DEFAULT`, index % 2 === 0 ? 'Graphite' : null, index % 3 === 0 ? 'Standard' : null, index % 4 === 0 ? '16GB' : null, index % 5 === 0 ? '512GB SSD' : null, index % 2 === 0 ? '#8E9295' : null, product.price_cents, product.compare_at_price_cents]);
      await queryRunner.query(`INSERT INTO product_images(product_id,id,url,alt,display_order) VALUES (?,?,?,?,0)`, [product.id, 'primary', product.image_url, `${product.name} product image`]);
      const contentRows: ReadonlyArray<readonly [string, string | null, string, number]> = [
        ['DESCRIPTION', null, `${product.name} is presented with coherent catalog details and configuration information.`, 0],
        ['FEATURE', null, 'One-year warranty', 0], ['FEATURE', null, 'Secure checkout integration point', 1],
        ['SHIPPING', 'Courier', 'Estimated delivery in 2–4 days', 0], ['ADDITIONAL', 'Package contents', 'Product and included accessories', 0],
      ];
      for (let item = 0; item < contentRows.length; item += 1) {
        const row = contentRows[item]; const id = `60000000-${String(index + 1).padStart(4, '0')}-4000-8000-${String(item + 1).padStart(12, '0')}`;
        await queryRunner.query(`INSERT INTO product_content_items(id,product_id,section,label,value,display_order) VALUES (?,?,?,?,?,?)`, [id, product.id, ...row]);
      }
      await queryRunner.query(`INSERT INTO product_variant_specifications(id,variant_id,label,value,display_order) VALUES (?,?,?,?,0)`, [`70000000-${String(index + 1).padStart(4, '0')}-4000-8000-000000000001`, variantId, 'Configuration', 'Standard catalog configuration']);
    }
    if (products.length > 1) {
      const first = products[0]; const suffix = first.id.slice(-12); const secondVariantId = `51000000-0000-4000-8000-${suffix}`;
      await queryRunner.query(`INSERT INTO product_variants(id,product_id,sku,color,size,memory,storage,color_hex,price_cents,compare_at_price_cents,availability,max_quantity,publication_status,is_default,display_order) VALUES (?,?,?,?,?,?,?,?,?,?,'OUT_OF_STOCK',0,'PUBLISHED',FALSE,1)`, [secondVariantId, first.id, `${first.sku}-SILVER`, 'Silver', 'Standard', '16GB', '1TB SSD', '#DADDDD', first.price_cents, null]);
      await queryRunner.query(`INSERT INTO product_variant_specifications(id,variant_id,label,value,display_order) VALUES (?,?,?,?,0)`, ['71000000-0001-4000-8000-000000000001', secondVariantId, 'Storage', '1TB SSD']);
      const groups = ['RELATED','ACCESSORIES','BRAND_PRODUCTS','FEATURED'] as const;
      for (let groupIndex = 0; groupIndex < groups.length; groupIndex += 1) for (let position = 0; position < 3; position += 1) {
        const target = products[1 + groupIndex * 3 + position]; if (target) await queryRunner.query(`INSERT INTO product_associations(source_product_id,group_type,target_product_id,display_order) VALUES (?,?,?,?)`, [first.id, groups[groupIndex], target.id, position]);
      }
    }
    const invalid = await queryRunner.query(`SELECT product_id FROM product_variants WHERE publication_status='PUBLISHED' GROUP BY product_id HAVING SUM(is_default)=0 OR SUM(is_default)>1`) as Array<{ product_id: string }>;
    if (invalid.length > 0) throw new Error('UC-005 default variant invariant failed');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE product_associations');
    await queryRunner.query('DROP TABLE product_variant_specifications');
    await queryRunner.query('DROP TABLE product_variant_images');
    await queryRunner.query('DROP TABLE product_images');
    await queryRunner.query('DROP TABLE product_content_items');
    await queryRunner.query('DROP TABLE product_variants');
  }
}
