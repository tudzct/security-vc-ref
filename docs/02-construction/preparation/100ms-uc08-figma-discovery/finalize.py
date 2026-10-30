"""Verify complete UC-08 offline capture, then freeze a new immutable dataset."""
import json,hashlib,re,shutil
from pathlib import Path
from datetime import datetime,timezone
D=Path('resource/figma-design-dataset/2026-10-29-100ms-uc08-001');p=D/'manifest.json';m=json.loads(p.read_text());assert m['freeze_status']!='frozen';errors=[]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for cid in ['6007:55138','6012:52233']:
 for nid in m['collections'][cid]['capture_node_ids']:
  n=m['nodes'][nid];d=D/n['snapshot_dir'];missing=[x for x in ['design-context.md','metadata.json','screenshot.png','export.png','asset-map.json','asset-export.json'] if not (d/x).is_file() or not (d/x).stat().st_size]
  if missing:errors.append({'node_id':nid,'missing_files':missing});continue
  text=(d/'design-context.md').read_text();ae=json.loads((d/'asset-export.json').read_text());n.update(context_captured=True,screenshot_captured=True,export_captured=True,export_file='export.png',context_sparse=not bool(re.search(r'(export default|export function|function \w+\(|return \()',text)),raw_images_truncated=bool(ae.get('rawImagesTruncated')),svg_assets_truncated=bool(ae.get('svgAssetsTruncated')))
  if re.search(r'https://(?:www\.)?figma.com/api/mcp/asset/',text):errors.append({'node_id':nid,'temporary_url':True})
  proof=d/'native-export.json'
  if proof.exists():
   v=json.loads(proof.read_text());assert sha(D/v['svg_file'])==v['sha256'];assert v['raw_image_coverage_source']==nid
   if n['raw_images_truncated']:
    inv=json.loads((d/'raw-image-inventory.json').read_text());assert inv['complete'] and inv['includes_hidden_nodes'];assert {r['sha256'] for r in v['image_refs']}<={r['sha256'] for r in inv['images']}
    for im in inv['images']:assert sha(D/im['local_path'])==im['sha256']
   n.update(native_svg_subtree_complete=True,asset_capture_complete=True,raw_image_coverage_source=nid,native_export_proof=str(proof.relative_to(D)))
   if n.get('asset_part_nodes'):n['superseded_asset_part_nodes']=n.pop('asset_part_nodes')
  else:n['asset_capture_complete']=not(n['raw_images_truncated'] or n['svg_assets_truncated'])
  n['status']='complete' if n['asset_capture_complete'] and not n['context_sparse'] else 'partial-content'
  if n['status']!='complete':errors.append({'node_id':nid,'status':n['status']})
  (d/'metadata.json').write_text(json.dumps({'dataset_version':D.name,'node_id':nid,**n},ensure_ascii=False,indent=2)+'\n')
# Validate all referenced root asset maps against their actual capture dataset.
for nid in m['use_cases']['UC-08']['node_ids']:
 n=m['nodes'][nid];d=(D/n['snapshot_dir']).resolve();capture_root=d.parent.parent
 for a in json.loads((d/'asset-map.json').read_text()):
  target=capture_root/a['local_path']
  if not target.is_file() or sha(target)!=a['sha256']:errors.append({'node_id':nid,'asset':a['local_path']})
for source in m['shared_capture_sources']:
 source_path=Path(source['manifest']);assert 'sha256:'+sha(source_path)==source['manifest_checksum']
 # Follow actual snapshot source manifests transitively through the preserved references.
for root in {((D/n['snapshot_dir']).resolve().parent.parent) for n in m['nodes'].values() if n.get('snapshot_dir','').startswith('../')}:
 for line in (root/'checksums.sha256').read_text().splitlines():
  expected,relative=line.split('  ',1);target=root/relative
  if not target.is_file() or sha(target)!=expected:errors.append({'shared_dataset':root.name,'file':relative})
for c in m['collections'].values():c['status']='complete' if all(m['nodes'][n]['status']=='complete' for n in c['capture_node_ids']) else 'partial-content'
u=m['use_cases']['UC-08'];u['pending_node_ids']=[n for n in u['node_ids'] if m['nodes'][n]['status']!='complete'];u['status']='complete' if not errors and not u['pending_node_ids'] else 'partial-content'
now=datetime.now(timezone.utc).isoformat();m['summary']={'required_snapshots':len(u['node_ids']),'complete_snapshots':len(u['node_ids'])-len(u['pending_node_ids']),'pending_snapshots':len(u['pending_node_ids']),'validation_error_count':len(errors)};m.update(overall_status=u['status'],updated_at=now,validation={'passed':not errors,'method':'Required files, non-sparse context, exact SHA-256 raw-image inventory/native SVG reconstruction, local asset maps, shared source manifest and transitive source checksums.','errors':errors})
m['capture_history']={'previous_blocker':m.pop('capture_blocker',None),'recovered_at':now,'native_export_settings':'Exact Plugin API SVG_STRING; default outlined text for initial captures, svgOutlineText=false for later captures. Per-node options retained in native-export.json. Reference PNGs and context remain unchanged.'}
font=Path('finalsource/fe/public/preview-fonts/Inter-3.19.woff2');out=D/'assets'/(sha(font)+'.woff2');shutil.copy2(font,out);m['local_font_reference']={'family':'Inter','file':str(out.relative_to(D)),'sha256':sha(out),'source':str(font),'purpose':'Retained local renderer font for native-text SVG exports; PNG remains the canonical visual reference.'}
m['partial_capture_sources']=[{'manifest':'resource/figma-design-dataset/2026-10-26-100ms-all-001/manifest.json','manifest_checksum':'sha256:'+sha(Path('resource/figma-design-dataset/2026-10-26-100ms-all-001/manifest.json')),'method':'Read-only copied partial captures completed in this new version using the same approved source file and verified nodes.'}]
if not errors and u['status']=='complete':m.update(freeze_status='frozen',frozen_at=now)
(D/'pending-tasks.json').write_text(json.dumps(errors,indent=2)+'\n');p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
for f in D.rglob('.download-*'):f.unlink()
(D/'checksums.sha256').write_text(''.join(sha(f)+'  '+str(f.relative_to(D))+'\n' for f in sorted(D.rglob('*')) if f.is_file() and f.name!='checksums.sha256'))
print(json.dumps({'status':u['status'],'summary':m['summary'],'errors':errors[:20]}));raise SystemExit(bool(errors))
