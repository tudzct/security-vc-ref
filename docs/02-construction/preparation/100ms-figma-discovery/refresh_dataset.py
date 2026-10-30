"""Recompute capture readiness and checksums without claiming missing evidence."""
import datetime
import hashlib
import json
import os
from pathlib import Path

DS = Path(os.environ.get('FIGMA_CAPTURE_DATASET', 'resource/figma-design-dataset/2026-10-26-100ms-all-001'))

def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')

def refresh():
    m = json.loads((DS / 'manifest.json').read_text())
    nodes = m['nodes']
    def asset_ok(nid, visiting=None):
        visiting = set() if visiting is None else visiting
        if nid in visiting:
            return False
        n = nodes[nid]
        if n.get('no_renderable_assets') and (DS / n['snapshot_dir'] / 'no-asset-proof.json').is_file():
            return True
        if not n.get('export_captured'):
            return False
        if not (n.get('svg_assets_truncated') or n.get('raw_images_truncated')):
            return True
        children = n.get('asset_part_nodes', [])
        return bool(children) and all(asset_ok(cid, visiting | {nid}) for cid in children)
    for nid, n in nodes.items():
        target = DS / n['snapshot_dir']
        n['asset_capture_complete'] = asset_ok(nid)
        n['truncation_resolved_by_descendants'] = bool(n.get('asset_part_nodes')) and n['asset_capture_complete']
        required = ['design-context.md', 'metadata.json', 'screenshot.png', 'asset-map.json', n.get('export_file', 'export.png')]
        n['missing_files'] = [f for f in required if not (target / f).is_file() or not (target / f).stat().st_size]
        complete = not n['missing_files'] and n.get('context_captured') and n.get('screenshot_captured') and not n.get('context_sparse') and n['asset_capture_complete']
        n['status'] = 'complete' if complete else 'partial-content' if n.get('context_captured') or n.get('export_captured') else 'pending-capture'
        if (target / 'metadata.json').exists():
            meta = json.loads((target / 'metadata.json').read_text())
            meta.update({'status': n['status'], 'asset_capture_complete': n['asset_capture_complete'], 'truncation_resolved_by_descendants': n['truncation_resolved_by_descendants']})
            write(target / 'metadata.json', meta)
    queue = json.loads((DS / 'capture-queue.json').read_text())
    for uid, uc in m['use_cases'].items():
        uc['node_id'] = uc['node_ids'][0]
        required = set(uc['node_ids'])
        for nid in uc['node_ids']:
            required.update(nodes[nid].get('required_capture_nodes', []))
        uc['pending_node_ids'] = sorted(n for n in required if nodes[n]['status'] != 'complete')
        uc['status'] = 'complete' if not uc['pending_node_ids'] else 'partial-content'
    m['complete_nodes'] = sum(n['status'] == 'complete' for n in nodes.values())
    m['summary'] = {'mapped_use_cases': len(m['use_cases']), 'mapped_targets': len(set(n for u in m['use_cases'].values() for n in u['node_ids'])), 'required_capture_units': len(queue), 'contexts_captured': sum(bool(n.get('context_captured')) for n in nodes.values()), 'exports_captured': sum(bool(n.get('export_captured')) for n in nodes.values()), 'complete_capture_units': sum(nodes[n]['status'] == 'complete' for n in queue), 'complete_use_cases': sum(u['status'] == 'complete' for u in m['use_cases'].values()), 'truncated_nodes_unresolved': sum(bool(n.get('svg_assets_truncated') or n.get('raw_images_truncated')) and not n['asset_capture_complete'] for n in nodes.values())}
    pending = [{'node_id': n, 'kind': k} for n in queue for k, flag in [('context', 'context_captured'), ('assets', 'export_captured')] if not nodes[n].get(flag)]
    extras = set()
    for n in nodes.values():
        for cid in n.get('asset_part_nodes', []):
            if not nodes[cid].get('export_captured') and not nodes[cid].get('no_renderable_assets'):
                extras.add(cid)
    pending += [{'node_id': n, 'kind': 'assets'} for n in sorted(extras) if not any(t['node_id'] == n and t['kind'] == 'assets' for t in pending)]
    m['overall_status'] = 'complete' if m['summary']['complete_use_cases'] == len(m['use_cases']) else 'partial-content'
    m['updated_at'] = datetime.datetime.now(datetime.timezone.utc).isoformat()
    write(DS / 'pending-tasks.json', pending)
    write(DS / 'manifest.json', m)
    lines = []
    for p in sorted(DS.rglob('*')):
        if p.is_file() and p.name != 'checksums.sha256' and not p.name.startswith('.download-'):
            lines.append(hashlib.sha256(p.read_bytes()).hexdigest() + '  ' + str(p.relative_to(DS)))
    (DS / 'checksums.sha256').write_text('\n'.join(lines) + '\n')
    print(json.dumps(m['summary']))

if __name__ == '__main__':
    refresh()
