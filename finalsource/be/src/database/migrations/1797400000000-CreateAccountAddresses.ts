import { MigrationInterface, QueryRunner } from 'typeorm';
export class CreateAccountAddresses1797400000000 implements MigrationInterface {
  name='CreateAccountAddresses1797400000000';
  async up(q:QueryRunner):Promise<void>{await q.query(`CREATE TABLE account_addresses (
    id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    type VARCHAR(8) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    revision BIGINT UNSIGNED NOT NULL,
    first_name VARCHAR(100) CHARACTER SET utf8mb4 NOT NULL,
    last_name VARCHAR(100) CHARACTER SET utf8mb4 NOT NULL,
    company VARCHAR(100) CHARACTER SET utf8mb4 NULL DEFAULT NULL,
    address_line VARCHAR(200) CHARACTER SET utf8mb4 NOT NULL,
    country_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    region_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    city_code VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    postal_code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    email VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    phone VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    created_at DATETIME(3) NOT NULL, updated_at DATETIME(3) NOT NULL,
    CONSTRAINT pk_account_addresses PRIMARY KEY (id),
    CONSTRAINT uq_account_addresses_user_id_type UNIQUE(user_id,type),
    CONSTRAINT fk_account_addresses_user_id_users FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_account_addresses_type CHECK(type IN ('billing','shipping')),
    CONSTRAINT chk_account_addresses_revision CHECK(revision BETWEEN 1 AND 9007199254740991)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);}
  down():Promise<never>{return Promise.reject(new Error('Destructive rollback requires separate researcher approval'));}
}
