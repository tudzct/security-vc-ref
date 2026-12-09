import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBlogContentTables20261209093000 implements MigrationInterface {
  name = 'CreateBlogContentTables20261209093000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE blog_categories (
      id CHAR(36) NOT NULL,
      slug VARCHAR(160) NOT NULL,
      name VARCHAR(120) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_blog_categories PRIMARY KEY (id),
      CONSTRAINT uq_blog_categories_slug UNIQUE (slug),
      INDEX idx_blog_categories_display_order_id (display_order, id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE blog_tags (
      id CHAR(36) NOT NULL,
      slug VARCHAR(160) NOT NULL,
      name VARCHAR(120) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_blog_tags PRIMARY KEY (id),
      CONSTRAINT uq_blog_tags_slug UNIQUE (slug),
      INDEX idx_blog_tags_display_order_id (display_order, id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE blog_articles (
      id CHAR(36) NOT NULL,
      slug VARCHAR(160) NOT NULL,
      title VARCHAR(255) NOT NULL,
      excerpt TEXT NOT NULL,
      author_name VARCHAR(160) NOT NULL,
      image_url VARCHAR(2048) NULL,
      image_alt VARCHAR(255) NOT NULL,
      category_id CHAR(36) NOT NULL,
      published_at DATETIME(3) NOT NULL,
      is_published TINYINT(1) UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_blog_articles PRIMARY KEY (id),
      CONSTRAINT uq_blog_articles_slug UNIQUE (slug),
      CONSTRAINT fk_blog_articles_blog_categories FOREIGN KEY (category_id) REFERENCES blog_categories(id) ON DELETE RESTRICT,
      CONSTRAINT chk_blog_articles_is_published CHECK (is_published IN (0, 1)),
      INDEX idx_blog_articles_published_published_at_id (is_published, published_at, id),
      INDEX idx_blog_articles_published_category_published_at_id (is_published, category_id, published_at, id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE blog_article_tags (
      id CHAR(36) NOT NULL,
      article_id CHAR(36) NOT NULL,
      tag_id CHAR(36) NOT NULL,
      display_order INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_blog_article_tags PRIMARY KEY (id),
      CONSTRAINT uq_blog_article_tags_article_tag UNIQUE (article_id, tag_id),
      CONSTRAINT fk_blog_article_tags_blog_articles FOREIGN KEY (article_id) REFERENCES blog_articles(id) ON DELETE CASCADE,
      CONSTRAINT fk_blog_article_tags_blog_tags FOREIGN KEY (tag_id) REFERENCES blog_tags(id) ON DELETE CASCADE,
      INDEX idx_blog_article_tags_tag_article (tag_id, article_id)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE blog_article_body_blocks (
      id CHAR(36) NOT NULL,
      article_id CHAR(36) NOT NULL,
      position INT UNSIGNED NOT NULL,
      block_type VARCHAR(16) NOT NULL,
      text_content TEXT NULL,
      items_json JSON NULL,
      attribution VARCHAR(255) NULL,
      image_url VARCHAR(2048) NULL,
      image_alt VARCHAR(255) NULL,
      caption VARCHAR(500) NULL,
      CONSTRAINT pk_blog_article_body_blocks PRIMARY KEY (id),
      CONSTRAINT uq_blog_article_body_blocks_article_position UNIQUE (article_id, position),
      CONSTRAINT fk_blog_article_body_blocks_blog_articles FOREIGN KEY (article_id) REFERENCES blog_articles(id) ON DELETE CASCADE,
      CONSTRAINT chk_blog_article_body_blocks_type CHECK (block_type IN ('paragraph', 'heading', 'list', 'quote', 'image'))
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE blog_gallery_images (
      id CHAR(36) NOT NULL,
      url VARCHAR(2048) NOT NULL,
      alt VARCHAR(255) NOT NULL,
      display_order TINYINT UNSIGNED NOT NULL,
      CONSTRAINT pk_blog_gallery_images PRIMARY KEY (id),
      CONSTRAINT uq_blog_gallery_images_display_order UNIQUE (display_order),
      CONSTRAINT chk_blog_gallery_images_display_order CHECK (display_order <= 7)
    ) ENGINE=InnoDB`);

    const categories = [
      ['c0000000-0000-4000-8000-000000000001', 'computer-laptop', 'Computer & Laptop', 0],
      ['c0000000-0000-4000-8000-000000000002', 'electronics-devices', 'Electronics Devices', 1],
      ['c0000000-0000-4000-8000-000000000003', 'computer-accessories', 'Computer Accessories', 2],
      ['c0000000-0000-4000-8000-000000000004', 'mobile-accessories', 'Mobile Accessories', 3],
    ];
    for (const category of categories) {
      await queryRunner.query('INSERT INTO blog_categories (id, slug, name, display_order) VALUES (?, ?, ?, ?)', category);
    }

    const tags = [
      ['d0000000-0000-4000-8000-000000000001', 'laptops', 'Laptops', 0],
      ['d0000000-0000-4000-8000-000000000002', 'work-from-home', 'Work from home', 1],
      ['d0000000-0000-4000-8000-000000000003', 'buying-guide', 'Buying guide', 2],
      ['d0000000-0000-4000-8000-000000000004', 'accessories', 'Accessories', 3],
      ['d0000000-0000-4000-8000-000000000005', 'productivity', 'Productivity', 4],
    ];
    for (const tag of tags) {
      await queryRunner.query('INSERT INTO blog_tags (id, slug, name, display_order) VALUES (?, ?, ?, ?)', tag);
    }

    const articles = [
      ['a0000000-0000-4000-8000-000000000001', 'choosing-a-laptop-for-everyday-work', 'Choosing a laptop for everyday work', 'A practical guide to matching screen, memory, and storage to the tasks you do most.', 'Clicon Editorial', '/images/blog/article-01.png', 'Code displayed on a computer screen', 'c0000000-0000-4000-8000-000000000001', '2026-11-28 09:00:00.000'],
      ['a0000000-0000-4000-8000-000000000002', 'setting-up-a-comfortable-workspace', 'Setting up a comfortable workspace', 'Small choices in lighting, layout, and accessories can make a desk easier to use.', 'Clicon Editorial', '/images/blog/article-02.jpg', 'Person using a smartwatch', 'c0000000-0000-4000-8000-000000000003', '2026-11-24 09:00:00.000'],
      ['a0000000-0000-4000-8000-000000000003', 'what-to-check-before-buying-a-monitor', 'What to check before buying a monitor', 'Compare size, resolution, and connections with the work and space you already have.', 'Clicon Editorial', '/images/blog/article-03.png', 'Person working at computer monitors', 'c0000000-0000-4000-8000-000000000002', '2026-11-20 09:00:00.000'],
      ['a0000000-0000-4000-8000-000000000004', 'organizing-cables-and-desk-accessories', 'Organizing cables and desk accessories', 'A simple plan for keeping everyday computer accessories easy to reach.', 'Clicon Editorial', '/images/blog/article-04.png', 'Illuminated computer circuit board', 'c0000000-0000-4000-8000-000000000003', '2026-11-16 09:00:00.000'],
      ['a0000000-0000-4000-8000-000000000005', 'choosing-a-keyboard-for-long-days', 'Choosing a keyboard for long days', 'Look at layout, connection, and desk space before choosing a keyboard.', 'Clicon Editorial', '/images/blog/article-05.jpg', 'Visitors in a digital light installation', 'c0000000-0000-4000-8000-000000000003', '2026-11-12 09:00:00.000'],
      ['a0000000-0000-4000-8000-000000000006', 'keeping-devices-ready-for-travel', 'Keeping devices ready for travel', 'A compact checklist for packing the chargers and accessories you rely on.', 'Clicon Editorial', '/images/blog/article-06.png', 'Close-up of a plasma globe', 'c0000000-0000-4000-8000-000000000004', '2026-11-08 09:00:00.000'],
      ['a0000000-0000-4000-8000-000000000007', 'making-a-home-network-work-better', 'Making a home network work better', 'Understand placement and device needs before changing a home network setup.', 'Clicon Editorial', '/images/blog/article-07.png', 'Hands typing on a keyboard', 'c0000000-0000-4000-8000-000000000002', '2026-11-04 09:00:00.000'],
      ['a0000000-0000-4000-8000-000000000008', 'simple-steps-for-device-care', 'Simple steps for device care', 'A few consistent habits help keep the devices you use every day in good shape.', 'Clicon Editorial', '/images/blog/article-08.jpg', 'Computer workspace with desktop and laptop', 'c0000000-0000-4000-8000-000000000004', '2026-10-31 09:00:00.000'],
    ];
    for (const article of articles) {
      await queryRunner.query('INSERT INTO blog_articles (id, slug, title, excerpt, author_name, image_url, image_alt, category_id, published_at, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)', article);
    }

    const articleTags = [
      ['e0000000-0000-4000-8000-000000000001', articles[0][0], tags[0][0], 0], ['e0000000-0000-4000-8000-000000000002', articles[0][0], tags[2][0], 1],
      ['e0000000-0000-4000-8000-000000000003', articles[1][0], tags[1][0], 0], ['e0000000-0000-4000-8000-000000000004', articles[1][0], tags[4][0], 1],
      ['e0000000-0000-4000-8000-000000000005', articles[2][0], tags[2][0], 0], ['e0000000-0000-4000-8000-000000000006', articles[2][0], tags[4][0], 1],
      ['e0000000-0000-4000-8000-000000000007', articles[3][0], tags[3][0], 0], ['e0000000-0000-4000-8000-000000000008', articles[4][0], tags[3][0], 0],
      ['e0000000-0000-4000-8000-000000000009', articles[4][0], tags[4][0], 1], ['e0000000-0000-4000-8000-000000000010', articles[5][0], tags[1][0], 0],
      ['e0000000-0000-4000-8000-000000000011', articles[5][0], tags[3][0], 1], ['e0000000-0000-4000-8000-000000000012', articles[6][0], tags[4][0], 0],
      ['e0000000-0000-4000-8000-000000000013', articles[7][0], tags[2][0], 0],
    ];
    for (const relation of articleTags) {
      await queryRunner.query('INSERT INTO blog_article_tags (id, article_id, tag_id, display_order) VALUES (?, ?, ?, ?)', relation);
    }

    const bodyBlocks = articles.flatMap((article, index) => {
      const prefix = `b${String(index + 1).padStart(7, '0')}-0000-4000-8000-00000000000`;
      const id = (part: number): string => `${prefix}${part}`;
      const topic = article[2];
      return [
        [id(1), article[0], 0, 'paragraph', article[3], null, null, null, null, null],
        [id(2), article[0], 1, 'heading', 'Start with your everyday needs', null, null, null, null, null],
        [id(3), article[0], 2, 'list', null, JSON.stringify(['Compare the tasks you do most often.', 'Check the space and equipment you already have.', 'Choose features that solve a real need.']), null, null, null, null],
        [id(4), article[0], 3, 'quote', 'Choose based on how you will use the device each day.', null, 'Clicon Editorial', null, null, null],
        [id(5), article[0], 4, 'paragraph', `A thoughtful setup is easier to maintain when each choice has a clear purpose. ${topic}`, null, null, null, null, null],
      ];
    });
    for (const block of bodyBlocks) {
      await queryRunner.query('INSERT INTO blog_article_body_blocks (id, article_id, position, block_type, text_content, items_json, attribution, image_url, image_alt, caption) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', block);
    }

    const gallery = [
      ['f0000000-0000-4000-8000-000000000001', '/images/blog/gallery-01.jpg', 'Abstract color light pattern', 0],
      ['f0000000-0000-4000-8000-000000000002', '/images/blog/gallery-02.jpg', 'Evergreen wreath on a wooden surface', 1],
      ['f0000000-0000-4000-8000-000000000003', '/images/blog/gallery-03.jpg', 'Snow-covered trees', 2],
      ['f0000000-0000-4000-8000-000000000004', '/images/blog/gallery-04.jpg', 'Couple embracing', 3],
      ['f0000000-0000-4000-8000-000000000005', '/images/blog/gallery-05.jpg', 'Aerial view of a forest and golf course', 4],
      ['f0000000-0000-4000-8000-000000000006', '/images/blog/gallery-06.jpg', 'Snow-covered evergreen tree', 5],
      ['f0000000-0000-4000-8000-000000000007', '/images/blog/gallery-07.png', 'Person using a smartwatch', 6],
      ['f0000000-0000-4000-8000-000000000008', '/images/blog/gallery-08.png', 'Computer circuit board', 7],
    ];
    for (const image of gallery) {
      await queryRunner.query('INSERT INTO blog_gallery_images (id, url, alt, display_order) VALUES (?, ?, ?, ?)', image);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE blog_gallery_images');
    await queryRunner.query('DROP TABLE blog_article_body_blocks');
    await queryRunner.query('DROP TABLE blog_article_tags');
    await queryRunner.query('DROP TABLE blog_articles');
    await queryRunner.query('DROP TABLE blog_tags');
    await queryRunner.query('DROP TABLE blog_categories');
  }
}
