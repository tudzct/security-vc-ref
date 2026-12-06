import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';

@Entity({ name: 'catalog_product_images' })
@Index('idx_catalog_product_images_order', ['productId', 'sortOrder', 'imageId'])
export class CatalogProductImageEntity {
  @PrimaryColumn('char', { name: 'product_id', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, (product) => product.images, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id', referencedColumnName: 'id', foreignKeyConstraintName: 'fk_catalog_product_images_products' })
  product!: CatalogProductEntity;

  @PrimaryColumn('varchar', { name: 'image_id', length: 64 })
  imageId!: string;

  @Column('varchar', { name: 'url', length: 2048 })
  url!: string;

  @Column('varchar', { name: 'alt', length: 500 })
  alt!: string;

  @Column('int', { name: 'sort_order', unsigned: true, default: 0 })
  sortOrder!: number;
}
