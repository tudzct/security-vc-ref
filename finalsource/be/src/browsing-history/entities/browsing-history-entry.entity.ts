import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('browsing_history_entries')
@Index('uq_browsing_history_customer_product_date', ['customerId', 'productId', 'viewDate'], { unique: true })
@Index('idx_browsing_history_customer_date', ['customerId', 'viewDate', 'lastViewedAt', 'id'])
@Index('idx_browsing_history_customer_last_viewed', ['customerId', 'lastViewedAt', 'id'])
@Index('idx_browsing_history_customer_saved_name', ['customerId', 'savedName'])
export class BrowsingHistoryEntry {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  customerId!: string;

  @Column({ name: 'product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  productId!: string;

  @Column({ name: 'view_date', type: 'date' })
  viewDate!: string;

  @Column({ name: 'last_viewed_at', type: 'datetime', precision: 3 })
  lastViewedAt!: Date;

  @Column({ name: 'saved_name', type: 'varchar', length: 200, collation: 'utf8mb4_0900_ai_ci' })
  savedName!: string;

  @Column({ name: 'saved_image_url', type: 'varchar', length: 512, nullable: true })
  savedImageUrl!: string | null;

}
