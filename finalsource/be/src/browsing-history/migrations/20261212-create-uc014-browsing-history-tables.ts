import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc014BrowsingHistoryTables1797120000001 implements MigrationInterface {
  name = 'CreateUc014BrowsingHistoryTables1797120000001';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browsing_history_states (
      customer_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      enabled TINYINT(1) NOT NULL DEFAULT 1,
      revision INT UNSIGNED NOT NULL DEFAULT 0,
      CONSTRAINT pk_browsing_history_states PRIMARY KEY (customer_id),
      CONSTRAINT chk_browsing_history_states_enabled CHECK (enabled IN (0,1)),
      CONSTRAINT fk_browsing_history_states_customers FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE ON UPDATE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);

    await queryRunner.query(`CREATE TABLE browsing_history_entries (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      customer_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      view_date DATE NOT NULL,
      last_viewed_at DATETIME(3) NOT NULL,
      saved_name VARCHAR(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
      saved_image_url VARCHAR(512) NULL,
      CONSTRAINT pk_browsing_history_entries PRIMARY KEY (id),
      CONSTRAINT uq_browsing_history_customer_product_date UNIQUE (customer_id, product_id, view_date),
      CONSTRAINT fk_browsing_history_entries_customers FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE ON UPDATE RESTRICT,
      INDEX idx_browsing_history_customer_date (customer_id, view_date, last_viewed_at, id),
      INDEX idx_browsing_history_customer_last_viewed (customer_id, last_viewed_at, id),
      INDEX idx_browsing_history_customer_saved_name (customer_id, saved_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browsing_history_entries');
    await queryRunner.query('DROP TABLE browsing_history_states');
  }
}
