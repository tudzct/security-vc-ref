import { MigrationInterface, QueryRunner } from 'typeorm';
export class CreatePasswordChangeRateLimits1797300000000 implements MigrationInterface {
 name='CreatePasswordChangeRateLimits1797300000000';
 async up(q:QueryRunner):Promise<void>{
  await q.query(`CREATE TABLE password_change_limit_buckets (id BINARY(32) NOT NULL, scope VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, expires_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL, CONSTRAINT pk_password_change_limit_buckets PRIMARY KEY(id), CONSTRAINT chk_password_change_limit_buckets_scope CHECK(scope IN ('ACCOUNT','IP')), INDEX idx_password_change_limit_buckets_expires_at(expires_at)) ENGINE=InnoDB`);
  await q.query(`CREATE TABLE password_change_limit_events (id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, bucket_id BINARY(32) NOT NULL, occurred_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL, CONSTRAINT pk_password_change_limit_events PRIMARY KEY(id), CONSTRAINT fk_password_change_limit_events_buckets FOREIGN KEY(bucket_id) REFERENCES password_change_limit_buckets(id) ON DELETE CASCADE, INDEX idx_password_change_limit_events_bucket_id_occurred_at(bucket_id,occurred_at), INDEX idx_password_change_limit_events_expires_at(expires_at)) ENGINE=InnoDB`);
 }
 down():Promise<never>{return Promise.reject(new Error('Destructive rollback requires separate researcher approval'));}
}
