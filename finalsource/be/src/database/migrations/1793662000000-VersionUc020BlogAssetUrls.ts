import type { MigrationInterface, QueryRunner } from 'typeorm';

const mappings = [
  ['choosing-a-laptop', 'laptop-workstation.jpg', 'Person working at a laptop and external monitors'],
  ['build-a-focused-desk', 'organized-desk.jpg', 'Organized desk with a desktop computer and mobile devices'],
  ['protect-your-phone', 'connected-smartwatch.jpg', 'Person checking a connected smartwatch'],
  ['choose-useful-accessories', 'wearable-accessory.jpg', 'Connected wearable used as an everyday accessory'],
  ['understand-laptop-memory', 'computer-memory-components.jpg', 'Close view of computer memory and circuit components'],
  ['prepare-for-a-device-upgrade', 'device-upgrade-circuit.png', 'Computer hardware prepared for an upgrade'],
  ['improve-video-calls', 'multi-screen-workstation.jpg', 'Person working at a multi-screen computer station'],
  ['organize-mobile-work', 'mobile-workspace.png', 'Keyboard, phone, and watch arranged for mobile work'],
  ['care-for-your-electronics', 'electronics-maintenance.jpg', 'Computer circuit board ready for careful maintenance'],
] as const;

export class VersionUc020BlogAssetUrls1793662000000 implements MigrationInterface {
  name = 'VersionUc020BlogAssetUrls1793662000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const [slug, fileName, alt] of mappings) {
      const url = `/images/blog/${fileName}`;
      await queryRunner.query('UPDATE blog_gallery_images g JOIN blog_articles a ON a.image_url = g.url SET g.url = ?, g.alt = ? WHERE a.slug = ?', [url, alt, slug]);
      await queryRunner.query('UPDATE blog_articles SET image_url = ?, image_alt = ? WHERE slug = ? AND publication_status = \'PUBLISHED\'', [url, alt, slug]);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const originalFiles = ['laptop-guide.jpg','focused-desk.jpg','protect-phone.jpg','useful-accessories.jpg','memory-storage.jpg','device-upgrade.png','video-calls.jpg','mobile-work.png','device-care.jpg'] as const;
    for (const [index, [slug]] of mappings.entries()) {
      const url = `/images/blog/${originalFiles[index]}`;
      await queryRunner.query('UPDATE blog_gallery_images g JOIN blog_articles a ON a.image_url = g.url SET g.url = ? WHERE a.slug = ?', [url, slug]);
      await queryRunner.query('UPDATE blog_articles SET image_url = ? WHERE slug = ?', [url, slug]);
    }
  }
}
