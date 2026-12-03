import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Customer } from '../../auth/entities/customer.entity';

@Entity('browsing_history_states')
export class BrowsingHistoryState {
  @PrimaryColumn({ name: 'customer_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  customerId!: string;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE', onUpdate: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id', referencedColumnName: 'id' })
  customer?: Customer;

  @Column({
    type: 'tinyint',
    width: 1,
    default: 1,
    transformer: {
      to: (value: boolean) => value ? 1 : 0,
      from: (value: number | string) => Number(value) === 1,
    },
  })
  enabled!: boolean;

  @Column({ type: 'int', unsigned: true, default: 0 })
  revision!: number;
}
