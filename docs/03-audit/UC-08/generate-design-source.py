"""Adapt frozen reference JSX to existing React/Tailwind 3 modules and exact local assets."""
import json,re,shutil
from pathlib import Path
D=Path('resource/figma-design-dataset/2026-10-29-100ms-uc08-001');m=json.loads((D/'manifest.json').read_text());out=Path('finalsource/fe/src/components/design');assets=Path('finalsource/fe/public/participant-assets');assets.mkdir(exist_ok=True)
registry=out/'snapshots.ts';s=registry.read_text();known=set(re.findall(r'^  "([^"]+)":',s,re.M));imports=[];entries=[];records=[]
for nid in m['use_cases']['UC-08']['node_ids']:
 if nid in known:continue
 n=m['nodes'][nid];d=D/n['snapshot_dir'];source=(d/'design-context.md').read_text().split('\nSUPER CRITICAL:',1)[0].strip();source=re.sub(r'^```(?:tsx|jsx|javascript|typescript)?\s*\n','',source);source=re.sub(r'\n```\s*$','',source).strip();assert 'export default function' in source
 # Keep exactly the returned JSX, replacing only compatibility syntax and local asset addresses.
 name='ParticipantSnapshot'+nid.replace(':','_');source=re.sub(r'export default function\s+\w+\s*\(',f'export default function {name}(',source, count=1)
 referenced=[]
 def asset(match):
  rel=match.group(1);p=(d/rel).resolve();assert p.is_file() and p.stat().st_size;target=assets/p.name
  if not target.exists():shutil.copy2(p,target)
  referenced.append(p.name);return '"/participant-assets/'+p.name+'"'
 source=re.sub(r'"(\.\./\.\./assets/[^"]+)"',asset,source)
 source=re.sub(r'var\(--([^,)]+)',lambda x:'var(--'+x.group(1).replace('\\/','-').replace('/','-').replace('$','placeholder-'),source)
 source=re.sub(r"font-\['Inter(?::[^']+)?'[^\]]*\]","font-['Inter']",source)
 source=re.sub(r'(?<![\w-])rotate-(30|60|120|150)(?![\w-])',r'rotate-[\1deg]',source)
 source=re.sub(r'(?<![\w-])(col|row)-(\d+)(?![\w-])',r'\1-[\2]',source)
 source=source.replace('bg-linear-to-','bg-gradient-to-');assert '/api/mcp/asset/' not in source and not re.search(r'https?://',source)
 (out/(name+'.tsx')).write_text(source+'\n');imports.append(f"import {name} from './{name}';")
 entries.append('  '+json.dumps(nid)+': { Component: '+name+', width: '+str(n['width'])+', height: '+str(n['height'])+', name: '+json.dumps(n['frame_name'])+' }')
 records.append({'node_id':nid,'component':str(out/(name+'.tsx')),'reference':str(d/'screenshot.png'),'assets':sorted(set(referenced)),'width':n['width'],'height':n['height']})
assert len(records)==168
s='\n'.join(imports)+'\n'+s;pos=s.rfind('\n};');assert pos>=0;s=s[:pos].rstrip()+',\n'+',\n'.join(entries)+s[pos:];registry.write_text(s)
Path('docs/02-construction/implementation/UC-08/design-source-map.json').write_text(json.dumps({'dataset_id':D.name,'snapshot_count':328,'new_snapshot_count':168,'inherited_snapshot_count':160,'records':records,'method':'Exact captured JSX tree/assets adapted to existing Tailwind 3 syntax; complete-frame renders are reference-only, never implementation assets.'},indent=2)+'\n')
# Copy the exact kit glyphs used by functional roster controls.
ctx=(D/'nodes/6007-58204/design-context.md').read_text();mapping=dict(re.findall(r'const (\w+) = "([^"]+)";',ctx));glyphs={'people':'imgIcon9','micOff':'imgOutlineMicMicOff','micOn':'imgIconMic','more':'imgOutlineOverflowMoreDotsVertical2','close':'imgOutlineCross','chevron':'imgOutlineChevronUp'}
values={}
for label,key in glyphs.items():
 p=(D/'nodes/6007-58204'/mapping[key]).resolve();target=assets/p.name
 if not target.exists():shutil.copy2(p,target)
 values[label]='/participant-assets/'+p.name
Path('finalsource/fe/src/components/participants/participantAssets.ts').write_text('export const participantAssets = '+json.dumps(values,indent=2)+' as const;\n')
print(json.dumps({'generated_snapshots':len(records),'local_assets':len(list(assets.iterdir()))}))
