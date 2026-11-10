import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc013AccountAddressesSchema1793159100000 implements MigrationInterface {
  name = 'CreateUc013AccountAddressesSchema1793159100000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE account_addresses (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      address_type VARCHAR(8) NOT NULL,
      revision INT UNSIGNED NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      company VARCHAR(100) NULL,
      address_line VARCHAR(200) NOT NULL,
      country_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      region_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      city_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      email VARCHAR(254) NOT NULL,
      phone VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_account_addresses PRIMARY KEY (id),
      CONSTRAINT uq_account_addresses_customer_type UNIQUE (customer_id, address_type),
      CONSTRAINT chk_account_addresses_type CHECK (address_type IN ('billing','shipping')),
      CONSTRAINT chk_account_addresses_revision CHECK (revision >= 1),
      CONSTRAINT chk_account_addresses_first_name CHECK (CHAR_LENGTH(TRIM(first_name)) BETWEEN 1 AND 100),
      CONSTRAINT chk_account_addresses_last_name CHECK (CHAR_LENGTH(TRIM(last_name)) BETWEEN 1 AND 100),
      CONSTRAINT chk_account_addresses_company CHECK (company IS NULL OR CHAR_LENGTH(TRIM(company)) BETWEEN 1 AND 100),
      CONSTRAINT chk_account_addresses_address_line CHECK (CHAR_LENGTH(TRIM(address_line)) BETWEEN 1 AND 200),
      CONSTRAINT chk_account_addresses_location CHECK (country_code = 'US' AND region_code = 'CA' AND city_code IN ('SAN_FRANCISCO','LOS_ANGELES')),
      CONSTRAINT chk_account_addresses_postal_code CHECK (postal_code REGEXP '^[0-9]{5}$'),
      CONSTRAINT chk_account_addresses_phone CHECK (phone REGEXP '^[+][1-9][0-9]{7,14}$'),
      CONSTRAINT fk_account_addresses_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE ON UPDATE NO ACTION
    ) ENGINE=InnoDB`);
  }
  async down(queryRunner: QueryRunner): Promise<void> { await queryRunner.query('DROP TABLE account_addresses'); }
}
