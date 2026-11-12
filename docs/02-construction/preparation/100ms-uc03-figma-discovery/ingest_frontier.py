"""Retain a read-only plugin-verified child frontier for a truncated asset subtree."""
import json
import sys
from pathlib import Path

D = Path('resource/figma-design-dataset/2026-10-28-100ms-uc03-001')
incoming = Path(sys.argv[1])
v = json.loads(incoming.read_text())
m = json.loads((D / 'manifest.json').read_text())
assert m['freeze_status'] == 'unfrozen'
i = json.loads((D / 'verified-node-index.json').read_text())
proof = D / 'discovery' / ('native-frontier-' + v['nodeId'].replace(':', '-') + '.json')
proof.write_text(json.dumps(v, ensure_ascii=False, indent=2) + '\n')
parts = []
for c in v['children']:
    i[c['id']] = {'name': c['name'], 'type': c['type'].lower(), 'width': str(c['width']), 'height': str(c['height']), 'discovery_artifact': str(proof.relative_to(D))}
    if c['type'] == 'TEXT':
        continue
    parts.append(c['id'])
    m['nodes'].setdefault(c['id'], {'file_key': m['file_key'], 'frame_name': c['name'], 'type': c['type'].lower(), 'width': c['width'], 'height': c['height'], 'snapshot_dir': 'nodes/' + c['id'].replace(':', '-'), 'status': 'pending-capture', 'capture_role': 'asset-part'})
assert parts, 'A large unresolved export needs a non-empty verified child frontier'
i[v['nodeId']]['native_children'] = [c['id'] for c in v['children']]
m['nodes'][v['nodeId']]['asset_part_nodes'] = parts
(D / 'verified-node-index.json').write_text(json.dumps(i, ensure_ascii=False, indent=2) + '\n')
(D / 'manifest.json').write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
incoming.unlink()
print(json.dumps({'verified_frontier': v['nodeId'], 'asset_part_count': len(parts)}))
