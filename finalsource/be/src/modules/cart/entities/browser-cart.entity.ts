import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BrowserCartItemEntity } from './browser-cart-item.entity';

@Entity({ name: 'browser_carts' })
@Index('uq_browser_carts_lookup_token_hash', ['lookupTokenHash'], { unique: true })
@Index('idx_browser_carts_expires_at', ['expiresAt'])
export class BrowserCartEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'lookup_token_hash', type: 'char', length: 64, select: false }) lookupTokenHash!: string;
  @Column({ name: 'revision', type: 'bigint', unsigned: true, default: 0 }) revision!: string;
  @Column({ name: 'expires_at', type: 'datetime', precision: 3 }) expiresAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @OneToMany(() => BrowserCartItemEntity, (item) => item.cart) items!: BrowserCartItemEntity[];
}
