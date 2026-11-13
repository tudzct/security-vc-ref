import { Check, Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { OrderEntity } from './order.entity';

export const fulfillmentStages = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'] as const;
export type FulfillmentStage = typeof fulfillmentStages[number];

@Entity({ name: 'order_fulfillments' })
@Check('chk_order_fulfillments_status', "status IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')")
export class OrderFulfillmentEntity {
  @PrimaryColumn({ name: 'order_id', type: 'char', length: 36 })
  orderId!: string;

  @OneToOne(() => OrderEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id', foreignKeyConstraintName: 'fk_order_fulfillments_orders' })
  order!: OrderEntity;

  @Column({ name: 'status', type: 'varchar', length: 32, default: 'ORDER_PLACED' })
  status!: FulfillmentStage;

  @Column({ name: 'expected_delivery_date', type: 'date', nullable: true })
  expectedDeliveryDate!: string | null;

  @Column({ name: 'delivery_time_zone', type: 'varchar', length: 64, default: 'America/Los_Angeles' })
  deliveryTimeZone!: string;

  @Column({ name: 'delivered_at', type: 'datetime', precision: 3, nullable: true })
  deliveredAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
