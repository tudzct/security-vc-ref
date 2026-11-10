import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity({ name: 'product_associations' })
@Index('idx_product_associations_target', ['targetProductId'])
export class ProductAssociationEntity {
  @PrimaryColumn({ name: 'source_product_id', type: 'char', length: 36 }) sourceProductId!: string;
  @PrimaryColumn({ name: 'group_type', type: 'varchar', length: 24 }) groupType!: 'RELATED' | 'ACCESSORIES' | 'BRAND_PRODUCTS' | 'FEATURED';
  @PrimaryColumn({ name: 'target_product_id', type: 'char', length: 36 }) targetProductId!: string;
  @Column({ name: 'display_order', type: 'tinyint', unsigned: true }) displayOrder!: number;
  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'source_product_id' }) source!: ProductEntity;
  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'target_product_id' }) target!: ProductEntity;
}
