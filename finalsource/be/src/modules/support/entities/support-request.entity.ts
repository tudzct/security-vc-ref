import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

export type SupportRequestStatus = 'RECEIVED';

@Entity({ name: 'support_requests' })
@Index('uq_support_requests_submission_id', ['submissionId'], { unique: true })
@Index('uq_support_requests_reference', ['reference'], { unique: true })
@Index('idx_support_requests_email_created_at', ['email', 'createdAt'])
@Index('idx_support_requests_client_ip_hash_created_at', ['clientIpHash', 'createdAt'])
export class SupportRequestEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'submission_id', type: 'char', length: 36, select: false })
  submissionId!: string;

  @Column({ name: 'reference', type: 'varchar', length: 40 })
  reference!: string;

  @Column({ name: 'email', type: 'varchar', length: 254, select: false })
  email!: string;

  @Column({ name: 'subject', type: 'varchar', length: 150, select: false })
  subject!: string;

  @Column({ name: 'message', type: 'varchar', length: 2000, nullable: true, select: false })
  message!: string | null;

  @Column({ name: 'status', type: 'varchar', length: 16, default: 'RECEIVED' })
  status!: SupportRequestStatus;

  @Column({ name: 'client_ip_hash', type: 'char', length: 64, select: false })
  clientIpHash!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;
}
