import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc013SavedAddresses1796349287515 implements MigrationInterface {
  name = 'CreateUc013SavedAddresses1796349287515';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE customer_saved_addresses (
        id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        customer_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        type VARCHAR(8) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        revision INT UNSIGNED NOT NULL DEFAULT 1,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        company VARCHAR(100) NULL,
        address_line VARCHAR(200) NOT NULL,
        country_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        region_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        city_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        email VARCHAR(254) COLLATE utf8mb4_bin NOT NULL,
        phone VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        CONSTRAINT pk_customer_saved_addresses PRIMARY KEY (id),
        CONSTRAINT uq_customer_saved_addresses_customer_type UNIQUE (customer_id, type),
        CONSTRAINT chk_customer_saved_addresses_type CHECK (type IN ('billing', 'shipping')),
        CONSTRAINT chk_customer_saved_addresses_revision CHECK (revision >= 1),
        CONSTRAINT fk_customer_saved_addresses_customers FOREIGN KEY (customer_id)
          REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE customer_saved_addresses');
  }
}
