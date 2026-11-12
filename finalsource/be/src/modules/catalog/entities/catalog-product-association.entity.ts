import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, Unique } from 'typeorm';
import { CatalogProductEntity } from './catalog-product.entity';

export type ProductAssociationType = 'RELATED' | 'ACCESSORY' | 'BRAND_PRODUCT' | 'FEATURED';

@Entity({ name: 'catalog_product_associations' })
@Check('chk_catalog_product_associations_type', "association_type IN ('RELATED','ACCESSORY','BRAND_PRODUCT','FEATURED')")
@Check('chk_catalog_product_associations_no_self', 'source_product_id <> target_product_id')
@Unique('uq_catalog_product_associations_source_type_order', ['sourceProductId', 'associationType', 'displayOrder'])
@Index('idx_catalog_product_associations_target', ['targetProductId'])
export class CatalogProductAssociationEntity {
  @PrimaryColumn({ name: 'source_product_id', type: 'char', length: 36 })
  sourceProductId!: string;

  @PrimaryColumn({ name: 'association_type', type: 'varchar', length: 24 })
  associationType!: ProductAssociationType;

  @PrimaryColumn({ name: 'target_product_id', type: 'char', length: 36 })
  targetProductId!: string;

  @Column({ name: 'display_order', type: 'tinyint', unsigned: true, default: 0 })
  displayOrder!: number;

  @ManyToOne(() => CatalogProductEntity, (product) => product.outgoingAssociations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'source_product_id', foreignKeyConstraintName: 'fk_catalog_product_associations_source' })
  sourceProduct!: CatalogProductEntity;

  @ManyToOne(() => CatalogProductEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'target_product_id', foreignKeyConstraintName: 'fk_catalog_product_associations_target' })
  targetProduct!: CatalogProductEntity;
}
