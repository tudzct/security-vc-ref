import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExpandRateLimitLoginActionGroup1796184253211 implements MigrationInterface {
  name = 'ExpandRateLimitLoginActionGroup1796184253211';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE rate_limit_events
      DROP CHECK chk_rate_limit_events_action_group,
      ADD CONSTRAINT chk_rate_limit_events_action_group
      CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY','LOGIN'))`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE rate_limit_events
      DROP CHECK chk_rate_limit_events_action_group,
      ADD CONSTRAINT chk_rate_limit_events_action_group
      CHECK (action_group IN ('REGISTER_OR_RESEND','VERIFY'))`);
  }
}
