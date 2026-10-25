import { MigrationInterface, QueryRunner } from 'typeorm';

type ReferenceRow = readonly [string, string, string, number];
type ProductRow = readonly [string, string, string, string, string, number, number | null, string, string, 'DRAFT' | 'PUBLISHED', number | null, number, string | null, string | null, number];

export class CreateUc004CatalogSchema1792853008556 implements MigrationInterface {
  name = 'CreateUc004CatalogSchema1792853008556';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS catalog_categories (
      id CHAR(36) NOT NULL, slug VARCHAR(100) NOT NULL, name VARCHAR(100) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_categories PRIMARY KEY (id), CONSTRAINT uq_catalog_categories_slug UNIQUE (slug),
      INDEX idx_catalog_categories_display_order_id (display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS catalog_brands (
      id CHAR(36) NOT NULL, slug VARCHAR(100) NOT NULL, name VARCHAR(100) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_brands PRIMARY KEY (id), CONSTRAINT uq_catalog_brands_slug UNIQUE (slug),
      INDEX idx_catalog_brands_display_order_id (display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS catalog_tags (
      id CHAR(36) NOT NULL, slug VARCHAR(100) NOT NULL, name VARCHAR(100) NOT NULL, display_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_tags PRIMARY KEY (id), CONSTRAINT uq_catalog_tags_slug UNIQUE (slug),
      INDEX idx_catalog_tags_display_order_id (display_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS products (
      id CHAR(36) NOT NULL, slug VARCHAR(160) NOT NULL, sku VARCHAR(100) NOT NULL, name VARCHAR(255) NOT NULL, image_url VARCHAR(512) NOT NULL,
      price_cents DECIMAL(19,0) UNSIGNED NOT NULL, compare_at_price_cents DECIMAL(19,0) UNSIGNED NULL, currency CHAR(3) NOT NULL DEFAULT 'USD',
      category_id CHAR(36) NOT NULL, brand_id CHAR(36) NOT NULL, publication_status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
      rating_average DECIMAL(3,2) UNSIGNED NULL, review_count INT UNSIGNED NOT NULL DEFAULT 0, badge VARCHAR(32) NULL,
      published_at DATETIME(3) NULL, popularity_score DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_products PRIMARY KEY (id), CONSTRAINT uq_products_slug UNIQUE (slug), CONSTRAINT uq_products_sku UNIQUE (sku),
      CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES catalog_categories (id) ON DELETE RESTRICT,
      CONSTRAINT fk_products_brand FOREIGN KEY (brand_id) REFERENCES catalog_brands (id) ON DELETE RESTRICT,
      CONSTRAINT chk_products_price_cents CHECK (price_cents BETWEEN 0 AND 100000000),
      CONSTRAINT chk_products_compare_at_price CHECK (compare_at_price_cents IS NULL OR (compare_at_price_cents > price_cents AND compare_at_price_cents <= 100000000)),
      CONSTRAINT chk_products_currency CHECK (currency = 'USD'),
      CONSTRAINT chk_products_publication_status CHECK (publication_status IN ('DRAFT','PUBLISHED')),
      CONSTRAINT chk_products_rating_average CHECK (rating_average IS NULL OR rating_average BETWEEN 0.00 AND 5.00),
      CONSTRAINT chk_products_rating_consistency CHECK ((review_count = 0 AND rating_average IS NULL) OR (review_count > 0 AND rating_average IS NOT NULL)),
      CONSTRAINT chk_products_published_at CHECK ((publication_status = 'PUBLISHED' AND published_at IS NOT NULL) OR (publication_status = 'DRAFT' AND published_at IS NULL)),
      INDEX idx_products_publication_popularity_id (publication_status, popularity_score, id),
      INDEX idx_products_publication_price_id (publication_status, price_cents, id),
      INDEX idx_products_publication_published_at_id (publication_status, published_at, id),
      INDEX idx_products_publication_category_id (publication_status, category_id, id),
      INDEX idx_products_publication_brand_id (publication_status, brand_id, id),
      INDEX idx_products_publication_rating_id (publication_status, rating_average, review_count, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS product_tags (
      product_id CHAR(36) NOT NULL, tag_id CHAR(36) NOT NULL,
      CONSTRAINT pk_product_tags PRIMARY KEY (product_id, tag_id),
      CONSTRAINT fk_product_tags_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
      CONSTRAINT fk_product_tags_tag FOREIGN KEY (tag_id) REFERENCES catalog_tags (id) ON DELETE CASCADE,
      INDEX idx_product_tags_tag_product (tag_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    const categories: ReferenceRow[] = [
      ['10000000-0000-4000-8000-000000000001','electronics-devices','Electronics Devices',1], ['10000000-0000-4000-8000-000000000002','computer-laptop','Computer & Laptop',2],
      ['10000000-0000-4000-8000-000000000003','computer-accessories','Computer Accessories',3], ['10000000-0000-4000-8000-000000000004','smartphone','SmartPhone',4],
      ['10000000-0000-4000-8000-000000000005','headphone','Headphone',5], ['10000000-0000-4000-8000-000000000006','mobile-accessories','Mobile Accessories',6],
      ['10000000-0000-4000-8000-000000000007','gaming-console','Gaming Console',7], ['10000000-0000-4000-8000-000000000008','camera-photo','Camera & Photo',8],
      ['10000000-0000-4000-8000-000000000009','tv-home-appliances','TV & Homes Appliances',9], ['10000000-0000-4000-8000-000000000010','watch-accessories','Watchs & Accessories',10],
      ['10000000-0000-4000-8000-000000000011','gps-navigation','GPS & Navigation',11], ['10000000-0000-4000-8000-000000000012','wearable-technology','Warable Technology',12]
    ];
    const brands: ReferenceRow[] = [
      ['20000000-0000-4000-8000-000000000001','apple','Apple',1], ['20000000-0000-4000-8000-000000000002','google','Google',2],
      ['20000000-0000-4000-8000-000000000003','microsoft','Microsoft',3], ['20000000-0000-4000-8000-000000000004','samsung','Samsung',4],
      ['20000000-0000-4000-8000-000000000005','dell','Dell',5], ['20000000-0000-4000-8000-000000000006','hp','HP',6],
      ['20000000-0000-4000-8000-000000000007','symphony','Symphony',7], ['20000000-0000-4000-8000-000000000008','xiaomi','Xiaomi',8],
      ['20000000-0000-4000-8000-000000000009','sony','Sony',9], ['20000000-0000-4000-8000-000000000010','panasonic','Panasonic',10],
      ['20000000-0000-4000-8000-000000000011','lg','LG',11], ['20000000-0000-4000-8000-000000000012','one-plus','One Plus',12]
    ];
    const tags: ReferenceRow[] = [
      ['30000000-0000-4000-8000-000000000001','game','Game',1], ['30000000-0000-4000-8000-000000000002','iphone','iPhone',2],
      ['30000000-0000-4000-8000-000000000003','tv','TV',3], ['30000000-0000-4000-8000-000000000004','asus-laptops','Asus Laptops',4],
      ['30000000-0000-4000-8000-000000000005','macbook','Macbook',5], ['30000000-0000-4000-8000-000000000006','ssd','SSD',6],
      ['30000000-0000-4000-8000-000000000007','graphics-card','Graphics Card',7], ['30000000-0000-4000-8000-000000000008','power-bank','Power Bank',8],
      ['30000000-0000-4000-8000-000000000009','smart-tv','Smart TV',9], ['30000000-0000-4000-8000-000000000010','speaker','Speaker',10],
      ['30000000-0000-4000-8000-000000000011','tablet','Tablet',11], ['30000000-0000-4000-8000-000000000012','microwave','Microwave',12],
      ['30000000-0000-4000-8000-000000000013','wireless','Wireless',13]
    ];
    await this.insertReferences(queryRunner, 'catalog_categories', categories);
    await this.insertReferences(queryRunner, 'catalog_brands', brands);
    await this.insertReferences(queryRunner, 'catalog_tags', tags);

    const productNames = [
      'Apple MacBook Air 13-inch Laptop','Full HD USB Conference Webcam','Ausdom Wireless Over-Ear Headphones','LG Dual Inverter Split Air Conditioner','Compact Twin-Tub Washing Machine',
      'HP DeskJet Wireless Color Printer','Samsung 43-inch Smart TV','Dell UltraSharp 27-inch Monitor','Beats Solo Wireless Headphones','Samsung Top-Load Washing Machine',
      'Retro Wireless Keyboard and Mouse','Indoor Wi-Fi Security Camera','Sony Xperia Professional Smartphone','Samsung Galaxy A71 Smartphone','HP 28-inch 4K UHD Monitor',
      'OnePlus 9 5G Smartphone','Samsung Galaxy A52 Smartphone','Remote Control Camera Drone','Red Mechanical Keyboard and Mouse','Apple MacBook Air M2 Laptop'
    ];
    const products: ProductRow[] = Array.from({ length: 31 }, (_, index) => {
      const asset = index % 20;
      const number = String(index + 1).padStart(3, '0');
      const category = String((index % 12) + 1).padStart(12, '0');
      const brand = String((index % 12) + 1).padStart(12, '0');
      const price = 1999 + index * 2475;
      const published = index < 30;
      return [
        `40000000-0000-4000-8000-${number.padStart(12, '0')}`,
        `${productNames[asset].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${number}`,
        `CLICON-${number}`,
        `${productNames[asset]} ${number}`,
        `/images/products/raw-${String(asset + 1).padStart(3, '0')}.png`,
        price,
        index % 5 === 0 ? price + 2500 : null,
        `10000000-0000-4000-8000-${category}`,
        `20000000-0000-4000-8000-${brand}`,
        published ? 'PUBLISHED' : 'DRAFT',
        index % 7 === 0 ? 5 : 3.75 + (index % 5) * 0.25,
        120 + index * 23,
        index % 6 === 0 ? 'HOT' : index % 6 === 2 ? 'BEST DEALS' : index % 6 === 4 ? 'SALE' : null,
        published ? `2026-${String((index % 9) + 1).padStart(2, '0')}-${String((index % 25) + 1).padStart(2, '0')} 10:00:00.000` : null,
        1000 - index * 17,
      ] as ProductRow;
    });
    for (const row of products) {
      await queryRunner.query(`INSERT INTO products (id,slug,sku,name,image_url,price_cents,compare_at_price_cents,currency,category_id,brand_id,publication_status,rating_average,review_count,badge,published_at,popularity_score) VALUES (?,?,?,?,?,?,?,'USD',?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE slug=VALUES(slug),sku=VALUES(sku),name=VALUES(name),image_url=VALUES(image_url),price_cents=VALUES(price_cents),compare_at_price_cents=VALUES(compare_at_price_cents),currency=VALUES(currency),category_id=VALUES(category_id),brand_id=VALUES(brand_id),publication_status=VALUES(publication_status),rating_average=VALUES(rating_average),review_count=VALUES(review_count),badge=VALUES(badge),published_at=VALUES(published_at),popularity_score=VALUES(popularity_score)`, [...row]);
    }
    for (let index = 0; index < products.length; index += 1) {
      const productId = products[index][0];
      const primaryTag = `30000000-0000-4000-8000-${String((index % 13) + 1).padStart(12, '0')}`;
      await queryRunner.query('INSERT IGNORE INTO product_tags (product_id, tag_id) VALUES (?,?)', [productId, primaryTag]);
      if (index % 3 === 0 && primaryTag !== '30000000-0000-4000-8000-000000000013') await queryRunner.query('INSERT IGNORE INTO product_tags (product_id, tag_id) VALUES (?,?)', [productId, '30000000-0000-4000-8000-000000000013']);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE product_tags');
    await queryRunner.query('DROP TABLE products');
    await queryRunner.query('DROP TABLE catalog_tags');
    await queryRunner.query('DROP TABLE catalog_brands');
    await queryRunner.query('DROP TABLE catalog_categories');
  }

  private async insertReferences(queryRunner: QueryRunner, table: 'catalog_categories' | 'catalog_brands' | 'catalog_tags', rows: ReferenceRow[]): Promise<void> {
    for (const row of rows) await queryRunner.query(`INSERT INTO ${table} (id,slug,name,display_order) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE slug=VALUES(slug),name=VALUES(name),display_order=VALUES(display_order)`, [...row]);
  }
}
