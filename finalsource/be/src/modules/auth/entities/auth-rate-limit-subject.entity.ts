import { CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type RateLimitScope = 'VERIFY_REGISTRATION' | 'VERIFY_IP' | 'REGISTER_EMAIL' | 'REGISTER_IP' | 'LOGIN_EMAIL' | 'LOGIN_IP' | 'RECOVERY_EMAIL' | 'RECOVERY_REQUEST_IP' | 'RECOVERY_TOKEN' | 'RECOVERY_RESET_IP' | 'PASSWORD_CHANGE_ACCOUNT' | 'PASSWORD_CHANGE_IP';

@Entity({ name: 'auth_rate_limit_subjects' })
export class AuthRateLimitSubjectEntity {
  @PrimaryColumn({ name: 'scope', type: 'varchar', length: 32 })
  scope!: RateLimitScope;

  @PrimaryColumn({ name: 'subject_hash', type: 'char', length: 64 })
  subjectHash!: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
