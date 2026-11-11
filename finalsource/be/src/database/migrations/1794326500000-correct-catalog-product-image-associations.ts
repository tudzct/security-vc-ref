import { MigrationInterface, QueryRunner } from 'typeorm';

type ProductCorrection = readonly [number, string, string, string, number, number, readonly number[]];

export class CorrectCatalogProductImageAssociations1794326500000 implements MigrationInterface {
  name = 'CorrectCatalogProductImageAssociations1794326500000';

  private readonly corrected: readonly ProductCorrection[] = [
    [1, 'apple-macbook-air-rose-gold', 'APL-MBA-RG', 'Apple MacBook Air 13-inch, Rose Gold', 2, 1, [5, 6]],
    [2, 'microsoft-hd-webcam', 'MS-HD-WEBCAM', 'Microsoft HD USB Webcam', 3, 3, [14]],
    [3, 'ausdom-wireless-headphones', 'AUS-WL-HEAD', 'AUSDOM Wireless Over-Ear Headphones', 5, 17, [14]],
    [4, 'lg-dual-inverter-air-conditioner', 'LG-AC-DUAL', 'LG Dual Inverter Split Air Conditioner', 9, 11, []],
    [5, 'samsung-twin-tub-washing-machine', 'SAM-WASH-TT', 'Samsung Twin Tub Washing Machine', 9, 4, []],
    [6, 'hp-compact-inkjet-printer', 'HP-PRINT-IJ', 'HP Compact Inkjet Printer', 3, 6, [15]],
    [7, 'sony-android-smart-tv', 'SONY-TV-AND', 'Sony Android Smart TV', 9, 9, [3, 9]],
    [8, 'dell-ultrasharp-monitor', 'DELL-MON-U', 'Dell UltraSharp Desktop Monitor', 2, 5, [6]],
    [9, 'apple-watch-series-7', 'APL-WATCH-S7', 'Apple Watch Series 7', 10, 1, [14]],
    [10, 'beats-solo-wireless-headphones', 'BEATS-SOLO', 'Beats Solo Wireless Headphones', 5, 18, [14]],
    [11, 'samsung-twin-tub-washer-large', 'SAM-WASH-TTL', 'Samsung Large Twin Tub Washing Machine', 9, 4, []],
    [12, 'microsoft-retro-keyboard-mouse', 'MS-KEY-RETRO', 'Microsoft Retro Wireless Keyboard and Mouse', 3, 3, [14]],
    [13, 'xiaomi-smart-home-camera', 'XIA-CAM-HOME', 'Xiaomi Smart Home Camera', 8, 8, [14]],
    [14, 'sony-xperia-1-smartphone', 'SONY-XPERIA-1', 'Sony Xperia 1 Smartphone', 4, 9, []],
    [15, 'samsung-galaxy-a71', 'SAM-A71', 'Samsung Galaxy A71 Smartphone', 4, 4, [13]],
    [16, 'hp-v28-4k-monitor', 'HP-V28-4K', 'HP V28 4K Desktop Monitor', 2, 6, [6]],
    [17, 'oneplus-9-pro-smartphone', 'ONE-9-PRO', 'OnePlus 9 Pro Smartphone', 4, 13, []],
    [18, 'vivo-y-series-smartphone', 'VIVO-Y-SERIES', 'Vivo Y-Series Smartphone', 4, 19, []],
    [19, 'polaroid-camera-drone', 'POL-DRONE-CAM', 'Polaroid Camera Drone with Controller', 8, 16, [1]],
    [20, 'microsoft-red-wireless-keyboard-mouse', 'MS-KEY-RED', 'Microsoft Red Wireless Keyboard and Mouse', 3, 3, [14]],
    [21, 'sony-android-smart-tv-plus', 'SONY-TV-AND-P', 'Sony Android Smart TV Plus', 9, 9, [3, 9]],
    [22, 'microsoft-hd-webcam-pro', 'MS-HD-WEBCAM-P', 'Microsoft HD USB Webcam Pro', 3, 3, [14]],
    [23, 'vivo-y-series-smartphone-plus', 'VIVO-Y-PLUS', 'Vivo Y-Series Smartphone Plus', 4, 19, []],
    [24, 'oneplus-9-pro-5g', 'ONE-9-PRO-5G', 'OnePlus 9 Pro 5G Smartphone', 4, 13, []],
    [25, 'xiaomi-smart-home-camera-pro', 'XIA-CAM-HOME-P', 'Xiaomi Smart Home Camera Pro', 8, 8, [14]],
    [26, 'dell-ultrasharp-monitor-plus', 'DELL-MON-U-P', 'Dell UltraSharp Desktop Monitor Plus', 2, 5, [6]],
    [27, 'samsung-twin-tub-washer-compact', 'SAM-WASH-TTC', 'Samsung Compact Twin Tub Washing Machine', 9, 4, []],
    [28, 'hp-v28-4k-monitor-plus', 'HP-V28-4K-P', 'HP V28 4K Desktop Monitor Plus', 2, 6, [6]],
  ];

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`INSERT INTO catalog_brands (id, slug, name, display_order) VALUES
      (17, 'ausdom', 'AUSDOM', 17), (18, 'beats', 'Beats', 18), (19, 'vivo', 'Vivo', 19)`);

    // Release existing unique slug/SKU values before reassigning records whose
    // corrected identity is currently held by another seed row.
    for (const [number] of this.corrected) {
      const id = `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
      await queryRunner.query('UPDATE catalog_products SET slug = ?, sku = ? WHERE id = ?', [
        `catalog-correction-${number}`,
        `CAT-CORR-${number}`,
        id,
      ]);
    }

    for (const [number, slug, sku, name, categoryId, brandId, tags] of this.corrected) {
      const id = `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
      await queryRunner.query(
        'UPDATE catalog_products SET slug = ?, sku = ?, name = ?, category_id = ?, brand_id = ? WHERE id = ?',
        [slug, sku, name, categoryId, brandId, id],
      );
      await queryRunner.query('DELETE FROM catalog_product_tags WHERE product_id = ?', [id]);
      for (const tagId of tags) {
        await queryRunner.query('INSERT INTO catalog_product_tags (product_id, tag_id) VALUES (?, ?)', [id, tagId]);
      }
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // This migration corrects non-contractual demonstration records. The preceding
    // catalog migration remains the authoritative rollback boundary for seed data.
    void queryRunner;
  }
}
