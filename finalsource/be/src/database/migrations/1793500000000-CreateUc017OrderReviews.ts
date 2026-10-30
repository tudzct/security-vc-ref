import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc017OrderReviews1793500000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("CREATE TABLE order_reviews (id char(36) NOT NULL, order_id char(36) NOT NULL, rating tinyint UNSIGNED NOT NULL, feedback varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL, created_at datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), CONSTRAINT pk_order_reviews PRIMARY KEY (id), CONSTRAINT uq_order_reviews_order_id UNIQUE (order_id), CONSTRAINT chk_order_reviews_rating CHECK (rating BETWEEN 1 AND 5), CONSTRAINT chk_order_reviews_feedback CHECK (CHAR_LENGTH(feedback) BETWEEN 1 AND 2000 AND feedback = TRIM(feedback)), CONSTRAINT fk_order_reviews_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE RESTRICT ON UPDATE NO ACTION) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci");
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const rows: unknown = await queryRunner.query('SELECT COUNT(*) AS count FROM order_reviews');
    if (readCount(rows) !== 0) throw new Error('Refusing to remove UC-017 order reviews while persisted reviews exist.');
    await queryRunner.query('DROP TABLE order_reviews');
  }
}

function readCount(value: unknown): number {
  if (!Array.isArray(value) || value.length !== 1) throw new Error('Unable to verify UC-017 review rows for rollback.');
  const row: unknown = value[0];
  if (typeof row !== 'object' || row === null || !('count' in row)) throw new Error('Unable to verify UC-017 review rows for rollback.');
  const count = Number(row.count);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Unable to verify UC-017 review rows for rollback.');
  return count;
}
