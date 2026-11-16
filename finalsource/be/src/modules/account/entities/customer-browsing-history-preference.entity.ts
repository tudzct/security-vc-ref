import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { CustomerEntity } from '../../auth/entities/customer.entity';

@Entity({ name: 'customer_browsing_history_preferences' })
@Check('chk_customer_browsing_history_preferences_enabled', 'enabled IN (0, 1)')
@Check('chk_customer_browsing_history_preferences_revision', 'revision >= 0')
@Index('uq_customer_browsing_history_preferences_customer', ['customerId'], { unique: true })
export class CustomerBrowsingHistoryPreferenceEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @OneToOne(() => CustomerEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id', foreignKeyConstraintName: 'fk_customer_browsing_history_preferences_customer' })
  customer!: CustomerEntity;

  @Column({ name: 'enabled', type: 'boolean', default: true })
  enabled!: boolean;

  @Column({ name: 'revision', type: 'bigint', unsigned: true, default: 0 })
  revision!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
