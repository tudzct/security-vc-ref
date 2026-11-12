import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';

@Entity({ name: 'catalog_product_images' })
@Unique('uq_catalog_product_images_product_public_id', ['productId', 'publicId'])
@Unique('uq_catalog_product_images_product_display_order', ['productId', 'displayOrder'])
export class CatalogProductImageEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'product_id', type: 'char', length: 36 })
  productId!: string;

  @ManyToOne(() => CatalogProductEntity, (product) => product.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id', foreignKeyConstraintName: 'fk_catalog_product_images_products' })
  product!: CatalogProductEntity;

  @Column({ name: 'public_id', type: 'varchar', length: 100 })
  publicId!: string;

  @Column({ name: 'url', type: 'varchar', length: 2048 })
  url!: string;

  @Column({ name: 'alt', type: 'varchar', length: 500 })
  alt!: string;

  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 })
  displayOrder!: number;
}
