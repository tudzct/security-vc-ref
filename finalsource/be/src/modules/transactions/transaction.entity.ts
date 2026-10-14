import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Category } from '../categories/category.entity';
import { Account } from '../accounts/account.entity';

@Entity({ name: 'transactions' })
@Index('idx_transactions_account_id_status_date_id', ['accountId', 'status', 'transactionDate', 'id'])
@Index('idx_transactions_account_id_type_status_date_id', ['accountId', 'type', 'status', 'transactionDate', 'id'])
export class Transaction {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int', unsigned: true })
  id!: number;

  @Column({ name: 'account_id', type: 'int', unsigned: true })
  accountId!: number;

  @ManyToOne(() => Account, { nullable: false, onDelete: 'RESTRICT', onUpdate: 'RESTRICT', cascade: false })
  @JoinColumn({ name: 'account_id', foreignKeyConstraintName: 'fk_transactions_accounts' })
  account!: Account;

  @Column({ name: 'category_id', type: 'int', unsigned: true, nullable: true })
  categoryId!: number | null;

  @ManyToOne(() => Category, { nullable: true, onDelete: 'RESTRICT', onUpdate: 'RESTRICT', cascade: false })
  @JoinColumn({ name: 'category_id', foreignKeyConstraintName: 'fk_transactions_categories' })
  category!: Category | null;

  @Column({ name: 'transaction_date', type: 'datetime', precision: 3 })
  transactionDate!: Date;

  @Column({ name: 'type', type: 'enum', enum: ['Revenue', 'Expense'] })
  type!: 'Revenue' | 'Expense';

  @Column({ name: 'item_description', type: 'varchar', length: 255 })
  itemDescription!: string;

  @Column({ name: 'shop_name', type: 'varchar', length: 255 })
  shopName!: string;

  @Column({ name: 'amount', type: 'decimal', precision: 19, scale: 4 })
  amount!: string;

  @Column({ name: 'payment_method', type: 'varchar', length: 100 })
  paymentMethod!: string;

  @Column({ name: 'status', type: 'varchar', length: 32 })
  status!: string;

  @Column({ name: 'receipt_id', type: 'int', unsigned: true, nullable: true })
  receiptId!: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
