"""Retain exact native SVG exports for nested instance IDs unsupported by download_assets."""
import hashlib
import base64
import zlib
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

DS = Path('resource/figma-design-dataset/2026-10-28-100ms-uc03-001')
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
    if n.get('raw_image_inventory_complete'):
        proof = json.loads((DS / n['raw_image_inventory_proof']).read_text())
        assert proof['complete'] and proof['includes_hidden_nodes']
        for image in proof['images']:
            assert hashlib.sha256((DS / image['local_path']).read_bytes()).hexdigest() == image['sha256']
        return nid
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
    if part.get('wire_encoding') == 'deflate-raw-base64':
        decoded = zlib.decompress(base64.b64decode(part['encoded_svg'], validate=True), -15)
        assert hashlib.sha256(decoded).hexdigest() == part['compact_sha256']
        svg = decoded.decode('utf-8')
    elif part.get('wire_encoding') == 'lzw16le-base64':
        wire = base64.b64decode(part['encoded_svg'], validate=True)
        assert len(wire) % 2 == 0
        codes = [wire[j] | wire[j + 1] << 8 for j in range(0, len(wire), 2)]
        dictionary = [bytes([j]) for j in range(256)]
        word = dictionary[codes[0]]
        decoded = bytearray(word)
        for code in codes[1:]:
            entry = dictionary[code] if code < len(dictionary) else word + word[:1] if code == len(dictionary) else None
            assert entry is not None, 'Invalid LZW stream'
            decoded.extend(entry)
            if len(dictionary) < 65535:
                dictionary.append(word + entry[:1])
            word = entry
        assert hashlib.sha256(decoded).hexdigest() == part['compact_sha256']
        svg = decoded.decode('utf-8')
    else:
        svg = part['svg']
    for ref in part.get('image_refs', []):
        candidates = list((DS / 'assets').glob(ref['sha256'] + '.*'))
        assert len(candidates) == 1, 'Embedded image must already exist with an exact SHA-256 match'
        image_bytes = candidates[0].read_bytes()
        assert hashlib.sha256(image_bytes).hexdigest() == ref['sha256']
        token = '__FIGMA_IMAGE_SHA256_' + ref['sha256'] + '__'
        assert token in svg
        svg = svg.replace(token, 'data:' + ref['mime_type'] + ';base64,' + base64.b64encode(image_bytes).decode('ascii'))
    assert '__FIGMA_IMAGE_SHA256_' not in svg
    if 'originalLength' in part:
        assert len(svg) == part['originalLength'], 'Reconstructed SVG must preserve the exact source length'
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
    map_path = target / 'asset-map.json'
    aliases = json.loads(map_path.read_text()) if map_path.exists() else []
    if not any(a['source_identifier'] == record['source_identifier'] for a in aliases):
        aliases.append(record)
    map_path.write_text(json.dumps(aliases, indent=2) + '\n')
    proof = {k: v for k, v in part.items() if k not in {'svg', 'encoded_svg'}}
    proof.update({'method': 'Figma Plugin API exportAsync SVG_STRING', 'svg_file': rel, 'sha256': h, 'raw_image_coverage_source': coverage, 'mutated_node_ids': []})
    if node.get('raw_image_inventory_proof'):
        proof['raw_image_inventory_proof'] = node['raw_image_inventory_proof']
        inventory = json.loads((DS / node['raw_image_inventory_proof']).read_text())
        assert {r['sha256'] for r in part.get('image_refs', [])} <= {r['sha256'] for r in inventory['images']}, 'Native SVG must use only verified source image paints'
    (target / 'native-export.json').write_text(json.dumps(proof, ensure_ascii=False, indent=2) + '\n')
    node.update({'export_captured': True, 'export_file': node.get('export_file', 'export.svg'), 'native_svg_subtree_complete': True, 'raw_image_coverage_source': coverage, 'asset_capture_method': 'native-svg-with-ancestor-raw-image-coverage', 'asset_capture_complete': True})
    (target / 'metadata.json').write_text(json.dumps({'dataset_version': m['dataset_version'], 'node_id': nid, **node}, ensure_ascii=False, indent=2) + '\n')
    completed.append(nid)
(DS / 'manifest.json').write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
incoming.unlink()
print(json.dumps({'native_parts_persisted': completed}))
