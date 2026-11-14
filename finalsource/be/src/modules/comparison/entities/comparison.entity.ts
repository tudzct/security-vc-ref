import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { ComparisonItemEntity } from './comparison-item.entity';

@Entity({ name: 'comparisons' })
@Index('uq_comparisons_token_digest', ['tokenDigest'], { unique: true })
@Index('idx_comparisons_expires_at', ['expiresAt'])
export class ComparisonEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'token_digest', type: 'binary', length: 32, select: false })
  tokenDigest!: Buffer;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @OneToMany(() => ComparisonItemEntity, (item) => item.comparison)
  items!: ComparisonItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
