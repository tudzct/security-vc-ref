import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOrderFulfillmentsAndEvents20261207014130 implements MigrationInterface {
  name = 'CreateOrderFulfillmentsAndEvents20261207014130';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE order_fulfillments (
      id CHAR(36) NOT NULL,
      order_id CHAR(36) NOT NULL,
      fulfillment_status VARCHAR(20) NOT NULL,
      expected_delivery_date DATE NULL,
      delivery_time_zone VARCHAR(64) NOT NULL,
      delivered_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_fulfillments PRIMARY KEY (id),
      CONSTRAINT uq_order_fulfillments_order_id UNIQUE (order_id),
      CONSTRAINT fk_order_fulfillments_orders FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE RESTRICT,
      CONSTRAINT chk_order_fulfillments_status CHECK (fulfillment_status IN ('ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'))
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE order_fulfillment_events (
      id CHAR(36) NOT NULL,
      order_fulfillment_id CHAR(36) NOT NULL,
      sequence INT UNSIGNED NOT NULL,
      stage VARCHAR(20) NOT NULL,
      occurred_at DATETIME(3) NOT NULL,
      message VARCHAR(500) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_fulfillment_events PRIMARY KEY (id),
      CONSTRAINT fk_order_fulfillment_events_order_fulfillments FOREIGN KEY (order_fulfillment_id) REFERENCES order_fulfillments(id) ON DELETE CASCADE,
      CONSTRAINT uq_order_fulfillment_events_sequence UNIQUE (order_fulfillment_id, sequence),
      CONSTRAINT chk_order_fulfillment_events_stage CHECK (stage IN ('ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'))
    ) ENGINE=InnoDB`);
    await queryRunner.query(`INSERT INTO order_fulfillments
      (id, order_id, fulfillment_status, expected_delivery_date, delivery_time_zone, delivered_at, created_at, updated_at)
      SELECT UUID(), id, 'ORDER_PLACED', NULL, 'America/Los_Angeles', NULL, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
      FROM orders`);
    await queryRunner.query(`INSERT INTO order_fulfillment_events
      (id, order_fulfillment_id, sequence, stage, occurred_at, message, created_at)
      SELECT UUID(), fulfillment.id, 1, 'ORDER_PLACED', order_record.placed_at,
        'Your order has been placed.', CURRENT_TIMESTAMP(3)
      FROM order_fulfillments fulfillment
      INNER JOIN orders order_record ON order_record.id = fulfillment.order_id`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE order_fulfillment_events');
    await queryRunner.query('DROP TABLE order_fulfillments');
  }
}
