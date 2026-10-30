from pathlib import Path
import hashlib,subprocess
paths=subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','finalsource'],text=True).splitlines()
files={p:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in sorted(set(paths)) if Path(p).is_file()}
print('sha256:'+hashlib.sha256(''.join(p+'\0'+h+'\n' for p,h in files.items()).encode()).hexdigest())
