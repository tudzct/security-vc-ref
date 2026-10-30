"""Reuse verified native snapshots; reconstruct both captured tile-menu variants."""
import hashlib,json,re,shutil
from pathlib import Path
D=Path('resource/figma-design-dataset/2026-10-30-100ms-uc15-001');F=Path('finalsource/fe');I=Path('docs/02-construction/implementation/UC-15');m=json.loads((D/'manifest.json').read_text())
registry=F/'src/components/design/snapshots.ts';text=registry.read_text();known=set(re.findall(r'"([0-9]+:[0-9]+)":',text));inventory=[]
for nid,n in m['nodes'].items():
 p=D/n['snapshot_dir'];context=(p/'design-context.md').read_text();metadata=json.loads((p/'metadata.json').read_text());assets=json.loads((p/'asset-map.json').read_text());assert metadata['status']==n['status']=='complete'
 end=context.index('\n}',context.index('export default function '))+2;code=context[:end]
 expected=set(re.findall(r'data-node-id="([^"]+)"',code))
 if 'showArrows={false}' in code:expected.difference_update({'6015:2685126','6015:2685130'})
 if nid=='6073:21769':
  expected.update(x.replace('_',':') for x in re.findall(r'"node-([0-9]+_[0-9]+)"',code));expected.add(nid)
  code=code.replace('type TileMenuProps = {','export type FocusMenuProps = {\n  displayName?: string; participantRole?: string; pinLabel?: string; spotlightLabel?: string;')
  code=code.replace('export default function TileMenu({ className, peer = "Local" }: TileMenuProps)', 'export function FocusMenu({ className, peer = "Local", displayName, participantRole, pinLabel, spotlightLabel }: FocusMenuProps)')
  code=code.replace('{isRemote ? "Mathew" : "Karen A (You)"}', '{displayName ?? (isRemote ? "Mathew" : "Karen A (You)")}').replace('              Broadcaster','              {participantRole ?? "Broadcaster"}').replace('                Pin Tile for Myself','                {pinLabel ?? "Pin Tile for Myself"}').replace('                Spotlight Tile for Everyone','                {spotlightLabel ?? "Spotlight Tile for Everyone"}')
  code=re.sub(r'"node-([^"\n]+)"',lambda x:'"'+x[1].replace('-', ';').replace('_', ':')+'"',code);code=code.replace(' id={',' data-node-id={')
  def asset(match):
   source=(p/match[1]).resolve();h=hashlib.sha256(source.read_bytes()).hexdigest();assert any(x['sha256']==h for x in assets)
   target=F/'public/focus-assets'/source.name;target.parent.mkdir(exist_ok=True);shutil.copy2(source,target)
   return '"/focus-assets/'+source.name+'"'
  code=re.sub(r'"(\.\./\.\./assets/[^"\n]+)"',asset,code)
  code=re.sub(r'var\(--([^,)]+)',lambda x:'var(--'+re.sub(r'[^A-Za-z0-9-]','-',x[1].replace('\\','')),code)
  out=F/'src/components/focus';out.mkdir(exist_ok=True);(out/'FocusMenu.tsx').write_text(code+'\n')
  (F/'src/components/design/FocusSnapshot6073_21769.tsx').write_text('''import { FocusMenu } from '../focus/FocusMenu';
export default function FocusSnapshot6073_21769() {
 return <div data-node-id="6073:21769" style={{position:'relative',width:834,height:549,background:'#1e1e1e'}}>
  <div style={{position:'absolute',left:16,top:16}}><FocusMenu peer="Local" /></div>
  <div style={{position:'absolute',left:425,top:16}}><FocusMenu peer="Remote" /></div>
 </div>;
}
''')
  assert nid not in known
  text="import FocusSnapshot6073_21769 from './FocusSnapshot6073_21769';\n"+text;text=text.replace('export const snapshots = {','export const snapshots = {\n  "6073:21769": { Component: FocusSnapshot6073_21769, width:834, height:549, name:"Tile Menu" },')
 else:assert nid in known,nid
 inventory.append({'node_id':nid,'name':n['frame_name'],'expected_visible_node_ids':sorted(expected),'snapshot_dir':str(p),'width':n['width'],'height':n['height'],'asset_map':str(p/'asset-map.json'),'implementation':'src/components/design/snapshots.ts native registry; FocusMenu shared with live controls' if nid=='6073:21769' else 'Existing native component, preserved unchanged'})
registry.write_text(text)
(I/'ui-node-checklist.json').write_text(json.dumps({'uc_id':'UC-15','dataset':D.name,'method':'Full frozen contexts/metadata/assets read; existing native snapshots reused; both menu variants reconstructed from high-fidelity code. Runtime DOM/screenshot checks remain required.','snapshots':inventory,'new_components':2},indent=2)+'\n')
print(json.dumps({'snapshots':len(inventory),'new_components':2}))
