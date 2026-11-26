import { Check, Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'support_requests' })
@Index('uq_support_requests_submission_id', ['submissionId'], { unique: true })
@Index('uq_support_requests_reference', ['reference'], { unique: true })
@Check('chk_support_requests_status', "status IN ('RECEIVED')")
export class SupportRequestEntity {
  @PrimaryColumn({ name: 'id', type: 'char', length: 36 })
  id!: string;

  @Column({ name: 'submission_id', type: 'char', length: 36 })
  submissionId!: string;

  @Column({ name: 'reference', type: 'varchar', length: 64 })
  reference!: string;

  @Column({ name: 'email', type: 'varchar', length: 254 })
  email!: string;

  @Column({ name: 'subject', type: 'varchar', length: 150 })
  subject!: string;

  @Column({ name: 'message', type: 'varchar', length: 2000, nullable: true })
  message!: string | null;

  @Column({ name: 'status', type: 'varchar', length: 16, default: 'RECEIVED' })
  status!: 'RECEIVED';

  @Column({ name: 'received_at', type: 'datetime', precision: 3 })
  receivedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
