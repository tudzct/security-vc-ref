import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'account_browsing_history_entries' })
@Index('uq_account_browsing_history_entries_customer_product_date', ['customerId', 'productId', 'viewDate'], { unique: true })
@Index('idx_account_browsing_history_entries_customer_last_id', ['customerId', 'lastViewedAt', 'id'])
@Index('idx_account_browsing_history_entries_customer_date_last_id', ['customerId', 'viewDate', 'lastViewedAt', 'id'])
export class BrowsingHistoryEntryEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @Column({ name: 'product_id', type: 'char', length: 36 })
  productId!: string;

  @Column({ name: 'view_date', type: 'date' })
  viewDate!: string;

  @Column({ name: 'last_viewed_at', type: 'datetime', precision: 3 })
  lastViewedAt!: Date;

  @Column({ name: 'saved_name', type: 'varchar', length: 255, charset: 'utf8mb4', collation: 'utf8mb4_0900_as_ci' })
  savedName!: string;

  @Column({ name: 'saved_image_url', type: 'varchar', length: 512, nullable: true })
  savedImageUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
