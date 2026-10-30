"""Freeze only after exact offline evidence is complete; preserve inherited datasets."""
import hashlib
import json
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path

D = Path('resource/figma-design-dataset/2026-10-29-100ms-uc11-001')
M = D / 'manifest.json'
m = json.loads(M.read_text())
assert m['freeze_status'] == 'unfrozen'
assert not list(Path('docs/02-construction/preparation/100ms-uc11').glob('*incoming.json'))
assert not list(Path('docs/02-construction/preparation/100ms-uc11').glob('.download-*'))
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
write = lambda p, v: Path(p).write_text(json.dumps(v, ensure_ascii=False, indent=2) + '\n')
roots = m['use_cases']['UC-11']['node_ids']
assert len(roots) == len(set(roots)) == 280
old_checksums = dict((p, h) for h, p in (line.split('  ', 1) for line in (D / 'checksums.sha256').read_text().splitlines()))
for rel, expected in old_checksums.items():
    if rel.startswith('../'):
        assert sha(D / rel) == expected, rel
for source in m['shared_capture_sources']:
    assert 'sha256:' + sha(source['manifest']) == source['manifest_checksum']
for nid in roots:
    n = m['nodes'][nid]
    p = (D / n['snapshot_dir']).resolve()
    owner = next(x for x in p.parents if (x / 'manifest.json').is_file())
    for filename in ['design-context.md', 'metadata.json', 'screenshot.png', 'asset-map.json', n.get('export_file', 'export.png')]:
        assert (p / filename).is_file() and (p / filename).stat().st_size, (nid, filename)
    text = (p / 'design-context.md').read_text()
    assert not re.search(r'https://(?:www\.)?figma\.com/api/mcp/asset/', text), nid
    assert '<unavailable-asset-' not in text, nid
    assert not n.get('context_sparse') and n.get('context_captured') and n.get('screenshot_captured'), nid
    for a in json.loads((p / 'asset-map.json').read_text()):
        assert sha(owner / a['local_path']) == a['sha256'], (nid, a['local_path'])
    if owner != D.resolve():
        assert n['status'] == 'complete' and n['asset_capture_complete'], nid
        continue
    proof_path = p / 'native-export.json'
    assert proof_path.is_file(), nid
    proof = json.loads(proof_path.read_text())
    assert sha(D / proof['svg_file']) == proof['sha256'], nid
    assert proof['raw_image_coverage_source'] == nid and proof['mutated_node_ids'] == [], nid
    ae = json.loads((p / 'asset-export.json').read_text())
    assert ae['rawImagesTruncated'] is False, nid
    for ref in proof['image_refs']:
        found = list((D / 'assets').glob(ref['sha256'] + '.*'))
        assert len(found) == 1 and sha(found[0]) == ref['sha256'], nid
    if n.get('asset_part_nodes'):
        n['superseded_asset_part_nodes'] = n.pop('asset_part_nodes')
    n.update(status='complete', asset_capture_complete=True, native_svg_subtree_complete=True, native_export_proof=str(proof_path.relative_to(D.resolve())), raw_image_coverage_source=nid, missing_files=[])
    write(p / 'metadata.json', dict(n, dataset_version=D.name, node_id=nid))
    for history in p.glob('unresolved-*-assets.json'):
        record = json.loads(history.read_text())
        record.update(status='resolved', resolution='Fresh complete local context/assets and exact native SVG reconstruction; retained as capture history only.')
        write(history, record)
for nid, n in m['nodes'].items():
    if nid not in roots and not n.get('snapshot_dir', '').startswith('../'):
        assert n.get('capture_role') == 'asset-part', nid
        n.update(status='superseded', capture_role='superseded-asset-part', superseded_reason='Exact verified complete native ancestor export covers the full SVG subtree.')
for collection in m['collections'].values():
    assert all(m['nodes'][n]['status'] == 'complete' for n in collection['capture_node_ids'])
    collection['status'] = 'complete'
now = datetime.now(timezone.utc).isoformat()
m['use_cases']['UC-11'].update(status='complete', pending_node_ids=[])
m['capture_history'] = {'previous_blocker': m.pop('capture_blocker', None), 'recovered_at': now, 'method': 'Fresh official plugin context/assets and exact SHA-256-checked native SVG exports in bounded LZW transfers; all image bytes matched local raw assets; no canvas mutations.'}
font = Path('finalsource/fe/public/preview-fonts/Inter-3.19.woff2')
out = D / 'assets' / (sha(font) + '.woff2')
shutil.copy2(font, out)
m['local_font_reference'] = {'family': 'Inter', 'file': str(out.relative_to(D)), 'sha256': sha(out), 'source': str(font)}
m.update(overall_status='complete', freeze_status='frozen', frozen_at=now, updated_at=now, summary={'required_snapshots': len(roots), 'complete_snapshots': len(roots), 'pending_snapshots': 0}, validation={'passed': True, 'method': 'Required files, complete non-sparse local contexts, raw-image inventory bounds, exact native SVG/image SHA-256, local asset maps and inherited source checksums; inherited evidence unchanged.'})
write(D / 'pending-tasks.json', [])
write(M, m)
checksums = {rel: digest for rel, digest in old_checksums.items() if rel.startswith('../')}
for f in D.rglob('*'):
    if f.is_file() and f.name != 'checksums.sha256' and not f.name.startswith('.download-'):
        checksums[str(f.relative_to(D))] = sha(f)
(D / 'checksums.sha256').write_text(''.join(digest + '  ' + rel + '\n' for rel, digest in sorted(checksums.items())))
print(json.dumps({'status': 'complete', 'frozen': True, 'summary': m['summary']}))
