import json,hashlib,pathlib,subprocess
UC='UC-17';RUN='100ms-uc17-20261031-01-r1';I=pathlib.Path('docs/02-construction/implementation')/UC;D=I/'runs'/RUN;C=pathlib.Path('docs/05-experiments/configurations/100ms-uc17-20261031-01.json')
def write(p,v):
 p=pathlib.Path(p);p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def sha(p):return 'sha256:'+hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
def source():
 files={p:sha(p) for p in sorted(set(subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','--','finalsource'],text=True).splitlines())) if pathlib.Path(p).is_file()}
 return {'source_revision':'sha256:'+hashlib.sha256(''.join(p+'\0'+v+'\n' for p,v in files.items()).encode()).hexdigest(),'files':files}
def stamp(event,phase,revision):return json.loads(subprocess.check_output(['python3','.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py','--uc-id',UC,'--run-id',RUN,'--phase',phase,'--event',event,'--source-revision',revision],text=True))
