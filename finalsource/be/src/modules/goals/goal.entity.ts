import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';

@Entity({ name: 'goals' })
@Check('chk_goals_date_order', 'end_date >= start_date')
@Check('chk_goals_type_category', "(goal_type = 'Saving' AND category_id IS NULL) OR (goal_type = 'Expense' AND category_id IS NOT NULL)")
@Index('idx_goals_user_id_goal_type_start_date_end_date_id', ['userId', 'goalType', 'startDate', 'endDate', 'id'])
@Index('idx_goals_category_id', ['categoryId'])
export class Goal {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int', unsigned: true }) id!: number;
  @Column({ name: 'user_id', type: 'int', unsigned: true }) userId!: number;
  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT', onUpdate: 'RESTRICT', cascade: false })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_goals_user_id' }) user!: User;
  @Column({ name: 'category_id', type: 'int', unsigned: true, nullable: true, default: null }) categoryId!: number | null;
  @ManyToOne(() => Category, { nullable: true, onDelete: 'RESTRICT', onUpdate: 'RESTRICT', cascade: false })
  @JoinColumn({ name: 'category_id', foreignKeyConstraintName: 'fk_goals_category_id' }) category!: Category | null;
  @Column({ name: 'goal_type', type: 'enum', enum: ['Saving', 'Expense'] }) goalType!: 'Saving' | 'Expense';
  @Column({ name: 'target_amount', type: 'decimal', precision: 19, scale: 4 }) targetAmount!: string;
  @Column({ name: 'start_date', type: 'date' }) startDate!: string;
  @Column({ name: 'end_date', type: 'date' }) endDate!: string;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
