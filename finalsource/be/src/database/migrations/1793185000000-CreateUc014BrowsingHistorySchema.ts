import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc014BrowsingHistorySchema1793185000000 implements MigrationInterface {
  name = 'CreateUc014BrowsingHistorySchema1793185000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE account_browsing_history_states (
      customer_id CHAR(36) NOT NULL,
      enabled BOOLEAN NOT NULL DEFAULT TRUE,
      revision INT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_account_browsing_history_states PRIMARY KEY (customer_id),
      CONSTRAINT chk_account_browsing_history_states_enabled CHECK (enabled IN (0,1)),
      CONSTRAINT fk_account_browsing_history_states_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE ON UPDATE NO ACTION
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE account_browsing_history_entries (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      customer_id CHAR(36) NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      view_date DATE NOT NULL,
      last_viewed_at DATETIME(3) NOT NULL,
      saved_name VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_ci NOT NULL,
      saved_image_url VARCHAR(512) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_account_browsing_history_entries PRIMARY KEY (id),
      CONSTRAINT uq_account_browsing_history_entries_customer_product_date UNIQUE (customer_id, product_id, view_date),
      CONSTRAINT chk_account_browsing_history_entries_saved_name CHECK (CHAR_LENGTH(TRIM(saved_name)) BETWEEN 1 AND 255),
      CONSTRAINT fk_account_browsing_history_entries_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE ON UPDATE NO ACTION,
      INDEX idx_account_browsing_history_entries_customer_last_id (customer_id, last_viewed_at DESC, id DESC),
      INDEX idx_account_browsing_history_entries_customer_date_last_id (customer_id, view_date, last_viewed_at, id)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE account_browsing_history_entries');
    await queryRunner.query('DROP TABLE account_browsing_history_states');
  }
}
