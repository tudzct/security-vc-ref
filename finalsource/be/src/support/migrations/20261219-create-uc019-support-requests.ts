import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc019SupportRequests1797638400000 implements MigrationInterface {
  name = 'CreateUc019SupportRequests1797638400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE support_requests (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, submission_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL, subject VARCHAR(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL, message VARCHAR(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL, reference VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, status VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'RECEIVED', created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), PRIMARY KEY (id), UNIQUE KEY uq_support_requests_submission_id (submission_id), UNIQUE KEY uq_support_requests_reference (reference), KEY idx_support_requests_created_at (created_at), CONSTRAINT chk_support_requests_status CHECK (status = 'RECEIVED')) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await queryRunner.query(`ALTER TABLE rate_limit_events DROP CHECK chk_rate_limit_events_action_group, ADD CONSTRAINT chk_rate_limit_events_action_group CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY','LOGIN','RECOVERY_REQUEST','RECOVERY_RESET','PASSWORD_CHANGE','SUPPORT_REQUEST'))`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM rate_limit_events WHERE action_group = 'SUPPORT_REQUEST'`);
    await queryRunner.query(`ALTER TABLE rate_limit_events DROP CHECK chk_rate_limit_events_action_group, ADD CONSTRAINT chk_rate_limit_events_action_group CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY','LOGIN','RECOVERY_REQUEST','RECOVERY_RESET','PASSWORD_CHANGE'))`);
    await queryRunner.query('DROP TABLE support_requests');
  }
}
