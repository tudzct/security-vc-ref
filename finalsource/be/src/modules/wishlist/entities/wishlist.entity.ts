import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { WishlistItemEntity } from './wishlist-item.entity';

@Entity({ name: 'wishlists' })
@Index('uq_wishlists_token_digest', ['tokenDigest'], { unique: true })
@Index('idx_wishlists_expires_at', ['expiresAt'])
export class WishlistEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'token_digest', type: 'binary', length: 32, select: false })
  tokenDigest!: Buffer;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @OneToMany(() => WishlistItemEntity, (item) => item.wishlist)
  items!: WishlistItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
