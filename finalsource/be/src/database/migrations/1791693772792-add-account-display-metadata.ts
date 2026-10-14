import { MigrationInterface, QueryRunner } from 'typeorm';
export class AddAccountDisplayMetadata1791693772792 implements MigrationInterface {
  name = 'AddAccountDisplayMetadata1791693772792';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE accounts ADD COLUMN bank_name VARCHAR(255) NOT NULL DEFAULT ''");
    await queryRunner.query("ALTER TABLE accounts ADD COLUMN account_type VARCHAR(64) NOT NULL DEFAULT ''");
    await queryRunner.query("ALTER TABLE accounts ADD COLUMN branch_name VARCHAR(255) NOT NULL DEFAULT ''");
    await queryRunner.query("ALTER TABLE accounts ADD COLUMN account_number_last_4 VARCHAR(4) NOT NULL DEFAULT ''");
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE accounts DROP COLUMN account_number_last_4, DROP COLUMN branch_name, DROP COLUMN account_type, DROP COLUMN bank_name');
  }
}
