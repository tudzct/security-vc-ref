import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBrowserCartsAndItems20261206215700 implements MigrationInterface {
  name = 'CreateBrowserCartsAndItems20261206215700';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE browser_carts (
      id CHAR(36) NOT NULL,
      context_token_hash CHAR(64) NOT NULL,
      revision INT UNSIGNED NOT NULL DEFAULT 0,
      expires_at DATETIME(3) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_carts PRIMARY KEY (id),
      CONSTRAINT uq_browser_carts_context_token_hash UNIQUE (context_token_hash),
      CONSTRAINT chk_browser_carts_revision CHECK (revision >= 0),
      INDEX idx_browser_carts_expires_at (expires_at)
    ) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE browser_cart_items (
      cart_id CHAR(36) NOT NULL,
      variant_id CHAR(36) NOT NULL,
      product_id CHAR(36) NOT NULL,
      slug VARCHAR(160) NOT NULL,
      name VARCHAR(255) NOT NULL,
      options JSON NOT NULL,
      image_url VARCHAR(2048) NULL,
      quantity TINYINT UNSIGNED NOT NULL,
      position INT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      CONSTRAINT pk_browser_cart_items PRIMARY KEY (cart_id, variant_id),
      CONSTRAINT fk_browser_cart_items_browser_carts FOREIGN KEY (cart_id) REFERENCES browser_carts(id) ON DELETE CASCADE,
      CONSTRAINT chk_browser_cart_items_quantity CHECK (quantity BETWEEN 1 AND 99),
      INDEX idx_browser_cart_items_cart_position (cart_id, position)
    ) ENGINE=InnoDB`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE browser_cart_items');
    await queryRunner.query('DROP TABLE browser_carts');
  }
}
