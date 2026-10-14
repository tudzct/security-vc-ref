import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity({ name: 'accounts' })
@Index('idx_accounts_user_id', ['userId'])
@Index('uq_accounts_user_id_account_number_full', ['userId', 'accountNumberFull'], { unique: true })
export class Account {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'user_id', type: 'int', unsigned: true })
  userId!: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT', onUpdate: 'RESTRICT', cascade: false })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_accounts_users' })
  user!: User;

  @Column({ name: 'bank_name', type: 'varchar', length: 255, nullable: false, default: '' })
  bankName!: string;

  @Column({ name: 'account_type', type: 'varchar', length: 64, nullable: false, default: '' })
  accountType!: string;

  @Column({ name: 'branch_name', type: 'varchar', length: 255, nullable: false, default: '' })
  branchName!: string;

  @Column({ name: 'account_number_last_4', type: 'varchar', length: 4, nullable: false, default: '' })
  accountNumberLast4!: string;

  @Column({ name: 'account_number_full', type: 'varchar', length: 255, nullable: true, default: null, charset: 'utf8mb4', collation: 'utf8mb4_0900_bin' })
  accountNumberFull!: string | null;

  @Column({ name: 'balance', type: 'decimal', precision: 19, scale: 4, default: '0.0000' })
  balance!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
