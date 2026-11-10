import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity({ name: 'order_reviews' })
@Index('uq_order_reviews_order_id', ['orderId'], { unique: true })
export class OrderReviewEntity {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ name: 'order_id', type: 'char', length: 36 }) orderId!: string;
  @Column({ type: 'tinyint', unsigned: true }) rating!: number;
  @Column({ type: 'varchar', length: 2000 }) feedback!: string;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
}
