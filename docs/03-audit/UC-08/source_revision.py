"""Hash tracked/non-ignored product source; exclude ignored runtime/secret/build files."""
import hashlib,json,subprocess,sys
from pathlib import Path
paths=sorted(set(x for x in subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','finalsource'],text=True).splitlines() if Path(x).is_file()))
files={p:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in paths};h=hashlib.sha256()
for p,v in files.items():h.update((p+'\0'+v+'\n').encode())
r={'source_revision':'sha256:'+h.hexdigest(),'method':'sha256 of sorted repository-relative source path NUL file SHA-256 newline; git tracked and non-ignored finalsource files','files':files}
if len(sys.argv)>1:Path(sys.argv[1]).write_text(json.dumps(r,indent=2)+'\n')
print(r['source_revision'])
