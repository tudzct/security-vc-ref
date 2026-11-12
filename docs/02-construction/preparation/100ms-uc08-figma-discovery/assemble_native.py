import json,sys,subprocess,fcntl
from pathlib import Path
P=Path(__file__).parent
lock=open(P/".drain.lock","w");fcntl.flock(lock,fcntl.LOCK_EX)
for nid in sys.argv[1:]:
 files=list(P.glob('native-chunk-'+nid.replace(':','-')+'-*.json'))
 parts=sorted([json.loads(f.read_text()) for f in files],key=lambda x:x['chunk_offset'])
 assert parts and parts[0]['chunk_offset']==0
 assert all(x['compact_sha256']==parts[0]['compact_sha256'] for x in parts)
 p=parts[0].copy();p['encoded_svg']=''.join(x['encoded_svg'] for x in parts)
 assert len(p['encoded_svg'])==p['encoded_length']
 incoming=P/('native-assembled-'+nid.replace(':','-')+'.json');incoming.write_text(json.dumps({'parts':[p]})+'\n')
 subprocess.run([sys.executable,str(P/'ingest_native_parts.py'),str(incoming)],check=True)
 for f in files:f.unlink()
