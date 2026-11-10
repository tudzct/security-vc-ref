import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity({ name: 'product_images' })
@Index('idx_product_images_product_order', ['productId', 'displayOrder', 'id'])
export class ProductImageEntity {
  @PrimaryColumn({ name: 'product_id', type: 'char', length: 36 }) productId!: string;
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 100 }) id!: string;
  @Column({ name: 'url', type: 'varchar', length: 512 }) url!: string;
  @Column({ name: 'alt', type: 'varchar', length: 255 }) alt!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true }) displayOrder!: number;
  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'product_id' }) product!: ProductEntity;
}
