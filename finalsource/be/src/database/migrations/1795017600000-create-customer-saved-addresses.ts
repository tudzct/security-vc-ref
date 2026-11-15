import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCustomerSavedAddresses1795017600000 implements MigrationInterface {
  name = 'CreateCustomerSavedAddresses1795017600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customer_saved_addresses (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      address_type VARCHAR(8) NOT NULL,
      revision INT UNSIGNED NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      company VARCHAR(100) NULL,
      address_line VARCHAR(200) NOT NULL,
      country_code VARCHAR(40) NOT NULL,
      region_code VARCHAR(40) NOT NULL,
      city_code VARCHAR(40) NOT NULL,
      postal_code CHAR(5) NOT NULL,
      email VARCHAR(254) NOT NULL,
      phone VARCHAR(16) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_customer_saved_addresses PRIMARY KEY (id),
      CONSTRAINT uq_customer_saved_addresses_customer_type UNIQUE (customer_id, address_type),
      CONSTRAINT chk_customer_saved_addresses_type CHECK (address_type IN ('billing', 'shipping')),
      CONSTRAINT chk_customer_saved_addresses_revision CHECK (revision >= 1),
      CONSTRAINT fk_customer_saved_addresses_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE customer_saved_addresses');
  }
}
