import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity({ name: 'bills' })
@Index('idx_bills_user_id_due_date', ['userId', 'dueDate'])
export class Bill {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId!: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT', onUpdate: 'RESTRICT', cascade: false })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_bills_users' })
  user!: User;

  @Column({ name: 'item_description', type: 'varchar', length: 255 })
  itemDescription!: string;

  @Column({ name: 'logo_url', type: 'varchar', length: 2048 })
  logoUrl!: string;

  @Column({ name: 'due_date', type: 'date' })
  dueDate!: string;

  @Column({ name: 'last_charge_date', type: 'date' })
  lastChargeDate!: string;

  @Column({ name: 'amount', type: 'decimal', precision: 19, scale: 4 })
  amount!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
