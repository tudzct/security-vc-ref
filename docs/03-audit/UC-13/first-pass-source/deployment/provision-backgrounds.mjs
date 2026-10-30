// Explicit trusted research provisioning, executed inside the backend container only.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('/app/package.json');
const mysql = require('mysql2/promise');
const catalog = JSON.parse(readFileSync('/ops/background-catalog.json', 'utf8'));
const connection = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USERNAME, password: process.env.DB_PASSWORD, database: process.env.DB_DATABASE, ssl: { ca: readFileSync('/run/tls/ca.crt'), rejectUnauthorized: true } });
try {
  await connection.beginTransaction();
  for (const entry of catalog) await connection.execute('INSERT INTO virtual_backgrounds (id,name,asset_reference,active,created_at) VALUES (?,?,?,TRUE,UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE name=VALUES(name),asset_reference=VALUES(asset_reference),active=TRUE', [entry.backgroundId,entry.name,entry.assetReference]);
  await connection.commit(); console.log(JSON.stringify({ catalogRowsProvisioned: catalog.length }));
} catch { await connection.rollback(); process.exitCode=1; console.error('Background provisioning failed'); }
finally { await connection.end(); }
