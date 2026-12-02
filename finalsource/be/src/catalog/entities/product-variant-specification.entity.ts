import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('product_variant_specifications')
@Index('idx_variant_specifications_variant_order', ['variantId', 'displayOrder', 'id'])
export class ProductVariantSpecification {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'variant_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  variantId!: string;

  @Column({ type: 'varchar', length: 120, collation: 'utf8mb4_0900_ai_ci' })
  label!: string;

  @Column({ type: 'varchar', length: 500, collation: 'utf8mb4_0900_ai_ci' })
  value!: string;

  @Column({ name: 'display_order', type: 'smallint', unsigned: true, default: 0 })
  displayOrder!: number;
}
