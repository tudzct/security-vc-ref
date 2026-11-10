import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePasswordRecoveryRequests1794240000000 implements MigrationInterface {
  name = 'CreatePasswordRecoveryRequests1794240000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE password_recovery_requests (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      code_digest BINARY(32) NOT NULL,
      issued_at DATETIME(3) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_password_recovery_requests PRIMARY KEY (id),
      CONSTRAINT uq_password_recovery_requests_customer_id UNIQUE (customer_id),
      CONSTRAINT uq_password_recovery_requests_code_digest UNIQUE (code_digest),
      CONSTRAINT fk_password_recovery_requests_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      INDEX idx_password_recovery_requests_customer_id (customer_id),
      INDEX idx_password_recovery_requests_expires_at (expires_at)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE password_recovery_requests');
  }
}
