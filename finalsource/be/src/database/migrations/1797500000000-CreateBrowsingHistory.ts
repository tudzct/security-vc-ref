import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBrowsingHistory1797500000000 implements MigrationInterface {
  name = 'CreateBrowsingHistory1797500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browsing_history_states (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      enabled TINYINT UNSIGNED NOT NULL DEFAULT 1,
      revision BIGINT UNSIGNED NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_browsing_history_states PRIMARY KEY (id),
      CONSTRAINT uq_browsing_history_states_user_id UNIQUE (user_id),
      CONSTRAINT fk_browsing_history_states_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT chk_browsing_history_states_enabled CHECK (enabled IN (0, 1)),
      CONSTRAINT chk_browsing_history_states_revision CHECK (revision <= 9007199254740991)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`);
    await queryRunner.query(`CREATE TABLE browsing_history_entries (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      product_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      view_date DATE NOT NULL, last_viewed_at DATETIME(3) NOT NULL,
      saved_name VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
      saved_image_url VARCHAR(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL DEFAULT NULL,
      created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
      CONSTRAINT pk_browsing_history_entries PRIMARY KEY (id),
      CONSTRAINT uq_browsing_history_entries_user_id_product_id_view_date UNIQUE (user_id, product_id, view_date),
      CONSTRAINT fk_browsing_history_entries_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      INDEX idx_browsing_history_entries_user_last_viewed_id (user_id, last_viewed_at, id),
      INDEX idx_browsing_history_entries_view_date_user_id (view_date, user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`);
  }

  down(): Promise<void> {
    return Promise.reject(new Error('Browsing history rollback requires separate approval to delete account data.'));
  }
}
