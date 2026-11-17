import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { OrderEntity } from '../../checkout/entities/order.entity';

@Entity({ name: 'order_reviews' })
@Check('chk_order_reviews_rating', 'rating BETWEEN 1 AND 5')
@Index('uq_order_reviews_order_id', ['orderId'], { unique: true })
export class OrderReviewEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'order_id', type: 'char', length: 36 })
  orderId!: string;

  @OneToOne(() => OrderEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id', foreignKeyConstraintName: 'fk_order_reviews_orders' })
  order!: OrderEntity;

  @Column({ name: 'rating', type: 'tinyint', unsigned: true })
  rating!: number;

  @Column({ name: 'feedback', type: 'varchar', length: 2000 })
  feedback!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
