"""Reconcile only the activated, unfrozen UC-03 capture; never infer asset equality."""
import hashlib
import json
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

D = Path('resource/figma-design-dataset/2026-10-28-100ms-uc03-001')
M = D / 'manifest.json'
m = json.loads(M.read_text())
assert m['freeze_status'] == 'unfrozen'
planning_only = (D / '.paced-capture-active').is_file()
assert not list(D.glob('.incoming-*')), 'Ingest received responses first'
roots = list(dict.fromkeys(m['use_cases']['UC-03']['node_ids']))
errors, reachable, tasks = [], set(), {}
refs, hashes, sources = 0, set(), set()

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def write(p, x):
    p.write_text(json.dumps(x, ensure_ascii=False, indent=2) + '\n')

# Retain every source alias. Sharing bytes does not imply identical Figma nodes.
for f in D.rglob('asset-map.json'):
    for a in json.loads(f.read_text()):
        refs += 1
        hashes.add(a['sha256'])
        sources.add(a['source_identifier'])
        p = D / a['local_path']
        if not p.is_file() or (not planning_only and digest(p) != a['sha256']):
            errors.append({'asset_map': str(f.relative_to(D)), 'missing_or_invalid': a['local_path']})

def visit(n, ancestors=()):
    if n in ancestors:
        errors.append({'cycle': n})
        return False
    reachable.add(n)
    x = m['nodes'][n]
    p = D / x['snapshot_dir']
    export = p / x.get('export_file', 'export.png')
    have_export = bool(x.get('export_captured')) and export.is_file() and export.stat().st_size > 0
    if not have_export:
        tasks[(x['file_key'], n, 'assets')] = {'file_key': x['file_key'], 'node_id': n, 'kind': 'assets', 'reason': 'missing verified export', 'capture_role': x['capture_role']}
    native_ok = False
    if x.get('native_svg_subtree_complete'):
        proof = json.loads((p / 'native-export.json').read_text())
        svg = D / proof['svg_file']
        native_ok = svg.is_file() and (planning_only or digest(svg) == proof['sha256']) and bool(proof['raw_image_coverage_source'])
    truncated = (x.get('svg_assets_truncated') or x.get('raw_images_truncated')) and not native_ok
    parts = list(dict.fromkeys(x.get('asset_part_nodes', [])))
    children_ok = [visit(c, ancestors + (n,)) for c in parts] if truncated else []
    assets_ok = have_export and (not truncated or bool(parts) and all(children_ok))
    if truncated and not parts:
        tasks[(x['file_key'], n, 'asset-discovery')] = {'file_key': x['file_key'], 'node_id': n, 'kind': 'asset-discovery', 'reason': 'truncated export without verified descendant frontier'}
    complete = assets_ok
    if n in roots:
        for name, kind in [('design-context.md', 'context'), ('screenshot.png', 'context')]:
            if not (p / name).is_file():
                tasks[(x['file_key'], n, kind)] = {'file_key': x['file_key'], 'node_id': n, 'kind': kind, 'reason': 'missing ' + name}
                complete = False
        complete = complete and x.get('context_captured') and x.get('screenshot_captured') and not x.get('context_sparse')
    x.update(asset_capture_complete=bool(assets_ok), truncation_resolved_by_descendants=bool(truncated and assets_ok), status='complete' if complete else 'partial-content')
    if (p / 'metadata.json').exists():
        meta = json.loads((p / 'metadata.json').read_text())
        meta.update(status=x['status'], asset_capture_complete=x['asset_capture_complete'], truncation_resolved_by_descendants=x['truncation_resolved_by_descendants'])
        write(p / 'metadata.json', meta)
    return bool(complete)

for n in roots:
    visit(n)
assert not errors, json.dumps(errors[:10])
for c in m['collections'].values():
    c['status'] = 'complete' if all(m['nodes'][n]['status'] == 'complete' for n in c['capture_node_ids']) else 'partial-content'
m['use_cases']['UC-03']['pending_node_ids'] = [n for n in roots if m['nodes'][n]['status'] != 'complete']
pending = sorted(tasks.values(), key=lambda x: (x['kind'], x['node_id']))
write(D / 'pending-tasks.json', pending)
files = defaultdict(list)
for p in (D / 'assets').iterdir():
    if p.is_file():
        files[p.stem if planning_only else digest(p)].append(str(p.relative_to(D)))
summary = {'required_snapshots': len(roots), 'contexts_persisted': sum(bool(m['nodes'][n].get('context_captured')) for n in roots), 'screenshots_persisted': sum(bool(m['nodes'][n].get('screenshot_captured')) for n in roots), 'exports_persisted': sum(bool(m['nodes'][n].get('export_captured')) for n in roots), 'complete_snapshots': sum(m['nodes'][n]['status'] == 'complete' for n in roots), 'truncated_snapshot_exports': sum(bool(m['nodes'][n].get('svg_assets_truncated') or m['nodes'][n].get('raw_images_truncated')) for n in roots), 'pending_asset_parts': sum(t.get('capture_role') == 'asset-part' for t in pending), 'unique_missing_requests': len(pending)}
now = datetime.now(timezone.utc).isoformat()
report = {'checked_at': now, 'dataset_id': m['dataset_id'], 'identity_rule': 'exact file_key + node_id + operation; asset bytes shared only by verified SHA-256', 'asset_references': refs, 'unique_asset_hashes': len(hashes), 'shared_byte_references': refs - len(hashes), 'unique_source_aliases_retained': len(sources), 'duplicate_physical_asset_groups': [v for v in files.values() if len(v) > 1], 'unreachable_manifest_nodes': sorted(set(m['nodes']) - reachable), 'summary': summary, 'integrity_errors': errors, 'pending_tasks': 'pending-tasks.json'}
report['integrity_checked'] = not planning_only
report['verification_mode'] = 'Planning only; new assets are validated by ingestion, full retained-file verification is required after capture' if planning_only else 'Full retained-file SHA-256 verification'
m.update(updated_at=now, summary=summary)
write(M, m)
write(D / 'deduplication-reconciliation.json', report)
if not planning_only:
    (D / 'checksums.sha256').write_text(''.join(digest(p) + '  ' + str(p.relative_to(D)) + '\n' for p in sorted(D.rglob('*')) if p.is_file() and p.name != 'checksums.sha256'))
print(json.dumps(report))
