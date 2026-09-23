import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc002CustomerSessions1790082000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customer_sessions (id varchar(36) NOT NULL, customer_id varchar(36) NOT NULL, token_hash binary(32) NOT NULL, expires_at datetime(3) NOT NULL, created_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), CONSTRAINT pk_customer_sessions PRIMARY KEY (id), CONSTRAINT uq_customer_sessions_customer_id UNIQUE (customer_id), CONSTRAINT uq_customer_sessions_token_hash UNIQUE (token_hash), INDEX idx_customer_sessions_expires_at (expires_at), CONSTRAINT fk_customer_sessions_customers FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE customer_sessions');
  }
}
