import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOrderTracking1796900000000 implements MigrationInterface {
  name = 'CreateOrderTracking1796900000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE order_fulfillments (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      checkout_order_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      fulfillment_status VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'ORDER_PLACED',
      expected_delivery_date DATE NULL DEFAULT NULL,
      delivery_time_zone VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'America/Los_Angeles',
      delivered_at DATETIME(3) NULL DEFAULT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_order_fulfillments PRIMARY KEY (id),
      CONSTRAINT uq_order_fulfillments_checkout_order_id UNIQUE (checkout_order_id),
      CONSTRAINT fk_order_fulfillments_checkout_orders FOREIGN KEY (checkout_order_id) REFERENCES checkout_orders(id) ON DELETE RESTRICT,
      CONSTRAINT chk_order_fulfillments_status CHECK (fulfillment_status IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')),
      CONSTRAINT chk_order_fulfillments_delivery CHECK ((fulfillment_status='DELIVERED' AND delivered_at IS NOT NULL) OR (fulfillment_status<>'DELIVERED' AND delivered_at IS NULL))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query(`CREATE TABLE order_fulfillment_events (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      order_fulfillment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      sequence INT UNSIGNED NOT NULL, stage VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      occurred_at DATETIME(3) NOT NULL, message VARCHAR(500) NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_order_fulfillment_events PRIMARY KEY(id),
      CONSTRAINT uq_order_fulfillment_events_fulfillment_sequence UNIQUE(order_fulfillment_id,sequence),
      CONSTRAINT fk_order_fulfillment_events_order_fulfillments FOREIGN KEY(order_fulfillment_id) REFERENCES order_fulfillments(id) ON DELETE RESTRICT,
      CONSTRAINT chk_order_fulfillment_events_sequence CHECK(sequence>0),
      CONSTRAINT chk_order_fulfillment_events_stage CHECK(stage IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED'))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await q.query("INSERT INTO order_fulfillments (id,checkout_order_id,fulfillment_status,expected_delivery_date,delivery_time_zone,delivered_at,created_at,updated_at) SELECT UUID(),id,'ORDER_PLACED',NULL,'America/Los_Angeles',NULL,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3) FROM checkout_orders");
    await q.query("INSERT INTO order_fulfillment_events (id,order_fulfillment_id,sequence,stage,occurred_at,message,created_at,updated_at) SELECT UUID(),f.id,1,'ORDER_PLACED',o.placed_at,'Your order has been placed.',UTC_TIMESTAMP(3),UTC_TIMESTAMP(3) FROM order_fulfillments f JOIN checkout_orders o ON o.id=f.checkout_order_id");
  }

  down(): Promise<never> { return Promise.reject(new Error('Destructive rollback requires separate researcher approval')); }
}
