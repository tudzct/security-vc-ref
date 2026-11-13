import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, Unique, UpdateDateColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import type { FulfillmentStage } from './order-fulfillment.entity';

@Entity({ name: 'order_fulfillment_events' })
@Check('chk_order_fulfillment_events_sequence', 'sequence > 0')
@Check('chk_order_fulfillment_events_stage', "stage IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')")
@Unique('uq_order_fulfillment_events_order_sequence', ['orderId', 'sequence'])
@Index('idx_order_fulfillment_events_order_occurred_at', ['orderId', 'occurredAt'])
export class OrderFulfillmentEventEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'order_id', type: 'char', length: 36 })
  orderId!: string;

  @ManyToOne(() => OrderEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id', foreignKeyConstraintName: 'fk_order_fulfillment_events_orders' })
  order!: OrderEntity;

  @Column({ name: 'sequence', type: 'int', unsigned: true })
  sequence!: number;

  @Column({ name: 'stage', type: 'varchar', length: 32 })
  stage!: FulfillmentStage;

  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 })
  occurredAt!: Date;

  @Column({ name: 'message', type: 'varchar', length: 500 })
  message!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
