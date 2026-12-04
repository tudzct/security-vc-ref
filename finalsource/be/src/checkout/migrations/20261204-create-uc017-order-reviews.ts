import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUc017OrderReviews1796369147517 implements MigrationInterface {
  name = 'CreateUc017OrderReviews1796369147517';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE order_reviews (
      id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      order_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      rating TINYINT UNSIGNED NOT NULL,
      feedback VARCHAR(2000) CHARACTER SET utf8mb4 NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_reviews PRIMARY KEY (id),
      CONSTRAINT uq_order_reviews_order_id UNIQUE (order_id),
      CONSTRAINT fk_order_reviews_checkout_orders FOREIGN KEY (order_id) REFERENCES checkout_orders(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
      CONSTRAINT chk_order_reviews_rating CHECK (rating BETWEEN 1 AND 5)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE order_reviews');
  }
}
