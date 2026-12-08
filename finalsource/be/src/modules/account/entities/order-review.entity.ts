import { Check, Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { OrderEntity } from '../../checkout/entities/order.entity';

@Entity({ name: 'order_reviews' })
@Check('chk_order_reviews_rating', '`rating` BETWEEN 1 AND 5')
export class OrderReviewEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'order_id', length: 36, unique: true })
  orderId!: string;

  @OneToOne(() => OrderEntity, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_order_reviews_orders' })
  order!: OrderEntity;

  @Column('tinyint', { name: 'rating', unsigned: true })
  rating!: number;

  @Column('varchar', { name: 'feedback', length: 2000 })
  feedback!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
