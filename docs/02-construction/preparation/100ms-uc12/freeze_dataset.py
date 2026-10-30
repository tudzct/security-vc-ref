"""Validate exact native bytes and inherited evidence before freezing UC-12."""
import base64, copy, hashlib, json, os, re, xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc12-001')
P=Path('docs/02-construction/preparation/100ms-uc12')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
write=lambda p,v:Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
nodes=json.loads((D/'capture-state.json').read_text())['nodes']
for part in json.loads((P/'native-incoming.json').read_text())['parts']:
 wire=base64.b64decode(part['encoded_svg'],validate=True);codes=[wire[i]|wire[i+1]<<8 for i in range(0,len(wire),2)]
 dictionary=[bytes([i]) for i in range(256)];word=dictionary[codes[0]];decoded=bytearray(word)
 for code in codes[1:]:
  entry=dictionary[code] if code<len(dictionary) else word+word[:1] if code==len(dictionary) else None
  assert entry is not None; decoded.extend(entry)
  if len(dictionary)<65535:dictionary.append(word+entry[:1])
  word=entry
 assert hashlib.sha256(decoded).hexdigest()==part['compact_sha256']
 svg=decoded.decode();nid=part['nodeId'];q=D/nodes[nid]['snapshot_dir']
 for ref in part['image_refs']:
  candidates=list((D/'assets').glob(ref['sha256']+'.*'));assert len(candidates)==1 and sha(candidates[0])==ref['sha256']
  svg=svg.replace('__FIGMA_IMAGE_SHA256_'+ref['sha256']+'__','data:'+ref['mime_type']+';base64,'+base64.b64encode(candidates[0].read_bytes()).decode())
 assert len(svg)==part['originalLength']; tree=ET.fromstring(svg)
 assert all(value.startswith(('#','data:')) for e in tree.iter() for k,value in e.attrib.items() if k.endswith('href'))
 data=svg.encode();h=hashlib.sha256(data).hexdigest();rel='assets/'+h+'.svg';(D/rel).write_bytes(data)
 proof={k:v for k,v in part.items() if k!='encoded_svg'};proof.update(method='Exact Figma Plugin API SVG_STRING reconstruction with SHA-256-verified embedded images',svg_file=rel,sha256=h,raw_image_coverage_source=nid,mutated_node_ids=[])
 write(q/'native-export.json',proof)
 assetmap=json.loads((q/'asset-map.json').read_text());assetmap.append({'source_identifier':'figma-node:'+nid,'local_path':rel,'sha256':h,'bytes':len(data),'mime_type':'image/svg+xml'});write(q/'asset-map.json',assetmap)
 nodes[nid].update(status='complete',asset_capture_complete=True,native_svg_subtree_complete=True,native_export_proof=str((q/'native-export.json').relative_to(D)),truncation_resolved_by_native_export=True)
 write(q/'metadata.json',dict(nodes[nid],node_id=nid,dataset_version=D.name))
source=Path('resource/figma-design-dataset/2026-10-27-100ms-uc01-001');old=json.loads((source/'manifest.json').read_text());inherited={}
for line in (source/'checksums.sha256').read_text().splitlines():
 h,p=line.split('  ',1);assert sha(source/p)==h,p;inherited[os.path.relpath(source/p,D)]=h
collections={};required=list(nodes)
for cid in ['6066:89727','6066:89005']:
 collection=copy.deepcopy(old['collections'][cid]);collections[cid]=collection
 for key in ['metadata_source','metadata_artifact','snapshot_dir']:
  if collection.get(key):collection[key]=os.path.relpath(source/collection[key],D)
 required+=collection['capture_node_ids']
 needed=set(collection['capture_node_ids'])
 while True:
  previous=set(needed)
  for nid in previous:needed.update(old['nodes'][nid].get('asset_part_nodes',[]))
  if previous==needed:break
 for nid in needed:
  n=copy.deepcopy(old['nodes'][nid]);assert n['asset_capture_complete']
  for key in ['snapshot_dir','native_export_proof']:
   if n.get(key):n[key]=os.path.relpath(source/n[key],D)
  nodes[nid]=n
collections['6007:51132']={'source_node_id':'6007:51132','name':'Preview Flow - Settings','type':'section','capture_node_ids':['6007:51133','6007:51161','6064:79299'],'status':'complete','metadata_source':'discovery/6007-51132.xml','readiness_rule':'All verified child snapshots complete; section is not an application screen'}
mapping=Path('docs/00-context/FIGMA-LINK-REVIEW.md');header='## UC-12 Settings verified snapshot frontier — 2026-10-30'
if header not in mapping.read_text():
 with mapping.open('a') as f:f.write('\n'+header+'\n\nChildren verified by official plugin metadata of review-authorized collection 6007:51132. Preserve both screens and header; reuse complete checksum-verified desktop/mobile preview collections from UC-01 without modifying them.\n\n| UC | Target | Replacement URL | Capture status |\n|---|---|---|---|\n| UC-12 | Device Settings | https://www.figma.com/design/4O4gyQ5vpsoBaQ5qvIDAIx/100ms?node-id=6007-51133 | Complete official context, screenshot, export, assets and exact native SVG |\n| UC-12 | Notifications | https://www.figma.com/design/4O4gyQ5vpsoBaQ5qvIDAIx/100ms?node-id=6007-51161 | Complete official context, screenshot, export, assets and exact native SVG |\n| UC-12 | Screen Header | https://www.figma.com/design/4O4gyQ5vpsoBaQ5qvIDAIx/100ms?node-id=6064-79299 | Complete official context, screenshot and export; no static assets |\n')
(D/'source-mapping.md').write_bytes(mapping.read_bytes());now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
uc='resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-12-configure-audio-and-video-devices.md'
for nid in required:
 n=nodes[nid];q=D/n['snapshot_dir'];assert n['status']=='complete' and n['asset_capture_complete']
 for name in ['design-context.md','metadata.json','screenshot.png','export.png','asset-map.json']:assert (q/name).is_file() and (q/name).stat().st_size
 assert not re.search(r'https://(?:www\.)?figma\.com/api/mcp/asset/',(q/'design-context.md').read_text())
m={'dataset_id':D.name,'dataset_version':D.name,'capture_schema_version':'1.0','product_specification':'100ms-video-conferencing-and-live-streaming','file_key':'4O4gyQ5vpsoBaQ5qvIDAIx','created_at':now,'frozen_at':now,'overall_status':'complete','freeze_status':'frozen','source_mapping':str(mapping),'source_mapping_checksum':'sha256:'+sha(mapping),'frozen_source_mapping':'source-mapping.md','collections':collections,'nodes':nodes,'use_cases':{'UC-12':{'source_artifact':uc,'source_checksum':'sha256:'+sha(uc),'source_collection_ids':['6007:51132','6066:89727','6066:89005'],'node_id':'6007:51133','node_ids':required,'status':'complete','pending_node_ids':[]}},'shared_capture_sources':[{'manifest':str(source/'manifest.json'),'manifest_checksum':'sha256:'+sha(source/'manifest.json'),'method':'Full checksum validation before read-only reuse'}],'summary':{'required_snapshots':len(required),'complete_snapshots':len(required),'pending_snapshots':0},'validation':{'passed':True,'verified_inherited_files':len(inherited),'method':'Required complete contexts, screenshot/exports, local assets, exact native SVG and embedded image hashes; full inherited checksum verification'},'capture_session':'213c535a-3fa9-4ebd-9e0f-f17c452aca0b'}
write(D/'manifest.json',m);(D/'capture-state.json').unlink();(P/'native-incoming.json').unlink()
probe=P/'.asset-probe'
if probe.exists():probe.unlink()
for f in D.rglob('*'):
 if f.is_file() and f.name!='checksums.sha256':inherited[str(f.relative_to(D))]=sha(f)
(D/'checksums.sha256').write_text(''.join(h+'  '+p+'\n' for p,h in sorted(inherited.items())))
print(json.dumps(m['summary']))
