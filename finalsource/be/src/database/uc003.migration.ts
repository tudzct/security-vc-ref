import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc003PasswordRecoveryRequests1790140800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE password_recovery_requests (id varchar(36) NOT NULL, customer_id varchar(36) NOT NULL, code_hash binary(32) NOT NULL, state varchar(16) NOT NULL DEFAULT 'PENDING', issued_at datetime(3) NOT NULL, expires_at datetime(3) NOT NULL, consumed_at datetime(3) NULL, invalidated_at datetime(3) NULL, invalidation_reason varchar(32) NULL, cleanup_eligible_at datetime(3) NOT NULL, created_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), CONSTRAINT pk_password_recovery_requests PRIMARY KEY (id), CONSTRAINT uq_password_recovery_requests_customer_id UNIQUE (customer_id), CONSTRAINT uq_password_recovery_requests_code_hash UNIQUE (code_hash), INDEX idx_password_recovery_requests_expires_at (expires_at), INDEX idx_password_recovery_requests_cleanup_eligible_at (cleanup_eligible_at), CONSTRAINT chk_password_recovery_requests_state CHECK (state IN ('PENDING','CONSUMED','INVALIDATED')), CONSTRAINT fk_password_recovery_requests_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE) ENGINE=InnoDB`);
  }
  async down(queryRunner: QueryRunner): Promise<void> { await queryRunner.query('DROP TABLE password_recovery_requests'); }
}
