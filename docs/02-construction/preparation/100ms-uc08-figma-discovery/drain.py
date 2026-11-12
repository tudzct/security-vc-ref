import importlib.util,os,json,fcntl
from pathlib import Path
lock=open(Path(__file__).parent/'.drain.lock','w');fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
os.environ['FIGMA_CAPTURE_DATASET']='resource/figma-design-dataset/2026-10-29-100ms-uc08-001'
s=importlib.util.spec_from_file_location('ingest','docs/02-construction/preparation/100ms-uc08-figma-discovery/ingest_capture.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
for f in sorted(Path(__file__).parent.glob('incoming-*.json')):
 parts=f.stem.split('-')
 try:
  m.ingest(parts[1]+':'+parts[2],parts[3],f)
  if f.exists() and json.loads(f.read_text()).get('isError'): f.unlink()
 except Exception as e:
  print(json.dumps({'node_id':parts[1]+':'+parts[2],'kind':parts[3],'status':'download-pending','error':str(e)}),flush=True)
