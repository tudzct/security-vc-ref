import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { OrderFulfillmentEntity, type FulfillmentStage } from './order-fulfillment.entity';

@Entity({ name: 'order_fulfillment_events' })
@Index('uq_order_fulfillment_events_sequence', ['orderFulfillmentId', 'sequence'], { unique: true })
export class OrderFulfillmentEventEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'order_fulfillment_id', length: 36 })
  orderFulfillmentId!: string;

  @ManyToOne(() => OrderFulfillmentEntity, (fulfillment) => fulfillment.events, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_fulfillment_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_order_fulfillment_events_order_fulfillments' })
  fulfillment!: OrderFulfillmentEntity;

  @Column('int', { name: 'sequence', unsigned: true })
  sequence!: number;

  @Column('varchar', { name: 'stage', length: 20 })
  stage!: FulfillmentStage;

  @Column('datetime', { name: 'occurred_at', precision: 3 })
  occurredAt!: Date;

  @Column('varchar', { name: 'message', length: 500 })
  message!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
