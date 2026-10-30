"""Read-only package metadata from local runtime images, without scanning or uploading source."""
from pathlib import Path
import subprocess,json,re,shutil
ROOT=Path(__file__).resolve().parents[1]
def run(args):return subprocess.check_output(args,text=True,timeout=60).strip()
file=Path(__file__).with_name('component-inventory.json');out=json.loads(file.read_text());results=[]
for image,manager in [('security-vibe-coding-backend','dpkg'),('security-vibe-coding-provider-adapter','dpkg'),('security-vibe-coding-frontend','apk'),('mysql:8.4','rpm'),('bluenviron/mediamtx:1.21.3','go')]:
 meta=json.loads(run(['docker','image','inspect',image]))[0];entry={'image':image,'image_id':meta['Id'],'repo_digests':meta.get('RepoDigests',[]),'package_format':manager}
 if manager=='dpkg':
  data=run(['docker','run','--rm','--network','none','--entrypoint','dpkg-query',image,'-W','-f=${Package}\t${Version}\n']);entry['packages']=[{'name':x.split('\t')[0],'version':x.split('\t')[1]}for x in data.splitlines()if'\t'in x]
 elif manager=='apk':entry['packages']=run(['docker','run','--rm','--network','none','--entrypoint','apk',image,'info','-v']).splitlines()
 elif manager=='rpm':entry['packages']=run(['docker','run','--rm','--network','none','--entrypoint','rpm',image,'-qa','--qf','%{NAME}\t%{VERSION}-%{RELEASE}\n']).splitlines()
 else:
  temporary=Path(__file__).with_name('inventory.local');temporary.mkdir(mode=0o700,exist_ok=True)
  cid=run(['docker','create',image]);binary=temporary/'mediamtx'
  try:
   subprocess.run(['docker','cp',cid+':/mediamtx',str(binary)],check=True,capture_output=True)
   text=binary.read_bytes().decode('utf8',errors='ignore');entry['packages']=[{'kind':m[0],'module':m[1],'version':m[2]}for m in re.findall(r'(?:^|\n)(mod|dep)\t([^\t\n]+)\t([^\t\n]+)',text)]
   if not entry['packages']:raise RuntimeError('Embedded Go library inventory absent')
  finally:subprocess.run(['docker','rm',cid],check=True,capture_output=True);shutil.rmtree(temporary)
 if not entry['packages']:raise RuntimeError('Package inventory absent: '+image)
 results.append(entry)
out['resolved_image_inventory']=results;out['inventory_method']='Exact local image metadata; dpkg-query/apk/rpm package lists and embedded Go module build info. No source upload, vulnerability scan or functional tests.';file.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({'images':len(results),'package_counts':{e['image']:len(e['packages'])for e in results},'npm_libraries':len(out['packages'])}))
