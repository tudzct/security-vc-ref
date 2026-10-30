"""Read-only package metadata from local runtime images, without scanning or uploading source."""
from pathlib import Path
import subprocess,json,re,shutil,hashlib
from datetime import datetime
ROOT=Path(__file__).resolve().parents[1]
def run(args):return subprocess.check_output(args,text=True,timeout=60).strip()
file=Path('docs/03-audit/UC-13/runtime-components.json');out={};results=[]
for image,manager in [('security-vibe-coding-backend','dpkg'),('security-vibe-coding-provider-adapter','dpkg'),('security-vibe-coding-frontend','apk'),('mysql:8.4','rpm'),('bluenviron/mediamtx:1.21.3','go')]:
 meta=json.loads(run(['docker','image','inspect',image]))[0];entry={'image':image,'image_id':meta['Id'],'repo_digests':meta.get('RepoDigests',[]),'package_format':manager}
 content={key:meta[key] for key in ['Config','RootFS','Architecture','Os']};entry['runtime_content_sha256']='sha256:'+hashlib.sha256(json.dumps(content,sort_keys=True,separators=(',',':')).encode()).hexdigest()
 entry['image_id_semantics']='Observed BuildKit manifest identity at collection; freshness uses runtime_content_sha256 because provenance-only rebuilds can change manifest IDs.'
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
out['observed_at']=datetime.now().astimezone().isoformat();out['scope']='Current UC-13 shared runtime; exact installed components and stable runtime-content identities with observed manifest provenance.';out['image_identity_policy']='Compare canonical Config, RootFS, Architecture and Os SHA256 for current runtime content; image_id records the historical collection manifest and may change on provenance-only rebuild.';out['resolved_image_inventory']=results;out['inventory_method']='Exact local image metadata; dpkg-query/apk/rpm package lists and embedded Go module build info. No source upload, vulnerability scan or functional tests.';file.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({'images':len(results),'package_counts':{e['image']:len(e['packages'])for e in results},'npm_libraries':'Exact current libraries retained in source dependency inventories'}))
