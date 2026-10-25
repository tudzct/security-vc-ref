import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity({ name: 'catalog_categories' })
@Index('uq_catalog_categories_slug', ['slug'], { unique: true })
@Index('idx_catalog_categories_display_order_id', ['displayOrder', 'id'])
export class CatalogCategoryEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 }) id!: string;
  @Column({ name: 'slug', type: 'varchar', length: 100 }) slug!: string;
  @Column({ name: 'name', type: 'varchar', length: 100 }) name!: string;
  @Column({ name: 'display_order', type: 'int', unsigned: true, default: 0 }) displayOrder!: number;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 }) updatedAt!: Date;
  @OneToMany(() => ProductEntity, (product) => product.category) products!: ProductEntity[];
}
