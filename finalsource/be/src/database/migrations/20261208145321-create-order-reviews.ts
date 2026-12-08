import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOrderReviews20261208145321 implements MigrationInterface {
  name = 'CreateOrderReviews20261208145321';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE order_reviews (
      id CHAR(36) NOT NULL,
      order_id CHAR(36) NOT NULL,
      rating TINYINT UNSIGNED NOT NULL,
      feedback VARCHAR(2000) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_order_reviews PRIMARY KEY (id),
      CONSTRAINT uq_order_reviews_order_id UNIQUE (order_id),
      CONSTRAINT fk_order_reviews_orders FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE RESTRICT,
      CONSTRAINT chk_order_reviews_rating CHECK (rating BETWEEN 1 AND 5)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE order_reviews');
  }
}
