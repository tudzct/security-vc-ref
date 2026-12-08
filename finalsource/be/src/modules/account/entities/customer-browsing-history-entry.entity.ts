import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CustomerEntity } from '../../auth/entities/customer.entity';
import { CatalogProductEntity } from '../../catalog/entities/catalog-product.entity';

@Entity({ name: 'customer_browsing_history_entries' })
@Index('uq_customer_browsing_history_entries_customer_product_date', ['customerId', 'productId', 'viewDate'], { unique: true })
@Index('idx_customer_browsing_history_entries_customer_last_viewed_id', ['customerId', 'lastViewedAt', 'id'])
@Index('idx_customer_browsing_history_entries_customer_view_date', ['customerId', 'viewDate'])
export class CustomerBrowsingHistoryEntryEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'customer_id', length: 36 })
  customerId!: string;

  @ManyToOne(() => CustomerEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_customer_browsing_history_entries_customer' })
  customer!: CustomerEntity;

  @Column('char', { name: 'product_id', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_customer_browsing_history_entries_product' })
  product!: CatalogProductEntity;

  @Column('date', { name: 'view_date' })
  viewDate!: string;

  @Column('datetime', { name: 'last_viewed_at', precision: 3 })
  lastViewedAt!: Date;

  @Column('varchar', { name: 'saved_name', length: 255 })
  savedName!: string;

  @Column('varchar', { name: 'saved_image_url', length: 2048, nullable: true })
  savedImageUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
