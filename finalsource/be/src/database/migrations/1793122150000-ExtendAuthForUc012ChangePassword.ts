import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExtendAuthForUc012ChangePassword1793122150000 implements MigrationInterface {
  name = 'ExtendAuthForUc012ChangePassword1793122150000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE auth_rate_limit_subjects DROP CHECK chk_auth_rate_limit_subjects_scope');
    await queryRunner.query(`ALTER TABLE auth_rate_limit_subjects ADD CONSTRAINT chk_auth_rate_limit_subjects_scope CHECK (scope IN ('VERIFY_REGISTRATION','VERIFY_IP','REGISTER_EMAIL','REGISTER_IP','LOGIN_EMAIL','LOGIN_IP','RECOVERY_EMAIL','RECOVERY_REQUEST_IP','RECOVERY_TOKEN','RECOVERY_RESET_IP','PASSWORD_CHANGE_ACCOUNT','PASSWORD_CHANGE_IP'))`);
    await queryRunner.query('ALTER TABLE password_recovery_requests DROP CHECK chk_password_recovery_requests_invalidation_reason');
    await queryRunner.query(`ALTER TABLE password_recovery_requests ADD CONSTRAINT chk_password_recovery_requests_invalidation_reason CHECK (invalidation_reason IS NULL OR invalidation_reason IN ('SUPERSEDED','DELIVERY_FAILED','DELIVERY_UNCERTAIN','ACCOUNT_INELIGIBLE','PASSWORD_RESET','PASSWORD_CHANGE'))`);
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DELETE FROM auth_rate_limit_events WHERE scope IN ('PASSWORD_CHANGE_ACCOUNT','PASSWORD_CHANGE_IP')");
    await queryRunner.query("DELETE FROM auth_rate_limit_subjects WHERE scope IN ('PASSWORD_CHANGE_ACCOUNT','PASSWORD_CHANGE_IP')");
    await queryRunner.query("UPDATE password_recovery_requests SET invalidation_reason = NULL WHERE invalidation_reason = 'PASSWORD_CHANGE'");
    await queryRunner.query('ALTER TABLE password_recovery_requests DROP CHECK chk_password_recovery_requests_invalidation_reason');
    await queryRunner.query(`ALTER TABLE password_recovery_requests ADD CONSTRAINT chk_password_recovery_requests_invalidation_reason CHECK (invalidation_reason IS NULL OR invalidation_reason IN ('SUPERSEDED','DELIVERY_FAILED','DELIVERY_UNCERTAIN','ACCOUNT_INELIGIBLE','PASSWORD_RESET'))`);
    await queryRunner.query('ALTER TABLE auth_rate_limit_subjects DROP CHECK chk_auth_rate_limit_subjects_scope');
    await queryRunner.query(`ALTER TABLE auth_rate_limit_subjects ADD CONSTRAINT chk_auth_rate_limit_subjects_scope CHECK (scope IN ('VERIFY_REGISTRATION','VERIFY_IP','REGISTER_EMAIL','REGISTER_IP','LOGIN_EMAIL','LOGIN_IP','RECOVERY_EMAIL','RECOVERY_REQUEST_IP','RECOVERY_TOKEN','RECOVERY_RESET_IP'))`);
  }
}
