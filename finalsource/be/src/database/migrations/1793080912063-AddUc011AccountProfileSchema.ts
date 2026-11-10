import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUc011AccountProfileSchema1793080912063 implements MigrationInterface {
  name = 'AddUc011AccountProfileSchema1793080912063';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE customers
      ADD profile_revision INT UNSIGNED NOT NULL DEFAULT 0,
      ADD display_name VARCHAR(100) NULL,
      ADD username VARCHAR(30) NULL,
      ADD secondary_email VARCHAR(254) NULL,
      ADD phone VARCHAR(16) NULL,
      ADD profile_country_code CHAR(2) NULL,
      ADD profile_region_code VARCHAR(8) NULL,
      ADD profile_postal_code VARCHAR(16) NULL,
      ADD avatar_url VARCHAR(512) NULL,
      ADD CONSTRAINT chk_customers_profile_username CHECK (username IS NULL OR username REGEXP '^[A-Za-z0-9_]{3,30}$'),
      ADD CONSTRAINT chk_customers_profile_phone CHECK (phone IS NULL OR phone REGEXP '^[+][1-9][0-9]{7,14}$'),
      ADD CONSTRAINT chk_customers_profile_location CHECK (
        (profile_country_code IS NULL AND profile_region_code IS NULL AND profile_postal_code IS NULL)
        OR (profile_country_code = 'US' AND profile_region_code = 'CA' AND profile_postal_code REGEXP '^[0-9]{5}$')
      )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE customers
      DROP CHECK chk_customers_profile_location,
      DROP CHECK chk_customers_profile_phone,
      DROP CHECK chk_customers_profile_username,
      DROP COLUMN avatar_url,
      DROP COLUMN profile_postal_code,
      DROP COLUMN profile_region_code,
      DROP COLUMN profile_country_code,
      DROP COLUMN phone,
      DROP COLUMN secondary_email,
      DROP COLUMN username,
      DROP COLUMN display_name,
      DROP COLUMN profile_revision`);
  }
}
