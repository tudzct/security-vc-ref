import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CatalogProductVariantEntity } from './catalog-product-variant.entity';

@Entity({ name: 'catalog_variant_images' })
@Index('idx_catalog_variant_images_order', ['variantId', 'sortOrder', 'imageId'])
export class CatalogVariantImageEntity {
  @PrimaryColumn('char', { name: 'variant_id', length: 36 })
  variantId!: string;

  @ManyToOne(() => CatalogProductVariantEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'variant_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_variant_images_variants' })
  variant!: CatalogProductVariantEntity;

  @PrimaryColumn('varchar', { name: 'image_id', length: 64 })
  imageId!: string;

  @Column('varchar', { name: 'url', length: 2048 })
  url!: string;

  @Column('varchar', { name: 'alt', length: 500 })
  alt!: string;

  @Column('int', { name: 'sort_order', unsigned: true, default: 0 })
  sortOrder!: number;
}
