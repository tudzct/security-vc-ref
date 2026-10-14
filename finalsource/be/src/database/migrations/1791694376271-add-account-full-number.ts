import type { MigrationInterface, QueryRunner } from 'typeorm';
export class AddAccountFullNumber1791694376271 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE accounts ADD COLUMN account_number_full VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NULL DEFAULT NULL, ADD UNIQUE INDEX uq_accounts_user_id_account_number_full (user_id, account_number_full)");
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE accounts DROP INDEX uq_accounts_user_id_account_number_full, DROP COLUMN account_number_full');
  }
}
