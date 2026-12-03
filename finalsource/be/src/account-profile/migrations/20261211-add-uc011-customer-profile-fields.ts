import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUc011CustomerProfileFields1797033600000 implements MigrationInterface {
  name = 'AddUc011CustomerProfileFields1797033600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE customers
      ADD COLUMN display_name VARCHAR(100) CHARACTER SET utf8mb4 NULL,
      ADD COLUMN username VARCHAR(30) CHARACTER SET ascii COLLATE ascii_bin NULL,
      ADD COLUMN secondary_email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
      ADD COLUMN phone VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NULL,
      ADD COLUMN country_code CHAR(2) CHARACTER SET ascii COLLATE ascii_bin NULL,
      ADD COLUMN region_code VARCHAR(2) CHARACTER SET ascii COLLATE ascii_bin NULL,
      ADD COLUMN postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NULL,
      ADD COLUMN profile_revision INT UNSIGNED NOT NULL DEFAULT 0,
      ADD CONSTRAINT chk_customers_profile_location_complete CHECK (
        (country_code IS NULL AND region_code IS NULL AND postal_code IS NULL) OR
        (country_code IS NOT NULL AND region_code IS NOT NULL AND postal_code IS NOT NULL)
      )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE customers
      DROP CHECK chk_customers_profile_location_complete,
      DROP COLUMN profile_revision,
      DROP COLUMN postal_code,
      DROP COLUMN region_code,
      DROP COLUMN country_code,
      DROP COLUMN phone,
      DROP COLUMN secondary_email,
      DROP COLUMN username,
      DROP COLUMN display_name`);
  }
}
