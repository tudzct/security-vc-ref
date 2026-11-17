import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateOrderReviews1795363200000 implements MigrationInterface {
  name = 'CreateOrderReviews1795363200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(new Table({
      name: 'order_reviews',
      columns: [
        { name: 'id', type: 'char', length: '36', isPrimary: true },
        { name: 'order_id', type: 'char', length: '36', isNullable: false },
        { name: 'rating', type: 'tinyint', unsigned: true, isNullable: false },
        { name: 'feedback', type: 'varchar', length: '2000', isNullable: false },
        { name: 'created_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)' },
        { name: 'updated_at', type: 'datetime', precision: 3, default: 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' },
      ],
      uniques: [{ name: 'uq_order_reviews_order_id', columnNames: ['order_id'] }],
      checks: [{ name: 'chk_order_reviews_rating', expression: 'rating BETWEEN 1 AND 5' }],
      foreignKeys: [{ name: 'fk_order_reviews_orders', columnNames: ['order_id'], referencedTableName: 'orders', referencedColumnNames: ['id'], onDelete: 'CASCADE' }],
    }));
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('order_reviews');
  }
}
