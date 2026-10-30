// Read-only schema/runtime gate; no credential or application payload is printed.
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const require=createRequire('/app/package.json'), mysql=require('mysql2/promise');
const db=await mysql.createConnection({host:'database',user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,ssl:{ca:readFileSync('/run/tls/ca.crt'),rejectUnauthorized:true}});
const [columns]=await db.execute("SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='departures' ORDER BY ORDINAL_POSITION");
const [foreignKeys]=await db.execute("SELECT CONSTRAINT_NAME, UPDATE_RULE, DELETE_RULE FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='departures'");
const [migrations]=await db.execute("SELECT name FROM migrations WHERE name='CreateUc17Departures1793384400000'");
await db.end();console.log(JSON.stringify({columns,foreignKeys,migration_present:migrations.length===1,status:columns.length===5&&foreignKeys.length===2&&migrations.length===1?'pass':'incomplete'}));
