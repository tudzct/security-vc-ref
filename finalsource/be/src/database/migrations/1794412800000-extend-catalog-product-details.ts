import { createHash } from 'node:crypto';
import { MigrationInterface, QueryRunner } from 'typeorm';

interface ProductRow {
  id: string;
  slug: string;
  sku: string;
  name: string;
  image_url: string;
  price_amount: string;
  compare_at_price_amount: string | null;
  publication_status: 'DRAFT' | 'PUBLISHED';
}

interface OptionValues { color: string | null; size: string | null; memory: string | null; storage: string | null }

export class ExtendCatalogProductDetails1794412800000 implements MigrationInterface {
  name = 'ExtendCatalogProductDetails1794412800000';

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
      color VARCHAR(160) NULL,
      size VARCHAR(160) NULL,
      memory VARCHAR(160) NULL,
      storage VARCHAR(160) NULL,
      option_signature CHAR(64) NOT NULL,
      color_hex CHAR(7) NULL,
      price_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      compare_at_price_amount DECIMAL(19,4) UNSIGNED NULL,
      availability VARCHAR(16) NOT NULL DEFAULT 'OUT_OF_STOCK',
      max_quantity TINYINT UNSIGNED NOT NULL DEFAULT 0,
      specifications JSON NOT NULL,
      publication_status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_product_variants PRIMARY KEY (id),
      CONSTRAINT uq_catalog_product_variants_sku UNIQUE (sku),
      CONSTRAINT uq_catalog_product_variants_product_option_signature UNIQUE (product_id, option_signature),
      CONSTRAINT chk_catalog_product_variants_color_hex CHECK (color_hex IS NULL OR color_hex REGEXP '^#[0-9A-Fa-f]{6}$'),
      CONSTRAINT chk_catalog_product_variants_price_amount CHECK (price_amount >= 0),
      CONSTRAINT chk_catalog_product_variants_compare_price CHECK (compare_at_price_amount IS NULL OR compare_at_price_amount > price_amount),
      CONSTRAINT chk_catalog_product_variants_availability CHECK (availability IN ('IN_STOCK','OUT_OF_STOCK')),
      CONSTRAINT chk_catalog_product_variants_quantity_availability CHECK ((availability = 'IN_STOCK' AND max_quantity BETWEEN 1 AND 99) OR (availability = 'OUT_OF_STOCK' AND max_quantity = 0)),
      CONSTRAINT chk_catalog_product_variants_publication_status CHECK (publication_status IN ('DRAFT','PUBLISHED')),
      CONSTRAINT fk_catalog_product_variants_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      INDEX idx_catalog_product_variants_product_status_order (product_id, publication_status, display_order, id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE catalog_product_images (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      product_id CHAR(36) NOT NULL,
      public_id VARCHAR(100) NOT NULL,
      url VARCHAR(2048) NOT NULL,
      alt VARCHAR(500) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_catalog_product_images PRIMARY KEY (id),
      CONSTRAINT uq_catalog_product_images_product_public_id UNIQUE (product_id, public_id),
      CONSTRAINT uq_catalog_product_images_product_display_order UNIQUE (product_id, display_order),
      CONSTRAINT fk_catalog_product_images_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE catalog_variant_images (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      variant_id CHAR(36) NOT NULL,
      public_id VARCHAR(100) NOT NULL,
      url VARCHAR(2048) NOT NULL,
      alt VARCHAR(500) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_catalog_variant_images PRIMARY KEY (id),
      CONSTRAINT uq_catalog_variant_images_variant_public_id UNIQUE (variant_id, public_id),
      CONSTRAINT uq_catalog_variant_images_variant_display_order UNIQUE (variant_id, display_order),
      CONSTRAINT fk_catalog_variant_images_variants FOREIGN KEY (variant_id) REFERENCES catalog_product_variants(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE catalog_product_associations (
      source_product_id CHAR(36) NOT NULL,
      association_type VARCHAR(24) NOT NULL,
      target_product_id CHAR(36) NOT NULL,
      display_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_catalog_product_associations PRIMARY KEY (source_product_id, association_type, target_product_id),
      CONSTRAINT uq_catalog_product_associations_source_type_order UNIQUE (source_product_id, association_type, display_order),
      CONSTRAINT chk_catalog_product_associations_type CHECK (association_type IN ('RELATED','ACCESSORY','BRAND_PRODUCT','FEATURED')),
      CONSTRAINT chk_catalog_product_associations_no_self CHECK (source_product_id <> target_product_id),
      CONSTRAINT fk_catalog_product_associations_source FOREIGN KEY (source_product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      CONSTRAINT fk_catalog_product_associations_target FOREIGN KEY (target_product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      INDEX idx_catalog_product_associations_target (target_product_id)
    ) ENGINE=InnoDB`);

    const products = await queryRunner.query('SELECT id, slug, sku, name, image_url, price_amount, compare_at_price_amount, publication_status FROM catalog_products') as ProductRow[];
    for (const product of products) {
      const isMacBook = product.slug === 'apple-macbook-air-rose-gold';
      const defaultOptions: OptionValues = isMacBook
        ? { color: 'Rose Gold', size: '13-inch', memory: '8GB', storage: '256GB SSD' }
        : { color: null, size: null, memory: null, storage: null };
      const defaultVariantId = variantId('1', product.id);
      const sku = isMacBook ? 'APL-MBA-RG-8-256' : product.sku;
      const price = isMacBook ? '7000.0000' : product.price_amount;
      const compareAt = isMacBook ? '9000.0000' : product.compare_at_price_amount;
      const specifications = isMacBook
        ? [{ label: 'Display', value: '13-inch' }, { label: 'Memory', value: '8GB' }, { label: 'Storage', value: '256GB SSD' }]
        : [{ label: 'Configuration', value: 'Standard' }];
      await insertVariant(queryRunner, {
        id: defaultVariantId,
        productId: product.id,
        sku,
        options: defaultOptions,
        colorHex: isMacBook ? '#8E9295' : null,
        price,
        compareAt,
        availability: 'IN_STOCK',
        maxQuantity: 5,
        specifications,
        displayOrder: 0,
      });

      const imageUrl = isMacBook ? '/images/products/details/macbook-01.png' : product.image_url;
      const imageAlt = isMacBook ? 'Apple MacBook Air viewed from the front' : `${product.name} product image`;
      await queryRunner.query(
        'INSERT INTO catalog_product_images (product_id, public_id, url, alt, display_order) VALUES (?, ?, ?, ?, ?)',
        [product.id, 'primary', imageUrl, imageAlt, 0],
      );

      const content = detailContent(product.name, isMacBook);
      await queryRunner.query(
        `UPDATE catalog_products SET description = ?, features = ?, shipping_information = ?, additional_information = ?,
          default_variant_id = ?, sku = ?, image_url = ?, price_amount = ?, compare_at_price_amount = ? WHERE id = ?`,
        [JSON.stringify(content.description), JSON.stringify(content.features), JSON.stringify(content.shippingInformation),
          JSON.stringify(content.additionalInformation), defaultVariantId, sku, imageUrl, price, compareAt, product.id],
      );

      if (isMacBook) await this.seedMacBookDetail(queryRunner, product.id, defaultVariantId);
    }

    await queryRunner.query(`ALTER TABLE catalog_products
      MODIFY COLUMN description JSON NOT NULL,
      MODIFY COLUMN features JSON NOT NULL,
      MODIFY COLUMN shipping_information JSON NOT NULL,
      MODIFY COLUMN additional_information JSON NOT NULL,
      MODIFY COLUMN default_variant_id CHAR(36) NOT NULL,
      ADD CONSTRAINT uq_catalog_products_default_variant_id UNIQUE (default_variant_id),
      ADD CONSTRAINT fk_catalog_products_default_variant FOREIGN KEY (default_variant_id) REFERENCES catalog_product_variants(id) ON DELETE RESTRICT`);

    const invalidDefaults = await queryRunner.query(`SELECT p.id FROM catalog_products p
      LEFT JOIN catalog_product_variants v ON v.id = p.default_variant_id AND v.product_id = p.id
      WHERE v.id IS NULL LIMIT 1`) as Array<{ id: string }>;
    if (invalidDefaults.length > 0) throw new Error('Catalog detail backfill produced an invalid default variant');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE catalog_products DROP FOREIGN KEY fk_catalog_products_default_variant');
    await queryRunner.query(`ALTER TABLE catalog_products
      DROP INDEX uq_catalog_products_default_variant_id,
      DROP COLUMN default_variant_id,
      DROP COLUMN additional_information,
      DROP COLUMN shipping_information,
      DROP COLUMN features,
      DROP COLUMN description`);
    await queryRunner.query('DROP TABLE catalog_product_associations');
    await queryRunner.query('DROP TABLE catalog_variant_images');
    await queryRunner.query('DROP TABLE catalog_product_images');
    await queryRunner.query('DROP TABLE catalog_product_variants');
  }

  private async seedMacBookDetail(queryRunner: QueryRunner, productId: string, defaultVariantId: string): Promise<void> {
    const gallery = [
      ['front', '/images/products/details/macbook-01.png', 'Apple MacBook Air viewed from the front'],
      ['profile', '/images/products/details/macbook-02.png', 'Apple MacBook Air side profile'],
      ['display', '/images/products/details/macbook-03.png', 'Apple MacBook Air display detail'],
      ['open', '/images/products/details/macbook-04.png', 'Apple MacBook Air open on a desk'],
      ['keyboard', '/images/products/details/macbook-05.png', 'Apple MacBook Air keyboard and display'],
      ['angle', '/images/products/details/macbook-06.png', 'Apple MacBook Air angled view'],
    ] as const;
    for (let index = 1; index < gallery.length; index += 1) {
      const [publicId, url, alt] = gallery[index];
      await queryRunner.query(
        'INSERT INTO catalog_product_images (product_id, public_id, url, alt, display_order) VALUES (?, ?, ?, ?, ?)',
        [productId, publicId, url, alt, index],
      );
    }
    for (let index = 0; index < gallery.length; index += 1) {
      const [publicId, url, alt] = gallery[index];
      await queryRunner.query(
        'INSERT INTO catalog_variant_images (variant_id, public_id, url, alt, display_order) VALUES (?, ?, ?, ?, ?)',
        [defaultVariantId, publicId, url, alt, index],
      );
    }

    const silverVariantId = variantId('2', productId);
    await insertVariant(queryRunner, {
      id: silverVariantId,
      productId,
      sku: 'APL-MBA-SV-8-256',
      options: { color: 'Silver', size: '13-inch', memory: '8GB', storage: '256GB SSD' },
      colorHex: '#DADDDD',
      price: '7000.0000',
      compareAt: null,
      availability: 'OUT_OF_STOCK',
      maxQuantity: 0,
      specifications: [{ label: 'Display', value: '13-inch' }, { label: 'Memory', value: '8GB' }, { label: 'Storage', value: '256GB SSD' }],
      displayOrder: 1,
    });

    const groups = [
      ['RELATED', 1], ['RELATED', 2], ['RELATED', 3],
      ['ACCESSORY', 5], ['ACCESSORY', 6], ['ACCESSORY', 11],
      ['BRAND_PRODUCT', 9],
      ['FEATURED', 7], ['FEATURED', 8], ['FEATURED', 10],
    ] as const;
    const orders = new Map<string, number>();
    for (const [type, ordinal] of groups) {
      const order = orders.get(type) ?? 0;
      orders.set(type, order + 1);
      const targetId = `00000000-0000-4000-8000-${String(ordinal).padStart(12, '0')}`;
      await queryRunner.query(
        'INSERT INTO catalog_product_associations (source_product_id, association_type, target_product_id, display_order) VALUES (?, ?, ?, ?)',
        [productId, type, targetId, order],
      );
    }
  }
}

async function insertVariant(queryRunner: QueryRunner, input: {
  id: string; productId: string; sku: string; options: OptionValues; colorHex: string | null;
  price: string; compareAt: string | null; availability: 'IN_STOCK' | 'OUT_OF_STOCK'; maxQuantity: number;
  specifications: Array<{ label: string; value: string }>; displayOrder: number;
}): Promise<void> {
  await queryRunner.query(
    `INSERT INTO catalog_product_variants
      (id, product_id, sku, color, size, memory, storage, option_signature, color_hex, price_amount, compare_at_price_amount,
       availability, max_quantity, specifications, publication_status, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PUBLISHED', ?)`,
    [input.id, input.productId, input.sku, input.options.color, input.options.size, input.options.memory, input.options.storage,
      optionSignature(input.options), input.colorHex, input.price, input.compareAt, input.availability, input.maxQuantity,
      JSON.stringify(input.specifications), input.displayOrder],
  );
}

function optionSignature(options: OptionValues): string {
  return createHash('sha256').update(JSON.stringify([options.color, options.size, options.memory, options.storage])).digest('hex');
}

function variantId(prefix: '1' | '2', productId: string): string {
  return `${prefix}0000000-0000-4000-8000-${productId.slice(-12)}`;
}

function detailContent(name: string, isMacBook: boolean) {
  if (isMacBook) {
    return {
      description: ['A notebook for everyday and creative work.', 'Powerful performance, a vivid display, and a portable design support demanding workflows.'],
      features: ['One-year warranty', 'Fast delivery', 'Customer support'],
      shippingInformation: [{ label: 'Courier', value: 'Estimated delivery in 2–4 days' }, { label: 'Local shipping', value: 'Estimated delivery within one week' }],
      additionalInformation: [{ label: 'Package contents', value: 'Notebook and power adapter' }, { label: 'Warranty', value: 'One year' }],
    };
  }
  return {
    description: [`View the published details and available configuration for ${name}.`],
    features: ['Published catalog item'],
    shippingInformation: [],
    additionalInformation: [],
  };
}
