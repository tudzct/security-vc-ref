"""Create UC-15 snapshot from exact shared collections and official Tile Menu capture."""
import base64, copy, hashlib, json, re, shutil, subprocess
import xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from PIL import Image

P=Path('docs/02-construction/preparation/100ms-uc15')
D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc15-001')
now=lambda:datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
write=lambda p,v:Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
if (D/'manifest.json').is_file():
 assert json.loads((D/'manifest.json').read_text()).get('freeze_status')!='frozen','Frozen dataset cannot be recaptured or overwritten.'
D.mkdir(exist_ok=True);(D/'assets').mkdir(exist_ok=True);(D/'discovery').mkdir(exist_ok=True)
m={'dataset_id':D.name,'dataset_version':D.name,'capture_schema_version':'1.0','product_specification':'100ms-video-conferencing-and-live-streaming','overall_status':'partial-content','freeze_status':'unfrozen','created_at':now(),'source_mapping':'docs/00-context/FIGMA-LINK-REVIEW.md','session_id':'b81ae9a0-8a0d-412c-8967-f261aa40a391','nodes':{},'collections':{},'shared_capture_sources':[],'use_cases':{}}
checks={}
def tree(e):return(e.tag,sorted(e.attrib.items()),[tree(x) for x in e])
def retain(p,expected):
 p=p.resolve();assert sha(p)==expected,p
 import os
 checks[os.path.relpath(p,D.resolve())]=expected

for version,root in [('2026-10-29-100ms-uc11-001','6007:55138'),('2026-10-30-100ms-uc14-001','6012:78022')]:
 donor=D.parent/version;dm=json.loads((donor/'manifest.json').read_text());col=dm['collections'][root]
 fresh=P/'discovery'/(root.replace(':','-')+'.xml');old=donor/col['metadata_artifact']
 assert tree(ET.parse(fresh).getroot())==tree(ET.parse(old).getroot()),root
 shutil.copy2(fresh,D/'discovery'/fresh.name)
 dc={p:h for h,p in (line.split('  ',1) for line in (donor/'checksums.sha256').read_text().splitlines())}
 # Pin complete donor integrity, including its transitive frozen shared files.
 for rel,h in dc.items():retain(donor/rel,h)
 retain(donor/'manifest.json',sha(donor/'manifest.json'))
 m['shared_capture_sources'].append({'manifest':str(donor/'manifest.json'),'manifest_checksum':'sha256:'+sha(donor/'manifest.json'),'collection_id':root,'method':'Explicit shared collection selected by approved mapping; fresh plugin XML recursively equals frozen XML; donor checksum closure verified.','metadata_equivalence_verified_at':now()})
 col=copy.deepcopy(col);col['metadata_artifact']='discovery/'+fresh.name;m['collections'][root]=col
 for nid in col['capture_node_ids']:
  n=copy.deepcopy(dm['nodes'][nid]);assert n['status']=='complete' and n['asset_capture_complete']
  import os
  n['snapshot_dir']=os.path.relpath((donor/n['snapshot_dir']).resolve(),D.resolve())
  for field in ['native_export_proof','raw_image_inventory_proof']:
   if field in n:n[field]=os.path.relpath((donor/n[field]).resolve(),D.resolve())
  n['missing_files']=[];n['shared_source_manifest']=str(donor/'manifest.json');m['nodes'][nid]=n

nid='6073:21769';q=D/'nodes'/'6073-21769';q.mkdir(parents=True,exist_ok=True)
c=json.loads((P/'incoming-tile-0.json').read_text());r=json.loads((P/'incoming-tile-1.json').read_text());assert not c.get('isError') and not r.get('isError')
a=json.loads(r['content'][0]['text']);text='\n\n'.join(x['text'] for x in c['content'] if x['type']=='text')
pattern=r'https://www\.figma\.com/api/mcp/asset/[A-Za-z0-9_.-]+'
urls=set(re.findall(pattern,c['content'][0]['text']));urls.update(x['url'] for x in [a['export']]+a['rawImages']+a['svgAssets'])
assets={}
for url in sorted(urls):
 result=subprocess.run(['curl','-f','-L','--max-time','45','--silent','--show-error',url],capture_output=True)
 b=result.stdout
 if result.returncode or not b:raise RuntimeError('Official asset download failed; source SHA256 '+hashlib.sha256(url.encode()).hexdigest())
 ext='png' if b.startswith(b'\x89PNG') else 'svg' if b'<svg' in b[:500] else None
 assert ext,'Unexpected asset format'
 h=hashlib.sha256(b).hexdigest();rel='assets/'+h+'.'+ext;(D/rel).write_bytes(b)
 assets[url]={'source_identifier':'figma-asset:'+url.rsplit('/',1)[1],'local_path':rel,'sha256':h,'bytes':len(b),'mime_type':'image/png' if ext=='png' else 'image/svg+xml'}
for url in sorted(urls,key=len,reverse=True):text=text.replace(url,'../../'+assets[url]['local_path'])
text=re.sub(pattern,'[illustrative-temporary-asset-example]',text)
(q/'design-context.md').write_text(text+'\n')
images=[x for x in c['content'] if x['type']=='image'];assert images
(q/'screenshot.png').write_bytes(base64.b64decode(images[0]['data']))
(q/'export.png').write_bytes((D/assets[a['export']['url']]['local_path']).read_bytes())
parts=[json.loads((P/f'native-{offset}.json').read_text()) for offset in [0,30000,60000,90000]]
encoded=''.join(p['encoded_chunk'] for p in parts);assert len(encoded)==parts[0]['encoded_length']
wire=base64.b64decode(encoded,validate=True);codes=[wire[i]|wire[i+1]<<8 for i in range(0,len(wire),2)]
dictionary=[bytes([i]) for i in range(256)];word=dictionary[codes[0]];decoded=bytearray(word)
for code in codes[1:]:
 entry=dictionary[code] if code<len(dictionary) else word+word[:1] if code==len(dictionary) else None
 assert entry is not None;decoded.extend(entry)
 if len(dictionary)<65535:dictionary.append(word+entry[:1])
 word=entry
assert len(decoded)==parts[0]['original_length'];svg=decoded.decode();ET.fromstring(svg)
assert 'data:image' not in svg and not re.search(r'(?:href|src)="https?://',svg)
(q/'export.svg').write_bytes(decoded);h=sha(q/'export.svg');rel='assets/'+h+'.svg';(D/rel).write_bytes(decoded)
write(q/'native-export.json',{'node_id':nid,'method':'Read-only Figma Plugin API exportAsync SVG_STRING, bounded LZW-u16le transfer reconstructed exactly','originalLength':len(svg),'sha256':h,'svg_file':rel,'image_refs':[],'raw_image_coverage_source':nid,'mutated_node_ids':[]})
write(q/'asset-map.json',list(assets.values())+[{'source_identifier':'figma-node:'+nid,'local_path':rel,'sha256':h,'bytes':len(decoded),'mime_type':'image/svg+xml'}])
write(q/'asset-export.json',{'rawImagesTruncated':a['rawImagesTruncated'],'svgAssetsTruncated':a['svgAssetsTruncated'],'svg_truncation_resolution':'Complete native SVG export of both local and remote variants; no external images.','raw_images':[],'svg_assets':[assets[x['url']] for x in a['svgAssets']],'export':assets[a['export']['url']]})
n={'file_key':'4O4gyQ5vpsoBaQ5qvIDAIx','frame_name':'Tile Menu','type':'frame','width':834,'height':549,'snapshot_dir':'nodes/6073-21769','status':'complete','context_captured':True,'context_sparse':False,'screenshot_captured':True,'asset_capture_complete':True,'export_captured':True,'export_file':'export.png','captured_at':now(),'client_frameworks':'react','client_languages':'typescript,css','code_connect':'default-enabled','capture_schema_version':'1.0','raw_images_truncated':False,'svg_assets_truncated':a['svgAssetsTruncated'],'native_svg_subtree_complete':True,'native_export_proof':'nodes/6073-21769/native-export.json','raw_image_coverage_source':nid,'missing_files':[]}
m['nodes'][nid]=n;write(q/'metadata.json',dict(n,dataset_version=D.name,node_id=nid))
fresh=P/'discovery'/'6073-15912.xml';shutil.copy2(fresh,D/'discovery'/fresh.name)
m['collections']['6073:15912']={'name':'Panel/Tile Menu','type':'canvas','metadata_artifact':'discovery/'+fresh.name,'capture_node_ids':[nid],'status':'complete'}
ids=list(m['nodes']);assert len(ids)==117
m['use_cases']['UC-15']={'status':'complete','node_ids':ids,'source_collection_ids':list(m['collections']),'pending_node_ids':[]}
for nid,n in m['nodes'].items():
 folder=D/n['snapshot_dir']
 for f in ['design-context.md','metadata.json','screenshot.png','asset-map.json',n['export_file']]:assert (folder/f).is_file() and (folder/f).stat().st_size,(nid,f)
 context=(folder/'design-context.md').read_text();assert 'export default function' in context and not re.search(r'https://www\.figma\.com/api/mcp/asset/',context),nid
 for f in ['screenshot.png',n['export_file']]:
  with Image.open(folder/f) as image:image.verify()
 owner=next(p for p in folder.resolve().parents if (p/'assets').is_dir() and p.parent.name=='figma-design-dataset')
 for asset in json.loads((folder/'asset-map.json').read_text()):assert sha(owner/asset['local_path'])==asset['sha256'] and (owner/asset['local_path']).stat().st_size==asset['bytes']
mapping=Path(m['source_mapping']);lines=[]
for line in mapping.read_text().splitlines():
 if line.startswith('| UC-15 |') and '4O4gyQ5vpsoBaQ5qvIDAIx' in line:
  cells=line.split('|');cells[-2]=' Complete offline dataset `'+D.name+'`; all 117 verified frontier snapshots retained ';line='|'.join(cells)
 lines.append(line)
mapping.write_text('\n'.join(lines)+'\n');shutil.copy2(mapping,D/'source-mapping.md')
m.update(overall_status='complete',freeze_status='frozen',frozen_at=now(),updated_at=now(),frozen_source_mapping='source-mapping.md',source_mapping_checksum='sha256:'+sha(mapping),summary={'required_snapshots':117,'complete_snapshots':117,'pending_snapshots':0,'verified_shared_snapshots':116,'new_snapshots':1},validation={'passed':True,'method':'Fresh exact recursive XML equivalence; pinned shared checksum closure; all required files and PNG decoding; every asset-map hash/size; complete native Tile Menu SVG without external image references.'})
write(D/'manifest.json',m)
for f in D.rglob('*'):
 if f.is_file() and f.name!='checksums.sha256':checks[str(f.relative_to(D))]=sha(f)
(D/'checksums.sha256').write_text(''.join(h+'  '+rel+'\n' for rel,h in sorted(checks.items())))
write(P/'dataset-finalization.json',{'status':'complete','manifest':str(D/'manifest.json'),'manifest_checksum':'sha256:'+sha(D/'manifest.json'),'summary':m['summary'],'verified_files':len(checks),'product_source_modified':False,'source_run_activated':False})
for f in list(P.glob('incoming-tile-*.json'))+list(P.glob('native-*.json')):f.unlink()
print(json.dumps({'status':'complete','summary':m['summary'],'verified_files':len(checks)}))
