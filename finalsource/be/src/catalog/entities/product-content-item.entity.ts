import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

export type ProductContentSection = 'DESCRIPTION' | 'FEATURE' | 'SHIPPING' | 'ADDITIONAL_INFORMATION';

@Entity('product_content_items')
@Index('uq_product_content_product_section_index', ['productId', 'section', 'itemIndex'], { unique: true })
export class ProductContentItem {
  @PrimaryColumn({ type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  id!: string;

  @Column({ name: 'product_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' })
  productId!: string;

  @Column({ type: 'varchar', length: 32, collation: 'ascii_bin' })
  section!: ProductContentSection;

  @Column({ name: 'item_index', type: 'smallint', unsigned: true })
  itemIndex!: number;

  @Column({ type: 'varchar', length: 120, nullable: true, collation: 'utf8mb4_0900_ai_ci' })
  label!: string | null;

  @Column({ name: 'text_value', type: 'text', collation: 'utf8mb4_0900_ai_ci' })
  textValue!: string;
}
