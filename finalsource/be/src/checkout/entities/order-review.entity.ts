import { Check, Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('order_reviews')
@Index('uq_order_reviews_order_id', ['orderId'], { unique: true })
@Check('chk_order_reviews_rating', 'rating BETWEEN 1 AND 5')
export class OrderReview {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'order_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  orderId!: string;

  @Column({ type: 'tinyint', unsigned: true })
  rating!: number;

  @Column({ type: 'varchar', length: 2000, charset: 'utf8mb4' })
  feedback!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
