import { Check, Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import type { FulfillmentStage } from '../fulfillment-stage';

@Entity('order_fulfillments')
@Index('uq_order_fulfillments_order_id', ['orderId'], { unique: true })
@Check('chk_order_fulfillments_status', "fulfillment_status IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')")
@Check('chk_order_fulfillments_delivered_time', "(fulfillment_status = 'DELIVERED' AND delivered_at IS NOT NULL) OR (fulfillment_status <> 'DELIVERED' AND delivered_at IS NULL)")
export class OrderFulfillment {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'order_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  orderId!: string;

  @Column({ name: 'fulfillment_status', type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin' })
  fulfillmentStatus!: FulfillmentStage;

  @Column({ name: 'expected_delivery_date', type: 'date', nullable: true })
  expectedDeliveryDate!: string | Date | null;

  @Column({ name: 'delivery_time_zone', type: 'varchar', length: 64, charset: 'ascii', collation: 'ascii_bin' })
  deliveryTimeZone!: string;

  @Column({ name: 'delivered_at', type: 'datetime', precision: 3, nullable: true })
  deliveredAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
