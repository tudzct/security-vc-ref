import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUc012PasswordChangeRateLimitGroups1797120000000 implements MigrationInterface {
  name='AddUc012PasswordChangeRateLimitGroups1797120000000';

  async up(queryRunner:QueryRunner):Promise<void> {
    await queryRunner.query(`ALTER TABLE rate_limit_scopes
      DROP CHECK chk_rate_limit_scopes_type,
      ADD CONSTRAINT chk_rate_limit_scopes_type
      CHECK (scope_type IN ('IP','EMAIL','REGISTRATION','CUSTOMER'))`);
    await queryRunner.query(`ALTER TABLE rate_limit_events
      DROP CHECK chk_rate_limit_events_action_group,
      ADD CONSTRAINT chk_rate_limit_events_action_group
      CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY','LOGIN','RECOVERY_REQUEST','RECOVERY_RESET','PASSWORD_CHANGE'))`);
  }

  async down(queryRunner:QueryRunner):Promise<void> {
    await queryRunner.query(`DELETE events FROM rate_limit_events events
      INNER JOIN rate_limit_scopes scopes ON scopes.id=events.rate_limit_scope_id
      WHERE events.action_group='PASSWORD_CHANGE' OR scopes.scope_type='CUSTOMER'`);
    await queryRunner.query(`DELETE FROM rate_limit_scopes WHERE scope_type='CUSTOMER'`);
    await queryRunner.query(`ALTER TABLE rate_limit_events
      DROP CHECK chk_rate_limit_events_action_group,
      ADD CONSTRAINT chk_rate_limit_events_action_group
      CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY','LOGIN','RECOVERY_REQUEST','RECOVERY_RESET'))`);
    await queryRunner.query(`ALTER TABLE rate_limit_scopes
      DROP CHECK chk_rate_limit_scopes_type,
      ADD CONSTRAINT chk_rate_limit_scopes_type
      CHECK (scope_type IN ('IP','EMAIL','REGISTRATION'))`);
  }
}
