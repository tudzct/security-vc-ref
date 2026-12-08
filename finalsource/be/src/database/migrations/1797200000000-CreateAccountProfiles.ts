import { MigrationInterface, QueryRunner } from 'typeorm';
export class CreateAccountProfiles1797200000000 implements MigrationInterface {
  name = 'CreateAccountProfiles1797200000000';
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE account_profiles (
      user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      revision INT UNSIGNED NOT NULL DEFAULT 0,
      display_name VARCHAR(100) NULL DEFAULT NULL,
      username VARCHAR(30) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
      secondary_email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL DEFAULT NULL,
      phone VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
      country_code CHAR(2) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
      region_code VARCHAR(2) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
      postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NULL DEFAULT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_account_profiles PRIMARY KEY (user_id),
      CONSTRAINT fk_account_profiles_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
      CONSTRAINT chk_account_profiles_location CHECK ((country_code IS NULL AND region_code IS NULL AND postal_code IS NULL) OR (country_code IS NOT NULL AND region_code IS NOT NULL AND postal_code IS NOT NULL AND country_code='US' AND region_code='CA' AND postal_code REGEXP '^[0-9]{5}$'))
    ) ENGINE=InnoDB`);
  }
  down(): Promise<never> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval')); }
}
