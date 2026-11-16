import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, Unique, UpdateDateColumn } from 'typeorm';
import { CustomerEntity } from '../../auth/entities/customer.entity';
import { CatalogProductEntity } from '../../catalog/entities/catalog-product.entity';

@Entity({ name: 'customer_browsing_history_entries' })
@Unique('uq_customer_browsing_history_entries_customer_product_date', ['customerId', 'productId', 'viewDate'])
@Index('idx_customer_browsing_history_entries_customer_last_id', ['customerId', 'lastViewedAt', 'id'])
@Index('idx_customer_browsing_history_entries_customer_date_last_id', ['customerId', 'viewDate', 'lastViewedAt', 'id'])
@Index('idx_customer_browsing_history_entries_customer_saved_name', ['customerId', 'savedName'])
export class CustomerBrowsingHistoryEntryEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @ManyToOne(() => CustomerEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', foreignKeyConstraintName: 'fk_customer_browsing_history_entries_customer' })
  customer!: CustomerEntity;

  @Column({ name: 'product_id', type: 'char', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id', foreignKeyConstraintName: 'fk_customer_browsing_history_entries_product' })
  product!: CatalogProductEntity;

  @Column({ name: 'view_date', type: 'date' })
  viewDate!: string;

  @Column({ name: 'last_viewed_at', type: 'datetime', precision: 3 })
  lastViewedAt!: Date;

  @Column({ name: 'saved_name', type: 'varchar', length: 255 })
  savedName!: string;

  @Column({ name: 'saved_image_url', type: 'varchar', length: 2048, nullable: true })
  savedImageUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
