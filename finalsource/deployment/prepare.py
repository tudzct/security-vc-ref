"""Prepare ignored, restricted UC-03 deployment material. Never starts host application services."""
from pathlib import Path
import json,os,secrets,shutil,subprocess
root=Path(__file__).resolve().parents[2]
source=root/'docs/03-audit/docker-deployment/uc03.local'
target=Path(__file__).resolve().parent/'runtime.local'
os.umask(0o077);target.mkdir(mode=0o700,exist_ok=True)
subprocess.run(['git','check-ignore','--quiet',str(target/'provider-control.token')],cwd=root,check=True)
for name in ['ca.crt',*[s+e for s in ['frontend','backend','database','media-provider','provider-adapter'] for e in ['.key','.crt']]]:
 shutil.copyfile(source/name,target/name);os.chmod(target/name,0o600)
for name in ['backend-sign','adapter-sign']:
 if not(target/(name+'.key')).exists():subprocess.run(['openssl','genpkey','-algorithm','ED25519','-out',str(target/(name+'.key'))],check=True,capture_output=True)
 subprocess.run(['openssl','pkey','-in',str(target/(name+'.key')),'-pubout','-out',str(target/(name+'.pub'))],check=True,capture_output=True)
if not(target/'provider-control.token').exists():(target/'provider-control.token').write_text(secrets.token_urlsafe(48)+'\n')
cert=subprocess.check_output(['openssl','x509','-in',str(target/'backend.crt'),'-noout','-fingerprint','-sha256'],text=True).strip().split('=')[1].replace(':','')
(target/'public.env').write_text('MTX_AUTHHTTPFINGERPRINT='+cert+'\n')
print(json.dumps({'prepared':True,'ignored':True,'credentials_printed':False,'ca_private_key_copied':False}))
