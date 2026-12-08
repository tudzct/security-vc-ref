import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CustomerEntity } from '../../auth/entities/customer.entity';

@Entity({ name: 'customer_browsing_history_preferences' })
@Index('uq_customer_browsing_history_preferences_customer_id', ['customerId'], { unique: true })
export class CustomerBrowsingHistoryPreferenceEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'customer_id', length: 36 })
  customerId!: string;

  @ManyToOne(() => CustomerEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_customer_browsing_history_preferences_customer' })
  customer!: CustomerEntity;

  @Column('boolean', { name: 'enabled', default: true })
  enabled!: boolean;

  @Column('bigint', { name: 'revision', unsigned: true, default: 0 })
  revision!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
