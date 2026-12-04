import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('support_requests')
@Index('uq_support_requests_submission_id', ['submissionId'], { unique: true })
@Index('uq_support_requests_reference', ['reference'], { unique: true })
@Index('idx_support_requests_created_at', ['createdAt'])
export class SupportRequest {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'submission_id', type: 'char', length: 36, charset: 'ascii', collation: 'ascii_bin', select: false })
  submissionId!: string;

  @Column({ name: 'email', type: 'varchar', length: 254, charset: 'utf8mb4', collation: 'utf8mb4_bin', select: false })
  email!: string;

  @Column({ name: 'subject', type: 'varchar', length: 150, charset: 'utf8mb4', collation: 'utf8mb4_bin', select: false })
  subject!: string;

  @Column({ name: 'message', type: 'varchar', length: 2000, charset: 'utf8mb4', collation: 'utf8mb4_bin', nullable: true, select: false })
  message!: string | null;

  @Column({ name: 'reference', type: 'varchar', length: 32, charset: 'ascii', collation: 'ascii_bin' })
  reference!: string;

  @Column({ name: 'status', type: 'varchar', length: 16, charset: 'ascii', collation: 'ascii_bin', default: 'RECEIVED' })
  status!: 'RECEIVED';

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
