import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';

@Entity({ name: 'order_fulfillment_events' })
@Index('uq_order_fulfillment_events_order_sequence', ['orderId', 'sequence'], { unique: true })
@Index('idx_order_fulfillment_events_order_occurred', ['orderId', 'occurredAt'])
export class OrderFulfillmentEventEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ name: 'order_id', type: 'char', length: 36 }) orderId!: string;
  @Column({ type: 'int', unsigned: true }) sequence!: number;
  @Column({ type: 'varchar', length: 16 }) stage!: FulfillmentStage;
  @Column({ name: 'occurred_at', type: 'datetime', precision: 3 }) occurredAt!: Date;
  @Column({ type: 'varchar', length: 500 }) message!: string;
}
