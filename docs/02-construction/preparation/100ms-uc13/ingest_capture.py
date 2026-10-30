"""Retain official UC-13 captures; remove temporary download URLs after ingestion."""
import base64, concurrent.futures, hashlib, json, re, subprocess
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc13-001')
P=Path('docs/02-construction/preparation/100ms-uc13')
D.mkdir(exist_ok=True); (D/'assets').mkdir(exist_ok=True); (D/'discovery').mkdir(exist_ok=True)
incoming=json.loads((P/'capture-incoming.json').read_text())
write=lambda p,v: Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
sha=lambda b:hashlib.sha256(b).hexdigest()
(D/'discovery/6026-1184329.xml').write_text(incoming['metadata']['content'][0]['text'])
now=datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
requests={}
parts=json.loads((P/'parts-incoming.json').read_text())
part_assets={nid:json.loads(r['content'][0]['text']) for nid,r in parts.items()}
for a in part_assets.values():
 assert not a['rawImagesTruncated'] and not a['svgAssetsTruncated']
 for r in [a['export']]+a['rawImages']+a['svgAssets']: requests[r['url']]=r.get('format')
for nid,c in incoming['captures'].items():
 a=json.loads(c['assets']['content'][0]['text']); c['parsed_assets']=a
 context=next(x['text'] for x in c['context']['content'] if x['type']=='text')
 for url in re.findall(r'https://www\.figma\.com/api/mcp/asset/[A-Za-z0-9_.-]+',context): requests[url]=None
 for r in [a['export']]+a['rawImages']+a['svgAssets']: requests[r['url']]=r.get('format')
def download(item):
 url,fmt=item
 r=subprocess.run(['curl','-f','-L','--retry','2','--retry-all-errors','--http1.1','--max-time','35','--silent','--show-error',url],capture_output=True)
 if r.returncode: raise RuntimeError('Asset download failed: '+str(r.returncode)+' '+r.stderr.decode(errors='replace')[:180])
 b=r.stdout
 if b.startswith(b'\x89PNG'): ext='png'
 elif b.startswith(b'\xff\xd8'): ext='jpeg'
 elif b'<svg' in b[:300]: ext='svg'
 elif b.startswith(b'RIFF') and b'WEBP' in b[:16]: ext='webp'
 else: raise RuntimeError('Unexpected asset media type')
 h=sha(b); path='assets/'+h+'.'+ext; (D/path).write_bytes(b)
 return url,{'source_identifier':'figma-asset:'+url.rsplit('/',1)[1], 'local_path':path,'mime_type':'image/svg+xml' if ext=='svg' else 'image/'+ext,'bytes':len(b),'sha256':h}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: assets=dict(pool.map(download,requests.items()))
nodes={}
for nid,c in incoming['captures'].items():
 q=D/'nodes'/nid.replace(':','-'); q.mkdir(parents=True,exist_ok=True)
 blocks=[x['text'] for x in c['context']['content'] if x['type']=='text']
 text=blocks[0]+'\n\n'+'\n\n'.join(re.sub(r'https://www\.figma\.com/api/mcp/asset/[A-Za-z0-9_.-]+','[temporary-asset-example]',b) for b in blocks[1:])
 urls=set(re.findall(r'https://www\.figma\.com/api/mcp/asset/[A-Za-z0-9_.-]+',text))
 for url in urls: text=text.replace(url,'../../'+assets[url]['local_path'])
 (q/'design-context.md').write_text(text+'\n')
 image=next(x for x in c['context']['content'] if x['type']=='image'); (q/'screenshot.png').write_bytes(base64.b64decode(image['data']))
 a=c['parsed_assets']; export=assets[a['export']['url']]; (q/'export.png').write_bytes((D/export['local_path']).read_bytes())
 urls.update(r['url'] for r in [a['export']]+a['rawImages']+a['svgAssets'])
 write(q/'asset-map.json',[assets[url] for url in sorted(urls)])
 write(q/'asset-export.json',{'rawImagesTruncated':a['rawImagesTruncated'],'svgAssetsTruncated':a['svgAssetsTruncated'],'raw_images':[assets[r['url']] for r in a['rawImages']], 'svg_assets':[assets[r['url']] for r in a['svgAssets']], 'export':export})
 n={'file_key':'4O4gyQ5vpsoBaQ5qvIDAIx','frame_name':{'6026:1184330':'Preview','6026:1184356':'Preview with Virtual Background Panel','6064:76120':'Screen Header'}[nid],'type':'frame' if nid!='6064:76120' else 'instance','width':1512 if nid!='6064:76120' else 390,'height':982 if nid!='6064:76120' else 80,'snapshot_dir':str(q.relative_to(D)),'status':'partial-content' if a['svgAssetsTruncated'] else 'complete','context_captured':True,'screenshot_captured':True,'context_sparse':False,'captured_at':now,'client_frameworks':'react','client_languages':'typescript,html,css','code_connect':'default-enabled','capture_schema_version':'1.0','raw_images_truncated':False,'svg_assets_truncated':a['svgAssetsTruncated'],'asset_capture_complete':not a['svgAssetsTruncated'],'export_file':'export.png','export_captured':True}
 nodes[nid]=n;write(q/'metadata.json',dict(n,dataset_version=D.name,node_id=nid))
for nid,a in part_assets.items():
 q=D/'asset-parts'/nid.replace(':','-');q.mkdir(parents=True,exist_ok=True)
 write(q/'asset-export.json',{'node_id':nid,'rawImagesTruncated':a['rawImagesTruncated'],'svgAssetsTruncated':a['svgAssetsTruncated'],'raw_images':[assets[r['url']] for r in a['rawImages']],'svg_assets':[assets[r['url']] for r in a['svgAssets']],'export':assets[a['export']['url']]})
(P/'parts-incoming.json').unlink()
write(D/'capture-state.json',{'nodes':nodes,'captured_at':now,'status':'awaiting-native-completeness'})
(P/'capture-incoming.json').unlink()
print(json.dumps({'captured_nodes':list(nodes),'downloaded_url_count':len(assets),'unique_asset_count':len(list((D/'assets').iterdir()))}))
