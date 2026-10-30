import json,pathlib,re
from PIL import Image
D=pathlib.Path('resource/figma-design-dataset/2026-10-31-100ms-uc17-001');F=pathlib.Path('finalsource/fe');I=pathlib.Path('docs/02-construction/implementation/UC-17');m=json.loads((D/'manifest.json').read_text());registry=(F/'src/components/design/snapshots.ts').read_text();inventory=[];plans=[]
for nid in m['use_cases']['UC-17']['node_ids']:
 n=m['nodes'][nid];p=D/n['snapshot_dir'];context=(p/'design-context.md').read_text();metadata=json.loads((p/'metadata.json').read_text());assets=json.loads((p/'asset-map.json').read_text());assert metadata['status']==n['status']=='complete';assert '"'+nid+'":' in registry
 code=context[:context.index('\n}',context.index('export default function '))+2];expected=set(re.findall(r'data-node-id="([^"]+)"',code))
 if 'showArrows={false}' in code:expected.difference_update({'6015:2685126','6015:2685130'})
 inventory.append({'node_id':nid,'name':n['frame_name'],'expected_visible_node_ids':sorted(expected),'snapshot_dir':str(p),'width':n['width'],'height':n['height'],'asset_map':str(p/'asset-map.json'),'implementation':'Existing native registry, preserved unchanged; shared captured leave subtree gains typed action binding.'})
 ref=p/n.get('export_file','export.png');width,height=Image.open(ref).size;padding=round((width-n['width'])/2)
 plans.append({'node_id':nid,'width':width,'height':height,'reference':str(ref),'capture_padding':padding if padding>0 else 0})
(I/'ui-node-checklist.json').write_text(json.dumps({'uc_id':'UC-17','dataset':D.name,'snapshots':inventory,'method':'Complete active 328 context/metadata/asset maps read, native registry reused; runtime DOM and visual gate required.'},indent=2)+'\n');(I/'ui-capture-plan.json').write_text(json.dumps(plans,indent=2)+'\n')
def subtree(s,anchor):
 a=s.index(anchor);a=s.rfind('<div',0,a);stack=[]
 for t in re.finditer(r'</?div\b[^>]*>',s[a:]):
  if t[0].startswith('</'):stack.pop()
  elif not t[0].endswith('/>'):stack.append(t.start())
  if not stack:return s[a:a+t.end()]
 raise ValueError('unbalanced')
def convert(code):
 tokens=list(re.finditer(r'</?div\b[^>]*>',code));stack=[];changes=[]
 for t in tokens:
  if t[0].startswith('</'):
   opening=stack.pop()
   if 'data-name="Button"' in opening[0] or 'data-name="Outline/Cross"' in opening[0]:
    text=code[opening.end():t.start()];cancel='Cancel' in text or 'Outline/Cross' in opening[0];handler='onCancel' if cancel else 'onConfirm'
    changes.extend([(opening.start(),opening.end(),opening[0].replace('<div','<button',1)[:-1]+' type="button" disabled={busy} onClick={'+handler+'} aria-label="'+('Cancel leave' if cancel else 'Confirm leave')+'">'),(t.start(),t.end(),'</button>')])
  elif not t[0].endswith('/>'):stack.append(t)
 for a,b,v in sorted(changes,reverse=True):code=code[:a]+v+code[b:]
 return code
parts=[]
for name,file,anchor in [('DesktopLeaveDialog','ParticipantSnapshot6007_58149.tsx','data-node-id="6007:58155"'),('MobileLeaveDialog','Snapshot145.tsx','data-node-id="6012:91018"')]:
 s=(F/'src/components/design'/file).read_text();code=convert(subtree(s,anchor));constants=s[:s.index('export default function')];parts.append((constants,'export function '+name+'({busy,onCancel,onConfirm}: DialogProps) { return ('+code+'); }'))
for (constants,code),name in zip(parts,['DesktopLeaveDialog','MobileLeaveDialog']):
 used=[]
 for line in constants.splitlines():
  match=re.match(r'const (\w+) = ',line)
  if match and re.search(r'\b'+match[1]+r'\b',code):used.append(line)
 (F/'src/components/departure'/(name+'.tsx')).write_text('interface DialogProps { busy: boolean; onCancel: () => void; onConfirm: () => void }\n'+'\n'.join(used)+'\n'+code+'\n')
(F/'src/components/departure/LeaveDialog.tsx').write_text("export { DesktopLeaveDialog } from './DesktopLeaveDialog';\nexport { MobileLeaveDialog } from './MobileLeaveDialog';\n")
(I/'ui-reconstruction.json').write_text(json.dumps({'uc_id':'UC-17','type':'autonomous-reconstruction-record','permission_required':False,'functional_dialog_subtrees':['6007:58155','6012:91018'],'source_components':['ParticipantSnapshot6007_58149.tsx','Snapshot145.tsx'],'inferences':[{'control':'Leave trigger and safe failure/progress status on current composed joined pages','reason':'Existing composed runtime pages differ from native captured canvases; reuse red Leave Session button tokens, retain native modal subtree and post-leave canvas, and place the trigger in fixed session-control position.'}],'boundaries':'No invented rejoin/END navigation; post-leave Rejoin remains visual only.'},indent=2)+'\n')
print(json.dumps({'snapshots':len(inventory),'dialogs':len(parts)}))
