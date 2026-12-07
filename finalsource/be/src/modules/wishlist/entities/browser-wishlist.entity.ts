import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserWishlistItemEntity } from './browser-wishlist-item.entity';

@Entity({ name: 'browser_wishlists' })
@Index('uq_browser_wishlists_context_token_hash', ['contextTokenHash'], { unique: true })
@Index('idx_browser_wishlists_expires_at', ['expiresAt'])
export class BrowserWishlistEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('char', { name: 'context_token_hash', length: 64 })
  contextTokenHash!: string;

  @Column('datetime', { name: 'expires_at', precision: 3 })
  expiresAt!: Date;

  @OneToMany(() => BrowserWishlistItemEntity, (item) => item.wishlist)
  items!: BrowserWishlistItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
