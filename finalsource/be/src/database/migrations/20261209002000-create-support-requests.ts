import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSupportRequests20261209002000 implements MigrationInterface {
  name = 'CreateSupportRequests20261209002000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE support_requests (
      id CHAR(36) NOT NULL,
      submission_id CHAR(36) NOT NULL,
      email VARCHAR(254) NOT NULL,
      subject VARCHAR(150) NOT NULL,
      message VARCHAR(2000) NULL,
      reference VARCHAR(64) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'RECEIVED',
      received_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_support_requests PRIMARY KEY (id),
      CONSTRAINT uq_support_requests_submission_id UNIQUE (submission_id),
      CONSTRAINT uq_support_requests_reference UNIQUE (reference),
      CONSTRAINT chk_support_requests_status CHECK (status IN ('RECEIVED'))
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE support_requests');
  }
}
