import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserCartItemEntity } from './browser-cart-item.entity';

@Entity({ name: 'browser_carts' })
@Index('uq_browser_carts_context_token_hash', ['contextTokenHash'], { unique: true })
@Index('idx_browser_carts_expires_at', ['expiresAt'])
export class BrowserCartEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'context_token_hash', length: 64 })
  contextTokenHash!: string;

  @Column('int', { name: 'revision', unsigned: true, default: 0 })
  revision!: number;

  @Column('datetime', { name: 'expires_at', precision: 3 })
  expiresAt!: Date;

  @OneToMany(() => BrowserCartItemEntity, (item) => item.cart)
  items!: BrowserCartItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
