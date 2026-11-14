import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAccountProfile1794931200000 implements MigrationInterface {
  name = 'AddAccountProfile1794931200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE customers
      ADD profile_revision INT UNSIGNED NOT NULL DEFAULT 0,
      ADD display_name VARCHAR(100) NULL,
      ADD username VARCHAR(30) NULL,
      ADD secondary_email VARCHAR(254) NULL,
      ADD phone VARCHAR(16) NULL,
      ADD profile_country_code CHAR(2) NULL,
      ADD profile_region_code CHAR(2) NULL,
      ADD profile_postal_code CHAR(5) NULL`);
    await queryRunner.query(`ALTER TABLE customers ADD CONSTRAINT chk_customers_profile_location CHECK (
      (profile_country_code IS NULL AND profile_region_code IS NULL AND profile_postal_code IS NULL)
      OR
      (profile_country_code IS NOT NULL AND profile_region_code IS NOT NULL AND profile_postal_code IS NOT NULL)
    )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE customers DROP CHECK chk_customers_profile_location');
    await queryRunner.query(`ALTER TABLE customers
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
