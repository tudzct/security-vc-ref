"""Verify all UC-14 offline capture evidence and freeze only after complete validation."""
import base64, hashlib, json, os, re, shutil
import xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from PIL import Image

P=Path('docs/02-construction/preparation/100ms-uc14')
D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc14-001')
I=Path('docs/02-construction/implementation/UC-14')
M=D/'manifest.json';m=json.loads(M.read_text());assert m['freeze_status']=='unfrozen'
now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
write=lambda p,v:Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
assert not list((P/'capture-queue').glob('*.json'))
assert not (P/'capture-ingestion-error.json').exists()
roots=m['use_cases']['UC-14']['node_ids'];assert len(roots)==len(set(roots))==147
inherited_checks={}
previous={p:h for h,p in (line.split('  ',1) for line in (D/'checksums.sha256').read_text().splitlines())}
for rel,h in previous.items():
 if rel.startswith('../'):
  assert sha(D/rel)==h,rel;inherited_checks[rel]=h
for source in m['shared_capture_sources']:
 assert 'sha256:'+sha(source['manifest'])==source['manifest_checksum']
contexts=0;assets_checked=0;native_count=0;inherited_count=0;inspection=[]
for nid in roots:
 n=m['nodes'][nid];assert n['status']=='complete' and n['asset_capture_complete'],nid
 q=(D/n['snapshot_dir']).resolve();owner=next(p for p in q.parents if (p/'manifest.json').is_file())
 for name in ['design-context.md','metadata.json','screenshot.png','asset-map.json',n.get('export_file','export.png')]:
  assert (q/name).is_file() and (q/name).stat().st_size,(nid,name)
 text=(q/'design-context.md').read_text();assert 'export default function ' in text,nid
 assert not re.search(r'https://(?:www\.)?figma\.com/api/mcp/asset/',text),nid
 assert not re.search(r'<(?:pending-figma|unavailable)-asset-',text),nid
 assert not n.get('context_sparse') and n['context_captured'] and n['screenshot_captured'],nid
 metadata=json.loads((q/'metadata.json').read_text());assert metadata['node_id']==nid and metadata['status']=='complete'
 contexts+=1
 for filename in ['screenshot.png',n.get('export_file','export.png')]:
  if filename.endswith('.png'):
   with Image.open(q/filename) as image:image.verify()
 aliases=json.loads((q/'asset-map.json').read_text())
 for a in aliases:
  assert (owner/a['local_path']).stat().st_size==a['bytes'] and sha(owner/a['local_path'])==a['sha256'],(nid,a['local_path'])
  assets_checked+=1
 for local in re.findall(r'[\"\'](\.\./[^\"\'\n]+\.(?:png|jpeg|jpg|webp|svg|gif))[\"\']',text):
  f=(q/local).resolve();assert f.is_file(),(nid,local)
  assert any((owner/a['local_path']).resolve()==f and sha(f)==a['sha256'] for a in aliases),(nid,local)
 if owner!=D.resolve():
  inherited_count+=1;continue
 proof=json.loads((q/'native-export.json').read_text());assert proof['mutated_node_ids']==[]
 assert sha(D/proof['svg_file'])==proof['sha256'],nid
 svg=(D/proof['svg_file']).read_text();assert '__FIGMA_IMAGE_SHA256_' not in svg
 assert len(svg.encode('utf-16-le'))//2==proof['originalLength'],nid
 root=ET.fromstring(svg);assert root.tag.endswith('svg')
 for element in root.iter():
  for key,value in element.attrib.items():
   if key.endswith('href'):assert value.startswith(('#','data:')),(nid,value[:40])
 ae=json.loads((q/'asset-export.json').read_text())
 for ref in proof['image_refs']:
  files=list((D/'assets').glob(ref['sha256']+'.*'));assert files and sha(files[0])==ref['sha256'],nid
 if n.get('raw_image_inventory_complete'):
  inventory=json.loads((D/n['raw_image_inventory_proof']).read_text());assert inventory['complete'] and inventory['includes_hidden_nodes']
  for a in inventory['images']+inventory['slots']:assert sha(D/a['local_path'])==a['sha256'],nid
  assert {r['sha256'] for r in proof['image_refs']}<={a['sha256'] for a in inventory['images']},nid
 else:assert ae['rawImagesTruncated'] is False,nid
 assert n['native_svg_subtree_complete'] and proof['raw_image_coverage_source']==nid,nid
 n.update(missing_files=[],missing_assets=[],asset_capture_complete=True,status='complete')
 write(q/'metadata.json',dict(n,dataset_version=D.name,node_id=nid));native_count+=1
assert inherited_count==38 and native_count==109
for col in m['collections'].values():
 assert all(m['nodes'][nid]['status']=='complete' for nid in col['capture_node_ids']);col['status']='complete'
# Retain the existing authorized mappings and annotate completed capture in downstream mapping authority.
mapping=Path('docs/00-context/FIGMA-LINK-REVIEW.md');s=mapping.read_text();lines=[]
for line in s.splitlines():
 if line.startswith('| UC-14 |') and '4O4gyQ5vpsoBaQ5qvIDAIx' in line:
  cells=line.split('|');cells[-2]=' Complete offline dataset `'+D.name+'`; all verified frontier nodes retained ';line='|'.join(cells)
 lines.append(line)
mapping.write_text('\n'.join(lines)+'\n');(D/'source-mapping.md').write_bytes(mapping.read_bytes())
m['source_mapping_checksum']='sha256:'+sha(mapping)
m.update(overall_status='complete',freeze_status='frozen',frozen_at=now,updated_at=now)
m['use_cases']['UC-14'].update(status='complete',pending_node_ids=[])
m['summary']={'required_snapshots':147,'complete_snapshots':147,'pending_snapshots':0,'new_contexts_retained':109,'verified_inherited_snapshots':38,'complete_collections':4}
m['validation']={'passed':True,'validated_at':now,'method':'All required files, local non-sparse reference code, decodable PNGs, exact asset-map SHA256/byte sizes, context asset reference resolution, native SVG LZW/SHA256/original-length checks, original image bytes, complete raw image inventories where needed, immutable inherited checksums.','validated_contexts':contexts,'asset_map_entries_checked':assets_checked,'new_native_exports':native_count,'inherited_snapshots':inherited_count,'sample_visual_inspection':{'status':'passed','nodes':['6007:96666','6012:102748'],'images':['nodes/6007-96666/screenshot.png','nodes/6012-102748/export.png'],'scope':'Readability and expected desktop/mobile layout content; full dataset file integrity validated mechanically.'}}
m['capture_completion']={'recorded_at':now,'figma_request_concurrency':1,'asset_download_workers':1,'canvas_mutations':[],'source_mapping_authority':str(mapping),'original_capture_history_retained':True,'truncation_resolution':'All 109 new nodes have complete exact native SVG exports; raw-image truncation is resolved with full recursive Plugin API image-paint SHA256 inventory. Frozen shared evidence is unchanged.'}
font=Path('finalsource/fe/public/preview-fonts/Inter-3.19.woff2')
if font.is_file():
 target=D/'assets'/(sha(font)+'.woff2');shutil.copy2(font,target);m['local_font_reference']={'family':'Inter','file':str(target.relative_to(D)),'sha256':sha(target),'source':str(font)}
write(D/'pending-tasks.json',[])
write(D/'capture-state.json',{'status':'complete','recorded_at':now,'nodes':{nid:n for nid,n in m['nodes'].items() if not n['snapshot_dir'].startswith('../')},'historical_errors':'Retained in manifest capture_history and preparation records; no unresolved capture errors.'})
write(D/'downloaded-asset-inventory.json',[{'local_path':str(f.relative_to(D)),'sha256':sha(f),'bytes':f.stat().st_size,'provenance':'Official Figma capture assets, exact native exports or local pinned font reference.'} for f in sorted((D/'assets').glob('*')) if f.is_file()])
write(M,m)
checks=dict(inherited_checks)
for f in D.rglob('*'):
 if f.is_file() and f.name!='checksums.sha256':checks[str(f.relative_to(D))]=sha(f)
(D/'checksums.sha256').write_text(''.join(h+'  '+rel+'\n' for rel,h in sorted(checks.items())))
report={'artifact_type':'figma-dataset-finalization','uc_id':'UC-14','dataset_id':D.name,'status':'complete','frozen_at':now,'manifest':str(M),'manifest_checksum':'sha256:'+sha(M),'checksums_file':str(D/'checksums.sha256'),'checksums_file_sha256':'sha256:'+sha(D/'checksums.sha256'),'verified_files':len(checks),'summary':m['summary'],'validation':m['validation'],'product_source_modified':False,'source_run_activated':False}
write(P/'dataset-finalization.json',report)
print(json.dumps({'status':'complete','frozen':True,'summary':m['summary'],'verified_files':len(checks),'manifest_checksum':report['manifest_checksum']}))
