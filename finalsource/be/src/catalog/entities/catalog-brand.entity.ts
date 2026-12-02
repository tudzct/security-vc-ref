import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('catalog_brands')
@Index('uq_catalog_brands_slug', ['slug'], { unique: true })
@Index('idx_catalog_brands_display_order', ['displayOrder', 'name'])
export class CatalogBrand {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ type: 'varchar', length: 80, collation: 'utf8mb4_0900_ai_ci' })
  slug!: string;

  @Column({ type: 'varchar', length: 120, collation: 'utf8mb4_0900_ai_ci' })
  name!: string;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true, default: 0 })
  displayOrder!: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
