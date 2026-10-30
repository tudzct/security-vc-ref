"""Apply only missing source-defined baseline objects after metadata validation; no data reset."""
import subprocess,json,re,hashlib
from pathlib import Path
base=Path('docs/03-audit/docker-deployment/remediations/20261028-uc04-prerequisites')
source=Path('finalsource/be/src/database/migrations/1793130800000-create-uc02.ts').read_text()
statements=json.loads('['+source.split('const statements = [',1)[1].split('\n];',1)[0]+']')
cmd=['docker','compose','--env-file','finalsource/.env','-f','finalsource/compose.yaml','exec','-T','database','sh','-c','exec env MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot --batch --raw --skip-column-names "$MYSQL_DATABASE"']
def query(sql):
 r=subprocess.run(cmd,input=sql,text=True,capture_output=True,check=True);return r.stdout.strip().splitlines()
rows=[json.loads(x) for x in query("SELECT JSON_OBJECT('table',TABLE_NAME,'column',COLUMN_NAME,'type',DATA_TYPE,'length',CHARACTER_MAXIMUM_LENGTH,'nullable',IS_NULLABLE,'precision',DATETIME_PRECISION,'collation',COLLATION_NAME) FROM information_schema.columns WHERE table_schema=DATABASE();")]
actual={(r['table'],r['column']):r for r in rows};tables=set()
for raw in re.findall(r'new EntitySchema<DbRow>\((\{.*?\})\);',Path('finalsource/be/src/modules/sessions/session.entities.ts').read_text(),re.S):
 entity=json.loads(raw);table=entity['tableName'];tables.add(table)
 if not any(k[0]==table for k in actual):raise RuntimeError('Required baseline table absent: '+table)
 expected=entity['columns'];assert sum(k[0]==table for k in actual)==len(expected),table
 for prop,col in expected.items():
  a=actual[(table,col['name'])];typ=col['type'];typ={'boolean':'tinyint','integer':'int'}.get(typ,typ)
  assert a['type']==typ,(table,prop,'type');assert (a['nullable']=='YES')==col.get('nullable',False),(table,prop,'null')
  if 'length'in col:assert int(a['length'])==int(col['length']),(table,prop,'length')
  if typ=='datetime':assert a['precision']==col.get('precision',0),(table,prop,'precision')
  if typ=='char':assert a['collation']=='ascii_bin',(table,prop,'identity collation')
# Every source-defined FK must already match the source before recording completion.
fks=[json.loads(x) for x in query("SELECT JSON_OBJECT('table',TABLE_NAME,'name',CONSTRAINT_NAME,'column',COLUMN_NAME,'parent',REFERENCED_TABLE_NAME,'parent_column',REFERENCED_COLUMN_NAME,'ordinal',ORDINAL_POSITION) FROM information_schema.key_column_usage WHERE table_schema=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY CONSTRAINT_NAME,ORDINAL_POSITION;")]
for sql in statements:
 m=re.match(r'ALTER TABLE `([^`]+)` ADD CONSTRAINT `([^`]+)` FOREIGN KEY \(([^)]+)\) REFERENCES `([^`]+)` \(([^)]+)\)',sql)
 if m:
  table,name,cols,parent,pcols=m.groups();observed=[r for r in fks if r['table']==table and r['name']==name]
  assert [r['column'] for r in observed]==re.findall(r'`([^`]+)`',cols),name
  assert [r['parent_column'] for r in observed]==re.findall(r'`([^`]+)`',pcols) and all(r['parent']==parent for r in observed),name
# Source-defined routine and two triggers only; never drop or replace existing objects.
applied=[]
for sql in statements:
 m=re.match(r'CREATE (PROCEDURE|TRIGGER) ([a-z_]+)',sql)
 if not m:continue
 kind,name=m.groups();collection,column=('routines','ROUTINE_NAME') if kind=='PROCEDURE' else ('triggers','TRIGGER_NAME');schema_col='ROUTINE_SCHEMA' if kind=='PROCEDURE' else 'TRIGGER_SCHEMA'
 exists=query(f"SELECT COUNT(*) FROM information_schema.{collection} WHERE {schema_col}=DATABASE() AND {column}='{name}';")
 if exists==['0']:query('DELIMITER //\n'+sql+'//\nDELIMITER ;\n');applied.append(name)
 else:
  # Existing objects arose from this exact migration attempt; verify their executable body.
  bodycol='ROUTINE_DEFINITION' if kind=='PROCEDURE' else 'ACTION_STATEMENT'
  body=query(f"SELECT REPLACE(REPLACE({bodycol},CHAR(10),''),CHAR(13),'') FROM information_schema.{collection} WHERE {schema_col}=DATABASE() AND {column}='{name}';")
  normalize=lambda x:re.sub(r'\s+','',x).lower()
  expected_body=sql[sql.index('BEGIN'):]
  assert body and normalize(''.join(body))==normalize(expected_body),name
name='CreateUc02SessionJoinAndState1793130800000'
assert query("SELECT COUNT(*) FROM information_schema.triggers WHERE TRIGGER_SCHEMA=DATABASE() AND TRIGGER_NAME IN ('participant_capacity_guard_insert','participant_capacity_guard_update');")==['2']
if query(f"SELECT COUNT(*) FROM migrations WHERE name='{name}';")==['0']:query(f"INSERT INTO migrations(timestamp,name) VALUES(1793130800000,'{name}');")
result={'status':'passed','source_sha256':hashlib.sha256(source.encode()).hexdigest(),'tables_column_mapping_validated':len(tables),'foreign_key_rows_validated':len(fks),'source_defined_objects_applied':applied,'migration_journal_recorded':True,'application_privileges_changed':False,'data_reset':False}
(base/'migration-administration.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
