import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateUsers1791657162000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'users', engine: 'InnoDB',
      columns: [
        { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
        { name: 'full_name', type: 'varchar', length: '255', isNullable: false },
        { name: 'email', type: 'varchar', length: '254', isNullable: false },
        { name: 'password_hash', type: 'varchar', length: '60', isNullable: false },
        { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
        { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
      ],
      uniques: [{ name: 'uq_users_email', columnNames: ['email'] }],
    }));
    await queryRunner.query('ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
