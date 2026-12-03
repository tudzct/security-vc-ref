import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLogin1796300000000 implements MigrationInterface {
  name = 'CreateLogin1796300000000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE auth_sessions (
      id BINARY(32) NOT NULL, user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_auth_sessions PRIMARY KEY (id), CONSTRAINT fk_auth_sessions_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
      INDEX idx_auth_sessions_user_id (user_id), INDEX idx_auth_sessions_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE login_limit_buckets (
      id BINARY(32) NOT NULL, scope VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      expires_at DATETIME(3) NOT NULL, created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_login_limit_buckets PRIMARY KEY (id), CONSTRAINT chk_login_limit_buckets_scope CHECK (scope IN ('EMAIL_FAILURE','IP_REQUEST')),
      INDEX idx_login_limit_buckets_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE login_limit_events (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, bucket_id BINARY(32) NOT NULL,
      occurred_at DATETIME(3) NOT NULL, expires_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_login_limit_events PRIMARY KEY (id), CONSTRAINT fk_login_limit_events_login_limit_buckets FOREIGN KEY (bucket_id) REFERENCES login_limit_buckets(id) ON DELETE CASCADE,
      INDEX idx_login_limit_events_bucket_id_occurred_at (bucket_id,occurred_at), INDEX idx_login_limit_events_expires_at (expires_at)
    ) ENGINE=InnoDB`);
  }
  async down(_queryRunner: QueryRunner): Promise<void> { throw new Error('Destructive rollback requires separate researcher approval'); }
}
