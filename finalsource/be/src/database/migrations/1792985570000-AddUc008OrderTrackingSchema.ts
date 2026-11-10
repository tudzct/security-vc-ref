import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUc008OrderTrackingSchema1792985570000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query('ALTER TABLE orders MODIFY order_number varchar(100) NOT NULL');
    await q.query("ALTER TABLE orders ADD fulfillment_status varchar(16) CHARACTER SET ascii COLLATE ascii_bin NULL, ADD expected_delivery_date date NULL, ADD delivery_time_zone varchar(64) CHARACTER SET ascii COLLATE ascii_bin NULL, ADD delivered_at datetime(3) NULL");
    await q.query("UPDATE orders SET fulfillment_status = 'ORDER_PLACED', delivery_time_zone = 'America/Los_Angeles' WHERE fulfillment_status IS NULL");
    await q.query("ALTER TABLE orders MODIFY fulfillment_status varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'ORDER_PLACED', MODIFY delivery_time_zone varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'America/Los_Angeles', ADD CONSTRAINT chk_orders_fulfillment_status CHECK (fulfillment_status IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')), ADD CONSTRAINT chk_orders_delivery_time_zone CHECK (delivery_time_zone = 'America/Los_Angeles'), ADD CONSTRAINT chk_orders_delivered_at CHECK ((fulfillment_status = 'DELIVERED' AND delivered_at IS NOT NULL) OR (fulfillment_status <> 'DELIVERED' AND delivered_at IS NULL))");
    await q.query("CREATE TABLE order_fulfillment_events (id char(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, order_id char(36) NOT NULL, sequence int UNSIGNED NOT NULL, stage varchar(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, occurred_at datetime(3) NOT NULL, message varchar(500) NOT NULL, PRIMARY KEY (id), UNIQUE INDEX uq_order_fulfillment_events_order_sequence (order_id, sequence), INDEX idx_order_fulfillment_events_order_occurred (order_id, occurred_at), CONSTRAINT chk_order_fulfillment_events_sequence CHECK (sequence > 0), CONSTRAINT chk_order_fulfillment_events_stage CHECK (stage IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')), CONSTRAINT chk_order_fulfillment_events_message CHECK (CHAR_LENGTH(message) BETWEEN 1 AND 500), CONSTRAINT fk_order_fulfillment_events_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE ON UPDATE NO ACTION) ENGINE=InnoDB");
    await q.query("INSERT INTO order_fulfillment_events (id, order_id, sequence, stage, occurred_at, message) SELECT UUID(), id, 1, 'ORDER_PLACED', placed_at, 'Your order has been placed.' FROM orders");
  }

  async down(q: QueryRunner): Promise<void> {
    const rows: Array<{ count: string }> = await q.query('SELECT COUNT(*) AS count FROM orders WHERE CHAR_LENGTH(order_number) > 32');
    if (Number(rows[0]?.count ?? 0) > 0) throw new Error('Cannot roll back UC-008 while order numbers exceed 32 characters.');
    await q.query('DROP TABLE order_fulfillment_events');
    await q.query('ALTER TABLE orders DROP CHECK chk_orders_delivered_at, DROP CHECK chk_orders_delivery_time_zone, DROP CHECK chk_orders_fulfillment_status, DROP COLUMN delivered_at, DROP COLUMN delivery_time_zone, DROP COLUMN expected_delivery_date, DROP COLUMN fulfillment_status, MODIFY order_number varchar(32) NOT NULL');
  }
}
