import { CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn, Column } from 'typeorm';
@Entity('rate_limit_scopes')
@Index('uq_rate_limit_scopes_type_key', ['scopeType', 'keyHash'], { unique: true })
export class RateLimitScope {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true, name: 'id' }) id!: string;
  @Column({ name: 'scope_type', type: 'varchar', length: 16 }) scopeType!: string;
  @Column({ name: 'key_hash', type: 'char', length: 64, charset: 'ascii', collation: 'ascii_bin' }) keyHash!: string;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
}
