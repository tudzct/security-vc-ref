import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'account_browsing_history_states' })
export class BrowsingHistoryStateEntity {
  @PrimaryColumn({ name: 'customer_id', type: 'char', length: 36 })
  customerId!: string;

  @Column({ name: 'enabled', type: 'boolean', default: true })
  enabled!: boolean;

  @Column({ name: 'revision', type: 'int', unsigned: true, default: 0 })
  revision!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
