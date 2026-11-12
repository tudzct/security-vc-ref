import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { CatalogProductVariantEntity } from './catalog-product-variant.entity';

@Entity({ name: 'catalog_variant_images' })
@Unique('uq_catalog_variant_images_variant_public_id', ['variantId', 'publicId'])
@Unique('uq_catalog_variant_images_variant_display_order', ['variantId', 'displayOrder'])
export class CatalogVariantImageEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'variant_id', type: 'char', length: 36 })
  variantId!: string;

  @ManyToOne(() => CatalogProductVariantEntity, (variant) => variant.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'variant_id', foreignKeyConstraintName: 'fk_catalog_variant_images_variants' })
  variant!: CatalogProductVariantEntity;

  @Column({ name: 'public_id', type: 'varchar', length: 100 })
  publicId!: string;

  @Column({ name: 'url', type: 'varchar', length: 2048 })
  url!: string;

  @Column({ name: 'alt', type: 'varchar', length: 500 })
  alt!: string;

  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 })
  displayOrder!: number;
}
