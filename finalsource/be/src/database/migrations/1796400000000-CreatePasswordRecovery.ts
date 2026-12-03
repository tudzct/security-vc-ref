import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePasswordRecovery1796400000000 implements MigrationInterface {
  name = 'CreatePasswordRecovery1796400000000';
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE password_recoveries (id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, code_digest BINARY(32) NOT NULL, issued_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL, consumed_at DATETIME(3) NULL DEFAULT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL, CONSTRAINT pk_password_recoveries PRIMARY KEY(id), CONSTRAINT uq_password_recoveries_user_id UNIQUE(user_id), CONSTRAINT uq_password_recoveries_code_digest UNIQUE(code_digest), CONSTRAINT fk_password_recoveries_users FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE RESTRICT, INDEX idx_password_recoveries_expires_at(expires_at)) ENGINE=InnoDB`);
    await q.query(`CREATE TABLE recovery_limit_buckets (id BINARY(32) NOT NULL, scope VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, expires_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL, CONSTRAINT pk_recovery_limit_buckets PRIMARY KEY(id), CONSTRAINT chk_recovery_limit_buckets_scope CHECK(scope IN ('FORGOT_EMAIL','FORGOT_IP','RESET_IP')), INDEX idx_recovery_limit_buckets_expires_at(expires_at)) ENGINE=InnoDB`);
    await q.query(`CREATE TABLE recovery_limit_events (id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, bucket_id BINARY(32) NOT NULL, occurred_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL, CONSTRAINT pk_recovery_limit_events PRIMARY KEY(id), CONSTRAINT fk_recovery_limit_events_recovery_limit_buckets FOREIGN KEY(bucket_id) REFERENCES recovery_limit_buckets(id) ON DELETE CASCADE, INDEX idx_recovery_limit_events_bucket_id_occurred_at(bucket_id,occurred_at), INDEX idx_recovery_limit_events_expires_at(expires_at)) ENGINE=InnoDB`);
  }
  down(): Promise<never> {
    return Promise.reject(new Error('Destructive rollback requires separate researcher approval'));
  }
}
