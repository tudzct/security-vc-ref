"""Freeze UC-03 only after full offline completeness and integrity validation."""
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

D = Path('resource/figma-design-dataset/2026-10-28-100ms-uc03-001')
M = D / 'manifest.json'
m = json.loads(M.read_text())
assert m['freeze_status'] == 'unfrozen'
assert not (D / '.paced-capture-active').exists(), 'Run full verification after ending capture planning mode'
assert json.loads((D / 'deduplication-reconciliation.json').read_text()).get('integrity_checked') is True
assert not list(D.glob('.*incoming*')), 'Persist every received response first'
assert not json.loads((D / 'pending-tasks.json').read_text()), 'Missing capture requests remain'
roots = m['use_cases']['UC-03']['node_ids']
assert len(roots) == len(set(roots)) == 171
for n in roots:
    x = m['nodes'][n]
    assert x['status'] == 'complete' and x['asset_capture_complete'], n
    p = D / x['snapshot_dir']
    for f in ['design-context.md', 'metadata.json', 'screenshot.png', 'asset-map.json', 'export.png']:
        assert (p / f).is_file() and (p / f).stat().st_size > 0, (n, f)
    assert not x.get('context_sparse'), n
    assert json.loads((p / 'metadata.json').read_text())['status'] == 'complete', n
for p in D.rglob('asset-map.json'):
    for a in json.loads(p.read_text()):
        f = D / a['local_path']
        assert f.is_file() and hashlib.sha256(f.read_bytes()).hexdigest() == a['sha256'], f
for p in D.rglob('design-context.md'):
    assert not re.search(r'https://(?:www\.)?figma.com/api/mcp/asset/[a-zA-Z0-9-]+', p.read_text()), p
for p in D.rglob('raw-image-inventory.json'):
    proof = json.loads(p.read_text())
    assert proof['complete'] and proof['includes_hidden_nodes']
    for image in proof['images'] + proof.get('provider_raw_images', []):
        assert hashlib.sha256((D / image['local_path']).read_bytes()).hexdigest() == image['sha256']
for c in m['collections'].values():
    assert c['status'] == 'complete'
active = set()
def visit(n):
    if n in active:
        return
    active.add(n)
    x = m['nodes'][n]
    assert x['status'] == 'complete' and x['asset_capture_complete'], n
    if not x.get('native_svg_subtree_complete') and (x.get('svg_assets_truncated') or x.get('raw_images_truncated')):
        for child in x.get('asset_part_nodes', []):
            visit(child)
for n in roots:
    visit(n)
# Keep abandoned discovery evidence, clearly distinguished from required coverage.
superseded = sorted(set(m['nodes']) - active)
for n in superseded:
    x = m['nodes'][n]
    assert x['capture_role'] == 'asset-part', n
    x['superseded_previous_status'] = x['status']
    x.update(status='superseded', capture_role='superseded-asset-part', superseded_reason='A verified complete native ancestor export covers this discovery frontier')
    p = D / x['snapshot_dir'] / 'metadata.json'
    if p.exists():
        meta = json.loads(p.read_text())
        meta.update(status=x['status'], capture_role=x['capture_role'], superseded_reason=x['superseded_reason'])
        p.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n')
m['superseded_frontier_node_ids'] = superseded
m['summary']['superseded_frontier_nodes'] = len(superseded)
m['summary']['active_coverage_nodes'] = len(active)
now = datetime.now(timezone.utc).isoformat()
review_snapshot = D / 'discovery' / 'frozen-figma-link-review.md'
review_snapshot.write_bytes(Path(m['source_mapping']).read_bytes())
m['frozen_source_mapping'] = str(review_snapshot.relative_to(D))
for source in m.get('alternate_capture_sources', []):
    original = Path(source['equivalence_artifact'])
    retained = D / 'discovery' / 'gmail-copy-equivalence.json'
    retained.write_bytes(original.read_bytes())
    source['frozen_equivalence_artifact'] = str(retained.relative_to(D))
    source['equivalence_checksum'] = 'sha256:' + hashlib.sha256(retained.read_bytes()).hexdigest()
    metadata_snapshots = []
    for original_metadata in original.parent.glob('gmail-copy-*.txt'):
        retained_metadata = D / 'discovery' / original_metadata.name
        retained_metadata.write_bytes(original_metadata.read_bytes())
        metadata_snapshots.append(str(retained_metadata.relative_to(D)))
    source['frozen_equivalence_metadata'] = sorted(metadata_snapshots)
m.update(overall_status='complete', freeze_status='frozen', frozen_at=now, updated_at=now)
m['source_mapping_checksum'] = 'sha256:' + hashlib.sha256(Path(m['source_mapping']).read_bytes()).hexdigest()
m['use_cases']['UC-03'].update(status='complete', pending_node_ids=[])
if m.get('capture_blocker'):
    m['resolved_capture_blocker'] = m.pop('capture_blocker')
m['validation'] = {'passed': True, 'complete_dataset': True, 'errors': [], 'method': 'All 171 snapshot contexts, screenshots, PNG exports, metadata and recursive/native vector coverage; exact embedded-image SHA-256 restoration; asset-map SHA-256; temporary-URL absence'}
M.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
(D / 'checksums.sha256').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest() + '  ' + str(p.relative_to(D)) + '\n' for p in sorted(D.rglob('*')) if p.is_file() and p.name != 'checksums.sha256'))
print(json.dumps({'dataset_id': m['dataset_id'], 'status': m['overall_status'], 'frozen': True, 'summary': m['summary']}))
