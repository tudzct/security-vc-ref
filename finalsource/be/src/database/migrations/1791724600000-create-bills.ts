import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateBills1791724600000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'bills', engine: 'InnoDB', columns: [
        { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
        { name: 'user_id', type: 'int', unsigned: true },
        { name: 'item_description', type: 'varchar', length: '255' },
        { name: 'logo_url', type: 'varchar', length: '2048' },
        { name: 'due_date', type: 'date' },
        { name: 'last_charge_date', type: 'date' },
        { name: 'amount', type: 'decimal', precision: 19, scale: 4 },
        { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
        { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
      ],
      indices: [{ name: 'idx_bills_user_id_due_date', columnNames: ['user_id', 'due_date'] }],
      foreignKeys: [{ name: 'fk_bills_users', columnNames: ['user_id'], referencedTableName: 'users', referencedColumnNames: ['id'], onDelete: 'RESTRICT', onUpdate: 'RESTRICT' }],
    }));
    await queryRunner.query('ALTER TABLE bills CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('bills');
  }
}
