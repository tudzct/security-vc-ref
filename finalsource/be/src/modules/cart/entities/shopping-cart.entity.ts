import { Check, Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { ShoppingCartItemEntity } from './shopping-cart-item.entity';

@Entity({ name: 'shopping_carts' })
@Check('chk_shopping_carts_revision', 'revision >= 0')
@Index('uq_shopping_carts_token_digest', ['tokenDigest'], { unique: true })
@Index('idx_shopping_carts_expires_at', ['expiresAt'])
export class ShoppingCartEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'token_digest', type: 'binary', length: 32, select: false })
  tokenDigest!: Buffer;

  @Column({ name: 'revision', type: 'int', unsigned: true, default: 0 })
  revision!: number;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt!: Date;

  @OneToMany(() => ShoppingCartItemEntity, (item) => item.cart)
  items!: ShoppingCartItemEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
