"""Retain exact native SVG exports for nested instance IDs unsupported by download_assets."""
import hashlib
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

DS = Path('resource/figma-design-dataset/2026-10-27-100ms-uc01-001')
incoming = Path(sys.argv[1])
data = json.loads(incoming.read_text())
m = json.loads((DS / 'manifest.json').read_text())
nodes = m['nodes']
parents = {}
for nid, node in nodes.items():
    for child in node.get('asset_part_nodes', []):
        parents.setdefault(child, []).append(nid)

def raw_source(nid, seen=None):
    seen = set() if seen is None else seen
    if nid in seen:
        return None
    n = nodes[nid]
    if n.get('export_captured') and n.get('raw_images_truncated') is False and (DS / n['snapshot_dir'] / 'asset-export.json').is_file():
        return nid
    for pid in parents.get(nid, []):
        source = raw_source(pid, seen | {nid})
        if source:
            return source
    return None

completed = []
for part in data['parts']:
    if part.get('tooLarge'):
        continue
    nid = part['nodeId']
    node = nodes[nid]
    svg = part['svg']
    root = ET.fromstring(svg)
    assert root.tag.endswith('svg')
    for el in root.iter():
        for key, value in el.attrib.items():
            if key.endswith('href'):
                assert value.startswith(('#', 'data:')), 'Native SVG retains an external image dependency'
    coverage = raw_source(nid)
    assert coverage, 'Native SVG requires a verified ancestor with a complete raw-image export'
    b = svg.encode()
    h = hashlib.sha256(b).hexdigest()
    rel = 'assets/' + h + '.svg'
    (DS / rel).write_bytes(b)
    target = DS / node['snapshot_dir']
    target.mkdir(parents=True, exist_ok=True)
    (target / 'export.svg').write_bytes(b)
    record = {'source_identifier': 'figma-node:' + nid, 'local_path': rel, 'sha256': h, 'bytes': len(b), 'mime_type': 'image/svg+xml'}
    (target / 'asset-map.json').write_text(json.dumps([record], indent=2) + '\n')
    proof = {k: v for k, v in part.items() if k != 'svg'}
    proof.update({'method': 'Figma Plugin API exportAsync SVG_STRING', 'svg_file': rel, 'sha256': h, 'raw_image_coverage_source': coverage, 'mutated_node_ids': []})
    (target / 'native-export.json').write_text(json.dumps(proof, ensure_ascii=False, indent=2) + '\n')
    node.update({'export_captured': True, 'export_file': 'export.svg', 'native_svg_subtree_complete': True, 'raw_image_coverage_source': coverage, 'asset_capture_method': 'native-svg-with-ancestor-raw-image-coverage', 'asset_capture_complete': True})
    (target / 'metadata.json').write_text(json.dumps({'dataset_version': m['dataset_version'], 'node_id': nid, **node}, ensure_ascii=False, indent=2) + '\n')
    completed.append(nid)
(DS / 'manifest.json').write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
incoming.unlink()
print(json.dumps({'native_parts_persisted': completed}))
