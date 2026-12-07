import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCustomerProfiles20261207125000 implements MigrationInterface {
  name = 'CreateCustomerProfiles20261207125000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customer_profiles (
      id CHAR(36) NOT NULL,
      revision INT UNSIGNED NOT NULL DEFAULT 1,
      display_name VARCHAR(100) NULL,
      username VARCHAR(30) NULL,
      secondary_email VARCHAR(254) NULL,
      phone VARCHAR(16) NULL,
      location_country_code CHAR(2) NULL,
      location_region_code CHAR(2) NULL,
      location_postal_code CHAR(5) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_customer_profiles PRIMARY KEY (id),
      CONSTRAINT fk_customer_profiles_customer FOREIGN KEY (id) REFERENCES customers(id) ON DELETE CASCADE,
      CONSTRAINT chk_customer_profiles_location_complete CHECK ((location_country_code IS NULL AND location_region_code IS NULL AND location_postal_code IS NULL) OR (location_country_code IS NOT NULL AND location_region_code IS NOT NULL AND location_postal_code IS NOT NULL))
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE customer_profiles');
  }
}
