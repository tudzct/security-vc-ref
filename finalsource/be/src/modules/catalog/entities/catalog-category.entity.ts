import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'catalog_categories' })
@Index('uq_catalog_categories_slug', ['slug'], { unique: true })
@Index('idx_catalog_categories_sort_order_id', ['sortOrder', 'id'])
export class CatalogCategoryEntity {
  @PrimaryColumn('char', { name: 'id', length: 36 })
  id!: string;

  @Column('varchar', { name: 'slug', length: 100 })
  slug!: string;

  @Column('varchar', { name: 'name', length: 120 })
  name!: string;

  @Column('int', { name: 'sort_order', unsigned: true, default: 0 })
  sortOrder!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
