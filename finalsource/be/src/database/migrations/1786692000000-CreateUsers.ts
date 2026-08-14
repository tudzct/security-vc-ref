import { MigrationInterface, QueryRunner, Table, TableUnique } from 'typeorm';

export class CreateUsers1786692000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({ name: 'users', columns: [
      { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment', primaryKeyConstraintName: 'pk_users' },
      { name: 'full_name', type: 'varchar', length: '120', isNullable: false },
      { name: 'email', type: 'varchar', length: '254', isNullable: false },
      { name: 'password_hash', type: 'varchar', length: '255', isNullable: false },
      { name: 'created_at', type: 'datetime', precision: 3, isNullable: false, default: 'CURRENT_TIMESTAMP(3)' },
      { name: 'updated_at', type: 'datetime', precision: 3, isNullable: false, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
    ], uniques: [new TableUnique({ name: 'uq_users_email', columnNames: ['email'] })] }), true);
  }
  async down(queryRunner: QueryRunner): Promise<void> { await queryRunner.dropTable('users'); }
}
