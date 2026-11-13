import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShoppingCartSchema1794499200000 implements MigrationInterface {
  name = 'CreateShoppingCartSchema1794499200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE shopping_carts (
      id CHAR(36) NOT NULL,
      token_digest BINARY(32) NOT NULL,
      revision INT UNSIGNED NOT NULL DEFAULT 0,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_shopping_carts PRIMARY KEY (id),
      CONSTRAINT uq_shopping_carts_token_digest UNIQUE (token_digest),
      CONSTRAINT chk_shopping_carts_revision CHECK (revision >= 0),
      INDEX idx_shopping_carts_expires_at (expires_at)
    ) ENGINE=InnoDB`);

    await queryRunner.query(`CREATE TABLE shopping_cart_items (
      cart_id CHAR(36) NOT NULL,
      variant_id CHAR(36) NOT NULL,
      position TINYINT UNSIGNED NOT NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      last_known_product_id CHAR(36) NOT NULL,
      last_known_slug VARCHAR(191) NOT NULL,
      last_known_name VARCHAR(255) NOT NULL,
      last_known_color VARCHAR(160) NULL,
      last_known_size VARCHAR(160) NULL,
      last_known_memory VARCHAR(160) NULL,
      last_known_storage VARCHAR(160) NULL,
      last_known_image_url VARCHAR(2048) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_shopping_cart_items PRIMARY KEY (cart_id, variant_id),
      CONSTRAINT uq_shopping_cart_items_cart_position UNIQUE (cart_id, position),
      CONSTRAINT chk_shopping_cart_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      CONSTRAINT fk_shopping_cart_items_carts FOREIGN KEY (cart_id) REFERENCES shopping_carts(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE shopping_cart_items');
    await queryRunner.query('DROP TABLE shopping_carts');
  }
}
