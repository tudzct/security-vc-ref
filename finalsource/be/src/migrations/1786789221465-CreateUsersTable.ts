import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateUsersTable1786789221465 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    if (await queryRunner.hasTable('users')) throw new Error('users table already exists; refusing to overwrite unmanaged schema');
    await queryRunner.createTable(new Table({
      name: 'users', engine: 'InnoDB',
      columns: [
        { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment', primaryKeyConstraintName: 'pk_users' },
        { name: 'email', type: 'varchar', length: '254', isNullable: false },
        { name: 'full_name', type: 'varchar', length: '255', isNullable: false },
        { name: 'password_hash', type: 'varchar', length: '60', isNullable: false },
        { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
        { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
      ],
      uniques: [{ name: 'uq_users_email', columnNames: ['email'] }],
    }), true);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
