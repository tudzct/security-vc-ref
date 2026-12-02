import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('browser_carts')
@Index('uq_browser_carts_token_hash', ['browserTokenHash'], { unique: true })
@Index('idx_browser_carts_expires_at', ['expiresAt'])
export class BrowserCart {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'browser_token_hash', type: 'binary', length: 32, select: false })
  browserTokenHash!: Buffer;

  @Column({ type: 'int', unsigned: true, default: 0 })
  revision!: number;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
