from pathlib import Path
import hashlib,json
root=Path("finalsource")
files={}
for p in sorted(root.rglob("*")):
 if not p.is_file() or any(x in p.parts for x in ("node_modules","dist",".git")) or p.name==".env" or p.suffix==".tsbuildinfo": continue
 files[str(p.relative_to(root))]=hashlib.sha256(p.read_bytes()).hexdigest()
raw=json.dumps(files,sort_keys=True,separators=(",",":")).encode()
print(json.dumps({"source_revision":"sha256:"+hashlib.sha256(raw).hexdigest(),"files":files}))
