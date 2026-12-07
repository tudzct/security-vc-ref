import { Column, CreateDateColumn, Entity, JoinColumn, OneToMany, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { OrderEntity } from './order.entity';
import { OrderFulfillmentEventEntity } from './order-fulfillment-event.entity';

export type FulfillmentStage = 'ORDER_PLACED' | 'PACKAGING' | 'ON_THE_ROAD' | 'DELIVERED';

@Entity({ name: 'order_fulfillments' })
export class OrderFulfillmentEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'order_id', length: 36, unique: true })
  orderId!: string;

  @OneToOne(() => OrderEntity, (order) => order.fulfillment, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_order_fulfillments_orders' })
  order!: OrderEntity;

  @Column('varchar', { name: 'fulfillment_status', length: 20 })
  fulfillmentStatus!: FulfillmentStage;

  @Column('date', { name: 'expected_delivery_date', nullable: true })
  expectedDeliveryDate!: string | null;

  @Column('varchar', { name: 'delivery_time_zone', length: 64 })
  deliveryTimeZone!: string;

  @Column('datetime', { name: 'delivered_at', precision: 3, nullable: true })
  deliveredAt!: Date | null;

  @OneToMany(() => OrderFulfillmentEventEntity, (event) => event.fulfillment)
  events!: OrderFulfillmentEventEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
