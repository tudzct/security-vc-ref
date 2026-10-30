import json,hashlib,subprocess
from pathlib import Path
UC='UC-10';RUN='100ms-uc10-20261029-01-r1';I=Path('docs/02-construction/implementation')/UC;D=I/'runs'/RUN
sha=lambda p:'sha256:'+hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,v):
 Path(p).parent.mkdir(parents=True,exist_ok=True);Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def source():
 paths=subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','--','finalsource'],text=True).splitlines();files={p:sha(p) for p in sorted(set(paths)) if Path(p).is_file()};h=hashlib.sha256();h.update(''.join(p+'\0'+v+'\n' for p,v in files.items()).encode());return {'source_revision':'sha256:'+h.hexdigest(),'files':files,'method':'SHA256 of sorted nonignored git-listed finalsource file paths NUL sha256 newline; ignores secret runtime/build storage'}
def stamp(event,phase='initial_generation',revision=None):
 s=revision or source()['source_revision'];return json.loads(subprocess.check_output(['python3','.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py','--uc-id',UC,'--run-id',RUN,'--phase',phase,'--event',event,'--source-revision',s],text=True))
if __name__=='__main__':print(json.dumps(source()))
