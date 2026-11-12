"""Validate and freeze the UC-02 capture without changing any existing dataset."""
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

DS = Path('resource/figma-design-dataset/2026-10-27-100ms-uc02-001')
p = DS / 'manifest.json'
m = json.loads(p.read_text())
assert m.get('freeze_status') != 'frozen', 'Never change an already frozen version'
roots = m['use_cases']['UC-02']['node_ids']
errors = []

def asset_ok(n, seen=None):
    seen = set() if seen is None else seen
    if n in seen:
        return False
    x = m['nodes'][n]
    d = DS / x['snapshot_dir']
    if x.get('no_renderable_assets'):
        return (d / 'no-asset-proof.json').is_file()
    if x.get('native_svg_subtree_complete'):
        proof = json.loads((d / 'native-export.json').read_text())
        svg = DS / proof['svg_file']
        return svg.is_file() and hashlib.sha256(svg.read_bytes()).hexdigest() == proof['sha256'] and bool(proof['raw_image_coverage_source'])
    f = d / x.get('export_file', 'export.png')
    if not x.get('export_captured') or not f.is_file() or not f.stat().st_size:
        return False
    if x.get('svg_assets_truncated') or x.get('raw_images_truncated'):
        return bool(x.get('asset_part_nodes')) and all(asset_ok(c, seen | {n}) for c in x['asset_part_nodes'])
    return True

# A complete native SVG supersedes an unsupported nested-ID capture frontier.
reachable = set()
def visit(n):
    if n in reachable:
        return
    reachable.add(n)
    x = m['nodes'][n]
    if x.get('native_svg_subtree_complete'):
        if x.get('asset_part_nodes'):
            x['superseded_asset_part_nodes'] = x['asset_part_nodes']
            x['asset_part_nodes'] = []
        return
    for c in x.get('asset_part_nodes', []):
        visit(c)
for n in roots:
    visit(n)
m['nodes'] = {n: x for n, x in m['nodes'].items() if n in reachable}
for n, x in m['nodes'].items():
    d = DS / x['snapshot_dir']
    complete = asset_ok(n)
    x['asset_capture_complete'] = complete
    x['truncation_resolved_by_descendants'] = bool(x.get('asset_part_nodes')) and complete
    missing = []
    if n in roots:
        files = ['design-context.md', 'metadata.json', 'screenshot.png', 'asset-map.json', x.get('export_file', 'export.png')]
        missing = [f for f in files if not (d / f).is_file() or not (d / f).stat().st_size]
        complete = complete and not missing and x.get('context_captured') and not x.get('context_sparse')
        x['missing_files'] = missing
    x['status'] = 'complete' if complete else 'partial-content'
    if not complete:
        errors.append({'node': n, 'missing': missing, 'asset_complete': x['asset_capture_complete']})
    if (d / 'metadata.json').exists():
        meta = json.loads((d / 'metadata.json').read_text())
        meta.update(dataset_version=DS.name, status=x['status'], asset_capture_complete=x['asset_capture_complete'], truncation_resolved_by_descendants=x['truncation_resolved_by_descendants'])
        (d / 'metadata.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n')
for f in DS.rglob('asset-map.json'):
    for a in json.loads(f.read_text()):
        target = DS / a['local_path']
        if not target.is_file() or not target.stat().st_size or hashlib.sha256(target.read_bytes()).hexdigest() != a['sha256']:
            errors.append({'asset': a['local_path'], 'map': str(f)})
for f in DS.rglob('design-context.md'):
    if re.search(r'https://(?:www\.)?figma.com/api/mcp/asset/[a-zA-Z0-9-]+', f.read_text()):
        errors.append({'temporary_url': str(f)})
for c in m['collections'].values():
    c['status'] = 'complete' if all(m['nodes'][n]['status'] == 'complete' for n in c['capture_node_ids']) else 'partial-content'
u = m['use_cases']['UC-02']
u['pending_node_ids'] = [n for n in roots if m['nodes'][n]['status'] != 'complete']
u['status'] = 'complete' if not errors else 'partial-content'
now = datetime.now(timezone.utc).isoformat()
m.update(overall_status=u['status'], updated_at=now, source_mapping_checksum='sha256:' + hashlib.sha256(Path(m['source_mapping']).read_bytes()).hexdigest(), complete_nodes=sum(x['status'] == 'complete' for x in m['nodes'].values()))
m['summary'] = {'mapped_use_cases': 1, 'source_collections': 4, 'snapshot_count': len(roots), 'complete_snapshots': sum(m['nodes'][n]['status'] == 'complete' for n in roots), 'asset_part_count': len(m['nodes']) - len(roots), 'validation_error_count': len(errors)}
m['validation'] = {'method': 'offline required files, recursive export coverage, exact native SVG with ancestor original-image coverage, asset SHA-256, temporary URL absence', 'errors': errors, 'passed': not errors}
if not errors:
    m.update(freeze_status='frozen', frozen_at=now)
p.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n')
for f in DS.rglob('.download-*'):
    f.unlink()
(DS / 'checksums.sha256').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest() + '  ' + str(f.relative_to(DS)) + '\n' for f in sorted(DS.rglob('*')) if f.is_file() and f.name != 'checksums.sha256'))
print(json.dumps({'summary': m['summary'], 'status': m['overall_status'], 'errors': errors[:15]}))
raise SystemExit(0 if not errors else 1)
