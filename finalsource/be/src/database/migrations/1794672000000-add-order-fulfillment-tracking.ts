import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderFulfillmentTracking1794672000000 implements MigrationInterface {
  name = 'AddOrderFulfillmentTracking1794672000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE orders MODIFY order_number VARCHAR(100) NOT NULL');
    await queryRunner.query(`CREATE TABLE order_fulfillments (
      order_id CHAR(36) NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'ORDER_PLACED',
      expected_delivery_date DATE NULL,
      delivery_time_zone VARCHAR(64) NOT NULL DEFAULT 'America/Los_Angeles',
      delivered_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_fulfillments PRIMARY KEY (order_id),
      CONSTRAINT chk_order_fulfillments_status CHECK (status IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')),
      CONSTRAINT fk_order_fulfillments_orders FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE order_fulfillment_events (
      id CHAR(36) NOT NULL,
      order_id CHAR(36) NOT NULL,
      sequence INT UNSIGNED NOT NULL,
      stage VARCHAR(32) NOT NULL,
      occurred_at DATETIME(3) NOT NULL,
      message VARCHAR(500) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_fulfillment_events PRIMARY KEY (id),
      CONSTRAINT uq_order_fulfillment_events_order_sequence UNIQUE (order_id, sequence),
      CONSTRAINT chk_order_fulfillment_events_sequence CHECK (sequence > 0),
      CONSTRAINT chk_order_fulfillment_events_stage CHECK (stage IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')),
      CONSTRAINT fk_order_fulfillment_events_orders FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      INDEX idx_order_fulfillment_events_order_occurred_at (order_id, occurred_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`INSERT INTO order_fulfillments (order_id, status, expected_delivery_date, delivery_time_zone, delivered_at)
      SELECT orders.id, 'ORDER_PLACED', NULL, 'America/Los_Angeles', NULL
      FROM orders LEFT JOIN order_fulfillments ON order_fulfillments.order_id = orders.id
      WHERE order_fulfillments.order_id IS NULL`);
    await queryRunner.query(`INSERT INTO order_fulfillment_events (id, order_id, sequence, stage, occurred_at, message)
      SELECT UUID(), orders.id, 1, 'ORDER_PLACED', orders.placed_at, 'Your order has been placed.'
      FROM orders LEFT JOIN order_fulfillment_events
        ON order_fulfillment_events.order_id = orders.id AND order_fulfillment_events.sequence = 1
      WHERE order_fulfillment_events.id IS NULL`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const tooLong = await queryRunner.query('SELECT id FROM orders WHERE CHAR_LENGTH(order_number) > 32 LIMIT 1') as unknown[];
    if (tooLong.length > 0) throw new Error('Cannot narrow orders.order_number while values longer than 32 characters exist.');
    await queryRunner.query('DROP TABLE order_fulfillment_events');
    await queryRunner.query('DROP TABLE order_fulfillments');
    await queryRunner.query('ALTER TABLE orders MODIFY order_number VARCHAR(32) NOT NULL');
  }
}
