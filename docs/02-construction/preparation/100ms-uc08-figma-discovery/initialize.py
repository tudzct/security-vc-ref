import json,hashlib,shutil,copy
from pathlib import Path
from datetime import datetime,timezone
import xml.etree.ElementTree as E
D=Path('resource/figma-design-dataset/2026-10-29-100ms-uc08-001'); D.mkdir(exist_ok=False)
P=Path('resource/figma-design-dataset/2026-10-29-100ms-uc07-001'); m=json.loads((P/'manifest.json').read_text()); old=Path('resource/figma-design-dataset/2026-10-26-100ms-all-001'); om=json.loads((old/'manifest.json').read_text()); idx=json.loads((old/'verified-node-index.json').read_text())
m.update(dataset_id=D.name,dataset_version=D.name,created_at=datetime.now(timezone.utc).isoformat(),overall_status='partial-content',freeze_status='capturing',validation={'passed':False})
m.pop('frozen_at',None)
u=m['use_cases'].pop('UC-07'); u.update(source_artifact='resource/project-specs/100ms-video-conferencing-and-live-streaming/01-inception/uc/uc-08-view-session-participants.md',source_checksum='sha256:448799c9c15f9f815094a0a5e2969d1e6d4e07d82719b16e01497d4dacfa0c5b');m['use_cases']={'UC-08':u}
(D/'discovery').mkdir(); (D/'assets').mkdir()
for cid in ['6007:55138','6012:52233']:
 src=Path('docs/02-construction/preparation/100ms-figma-discovery/uc08-'+cid.replace(':','-')+'.xml'); dst=D/'discovery'/src.name;shutil.copy2(src,dst);r=E.parse(src).getroot(); entries=[c for s in r for c in (s if s.tag=='section' else [s]) if c.attrib.get('hidden')!='true']; roots=[]
 for e in r.iter():
  if 'id' in e.attrib: idx[e.attrib['id']]={'name':e.attrib.get('name'),'type':e.tag,'width':e.attrib.get('width','0'),'height':e.attrib.get('height','0'),'discovery_artifact':str(dst)}
 for e in entries:
  nid=e.attrib['id']; roots.append(nid); n=copy.deepcopy(om['nodes'].get(nid,{})); n.update(file_key=m['file_key'],frame_name=e.attrib['name'],type=e.tag,width=float(e.attrib.get('width',0)),height=float(e.attrib.get('height',0)),snapshot_dir='nodes/'+nid.replace(':','-'),capture_role='snapshot')
  # Preserve partial captures in their original immutable staging source; refresh copies locally.
  if n.get('context_captured') or n.get('export_captured'):
   shutil.copytree(old/om['nodes'][nid]['snapshot_dir'],D/n['snapshot_dir'])
   amap=D/n['snapshot_dir']/'asset-map.json'
   for a in json.loads(amap.read_text()) if amap.exists() else []:
    f=old/a['local_path']; out=D/a['local_path'];out.parent.mkdir(parents=True,exist_ok=True)
    if f.is_file() and not out.exists():shutil.copy2(f,out)
  n.pop('asset_part_nodes',None);n['status']='partial-content';m['nodes'][nid]=n
 m['collections'][cid]={'name':r.attrib['name'],'type':r.tag,'metadata_artifact':str(dst.relative_to(D)),'capture_node_ids':roots,'status':'partial-content'};u['source_collection_ids'].append(cid);u['node_ids']+=roots
u.update(status='partial-content',pending_node_ids=[n for cid in ['6007:55138','6012:52233'] for n in m['collections'][cid]['capture_node_ids']]); m['summary']={'required_snapshots':len(u['node_ids']),'complete_snapshots':160,'pending_snapshots':len(u['pending_node_ids'])}
(D/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n');(D/'verified-node-index.json').write_text(json.dumps(idx,ensure_ascii=False,indent=2)+'\n');shutil.copy2('docs/00-context/FIGMA-LINK-REVIEW.md',D/'frozen-source-mapping.md')
print(json.dumps(m['summary']))
