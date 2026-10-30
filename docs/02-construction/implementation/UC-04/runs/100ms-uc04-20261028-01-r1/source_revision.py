from pathlib import Path
import hashlib,json
ROOT=Path('finalsource')
def snapshot():
 rows=[]
 for p in sorted(ROOT.rglob('*')):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(ROOT)
  if any(x in {'node_modules','dist','.git','runtime.local','__pycache__'} for x in rel.parts) or p.name in {'.env','.DS_Store'}:continue
  if p.suffix in {'.tsbuildinfo','.pyc'}:continue
  rows.append({'path':str(rel),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
 rev='sha256:'+hashlib.sha256(''.join(x['sha256']+'  '+x['path']+'\n' for x in rows).encode()).hexdigest()
 return {'source_revision':rev,'files':rows,'policy':'All finalsource files except secrets/runtime.local, node_modules, dist, caches and symlinks; includes generated source/assets/lockfiles/configuration.'}
if __name__=='__main__':print(json.dumps(snapshot()))
