import { Column, Entity, PrimaryColumn } from 'typeorm';

const uuid = { type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin' } as const;

@Entity('browsing_history_states')
export class BrowsingHistoryState {
  @PrimaryColumn({ name: 'id', ...uuid }) id!: string;
  @Column({ name: 'user_id', ...uuid, select: false }) userId!: string;
  @Column('tinyint', { name: 'enabled', unsigned: true, default: 1 }) enabled!: number;
  @Column('bigint', { name: 'revision', unsigned: true, default: 0 }) revision!: string;
  @Column('datetime', { name: 'created_at', precision: 3 }) createdAt!: Date;
  @Column('datetime', { name: 'updated_at', precision: 3 }) updatedAt!: Date;
}

@Entity('browsing_history_entries')
export class BrowsingHistoryEntry {
  @PrimaryColumn({ name: 'id', ...uuid }) id!: string;
  @Column({ name: 'user_id', ...uuid, select: false }) userId!: string;
  @Column({ name: 'product_id', ...uuid }) productId!: string;
  @Column('date', { name: 'view_date' }) viewDate!: string;
  @Column('datetime', { name: 'last_viewed_at', precision: 3 }) lastViewedAt!: Date;
  @Column('varchar', { name: 'saved_name', length: 255, select: false }) savedName!: string;
  @Column('varchar', { name: 'saved_image_url', length: 1024, nullable: true, default: null, select: false }) savedImageUrl!: string | null;
  @Column('datetime', { name: 'created_at', precision: 3 }) createdAt!: Date;
  @Column('datetime', { name: 'updated_at', precision: 3 }) updatedAt!: Date;
}
