import { MigrationInterface, QueryRunner, Table, TableColumn, TableForeignKey, TableIndex } from 'typeorm';

export class AddTransactionCreationStorage1791664525181 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({ name: 'categories', engine: 'InnoDB', columns: [
      { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
      { name: 'user_id', type: 'int', unsigned: true }, { name: 'name', type: 'varchar', length: '255' },
      { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
      { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
    ], indices: [{ name: 'idx_categories_user_id', columnNames: ['user_id'] }], foreignKeys: [
      { name: 'fk_categories_users', columnNames: ['user_id'], referencedTableName: 'users', referencedColumnNames: ['id'], onDelete: 'RESTRICT', onUpdate: 'RESTRICT' },
    ] }));
    await queryRunner.query('ALTER TABLE categories CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci');
    await queryRunner.addColumn('accounts', new TableColumn({ name: 'balance', type: 'decimal', precision: 19, scale: 4, default: '0.0000' }));
    await queryRunner.addColumn('transactions', new TableColumn({ name: 'category_id', type: 'int', unsigned: true, isNullable: true }));
    await queryRunner.createIndex('transactions', new TableIndex({ name: 'idx_transactions_category_id', columnNames: ['category_id'] }));
    await queryRunner.createForeignKey('transactions', new TableForeignKey({ name: 'fk_transactions_categories', columnNames: ['category_id'], referencedTableName: 'categories', referencedColumnNames: ['id'], onDelete: 'RESTRICT', onUpdate: 'RESTRICT' }));
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('transactions', 'fk_transactions_categories');
    await queryRunner.dropIndex('transactions', 'idx_transactions_category_id');
    await queryRunner.dropColumn('transactions', 'category_id');
    await queryRunner.dropColumn('accounts', 'balance');
    await queryRunner.dropTable('categories');
  }
}
