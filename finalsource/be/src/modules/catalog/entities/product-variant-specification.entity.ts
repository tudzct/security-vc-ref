import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ProductVariantEntity } from './product-variant.entity';

@Entity({ name: 'product_variant_specifications' })
@Index('idx_product_variant_specifications_variant_order', ['variantId', 'displayOrder', 'id'])
export class ProductVariantSpecificationEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'variant_id', type: 'char', length: 36 }) variantId!: string;
  @Column({ name: 'label', type: 'varchar', length: 160 }) label!: string;
  @Column({ name: 'value', type: 'varchar', length: 500 }) value!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @ManyToOne(() => ProductVariantEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'variant_id' }) variant!: ProductVariantEntity;
}
