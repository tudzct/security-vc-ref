import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity({ name: 'accounts' })
@Check('chk_accounts_balance_nonnegative', '`balance` >= 0')
@Check('chk_accounts_number_last4', "`account_number_last_4` REGEXP '^[0-9]{4}$'")
@Index('idx_accounts_user_id', ['userId', 'id'])
export class Account {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true, name: 'id', primaryKeyConstraintName: 'pk_accounts' })
  declare id: number;

  @Column({ type: 'int', unsigned: true, name: 'user_id' })
  declare userId: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_accounts_users' })
  declare user: User;

  @Column({ type: 'decimal', precision: 19, scale: 4, name: 'balance', default: '0.0000' })
  declare balance: string;

  @Column({ type: 'varchar', length: 160, name: 'bank_name' })
  declare bankName: string;

  @Column({ type: 'varchar', length: 64, name: 'account_type' })
  declare accountType: string;

  @Column({ type: 'varchar', length: 160, name: 'branch_name' })
  declare branchName: string;

  @Column({ type: 'char', length: 4, name: 'account_number_last_4' })
  declare accountNumberLast4: string;

  @CreateDateColumn({ type: 'datetime', precision: 3, name: 'created_at', default: () => 'CURRENT_TIMESTAMP(3)' })
  declare createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', precision: 3, name: 'updated_at', default: () => 'CURRENT_TIMESTAMP(3)', onUpdate: 'CURRENT_TIMESTAMP(3)' })
  declare updatedAt: Date;
}
