import { Check, Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';
import type { FulfillmentStage } from '../fulfillment-stage';

@Entity('order_fulfillment_events')
@Index('uq_order_fulfillment_events_order_sequence', ['orderId', 'sequence'], { unique: true })
@Index('idx_order_fulfillment_events_order_sequence', ['orderId', 'sequence'])
@Check('chk_order_fulfillment_events_stage', "stage IN ('ORDER_PLACED','PACKAGING','ON_THE_ROAD','DELIVERED')")
@Check('chk_order_fulfillment_events_sequence', 'sequence > 0')
export class OrderFulfillmentEvent {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'order_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  orderId!: string;

  @Column({ type: 'smallint', unsigned: true })
  sequence!: number;

  @Column({ type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin' })
  stage!: FulfillmentStage;

  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 })
  occurredAt!: Date;

  @Column({ type: 'varchar', length: 500 })
  message!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
