import { Column, Entity, Index, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity({ name: 'product_content_items' })
@Index('idx_product_content_items_product_section_order', ['productId', 'section', 'displayOrder', 'id'])
export class ProductContentItemEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'product_id', type: 'char', length: 36 }) productId!: string;
  @Column({ name: 'section', type: 'varchar', length: 24 }) section!: 'DESCRIPTION' | 'FEATURE' | 'SHIPPING' | 'ADDITIONAL';
  @Column({ name: 'label', type: 'varchar', length: 160, nullable: true }) label!: string | null;
  @Column({ name: 'value', type: 'text' }) value!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'product_id' }) product!: ProductEntity;
}
