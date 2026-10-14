import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateGoals1791728800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'goals', engine: 'InnoDB', columns: [
        { name: 'id', type: 'int', unsigned: true, isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
        { name: 'user_id', type: 'int', unsigned: true },
        { name: 'category_id', type: 'int', unsigned: true, isNullable: true, default: null },
        { name: 'goal_type', type: 'enum', enum: ['Saving', 'Expense'] },
        { name: 'target_amount', type: 'decimal', precision: 19, scale: 4 },
        { name: 'start_date', type: 'date' }, { name: 'end_date', type: 'date' },
        { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
        { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
      ],
      indices: [
        { name: 'idx_goals_user_id_goal_type_start_date_end_date_id', columnNames: ['user_id', 'goal_type', 'start_date', 'end_date', 'id'] },
        { name: 'idx_goals_category_id', columnNames: ['category_id'] },
      ],
      foreignKeys: [
        { name: 'fk_goals_user_id', columnNames: ['user_id'], referencedTableName: 'users', referencedColumnNames: ['id'], onDelete: 'RESTRICT', onUpdate: 'RESTRICT' },
        { name: 'fk_goals_category_id', columnNames: ['category_id'], referencedTableName: 'categories', referencedColumnNames: ['id'], onDelete: 'RESTRICT', onUpdate: 'RESTRICT' },
      ],
    }));
    await queryRunner.query('ALTER TABLE goals CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci');
    await queryRunner.query('ALTER TABLE goals ADD CONSTRAINT chk_goals_date_order CHECK (end_date >= start_date)');
    await queryRunner.query("ALTER TABLE goals ADD CONSTRAINT chk_goals_type_category CHECK ((goal_type = 'Saving' AND category_id IS NULL) OR (goal_type = 'Expense' AND category_id IS NOT NULL))");
  }
  async down(queryRunner: QueryRunner): Promise<void> { await queryRunner.dropTable('goals'); }
}
