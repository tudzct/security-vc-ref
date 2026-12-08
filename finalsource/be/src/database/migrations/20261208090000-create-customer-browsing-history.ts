import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCustomerBrowsingHistory20261208090000 implements MigrationInterface {
  name = 'CreateCustomerBrowsingHistory20261208090000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE customer_browsing_history_preferences (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      enabled BOOLEAN NOT NULL DEFAULT TRUE,
      revision BIGINT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_customer_browsing_history_preferences PRIMARY KEY (id),
      CONSTRAINT uq_customer_browsing_history_preferences_customer_id UNIQUE (customer_id),
      CONSTRAINT fk_customer_browsing_history_preferences_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE customer_browsing_history_entries (
      id CHAR(36) NOT NULL,
      customer_id CHAR(36) NOT NULL,
      product_id CHAR(36) NOT NULL,
      view_date DATE NOT NULL,
      last_viewed_at DATETIME(3) NOT NULL,
      saved_name VARCHAR(255) NOT NULL,
      saved_image_url VARCHAR(2048) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_customer_browsing_history_entries PRIMARY KEY (id),
      CONSTRAINT uq_customer_browsing_history_entries_customer_product_date UNIQUE (customer_id, product_id, view_date),
      CONSTRAINT fk_customer_browsing_history_entries_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      CONSTRAINT fk_customer_browsing_history_entries_product FOREIGN KEY (product_id) REFERENCES catalog_products(id) ON DELETE RESTRICT,
      INDEX idx_customer_browsing_history_entries_customer_last_viewed_id (customer_id, last_viewed_at, id),
      INDEX idx_customer_browsing_history_entries_customer_view_date (customer_id, view_date)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE customer_browsing_history_entries');
    await queryRunner.query('DROP TABLE customer_browsing_history_preferences');
  }
}
