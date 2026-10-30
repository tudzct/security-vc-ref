"""Reconstruct missing frozen frames as native React, retaining local static assets."""
import hashlib
import json
import re
import shutil
from pathlib import Path
D = Path('resource/figma-design-dataset/2026-10-30-100ms-uc13-001')
F = Path('finalsource/fe')
R = F / 'src/components/design/snapshots.ts'
m = json.loads((D / 'manifest.json').read_text())
registry = R.read_text()
known = set(re.findall(r'"([0-9]+:[0-9]+)":', registry))
imports, entries, inventory = [], [], []
for nid in m['use_cases']['UC-13']['node_ids']:
    n = m['nodes'][nid]
    p = D / n['snapshot_dir']
    context = (p / 'design-context.md').read_text()
    metadata = json.loads((p / 'metadata.json').read_text())
    assets = json.loads((p / 'asset-map.json').read_text())
    assert n['status'] == metadata['status'] == 'complete'
    # The provider's explanatory prose contains a literal example 1:2 after the JSX.
    code_end = context.index('\n}', context.index('export default function ')) + 2
    nodes = sorted(set(re.findall(r'data-node-id="([^"]+)"', context[:code_end])))
    item = {'node_id': nid, 'name': n['frame_name'], 'expected_visible_node_ids': nodes, 'snapshot_dir': str(p), 'width': n['width'], 'height': n['height'], 'asset_map': str(p / 'asset-map.json')}
    if nid in known:
        item['implementation'] = 'Existing native React component in src/components/design/snapshots.ts'
        inventory.append(item)
        continue
    begin = context.index('export default function ')
    end = context.index('\n}', begin) + 2
    code = context[:end]
    name = 'BackgroundSnapshot' + nid.replace(':', '_')
    code = re.sub(r'export default function \w+', 'export default function ' + name, code, count=1)
    def asset(match):
        source = (p / match.group(1)).resolve()
        assert source.is_file()
        assert any(a['sha256'] == hashlib.sha256(source.read_bytes()).hexdigest() for a in assets)
        target = F / 'public/background-assets' / source.name
        target.parent.mkdir(exist_ok=True)
        if not target.exists(): shutil.copy2(source, target)
        return '"/background-assets/' + source.name + '"'
    code = re.sub(r'"(\.\./\.\./assets/[^"\n]+)"', asset, code)
    code = re.sub(r'var\(--([^,)]+)', lambda x: 'var(--' + re.sub(r'[^A-Za-z0-9-]', '-', x[1].replace('\\', '')), code)
    code = re.sub(r'\b(col|row)-([1-9][0-9]*)(?=[ "\n])', r'\1-[\2]', code)
    code = re.sub(r'opacity-([0-9]+)', lambda x: 'opacity-[' + str(int(x[1]) / 100) + ']', code)
    path = F / 'src/components/design' / (name + '.tsx')
    path.write_text(code + '\n')
    imports.append("import " + name + " from './" + name + "';")
    entries.append('  ' + json.dumps(nid) + ': { Component: ' + name + ', width: ' + str(n['width']) + ', height: ' + str(n['height']) + ', name: ' + json.dumps(n['frame_name']) + ' },')
    item.update(implementation=str(path), rendered_node_ids=sorted(set(re.findall(r'data-node-id="([^"]+)"', code))))
    assert item['rendered_node_ids'] == nodes
    inventory.append(item)
registry = '\n'.join(imports) + '\n' + registry
registry = registry.replace('export const snapshots = {', 'export const snapshots = {\n' + '\n'.join(entries))
assert all(n in registry for n in m['use_cases']['UC-13']['node_ids'])
R.write_text(registry)
Path('docs/02-construction/implementation/UC-13/ui-node-checklist.json').write_text(json.dumps({'uc_id': 'UC-13', 'dataset': D.name, 'method': 'Complete local context/metadata/asset-map inventory, exact data-node IDs and native React reconstruction; runtime DOM/geometry/screenshot verification remains required.', 'snapshots': inventory, 'new_components': len(imports)}, indent=2) + '\n')
print(json.dumps({'snapshots': len(inventory), 'new_components': len(imports)}))
