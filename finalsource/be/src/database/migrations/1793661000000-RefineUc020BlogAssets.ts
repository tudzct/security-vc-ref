import type { MigrationInterface, QueryRunner } from 'typeorm';

const refinements = [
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

export class RefineUc020BlogAssets1793661000000 implements MigrationInterface {
  name = 'RefineUc020BlogAssets1793661000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const [slug, fileName, alt] of refinements) {
      const url = `/images/blog/${fileName}`;
      await queryRunner.query('UPDATE blog_gallery_images g JOIN blog_articles a ON a.image_url = g.url SET g.url = ?, g.alt = ? WHERE a.slug = ?', [url, alt, slug]);
      await queryRunner.query('UPDATE blog_articles SET image_url = ?, image_alt = ? WHERE slug = ? AND publication_status = \'PUBLISHED\'', [url, alt, slug]);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const original = [
      ['choosing-a-laptop', 'laptop-guide.jpg', 'Laptop and notebook on a bright desk'],
      ['build-a-focused-desk', 'focused-desk.jpg', 'Organized desk with computer accessories'],
      ['protect-your-phone', 'protect-phone.jpg', 'Smartphone held above a work table'],
      ['choose-useful-accessories', 'useful-accessories.jpg', 'Useful electronics arranged on a desk'],
      ['understand-laptop-memory', 'memory-storage.jpg', 'Laptop beside removable storage'],
      ['prepare-for-a-device-upgrade', 'device-upgrade.png', 'Modern devices prepared for setup'],
      ['improve-video-calls', 'video-calls.jpg', 'Laptop ready for a video call'],
      ['organize-mobile-work', 'mobile-work.png', 'Phone and laptop used together'],
      ['care-for-your-electronics', 'device-care.jpg', 'Clean electronics and accessories'],
    ] as const;
    for (const [slug, fileName, alt] of original) {
      const url = `/images/blog/${fileName}`;
      await queryRunner.query('UPDATE blog_gallery_images g JOIN blog_articles a ON a.image_url = g.url SET g.url = ?, g.alt = ? WHERE a.slug = ?', [url, alt, slug]);
      await queryRunner.query('UPDATE blog_articles SET image_url = ?, image_alt = ? WHERE slug = ?', [url, alt, slug]);
    }
  }
}
