import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity({ name: 'product_variants' })
@Index('uq_product_variants_sku', ['sku'], { unique: true })
@Index('idx_product_variants_product_publication_order', ['productId', 'publicationStatus', 'displayOrder', 'id'])
export class ProductVariantEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'product_id', type: 'char', length: 36 }) productId!: string;
  @Column({ name: 'sku', type: 'varchar', length: 100 }) sku!: string;
  @Column({ name: 'color', type: 'varchar', length: 100, nullable: true }) color!: string | null;
  @Column({ name: 'size', type: 'varchar', length: 100, nullable: true }) size!: string | null;
  @Column({ name: 'memory', type: 'varchar', length: 100, nullable: true }) memory!: string | null;
  @Column({ name: 'storage', type: 'varchar', length: 100, nullable: true }) storage!: string | null;
  @Column({ name: 'model', type: 'varchar', length: 160, nullable: true }) model!: string | null;
  @Column({ name: 'weight', type: 'varchar', length: 100, nullable: true }) weight!: string | null;
  @Column({ name: 'color_hex', type: 'char', length: 7, nullable: true }) colorHex!: string | null;
  @Column({ name: 'price_cents', type: 'decimal', precision: 19, scale: 0 }) priceCents!: string;
  @Column({ name: 'compare_at_price_cents', type: 'decimal', precision: 19, scale: 0, nullable: true }) compareAtPriceCents!: string | null;
  @Column({ name: 'availability', type: 'varchar', length: 16 }) availability!: 'IN_STOCK' | 'OUT_OF_STOCK';
  @Column({ name: 'max_quantity', type: 'tinyint', unsigned: true }) maxQuantity!: number;
  @Column({ name: 'publication_status', type: 'varchar', length: 16 }) publicationStatus!: 'DRAFT' | 'PUBLISHED';
  @Column({ name: 'is_default', type: 'boolean' }) isDefault!: boolean;
  @Column({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @ManyToOne(() => ProductEntity, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'product_id' }) product!: ProductEntity;
}
