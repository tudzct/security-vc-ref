import { createHash } from 'node:crypto';
import { MigrationInterface, QueryRunner } from 'typeorm';

type ProductRow = { id: string; default_variant_id: string };

export class CorrectMacBookDetailSeed1794412801000 implements MigrationInterface {
  name = 'CorrectMacBookDetailSeed1794412801000';

  async up(queryRunner: QueryRunner): Promise<void> {
    const rows = await queryRunner.query(
      'SELECT id, default_variant_id FROM catalog_products WHERE slug = ? AND publication_status = ? LIMIT 1',
      ['apple-macbook-air-rose-gold', 'PUBLISHED'],
    ) as ProductRow[];
    if (rows.length !== 1) throw new Error('Published MacBook catalog seed is unavailable');

    const { id: productId, default_variant_id: defaultVariantId } = rows[0];
    const detailImages = await queryRunner.query(
      'SELECT COUNT(*) AS total FROM catalog_product_images WHERE product_id = ?', [productId],
    ) as Array<{ total: string | number }>;
    if (Number(detailImages[0]?.total ?? 0) > 1) return;

    const gallery = [
      ['front', '/images/products/details/macbook-01.png', 'Apple MacBook Air viewed from the front'],
      ['profile', '/images/products/details/macbook-02.png', 'Apple MacBook Air side profile'],
      ['display', '/images/products/details/macbook-03.png', 'Apple MacBook Air display detail'],
      ['open', '/images/products/details/macbook-04.png', 'Apple MacBook Air open on a desk'],
      ['keyboard', '/images/products/details/macbook-05.png', 'Apple MacBook Air keyboard and display'],
      ['angle', '/images/products/details/macbook-06.png', 'Apple MacBook Air angled view'],
    ] as const;

    await queryRunner.query(
      `UPDATE catalog_product_variants SET sku = ?, color = ?, size = ?, memory = ?, storage = ?, color_hex = ?,
        option_signature = ?, specifications = ?, max_quantity = ? WHERE id = ? AND product_id = ?`,
      ['APL-MBA-RG-8-256', 'Rose Gold', '13-inch', '8GB', '256GB SSD', '#B76E79',
        optionSignature(['Rose Gold', '13-inch', '8GB', '256GB SSD']),
        JSON.stringify([{ label: 'Display', value: '13-inch' }, { label: 'Memory', value: '8GB' }, { label: 'Storage', value: '256GB SSD' }]),
        5, defaultVariantId, productId],
    );
    await queryRunner.query(
      `UPDATE catalog_products SET sku = ?, image_url = ?, description = ?, features = ?, shipping_information = ?,
        additional_information = ? WHERE id = ?`,
      ['APL-MBA-RG-8-256', gallery[0][1],
        JSON.stringify(['A lightweight Apple notebook for everyday work, study, and entertainment.']),
        JSON.stringify(['13-inch display', 'Portable aluminum design', 'All-day productivity']),
        JSON.stringify(['Ships in protective retail packaging', 'Delivery time depends on destination']),
        JSON.stringify([{ label: 'Model family', value: 'MacBook Air' }, { label: 'Finish', value: 'Rose Gold' }]),
        productId],
    );
    await queryRunner.query(
      'UPDATE catalog_product_images SET url = ?, alt = ? WHERE product_id = ? AND public_id = ?',
      [gallery[0][1], gallery[0][2], productId, 'primary'],
    );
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

    const silverVariantId = `20000000-0000-4000-8000-${productId.slice(-12)}`;
    await queryRunner.query(
      `INSERT INTO catalog_product_variants
        (id, product_id, sku, color, size, memory, storage, color_hex, option_signature, price_amount,
          compare_at_price_amount, availability, max_quantity, specifications, publication_status, display_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'OUT_OF_STOCK', 0, ?, 'PUBLISHED', 1)`,
      [silverVariantId, productId, 'APL-MBA-SV-8-256', 'Silver', '13-inch', '8GB', '256GB SSD', '#DADDDD',
        optionSignature(['Silver', '13-inch', '8GB', '256GB SSD']), '7000.0000',
        JSON.stringify([{ label: 'Display', value: '13-inch' }, { label: 'Memory', value: '8GB' }, { label: 'Storage', value: '256GB SSD' }])],
    );
    for (let index = 0; index < gallery.length; index += 1) {
      const [publicId, url, alt] = gallery[index];
      await queryRunner.query(
        'INSERT INTO catalog_variant_images (variant_id, public_id, url, alt, display_order) VALUES (?, ?, ?, ?, ?)',
        [silverVariantId, publicId, url, alt, index],
      );
    }

    const groups = [
      ['RELATED', 2], ['RELATED', 3], ['RELATED', 8],
      ['ACCESSORY', 10], ['ACCESSORY', 12], ['ACCESSORY', 22],
      ['BRAND_PRODUCT', 9],
      ['FEATURED', 7], ['FEATURED', 14], ['FEATURED', 17],
    ] as const;
    const orders = new Map<string, number>();
    for (const [type, ordinal] of groups) {
      const displayOrder = orders.get(type) ?? 0;
      orders.set(type, displayOrder + 1);
      const targetId = `00000000-0000-4000-8000-${String(ordinal).padStart(12, '0')}`;
      await queryRunner.query(
        'INSERT INTO catalog_product_associations (source_product_id, association_type, target_product_id, display_order) VALUES (?, ?, ?, ?)',
        [productId, type, targetId, displayOrder],
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const rows = await queryRunner.query(
      'SELECT id, default_variant_id FROM catalog_products WHERE slug = ? LIMIT 1', ['apple-macbook-air-rose-gold'],
    ) as ProductRow[];
    if (rows.length !== 1) return;
    const { id: productId, default_variant_id: defaultVariantId } = rows[0];
    const silverVariantId = `20000000-0000-4000-8000-${productId.slice(-12)}`;
    await queryRunner.query('DELETE FROM catalog_product_associations WHERE source_product_id = ?', [productId]);
    await queryRunner.query('DELETE FROM catalog_product_variants WHERE id = ? AND product_id = ?', [silverVariantId, productId]);
    await queryRunner.query('DELETE FROM catalog_variant_images WHERE variant_id = ?', [defaultVariantId]);
    await queryRunner.query('DELETE FROM catalog_product_images WHERE product_id = ? AND public_id <> ?', [productId, 'primary']);
    await queryRunner.query(
      `UPDATE catalog_product_variants SET sku = ?, color = NULL, size = NULL, memory = NULL, storage = NULL,
        color_hex = NULL, option_signature = ?, specifications = ?, max_quantity = 5 WHERE id = ? AND product_id = ?`,
      ['APL-MBA-RG', optionSignature([null, null, null, null]),
        JSON.stringify([{ label: 'Configuration', value: 'Standard' }]), defaultVariantId, productId],
    );
    await queryRunner.query(
      'UPDATE catalog_products SET sku = ?, image_url = ? WHERE id = ?',
      ['APL-MBA-RG', '/images/products/product-01.png', productId],
    );
    await queryRunner.query(
      'UPDATE catalog_product_images SET url = ?, alt = ? WHERE product_id = ? AND public_id = ?',
      ['/images/products/product-01.png', 'Apple MacBook Air 13-inch, Rose Gold product image', productId, 'primary'],
    );
  }
}

function optionSignature(values: Array<string | null>): string {
  return createHash('sha256').update(JSON.stringify(values)).digest('hex');
}
