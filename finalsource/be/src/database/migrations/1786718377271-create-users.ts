import { MigrationInterface, QueryRunner, Table, TableUnique } from 'typeorm';

export class CreateUsers1786718377271 implements MigrationInterface {
  name = 'CreateUsers1786718377271';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'users',
      columns: [
        { name: 'id', type: 'int', unsigned: true, isGenerated: true, generationStrategy: 'increment' },
        { name: 'full_name', type: 'varchar', length: '120' },
        { name: 'email', type: 'varchar', length: '254', collation: 'utf8mb4_bin' },
        { name: 'password_hash', type: 'varchar', length: '60', collation: 'ascii_bin' },
        { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
        { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
      ],
    }), true);
    await queryRunner.createPrimaryKey('users', ['id'], 'pk_users');
    await queryRunner.createUniqueConstraint('users', new TableUnique({ name: 'uq_users_email', columnNames: ['email'] }));
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
