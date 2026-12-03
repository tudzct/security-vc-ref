import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc008OrderTrackingTables1796688000000 implements MigrationInterface {
  name = 'CreateUc008OrderTrackingTables1796688000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE order_fulfillments (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      order_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      fulfillment_status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      expected_delivery_date DATE NULL,
      delivery_time_zone VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      delivered_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_fulfillments PRIMARY KEY (id),
      CONSTRAINT uq_order_fulfillments_order_id UNIQUE (order_id),
      CONSTRAINT fk_order_fulfillments_order FOREIGN KEY (order_id) REFERENCES checkout_orders(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT chk_order_fulfillments_status CHECK (fulfillment_status IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')),
      CONSTRAINT chk_order_fulfillments_delivered_time CHECK ((fulfillment_status = 'DELIVERED' AND delivered_at IS NOT NULL) OR (fulfillment_status <> 'DELIVERED' AND delivered_at IS NULL))
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE order_fulfillment_events (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      order_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      sequence SMALLINT UNSIGNED NOT NULL,
      stage VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      occurred_at DATETIME(3) NOT NULL,
      message VARCHAR(500) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_fulfillment_events PRIMARY KEY (id),
      CONSTRAINT uq_order_fulfillment_events_order_sequence UNIQUE (order_id, sequence),
      INDEX idx_order_fulfillment_events_order_sequence (order_id, sequence),
      CONSTRAINT fk_order_fulfillment_events_order FOREIGN KEY (order_id) REFERENCES checkout_orders(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT chk_order_fulfillment_events_stage CHECK (stage IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')),
      CONSTRAINT chk_order_fulfillment_events_sequence CHECK (sequence > 0)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`INSERT INTO order_fulfillments
      (id, order_id, fulfillment_status, expected_delivery_date, delivery_time_zone, delivered_at, created_at, updated_at)
      SELECT UUID(), orders.id, 'ORDER_PLACED', NULL, 'America/Los_Angeles', NULL, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3)
      FROM checkout_orders orders
      LEFT JOIN order_fulfillments fulfillments ON fulfillments.order_id = orders.id
      WHERE fulfillments.order_id IS NULL`);

    await queryRunner.query(`INSERT INTO order_fulfillment_events
      (id, order_id, sequence, stage, occurred_at, message, created_at)
      SELECT UUID(), orders.id, 1, 'ORDER_PLACED', orders.placed_at, 'Your order has been placed.', UTC_TIMESTAMP(3)
      FROM checkout_orders orders
      LEFT JOIN order_fulfillment_events events ON events.order_id = orders.id
      WHERE events.order_id IS NULL`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE order_fulfillment_events');
    await queryRunner.query('DROP TABLE order_fulfillments');
  }
}
