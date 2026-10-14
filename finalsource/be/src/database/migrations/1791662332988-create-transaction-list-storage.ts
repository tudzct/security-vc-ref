import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateTransactionListStorage1791662332988 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const timestamps = [
      { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
      { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
    ];
    await queryRunner.createTable(new Table({
      name: 'accounts', engine: 'InnoDB', columns: [
        { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
        { name: 'user_id', type: 'int', unsigned: true }, ...timestamps,
      ], indices: [{ name: 'idx_accounts_user_id', columnNames: ['user_id'] }],
      foreignKeys: [{ name: 'fk_accounts_users', columnNames: ['user_id'], referencedTableName: 'users', referencedColumnNames: ['id'], onDelete: 'RESTRICT', onUpdate: 'RESTRICT' }],
    }));
    await queryRunner.createTable(new Table({
      name: 'transactions', engine: 'InnoDB', columns: [
        { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
        { name: 'account_id', type: 'int', unsigned: true },
        { name: 'transaction_date', type: 'datetime', precision: 3 },
        { name: 'type', type: 'enum', enum: ['Revenue', 'Expense'] },
        { name: 'item_description', type: 'varchar', length: '255' },
        { name: 'shop_name', type: 'varchar', length: '255' },
        { name: 'amount', type: 'decimal', precision: 19, scale: 4 },
        { name: 'payment_method', type: 'varchar', length: '100' },
        { name: 'status', type: 'varchar', length: '32' },
        { name: 'receipt_id', type: 'int', unsigned: true, isNullable: true }, ...timestamps,
      ], indices: [
        { name: 'idx_transactions_account_id_status_date_id', columnNames: ['account_id', 'status', 'transaction_date', 'id'] },
        { name: 'idx_transactions_account_id_type_status_date_id', columnNames: ['account_id', 'type', 'status', 'transaction_date', 'id'] },
      ], foreignKeys: [{ name: 'fk_transactions_accounts', columnNames: ['account_id'], referencedTableName: 'accounts', referencedColumnNames: ['id'], onDelete: 'RESTRICT', onUpdate: 'RESTRICT' }],
    }));
    for (const table of ['accounts', 'transactions']) {
      await queryRunner.query(`ALTER TABLE ${table} CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('transactions');
    await queryRunner.dropTable('accounts');
  }
}
