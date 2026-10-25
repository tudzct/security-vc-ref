import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ProductVariantEntity } from './product-variant.entity';

@Entity({ name: 'product_variant_images' })
@Index('idx_product_variant_images_variant_order', ['variantId', 'displayOrder', 'id'])
export class ProductVariantImageEntity {
  @PrimaryColumn({ name: 'variant_id', type: 'char', length: 36 }) variantId!: string;
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 100 }) id!: string;
  @Column({ name: 'url', type: 'varchar', length: 512 }) url!: string;
  @Column({ name: 'alt', type: 'varchar', length: 255 }) alt!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @ManyToOne(() => ProductVariantEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'variant_id' }) variant!: ProductVariantEntity;
}
