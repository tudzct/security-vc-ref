import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity({ name: 'categories' })
@Index('idx_categories_user_id', ['userId'])
export class Category {
  @PrimaryGeneratedColumn({ name: 'id', type: 'int', unsigned: true }) id!: number;
  @Column({ name: 'user_id', type: 'int', unsigned: true }) userId!: number;
  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT', onUpdate: 'RESTRICT', cascade: false })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_categories_users' }) user!: User;
  @Column({ name: 'name', type: 'varchar', length: 255 }) name!: string;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
