"""Verify every image fill in a plugin-enumerated subtree against retained bytes."""
import hashlib
import json
import sys
from pathlib import Path

D = Path('resource/figma-design-dataset/2026-10-28-100ms-uc03-001')
incoming = Path(sys.argv[1])
v = json.loads(incoming.read_text())
m = json.loads((D / 'manifest.json').read_text())
assert m['freeze_status'] == 'unfrozen'
n = m['nodes'][v['nodeId']]
assert v['visited_nodes'] > 0 and v['includes_hidden_nodes'] is True
images = []
for image in v['images']:
    paths = list((D / 'assets').glob(image['sha256'] + '.*'))
    assert len(paths) == 1, 'Missing original image bytes: ' + image['sha256']
    data = paths[0].read_bytes()
    assert len(data) == image['bytes'] and hashlib.sha256(data).hexdigest() == image['sha256']
    images.append({**image, 'local_path': str(paths[0].relative_to(D))})
target = D / n['snapshot_dir']
prior = json.loads((target / 'asset-export.json').read_text())
known = set()
provider_images = []
for image in prior.get('rawImages', []):
    p = (target / image['url']).resolve()
    assert p.is_relative_to(D.resolve()) and p.is_file()
    digest = hashlib.sha256(p.read_bytes()).hexdigest()
    known.add(digest)
    provider_images.append({'sha256': digest, 'local_path': str(p.relative_to(D.resolve())), 'bytes': p.stat().st_size})
actual = {image['sha256'] for image in images}
v.update(images=images, complete=True, provider_raw_images=provider_images, provider_reported_raw_images_truncated=bool(prior.get('rawImagesTruncated')), provider_images_not_in_subtree_paints=sorted(known - actual), method='Enumerate every image paint in the selected subtree, including hidden descendants, and match exact original image-byte SHA-256 to local assets. Separately retain and verify every raw image returned by the provider, including images absent from this bounded paint inventory; no images are discarded.')
proof = target / 'raw-image-inventory.json'
proof.write_text(json.dumps(v, ensure_ascii=False, indent=2) + '\n')
n.update(raw_image_inventory_complete=True, raw_image_inventory_proof=str(proof.relative_to(D)))
(D / 'manifest.json').write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
incoming.unlink()
print(json.dumps({'node_id': v['nodeId'], 'verified_original_images': len(images)}))
