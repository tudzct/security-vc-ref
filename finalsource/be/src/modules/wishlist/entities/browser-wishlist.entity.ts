import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserWishlistItemEntity } from './browser-wishlist-item.entity';

@Entity({ name: 'browser_wishlists' })
@Index('uq_browser_wishlists_lookup_token_hash', ['lookupTokenHash'], { unique: true })
@Index('idx_browser_wishlists_expires_at', ['expiresAt'])
export class BrowserWishlistEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'lookup_token_hash', type: 'char', length: 64, select: false }) lookupTokenHash!: string;
  @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @OneToMany(() => BrowserWishlistItemEntity, (item) => item.wishlist) items!: BrowserWishlistItemEntity[];
}
