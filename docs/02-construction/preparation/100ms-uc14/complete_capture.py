"""Sequential, resumable official-Figma capture ingestion; never modifies product source."""
import base64, hashlib, json, os, re, subprocess, sys, time
import xml.etree.ElementTree as ET
import requests
from types import SimpleNamespace
http_session=requests.Session()
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
P=Path('docs/02-construction/preparation/100ms-uc14')
D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc14-001')
Q=P/'capture-queue';Q.mkdir(exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
now=lambda:datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
def write(p,v):
 p=Path(p);tmp=p.with_suffix(p.suffix+'.tmp');tmp.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n');tmp.replace(p)
def unwrap(r):
 if r.get('isError'):raise ValueError('Figma tool error: '+' '.join(x.get('text','') for x in r.get('content',[]))[:300])
 return json.loads(next(x['text'] for x in r['content'] if x['type']=='text'))
def native_decode(part):
 wire=base64.b64decode(part['encoded_svg'],validate=True);assert len(wire)%2==0
 codes=[wire[i]|wire[i+1]<<8 for i in range(0,len(wire),2)];dictionary=[bytes([j]) for j in range(256)];word=dictionary[codes[0]];decoded=bytearray(word)
 for code in codes[1:]:
  entry=dictionary[code] if code<len(dictionary) else word+word[:1] if code==len(dictionary) else None
  assert entry is not None;decoded.extend(entry)
  if len(dictionary)<65535:dictionary.append(word+entry[:1])
  word=entry
 assert sha(decoded)==part['compact_sha256'];return decoded.decode('utf8')
cache_path=P/'asset-download-cache.json'
cache=json.loads(cache_path.read_text()) if cache_path.exists() else {}
def download(url):
 key=sha(url.encode())
 if key in cache:
  a=cache[key]
  if (D/a['local_path']).is_file() and sha((D/a['local_path']).read_bytes())==a['sha256']:return a
 failure=None
 for attempt in range(3):
  try:
   response=http_session.get(url,timeout=(15,90));response.raise_for_status();r=SimpleNamespace(returncode=0,stdout=response.content,stderr=b'')
  except requests.RequestException as error:
   detail=re.sub(r'https://[^\s]+','[asset-url]',str(error));r=SimpleNamespace(returncode=1,stdout=b'',stderr=detail.encode())
  b=r.stdout
  if not r.returncode and b:
   if b.startswith(b'\x89PNG'):ext='png'
   elif b.startswith(b'\xff\xd8'):ext='jpeg'
   elif b'<svg' in b[:400]:ext='svg'
   elif b.startswith(b'RIFF') and b'WEBP' in b[:16]:ext='webp'
   elif b.startswith(b'GIF8'):ext='gif'
   else:failure={'exit_code':0,'error':'Unexpected media response','bytes':len(b)};continue
   h=sha(b);path='assets/'+h+'.'+ext;(D/path).write_bytes(b)
   a={'source_identifier':'figma-asset:'+url.rsplit('/',1)[1],'source_url_sha256':key,'local_path':path,'sha256':h,'bytes':len(b),'mime_type':'image/svg+xml' if ext=='svg' else 'image/'+ext};cache[key]=a;write(cache_path,cache);return a
  failure={'exit_code':r.returncode,'error':r.stderr.decode(errors='replace')[:250],'bytes':len(b)}
  time.sleep(2*(attempt+1))
 raise RuntimeError(json.dumps({'asset_sha256':key,'failure':failure}))
def ingest(file):
 packet=json.loads(file.read_text());nid=packet['node_id'];c=packet['context'];a=unwrap(packet['assets']);part=packet['native'];assert not c.get('isError')
 blocks=[x['text'] for x in c['content'] if x['type']=='text'];context='\n\n'.join(blocks)
 pattern=r'https://www\.figma\.com/api/mcp/asset/[A-Za-z0-9_.-]+'
 inventory_path=P/('image-inventory-'+nid.replace(':','-')+'.json')
 inventory=json.loads(inventory_path.read_text()) if inventory_path.exists() else None
 urls=set(re.findall(pattern,blocks[0]));urls.update(x['url'] for x in [a['export']]+([] if inventory else a['rawImages'])+a['svgAssets'])
 if inventory:
  assert inventory['complete'] and inventory['includes_hidden_nodes']
  for entry in inventory['images']+inventory['slots']:
   files=list((D/'assets').glob(entry['sha256']+'.*'))
   if not files:files=list(Path('resource/figma-design-dataset').glob('*/assets/'+entry['sha256']+'.*'))
   assert files and sha(files[0].read_bytes())==entry['sha256'],('Missing inventory image bytes',nid,entry['sha256'])
   target=D/'assets'/files[0].name
   if not target.exists():target.write_bytes(files[0].read_bytes())
   entry['local_path']=str(target.relative_to(D))
  for entry in inventory['slots']:
   match=[u for u in urls if sha(u.encode())==entry['source_url_sha256']]
   for url in match:cache[sha(url.encode())]=dict(entry,source_identifier='figma-asset:'+url.rsplit('/',1)[1])
  write(cache_path,cache)
 assets={}
 for url in sorted(urls):assets[url]=download(url)
 q=D/'nodes'/nid.replace(':','-');q.mkdir(parents=True,exist_ok=True)
 for u in sorted(urls,key=len,reverse=True):context=context.replace(u,'../../'+assets[u]['local_path'])
 context=re.sub(pattern,'[illustrative-temporary-asset-example]',context)
 assert not re.search(pattern,context)
 images=[x for x in c['content'] if x['type']=='image'];assert images,'Screenshot required'
 (q/'design-context.md').write_text(context+'\n');(q/'screenshot.png').write_bytes(base64.b64decode(images[0]['data']))
 export=assets[a['export']['url']];assert export['mime_type']=='image/png';(q/'export.png').write_bytes((D/export['local_path']).read_bytes())
 assert not a['rawImagesTruncated'] or inventory and inventory['complete'],'Raw image inventory requires a separate complete capture'
 svg=native_decode(part)
 for ref in part['image_refs']:
  files=list((D/'assets').glob(ref['sha256']+'.*'))
  if not files:
   # Shared frozen snapshots may already retain the exact original image bytes.
   files=list(Path('resource/figma-design-dataset').glob('*/assets/'+ref['sha256']+'.*'))
   if files:(D/'assets'/files[0].name).write_bytes(files[0].read_bytes());files=[D/'assets'/files[0].name]
  assert files and sha(files[0].read_bytes())==ref['sha256'],('Missing original image',nid,ref)
  svg=svg.replace('__FIGMA_IMAGE_SHA256_'+ref['sha256']+'__','data:'+ref['mime_type']+';base64,'+base64.b64encode(files[0].read_bytes()).decode())
 assert '__FIGMA_IMAGE_SHA256_' not in svg and len(svg.encode('utf-16-le'))//2==part['originalLength']
 root=ET.fromstring(svg)
 for el in root.iter():
  for key,value in el.attrib.items():
   if key.endswith('href'):assert value.startswith(('#','data:'))
 b=svg.encode();h=sha(b);rel='assets/'+h+'.svg';(D/rel).write_bytes(b);(q/'export.svg').write_bytes(b)
 aliases=list(assets.values())+[{'source_identifier':'figma-node:'+nid,'local_path':rel,'sha256':h,'bytes':len(b),'mime_type':'image/svg+xml'}];write(q/'asset-map.json',aliases)
 if inventory:write(q/'raw-image-inventory.json',inventory)
 proof={k:v for k,v in part.items() if k!='encoded_svg'};proof.update(method='Figma Plugin API exportAsync SVG_STRING; exact LZW/SHA256 reconstruction',svg_file=rel,sha256=h,raw_image_coverage_source=nid,mutated_node_ids=[]);write(q/'native-export.json',proof)
 write(q/'asset-export.json',{'rawImagesTruncated':a['rawImagesTruncated'],'svgAssetsTruncated':a['svgAssetsTruncated'],'raw_images':inventory['images'] if inventory else [assets[x['url']] for x in a['rawImages']],'svg_assets':[assets[x['url']] for x in a['svgAssets']],'export':export,'svg_truncation_resolution':'Exact complete native SVG export with original image bytes and checksum proof.'})
 m=json.loads((D/'manifest.json').read_text());n=m['nodes'][nid];n.update(status='complete',context_captured=True,screenshot_captured=True,context_sparse=False,asset_capture_complete=True,export_captured=True,export_file='export.png',captured_at=packet['captured_at'],capture_schema_version='1.0',client_frameworks='react',client_languages='typescript,css',code_connect='default-enabled',raw_images_truncated=False,svg_assets_truncated=a['svgAssetsTruncated'],native_svg_subtree_complete=True,native_export_proof=str((q/'native-export.json').relative_to(D)),raw_image_coverage_source=nid,missing_files=[],missing_assets=[])
 if inventory:n.update(raw_image_inventory_complete=True,raw_image_inventory_proof=str((q/'raw-image-inventory.json').relative_to(D)))
 n.pop('pending_context_asset_identifiers_sha256',None);write(q/'metadata.json',dict(n,dataset_version=D.name,node_id=nid))
 for old in q.glob('*pending*.json'):old.unlink()
 roots=m['use_cases']['UC-14']['node_ids'];pending=[k for k in roots if m['nodes'][k]['status']!='complete'];m['use_cases']['UC-14'].update(status='partial-content' if pending else 'complete',pending_node_ids=pending)
 for col in m['collections'].values():col['status']='complete' if all(m['nodes'][k]['status']=='complete' for k in col['capture_node_ids']) else 'partial-content'
 m['summary'].update(complete_snapshots=len(roots)-len(pending),pending_snapshots=len(pending));m['updated_at']=now();write(D/'manifest.json',m)
 file.unlink();write(P/'completion-progress.json',{'updated_at':now(),'last_node':nid,'complete_snapshots':len(roots)-len(pending),'pending_snapshots':len(pending),'asset_download_workers':1,'figma_request_concurrency':1})
 print(json.dumps({'node':nid,'complete':len(roots)-len(pending),'pending':len(pending)}),flush=True)
def main():
 while True:
  files=sorted(Q.glob('*.json'))
  if files:
   try:ingest(files[0])
   except Exception as e:
    write(P/'capture-ingestion-error.json',{'observed_at':now(),'queue_file':str(files[0]),'error':str(e)});print(str(e),flush=True);return 2
  elif (P/'capture-producer-done.json').exists():return 0
  elif '--watch' in sys.argv:time.sleep(1)
  else:return 0
if __name__=='__main__':raise SystemExit(main())
