import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AlignUc020BodyImage1793663000000 implements MigrationInterface {
  name = 'AlignUc020BodyImage1793663000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "UPDATE blog_article_body_blocks b JOIN blog_articles a ON a.id = b.article_id SET b.url = '/images/blog/laptop-workstation.jpg', b.alt = 'Person working at a laptop and external monitors' WHERE a.slug = 'choosing-a-laptop' AND b.type = 'image' AND b.display_order = 4",
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "UPDATE blog_article_body_blocks b JOIN blog_articles a ON a.id = b.article_id SET b.url = '/images/blog/focused-desk.jpg', b.alt = 'Comfortable laptop workspace' WHERE a.slug = 'choosing-a-laptop' AND b.type = 'image' AND b.display_order = 4",
    );
  }
}
