import type { MigrationInterface, QueryRunner } from 'typeorm';

const cats = [
  ['10000000-0000-4000-8000-000000000001','computer-laptop','Computer & Laptop'],
  ['10000000-0000-4000-8000-000000000002','smartphone','SmartPhone'],
  ['10000000-0000-4000-8000-000000000003','technology','Technology'],
] as const;
const tags = [
  ['20000000-0000-4000-8000-000000000001','laptops','Laptops'],
  ['20000000-0000-4000-8000-000000000002','buying-guide','Buying Guide'],
  ['20000000-0000-4000-8000-000000000003','productivity','Productivity'],
  ['20000000-0000-4000-8000-000000000004','mobile','Mobile'],
] as const;
const posts = [
  ['choosing-a-laptop','Choosing a laptop for everyday work','A practical guide to matching laptop features to the work you do every day.','laptop-guide.jpg','Laptop and notebook on a bright desk',0],
  ['build-a-focused-desk','Build a focused and comfortable desk','Small decisions about light, display height, and accessories can make a desk easier to use.','focused-desk.jpg','Organized desk with computer accessories',0],
  ['protect-your-phone','Everyday ways to protect your phone','Simple habits for protecting a phone without making it inconvenient to use.','protect-phone.jpg','Smartphone held above a work table',1],
  ['choose-useful-accessories','Choose accessories you will actually use','Start with recurring tasks before adding another device to your setup.','useful-accessories.jpg','Useful electronics arranged on a desk',2],
  ['understand-laptop-memory','Understand laptop memory and storage','A clear comparison of memory and storage for common laptop workloads.','memory-storage.jpg','Laptop beside removable storage',0],
  ['prepare-for-a-device-upgrade','Prepare for a smooth device upgrade','Back up important files and review account access before changing devices.','device-upgrade.png','Modern devices prepared for setup',2],
  ['improve-video-calls','Improve everyday video calls','A stable connection, thoughtful lighting, and clear audio matter more than elaborate gear.','video-calls.jpg','Laptop ready for a video call',0],
  ['organize-mobile-work','Organize work across phone and laptop','Use a small set of trusted tools and predictable handoff habits across devices.','mobile-work.png','Phone and laptop used together',1],
  ['care-for-your-electronics','Care for electronics safely','Basic cleaning, ventilation, and cable habits help devices remain dependable.','device-care.jpg','Clean electronics and accessories',2],
] as const;

export class CreateUc020BlogSchema1793660000000 implements MigrationInterface {
  name = 'CreateUc020BlogSchema1793660000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query("CREATE TABLE blog_categories (id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, slug varchar(100) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, name varchar(100) NOT NULL, display_order int unsigned NOT NULL DEFAULT 0, created_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), PRIMARY KEY(id), UNIQUE KEY uq_blog_categories_slug(slug), KEY idx_blog_categories_display_order_id(display_order,id), CONSTRAINT chk_blog_categories_slug CHECK (slug REGEXP '^[a-z0-9]+(-[a-z0-9]+)*$')) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");
    await q.query("CREATE TABLE blog_tags (id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, slug varchar(100) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, name varchar(100) NOT NULL, display_order int unsigned NOT NULL DEFAULT 0, created_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), PRIMARY KEY(id), UNIQUE KEY uq_blog_tags_slug(slug), KEY idx_blog_tags_display_order_id(display_order,id), CONSTRAINT chk_blog_tags_slug CHECK (slug REGEXP '^[a-z0-9]+(-[a-z0-9]+)*$')) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");
    await q.query("CREATE TABLE blog_articles (id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, slug varchar(160) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, title varchar(255) NOT NULL, excerpt varchar(500) NOT NULL, image_url varchar(512) CHARACTER SET ascii COLLATE ascii_bin NULL, image_alt varchar(255) NOT NULL, author_name varchar(160) NOT NULL, category_id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, publication_status varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'DRAFT', published_at datetime(3) NULL, public_comment_count int unsigned NOT NULL DEFAULT 0, created_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), PRIMARY KEY(id), UNIQUE KEY uq_blog_articles_slug(slug), KEY idx_blog_articles_publication_published_id(publication_status,published_at,id), KEY idx_blog_articles_popular(publication_status,public_comment_count,published_at,id), CONSTRAINT fk_blog_articles_category FOREIGN KEY(category_id) REFERENCES blog_categories(id) ON DELETE RESTRICT, CONSTRAINT chk_blog_articles_status CHECK ((publication_status='PUBLISHED' AND published_at IS NOT NULL) OR (publication_status='DRAFT' AND published_at IS NULL))) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");
    await q.query("CREATE TABLE blog_article_tags (article_id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, tag_id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, display_order int unsigned NOT NULL DEFAULT 0, PRIMARY KEY(article_id,tag_id), KEY idx_blog_article_tags_tag_article(tag_id,article_id), CONSTRAINT fk_blog_article_tags_article FOREIGN KEY(article_id) REFERENCES blog_articles(id) ON DELETE CASCADE, CONSTRAINT fk_blog_article_tags_tag FOREIGN KEY(tag_id) REFERENCES blog_tags(id) ON DELETE RESTRICT) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");
    await q.query("CREATE TABLE blog_article_body_blocks (id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, article_id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, display_order int unsigned NOT NULL, type varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, text text NULL, attribution varchar(160) NULL, url varchar(512) CHARACTER SET ascii COLLATE ascii_bin NULL, alt varchar(255) NULL, caption varchar(500) NULL, PRIMARY KEY(id), UNIQUE KEY uq_blog_body_order(article_id,display_order), CONSTRAINT fk_blog_body_article FOREIGN KEY(article_id) REFERENCES blog_articles(id) ON DELETE CASCADE, CONSTRAINT chk_blog_body_type CHECK (type IN ('paragraph','heading','list','quote','image'))) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");
    await q.query("CREATE TABLE blog_article_list_items (block_id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, display_order int unsigned NOT NULL, text varchar(500) NOT NULL, PRIMARY KEY(block_id,display_order), CONSTRAINT fk_blog_list_block FOREIGN KEY(block_id) REFERENCES blog_article_body_blocks(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");
    await q.query("CREATE TABLE blog_gallery_images (id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, url varchar(512) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, alt varchar(255) NOT NULL, display_order int unsigned NOT NULL, is_enabled boolean NOT NULL DEFAULT TRUE, PRIMARY KEY(id), UNIQUE KEY uq_blog_gallery_order(display_order,id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");

    for (const [i, row] of cats.entries()) await q.query('INSERT INTO blog_categories(id,slug,name,display_order) VALUES (?,?,?,?)', [...row, i]);
    for (const [i, row] of tags.entries()) await q.query('INSERT INTO blog_tags(id,slug,name,display_order) VALUES (?,?,?,?)', [...row, i]);
    for (const [i, post] of posts.entries()) {
      const id = `30000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;
      const date = `2026-09-${String(19 - i * 2).padStart(2, '0')} 09:00:00.000`;
      await q.query('INSERT INTO blog_articles(id,slug,title,excerpt,image_url,image_alt,author_name,category_id,publication_status,published_at) VALUES (?,?,?,?,?,?,?,?,\'PUBLISHED\',?)', [id, post[0], post[1], post[2], `/images/blog/${post[3]}`, post[4], 'Clicon Editorial', cats[post[5]][0], date]);
      const block = `40000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;
      await q.query("INSERT INTO blog_article_body_blocks(id,article_id,display_order,type,text) VALUES (?,?,0,'paragraph',?)", [block, id, `${post[2]} Choose durable features, verify compatibility, and keep the setup aligned with recurring tasks.`]);
      await q.query('INSERT INTO blog_article_tags(article_id,tag_id,display_order) VALUES (?,?,0)', [id, tags[post[5] === 1 ? 3 : post[5] === 0 ? 0 : 2][0]]);
      if (i < 8) await q.query('INSERT INTO blog_gallery_images(id,url,alt,display_order) VALUES (?,?,?,?)', [`50000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`, `/images/blog/${post[3]}`, post[4], i]);
    }
    await q.query("INSERT INTO blog_articles(id,slug,title,excerpt,image_url,image_alt,author_name,category_id,publication_status,published_at) VALUES ('30000000-0000-4000-8000-000000000010','editorial-draft','Editorial draft','An unpublished record used to enforce visibility.','/images/blog/editorial-draft.jpg','Draft editorial image','Clicon Editorial',?,'DRAFT',NULL)", [cats[2][0]]);
    await q.query("INSERT INTO blog_article_body_blocks(id,article_id,display_order,type,text) VALUES ('40000000-0000-4000-8000-000000000010','30000000-0000-4000-8000-000000000010',0,'paragraph','Draft content is never returned by public endpoints.')");
    const aid = '30000000-0000-4000-8000-000000000001';
    await q.query("INSERT INTO blog_article_body_blocks(id,article_id,display_order,type,text) VALUES ('41000000-0000-4000-8000-000000000001',?,1,'heading','Compare practical needs')", [aid]);
    await q.query("INSERT INTO blog_article_body_blocks(id,article_id,display_order,type) VALUES ('41000000-0000-4000-8000-000000000002',?,2,'list')", [aid]);
    for (const [i, text] of ['Screen size and portability','Memory for the applications you use','Storage capacity and backup habits'].entries()) await q.query("INSERT INTO blog_article_list_items(block_id,display_order,text) VALUES ('41000000-0000-4000-8000-000000000002',?,?)", [i, text]);
    await q.query("INSERT INTO blog_article_body_blocks(id,article_id,display_order,type,text) VALUES ('41000000-0000-4000-8000-000000000003',?,3,'quote','Start with your tasks rather than a product label.')", [aid]);
    await q.query("INSERT INTO blog_article_body_blocks(id,article_id,display_order,type,url,alt,caption) VALUES ('41000000-0000-4000-8000-000000000004',?,4,'image','/images/blog/laptop-workstation.jpg','Person working at a laptop and external monitors','A balanced workspace supports focused work.')", [aid]);
    const check = await q.query("SELECT (SELECT COUNT(*) FROM blog_articles WHERE publication_status='PUBLISHED') publishedCount, (SELECT COUNT(DISTINCT article_id) FROM blog_article_body_blocks WHERE type <> 'image') textCount") as unknown as Array<{ publishedCount: string | number; textCount: string | number }>;
    if (Number(check[0]?.publishedCount) !== 9 || Number(check[0]?.textCount) !== 10) throw new Error('UC-020 fixture invariant failed.');
  }

  async down(q: QueryRunner): Promise<void> {
    const rows = await q.query('SELECT (SELECT COUNT(*) FROM blog_articles) articles, (SELECT COUNT(*) FROM blog_categories) categories, (SELECT COUNT(*) FROM blog_tags) tags') as unknown as Array<{ articles: string | number; categories: string | number; tags: string | number }>;
    if (Number(rows[0]?.articles) !== 10 || Number(rows[0]?.categories) !== 3 || Number(rows[0]?.tags) !== 4) throw new Error('Refusing UC-020 rollback because blog data changed after migration.');
    for (const table of ['blog_article_list_items','blog_article_body_blocks','blog_article_tags','blog_gallery_images','blog_articles','blog_tags','blog_categories']) await q.query(`DROP TABLE \`${table}\``);
  }
}
