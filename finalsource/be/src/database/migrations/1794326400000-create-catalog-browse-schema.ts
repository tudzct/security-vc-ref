import { MigrationInterface, QueryRunner } from 'typeorm';

type SeedProduct = readonly [string, string, string, string, string, string, string | null, number, number, number | null, number, string | null, number, number, readonly number[]];

export class CreateCatalogBrowseSchema1794326400000 implements MigrationInterface {
  name = 'CreateCatalogBrowseSchema1794326400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE catalog_categories (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      slug VARCHAR(128) NOT NULL,
      name VARCHAR(160) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_categories PRIMARY KEY (id),
      CONSTRAINT uq_catalog_categories_slug UNIQUE (slug),
      INDEX idx_catalog_categories_display_order_id (display_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_brands (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      slug VARCHAR(128) NOT NULL,
      name VARCHAR(160) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_brands PRIMARY KEY (id),
      CONSTRAINT uq_catalog_brands_slug UNIQUE (slug),
      INDEX idx_catalog_brands_display_order_id (display_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_tags (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      slug VARCHAR(128) NOT NULL,
      name VARCHAR(160) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_tags PRIMARY KEY (id),
      CONSTRAINT uq_catalog_tags_slug UNIQUE (slug),
      INDEX idx_catalog_tags_display_order_id (display_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_products (
      id CHAR(36) NOT NULL,
      slug VARCHAR(191) NOT NULL,
      sku VARCHAR(100) NOT NULL,
      name VARCHAR(255) NOT NULL,
      image_url VARCHAR(2048) NOT NULL,
      price_amount DECIMAL(19,4) UNSIGNED NOT NULL,
      compare_at_price_amount DECIMAL(19,4) UNSIGNED NULL,
      currency CHAR(3) NOT NULL DEFAULT 'USD',
      publication_status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
      published_at DATETIME(3) NULL,
      popularity_score BIGINT UNSIGNED NOT NULL DEFAULT 0,
      rating_average DECIMAL(3,2) UNSIGNED NULL,
      review_count INT UNSIGNED NOT NULL DEFAULT 0,
      badge VARCHAR(40) NULL,
      category_id BIGINT UNSIGNED NOT NULL,
      brand_id BIGINT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_catalog_products PRIMARY KEY (id),
      CONSTRAINT uq_catalog_products_slug UNIQUE (slug),
      CONSTRAINT uq_catalog_products_sku UNIQUE (sku),
      CONSTRAINT chk_catalog_products_price_amount CHECK (price_amount >= 0),
      CONSTRAINT chk_catalog_products_compare_price CHECK (compare_at_price_amount IS NULL OR compare_at_price_amount > price_amount),
      CONSTRAINT chk_catalog_products_currency CHECK (currency = 'USD'),
      CONSTRAINT chk_catalog_products_publication_status CHECK (publication_status IN ('DRAFT','PUBLISHED')),
      CONSTRAINT chk_catalog_products_rating_average CHECK ((rating_average IS NULL AND review_count = 0) OR (rating_average BETWEEN 0 AND 5 AND review_count > 0)),
      CONSTRAINT fk_catalog_products_categories FOREIGN KEY (category_id) REFERENCES catalog_categories(id) ON DELETE RESTRICT,
      CONSTRAINT fk_catalog_products_brands FOREIGN KEY (brand_id) REFERENCES catalog_brands(id) ON DELETE RESTRICT,
      INDEX idx_catalog_products_status_popularity_id (publication_status, popularity_score, id),
      INDEX idx_catalog_products_status_price_id (publication_status, price_amount, id),
      INDEX idx_catalog_products_status_published_at_id (publication_status, published_at, id),
      INDEX idx_catalog_products_status_rating_reviews (publication_status, rating_average, review_count),
      INDEX idx_catalog_products_category_id (category_id),
      INDEX idx_catalog_products_brand_id (brand_id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE catalog_product_tags (
      product_id CHAR(36) NOT NULL,
      tag_id BIGINT UNSIGNED NOT NULL,
      CONSTRAINT pk_catalog_product_tags PRIMARY KEY (product_id, tag_id),
      CONSTRAINT fk_catalog_product_tags_products FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE CASCADE,
      CONSTRAINT fk_catalog_product_tags_tags FOREIGN KEY (tag_id) REFERENCES catalog_tags(id) ON DELETE CASCADE,
      INDEX idx_catalog_product_tags_tag_product (tag_id, product_id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`INSERT INTO catalog_categories (id, slug, name, display_order) VALUES
      (1,'electronics-devices','Electronics Devices',1),(2,'computer-laptop','Computer & Laptop',2),
      (3,'computer-accessories','Computer Accessories',3),(4,'smartphone','SmartPhone',4),
      (5,'headphone','Headphone',5),(6,'mobile-accessories','Mobile Accessories',6),
      (7,'gaming-console','Gaming Console',7),(8,'camera-photo','Camera & Photo',8),
      (9,'tv-homes-appliances','TV & Homes Appliances',9),(10,'watchs-accessories','Watchs & Accessories',10),
      (11,'gps-navigation','GPS & Navigation',11),(12,'warable-technology','Warable Technology',12)`);
    await queryRunner.query(`INSERT INTO catalog_brands (id, slug, name, display_order) VALUES
      (1,'apple','Apple',1),(2,'google','Google',2),(3,'microsoft','Microsoft',3),(4,'samsung','Samsung',4),
      (5,'dell','Dell',5),(6,'hp','HP',6),(7,'symphony','Symphony',7),(8,'xiaomi','Xiaomi',8),
      (9,'sony','Sony',9),(10,'panasonic','Panasonic',10),(11,'lg','LG',11),(12,'intel','Intel',12),
      (13,'one-plus','One Plus',13),(14,'tozo','TOZO',14),(15,'amazon-basics','Amazon Basics',15),
      (16,'polaroid','Polaroid',16)`);
    await queryRunner.query(`INSERT INTO catalog_tags (id, slug, name, display_order) VALUES
      (1,'game','Game',1),(2,'iphone','iPhone',2),(3,'tv','TV',3),(4,'asus-laptops','Asus Laptops',4),
      (5,'macbook','Macbook',5),(6,'ssd','SSD',6),(7,'graphics-card','Graphics Card',7),(8,'power-bank','Power Bank',8),
      (9,'smart-tv','Smart TV',9),(10,'speaker','Speaker',10),(11,'tablet','Tablet',11),(12,'microwave','Microwave',12),
      (13,'samsung','Samsung',13),(14,'wireless','Wireless',14),(15,'best-deals','Best Deals',15)`);

    const products: SeedProduct[] = [
      ['00000000-0000-4000-8000-000000000001','tozo-t6-wireless-earbuds','TOZO-T6','TOZO T6 True Wireless Earbuds','/images/products/product-01.png','70.0000','90.0000',5,14,4.90,738,'HOT',980,1,[14,15]],
      ['00000000-0000-4000-8000-000000000002','samsung-galaxy-s21-5g','SAM-S21','Samsung Electronics Galaxy S21 5G','/images/products/product-02.png','2300.0000',null,4,4,4.80,536,null,970,2,[2,13]],
      ['00000000-0000-4000-8000-000000000003','amazon-basics-high-speed-hdmi','AMZ-HDMI-18','Amazon Basics High-Speed HDMI Cable','/images/products/product-03.png','36.0000',null,3,15,4.70,423,'BEST DEALS',960,3,[7,15]],
      ['00000000-0000-4000-8000-000000000004','sony-portable-washing-machine','SON-WASH-11','Portable Washing Machine, 11lbs Capacity','/images/products/product-04.png','80.0000',null,9,9,4.10,816,null,950,4,[12]],
      ['00000000-0000-4000-8000-000000000005','wired-gaming-headphones-usb','GAME-HEAD-USB','Wired Over-Ear Gaming Headphones with USB','/images/products/product-05.png','1500.0000',null,5,3,4.80,647,null,940,5,[1,14]],
      ['00000000-0000-4000-8000-000000000006','polaroid-57-inch-tripod-camera','POL-TRIPOD-57','Polaroid 57-Inch Photo/Video Tripod','/images/products/product-06.png','1200.0000','1600.0000',8,16,4.20,877,'25% OFF',930,6,[15]],
      ['00000000-0000-4000-8000-000000000007','dell-optiplex-7000-monitor','DELL-OPT-7000','Dell Optiplex 7000x7480 All-in-One Computer Monitor','/images/products/product-07.png','250.0000',null,2,5,4.90,426,null,920,7,[6]],
      ['00000000-0000-4000-8000-000000000008','sony-4k-uhd-smart-tv','SONY-TV-4K','4K UHD LED Smart TV with Chromecast Built-in','/images/products/product-08.png','220.0000',null,9,9,5.00,583,'SALE',910,8,[3,9]],
      ['00000000-0000-4000-8000-000000000009','amazon-hdmi-cable-pro','AMZ-HDMI-PRO','Amazon Basics High-Speed HDMI Cable Pro','/images/products/product-09.png','360.0000',null,3,15,4.30,994,'BEST DEALS',900,9,[7]],
      ['00000000-0000-4000-8000-000000000010','panasonic-noise-cancel-headphones','PAN-NC-11','Portable Noise-Canceling Headphones','/images/products/product-10.png','80.0000',null,5,10,5.00,798,null,890,10,[14]],
      ['00000000-0000-4000-8000-000000000011','tozo-red-bluetooth-keyboard','TOZO-KEY-RED','TOZO Red Bluetooth Keyboard and Mouse','/images/products/product-11.png','70.0000',null,3,14,4.60,600,'HOT',880,11,[1,14]],
      ['00000000-0000-4000-8000-000000000012','dell-office-printer','DELL-PRINT-7400','Dell Office Color Printer 7400','/images/products/product-12.png','250.0000',null,3,5,4.70,492,null,870,12,[15]],
      ['00000000-0000-4000-8000-000000000013','samsung-smart-home-camera','SAM-CAM-HOME','Samsung Smart Home Camera','/images/products/product-13.png','2300.0000',null,8,4,4.10,740,null,860,13,[13]],
      ['00000000-0000-4000-8000-000000000014','lg-streaming-webcam','LG-WEBCAM-4K','LG 4K Streaming Webcam','/images/products/product-14.png','220.0000',null,3,11,4.20,556,'SALE',850,14,[14]],
      ['00000000-0000-4000-8000-000000000015','hp-compact-printer','HP-PRINT-COMPACT','HP Compact Wireless Printer','/images/products/product-15.png','1500.0000',null,3,6,4.50,536,null,840,15,[14]],
      ['00000000-0000-4000-8000-000000000016','polaroid-portable-washer','POL-WASH-25','Polaroid Portable Washer with Deluxe Case','/images/products/product-16.png','1200.0000','1600.0000',9,16,4.60,423,'25% OFF',830,16,[15]],
      ['00000000-0000-4000-8000-000000000017','tozo-ultrawide-monitor','TOZO-MON-UW','TOZO 34-Inch UltraWide Computer Monitor','/images/products/product-17.png','70.0000','75.0000',2,14,4.70,738,'HOT',820,17,[7]],
      ['00000000-0000-4000-8000-000000000018','samsung-galaxy-a71','SAM-A71','Samsung Galaxy A71 Smartphone','/images/products/product-18.png','2300.0000',null,4,4,4.90,536,null,810,18,[2,13]],
      ['00000000-0000-4000-8000-000000000019','amazon-split-air-conditioner','AMZ-AIR-18','Amazon Basics Split Air Conditioner','/images/products/product-19.png','360.0000',null,9,15,4.40,423,'BEST DEALS',800,19,[15]],
      ['00000000-0000-4000-8000-000000000020','panasonic-studio-headphones','PAN-STUDIO-18','Panasonic Studio Headphones','/images/products/product-20.png','80.0000',null,5,10,4.00,816,null,790,20,[14]],
      ['00000000-0000-4000-8000-000000000021','apple-macbook-pro-14','APL-MBP-14','Apple MacBook Pro 14-inch','/images/products/product-07.png','1999.0000',null,2,1,4.90,994,'BEST DEALS',780,21,[5,6]],
      ['00000000-0000-4000-8000-000000000022','apple-iphone-15','APL-IP15','Apple iPhone 15','/images/products/product-02.png','899.0000',null,4,1,4.80,492,null,770,22,[2]],
      ['00000000-0000-4000-8000-000000000023','google-pixel-tablet','GOO-PIX-TAB','Google Pixel Tablet','/images/products/product-18.png','499.0000',null,1,2,4.70,798,null,760,23,[11]],
      ['00000000-0000-4000-8000-000000000024','microsoft-surface-laptop','MS-SURF-5','Microsoft Surface Laptop 5','/images/products/product-17.png','1299.0000',null,2,3,5.00,600,'HOT',750,24,[4,6]],
      ['00000000-0000-4000-8000-000000000025','xiaomi-power-bank-20k','XIA-PB-20','Xiaomi 20000mAh Power Bank','/images/products/product-13.png','49.0000',null,6,8,4.60,426,null,740,25,[8]],
      ['00000000-0000-4000-8000-000000000026','lg-oled-smart-tv','LG-OLED-55','LG 55-inch OLED Smart TV','/images/products/product-08.png','1499.0000',null,9,11,5.00,877,'SALE',730,26,[3,9]],
      ['00000000-0000-4000-8000-000000000027','sony-gaming-console','SONY-GAME-5','Sony Gaming Console','/images/products/product-05.png','499.0000',null,7,9,4.90,740,'BEST DEALS',720,27,[1]],
      ['00000000-0000-4000-8000-000000000028','samsung-galaxy-watch','SAM-WATCH-6','Samsung Galaxy Watch 6','/images/products/product-16.png','299.0000',null,12,4,4.80,556,null,710,28,[13]]
    ];
    for (const [id, slug, sku, name, imageUrl, price, compareAt, categoryId, brandId, rating, reviewCount, badge, popularity, day, tags] of products) {
      await queryRunner.query(
        `INSERT INTO catalog_products (id, slug, sku, name, image_url, price_amount, compare_at_price_amount, currency, publication_status, published_at, popularity_score, rating_average, review_count, badge, category_id, brand_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'USD', 'PUBLISHED', ?, ?, ?, ?, ?, ?, ?)`,
        [id, slug, sku, name, imageUrl, price, compareAt, `2026-08-${String(day).padStart(2, '0')} 10:00:00.000`, popularity, rating, reviewCount, badge, categoryId, brandId],
      );
      for (const tagId of tags) await queryRunner.query('INSERT INTO catalog_product_tags (product_id, tag_id) VALUES (?, ?)', [id, tagId]);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE catalog_product_tags');
    await queryRunner.query('DROP TABLE catalog_products');
    await queryRunner.query('DROP TABLE catalog_tags');
    await queryRunner.query('DROP TABLE catalog_brands');
    await queryRunner.query('DROP TABLE catalog_categories');
  }
}
