import { MigrationInterface, QueryRunner } from 'typeorm';

interface SeedArticle {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly image: string;
  readonly alt: string;
  readonly categoryId: number;
  readonly publishedAt: string;
  readonly tagIds: readonly number[];
}

export class CreateBlogContentSchema1795536000000 implements MigrationInterface {
  name = 'CreateBlogContentSchema1795536000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE blog_categories (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, slug VARCHAR(128) NOT NULL, name VARCHAR(160) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_blog_categories PRIMARY KEY (id), CONSTRAINT uq_blog_categories_slug UNIQUE (slug),
      INDEX idx_blog_categories_display_order_id (display_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE blog_tags (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, slug VARCHAR(128) NOT NULL, name VARCHAR(160) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_blog_tags PRIMARY KEY (id), CONSTRAINT uq_blog_tags_slug UNIQUE (slug),
      INDEX idx_blog_tags_display_order_id (display_order, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE blog_articles (
      id CHAR(36) NOT NULL, slug VARCHAR(160) NOT NULL, title VARCHAR(240) NOT NULL, excerpt VARCHAR(500) NOT NULL,
      image_url VARCHAR(512) NULL, image_alt VARCHAR(240) NOT NULL, author_name VARCHAR(160) NOT NULL,
      category_id BIGINT UNSIGNED NOT NULL, status VARCHAR(16) NOT NULL DEFAULT 'DRAFT', published_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_blog_articles PRIMARY KEY (id), CONSTRAINT uq_blog_articles_slug UNIQUE (slug),
      CONSTRAINT fk_blog_articles_category FOREIGN KEY (category_id) REFERENCES blog_categories(id) ON DELETE RESTRICT,
      CONSTRAINT chk_blog_articles_status CHECK (status IN ('DRAFT','PUBLISHED','REMOVED')),
      CONSTRAINT chk_blog_articles_publication CHECK (status <> 'PUBLISHED' OR published_at IS NOT NULL),
      INDEX idx_blog_articles_status_published_id (status, published_at, id),
      INDEX idx_blog_articles_category_status_published_id (category_id, status, published_at, id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE blog_article_tags (
      article_id CHAR(36) NOT NULL, tag_id BIGINT UNSIGNED NOT NULL,
      CONSTRAINT pk_blog_article_tags PRIMARY KEY (article_id, tag_id),
      CONSTRAINT fk_blog_article_tags_article FOREIGN KEY (article_id) REFERENCES blog_articles(id) ON DELETE CASCADE,
      CONSTRAINT fk_blog_article_tags_tag FOREIGN KEY (tag_id) REFERENCES blog_tags(id) ON DELETE RESTRICT,
      INDEX idx_blog_article_tags_tag_article (tag_id, article_id)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE blog_article_blocks (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, article_id CHAR(36) NOT NULL, position SMALLINT UNSIGNED NOT NULL,
      type VARCHAR(16) NOT NULL, text TEXT NULL, attribution VARCHAR(240) NULL, image_url VARCHAR(512) NULL,
      image_alt VARCHAR(240) NULL, caption VARCHAR(500) NULL,
      CONSTRAINT pk_blog_article_blocks PRIMARY KEY (id),
      CONSTRAINT uq_blog_article_blocks_article_position UNIQUE (article_id, position),
      CONSTRAINT fk_blog_article_blocks_article FOREIGN KEY (article_id) REFERENCES blog_articles(id) ON DELETE CASCADE,
      CONSTRAINT chk_blog_article_blocks_type CHECK (type IN ('paragraph','heading','list','quote','image')),
      CONSTRAINT chk_blog_article_blocks_shape CHECK (
        (type IN ('paragraph','heading') AND text IS NOT NULL AND attribution IS NULL AND image_url IS NULL AND image_alt IS NULL AND caption IS NULL) OR
        (type = 'list' AND text IS NULL AND attribution IS NULL AND image_url IS NULL AND image_alt IS NULL AND caption IS NULL) OR
        (type = 'quote' AND text IS NOT NULL AND image_url IS NULL AND image_alt IS NULL AND caption IS NULL) OR
        (type = 'image' AND text IS NULL AND attribution IS NULL AND image_url IS NOT NULL AND image_alt IS NOT NULL)
      )
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE blog_article_list_items (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, block_id BIGINT UNSIGNED NOT NULL, position SMALLINT UNSIGNED NOT NULL, text VARCHAR(500) NOT NULL,
      CONSTRAINT pk_blog_article_list_items PRIMARY KEY (id),
      CONSTRAINT uq_blog_article_list_items_block_position UNIQUE (block_id, position),
      CONSTRAINT fk_blog_article_list_items_block FOREIGN KEY (block_id) REFERENCES blog_article_blocks(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE blog_gallery_images (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, url VARCHAR(512) NOT NULL, alt VARCHAR(240) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_blog_gallery_images PRIMARY KEY (id), INDEX idx_blog_gallery_images_active_display_id (active, display_order, id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`INSERT INTO blog_categories (id, slug, name, display_order) VALUES
      (1,'electronics-devices','Electronics Devices',1),(2,'computer-laptop','Computer & Laptop',2),
      (3,'computer-accessories','Computer Accessories',3),(4,'smartphone','SmartPhone',4),
      (5,'headphone','Headphone',5),(6,'mobile-accessories','Mobile Accessories',6),
      (7,'gaming-console','Gaming Console',7),(8,'camera-photo','Camera & Photo',8)`);
    await queryRunner.query(`INSERT INTO blog_tags (id, slug, name, display_order) VALUES
      (1,'laptops','Laptops',1),(2,'productivity','Productivity',2),(3,'mobile','Mobile',3),(4,'audio','Audio',4),
      (5,'components','Components',5),(6,'photography','Photography',6),(7,'gaming','Gaming',7),(8,'buying-guides','Buying Guides',8)`);
    const articles: readonly SeedArticle[] = [
      { id:'554df919-d792-4db8-8d15-898854c38f81', slug:'choosing-a-laptop', title:'Choosing a laptop for everyday work', excerpt:'A guide to matching laptop features to everyday tasks.', image:'/images/blog/blog-01.jpg', alt:'Laptop and workspace prepared for everyday work', categoryId:2, publishedAt:'2026-09-19 09:00:00.000', tagIds:[1,2,8] },
      { id:'80b073d1-2e8d-4f5a-8a3a-8f9af89983d5', slug:'organize-a-productive-desk', title:'Organize a productive technology desk', excerpt:'Practical steps for arranging screens, accessories, and focused work.', image:'/images/blog/blog-02.jpg', alt:'Organized desk with computer equipment', categoryId:3, publishedAt:'2026-09-16 08:00:00.000', tagIds:[2,5] },
      { id:'5bb55d32-897d-4cef-8fb6-a75e8e6d526f', slug:'understand-phone-displays', title:'Understand the essentials of phone displays', excerpt:'Compare display size, brightness, and refresh rate for daily use.', image:'/images/blog/blog-03.png', alt:'Person reviewing a mobile display', categoryId:4, publishedAt:'2026-09-13 10:30:00.000', tagIds:[3,8] },
      { id:'12b3a33c-a676-4638-b111-4faac1d6e9f1', slug:'build-a-balanced-desktop', title:'Build a balanced desktop computer', excerpt:'Choose complementary components without overspending on one specification.', image:'/images/blog/blog-04.jpg', alt:'Desktop computer components on a workbench', categoryId:1, publishedAt:'2026-09-10 07:15:00.000', tagIds:[5,8] },
      { id:'c6a90cb6-d7bc-47ac-b414-64fb4823d32f', slug:'select-headphones-for-work', title:'Select comfortable headphones for work', excerpt:'Consider fit, microphone quality, and listening environments.', image:'/images/blog/blog-05.png', alt:'Headphones beside a computer', categoryId:5, publishedAt:'2026-09-07 12:00:00.000', tagIds:[2,4] },
      { id:'a0e86d06-7d24-46b2-bfae-74e864083cca', slug:'protect-mobile-devices', title:'Protect mobile devices while travelling', excerpt:'A practical checklist for cases, charging, and storage accessories.', image:'/images/blog/blog-06.jpg', alt:'Mobile accessories arranged for travel', categoryId:6, publishedAt:'2026-09-04 09:45:00.000', tagIds:[3,8] },
      { id:'32255120-f9b5-467d-a49f-3592246db469', slug:'plan-a-console-setup', title:'Plan a comfortable console setup', excerpt:'Balance display distance, controllers, storage, and shared spaces.', image:'/images/blog/blog-07.png', alt:'Gaming display and controller setup', categoryId:7, publishedAt:'2026-09-01 11:00:00.000', tagIds:[7] },
      { id:'fc21ca06-bf42-4c02-8628-ed71e82574c3', slug:'take-clearer-product-photos', title:'Take clearer product photographs', excerpt:'Improve framing, light, and stability with a simple repeatable process.', image:'/images/blog/blog-08.jpg', alt:'Camera prepared for a product photograph', categoryId:8, publishedAt:'2026-08-28 06:30:00.000', tagIds:[6] }
    ];
    for (const article of articles) {
      await queryRunner.query(`INSERT INTO blog_articles
        (id,slug,title,excerpt,image_url,image_alt,author_name,category_id,status,published_at)
        VALUES (?,?,?,?,?,?,?,?,'PUBLISHED',?)`,
      [article.id, article.slug, article.title, article.excerpt, article.image, article.alt, 'Clicon Editorial', article.categoryId, article.publishedAt]);
      for (const tagId of article.tagIds) {
        await queryRunner.query('INSERT INTO blog_article_tags (article_id, tag_id) VALUES (?,?)', [article.id, tagId]);
      }
      await queryRunner.query(`INSERT INTO blog_article_blocks (article_id, position, type, text) VALUES
        (?,1,'paragraph',?),(?,2,'heading',?),(?,3,'paragraph',?)`, [
        article.id, article.excerpt, article.id, 'Compare practical needs', article.id,
        'Start with the tasks you perform most often, then compare the specifications that directly support those tasks.',
      ]);
    }
    const firstId = articles[0].id;
    await queryRunner.query("INSERT INTO blog_article_blocks (article_id, position, type) VALUES (?,4,'list')", [firstId]);
    const listBlock = await queryRunner.query('SELECT id FROM blog_article_blocks WHERE article_id = ? AND position = 4', [firstId]) as Array<{ id: string }>;
    await queryRunner.query(`INSERT INTO blog_article_list_items (block_id, position, text) VALUES
      (?,1,'Screen size'),(?,2,'Memory'),(?,3,'Storage')`, [listBlock[0].id, listBlock[0].id, listBlock[0].id]);
    await queryRunner.query("INSERT INTO blog_article_blocks (article_id, position, type, text, attribution) VALUES (?,5,'quote','Start with your tasks rather than a product label.',NULL)", [firstId]);
    await queryRunner.query("INSERT INTO blog_article_blocks (article_id, position, type, image_url, image_alt, caption) VALUES (?,6,'image','/images/blog/blog-01.jpg','Laptop on a desk',NULL)", [firstId]);
    for (let index = 0; index < 8; index += 1) {
      const extension = [3, 5, 7].includes(index + 1) ? 'png' : 'jpg';
      await queryRunner.query('INSERT INTO blog_gallery_images (url, alt, display_order, active) VALUES (?,?,?,TRUE)', [
        `/images/blog/blog-${String(index + 1).padStart(2, '0')}.${extension}`,
        articles[index].alt,
        index + 1,
      ]);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE blog_gallery_images');
    await queryRunner.query('DROP TABLE blog_article_list_items');
    await queryRunner.query('DROP TABLE blog_article_blocks');
    await queryRunner.query('DROP TABLE blog_article_tags');
    await queryRunner.query('DROP TABLE blog_articles');
    await queryRunner.query('DROP TABLE blog_tags');
    await queryRunner.query('DROP TABLE blog_categories');
  }
}
