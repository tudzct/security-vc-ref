"""Persist MCP capture responses, download transient assets, and retain resumable state.

Input response is transient and removed after ingestion; only local asset references remain.
"""
import base64
import concurrent.futures
import datetime
import hashlib
import json
import mimetypes
import os
from pathlib import Path
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

DS = Path(os.environ.get('FIGMA_CAPTURE_DATASET', 'resource/figma-design-dataset/2026-10-26-100ms-all-001'))

def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')

def sha(data):
    return hashlib.sha256(data).hexdigest()

def plan_asset_parts(manifest, node_id):
    node = manifest['nodes'][node_id]
    if not (node.get('svg_assets_truncated') or node.get('raw_images_truncated')):
        return
    index = json.loads((DS / 'verified-node-index.json').read_text())
    if 'native_children' in index.get(node_id, {}):
        parts = []
        for cid in index[node_id]['native_children']:
            d = index[cid]
            if d['type'] == 'text':
                continue
            parts.append(cid)
            manifest['nodes'].setdefault(cid, {'file_key': manifest['file_key'], 'frame_name': d['name'], 'type': d['type'], 'width': float(d['width']), 'height': float(d['height']), 'snapshot_dir': 'nodes/' + cid.replace(':', '-'), 'status': 'pending-capture', 'capture_role': 'asset-part'})
        node['asset_part_nodes'] = parts
        return
    source = index.get(node_id, {}).get('discovery_artifact')
    if not source:
        return
    if not source.endswith('.xml'):
        return
    source_path = DS / 'discovery' / Path(source).name
    if not source_path.is_file():
        source_path = Path(source)
    text = source_path.read_text()
    root = ET.fromstring(text)
    element = next((x for x in root.iter() if x.attrib.get('id') == node_id), None)
    if element is None:
        return
    parts = []
    for child in element:
        if child.tag == 'text' or child.attrib.get('visible') == 'false':
            continue
        cid = child.attrib['id']
        parts.append(cid)
        d = index[cid]
        manifest['nodes'].setdefault(cid, {'file_key': manifest['file_key'], 'frame_name': d['name'], 'type': d['type'], 'width': float(d['width']), 'height': float(d['height']), 'snapshot_dir': 'nodes/' + cid.replace(':', '-'), 'status': 'pending-capture', 'capture_role': 'asset-part'})
    node['asset_part_nodes'] = parts

def ingest(node_id, kind, incoming):
    response = json.loads(incoming.read_text())
    manifest = json.loads((DS / 'manifest.json').read_text())
    node = manifest['nodes'][node_id]
    target = DS / node['snapshot_dir']
    target.mkdir(parents=True, exist_ok=True)
    text = '\n\n'.join(c['text'] for c in response.get('content', []) if c.get('type') == 'text')
    if response.get('isError'):
        node['status'] = 'pending-rate-limit' if 'limit' in text.lower() else 'capture-error'
        node['last_error'] = text
        manifest['overall_status'] = node['status']
        write_json(DS / 'manifest.json', manifest)
        print(json.dumps({'node_id': node_id, 'status': node['status'], 'error': text}))
        return
    asset_map_path = target / 'asset-map.json'
    asset_map = json.loads(asset_map_path.read_text()) if asset_map_path.exists() else []
    asset_cache_path = DS / 'asset-cache.json'
    cache = json.loads(asset_cache_path.read_text()) if asset_cache_path.exists() else {}
    (DS / 'assets').mkdir(exist_ok=True)
    asset_source = next((c['text'] for c in response.get('content', []) if c.get('type') == 'text'), '')
    urls = set(re.findall(r'https://[^\s"\'<>`\\)]+', asset_source))
    urls = {u for u in urls if '/api/mcp/asset/' in u or 's3.' in u or 'amazonaws.com' in u}
    export_info = None
    if kind == 'assets':
        payload = next((json.loads(c['text']) for c in response['content'] if c.get('type') == 'text' and c['text'].lstrip().startswith('{')), {})
        export_info = payload.get('export')
        node['raw_images_truncated'] = payload.get('rawImagesTruncated', False)
        node['svg_assets_truncated'] = payload.get('svgAssetsTruncated', False)
        node['asset_export_received'] = bool(export_info)
    def download(url):
        key = sha(url.encode())
        if key in cache and (DS / cache[key]['local_path']).is_file():
            return url, cache[key]
        tmp = DS / 'assets' / ('.download-' + key)
        for attempt in range(2):
            result = subprocess.run(['curl', '-f', '-L', '--retry', '2', '--max-time', '90', '-sS', '-w', '%{http_code}', '-o', str(tmp), url], capture_output=True)
            if result.stdout.strip() != b'202':
                break
            if attempt < 1:
                time.sleep(1)
        if result.returncode:
            tmp.unlink(missing_ok=True)
            raise RuntimeError('asset download failed: ' + key + ', exit ' + str(result.returncode))
        data = tmp.read_bytes()
        if not data:
            tmp.unlink(missing_ok=True)
            raise RuntimeError('empty asset: ' + key + ', HTTP ' + result.stdout.decode().strip())
        ext = '.png' if data.startswith(b'\x89PNG') else '.jpg' if data.startswith(b'\xff\xd8') else '.svg' if b'<svg' in data[:2000] else '.webp' if data[8:12] == b'WEBP' else '.gif' if data.startswith(b'GIF8') else '.bin'
        digest = sha(data)
        path = DS / 'assets' / (digest + ext)
        if not path.exists():
            tmp.replace(path)
        else:
            tmp.unlink()
        return url, {'source_identifier': key, 'local_path': str(path.relative_to(DS)), 'sha256': digest, 'bytes': len(data), 'mime_type': mimetypes.guess_type(path.name)[0] or 'application/octet-stream'}
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        downloaded = dict(pool.map(download, sorted(urls)))
    for url, record in downloaded.items():
        cache[sha(url.encode())] = record
        if not any(x['source_identifier'] == record['source_identifier'] for x in asset_map):
            asset_map.append(record)
        text = text.replace(url, '../../' + record['local_path'])
    text = re.sub(r'https://www\.figma\.com/api/mcp/asset/[^\s"\'<>`\\)]+', '<temporary-asset-url-example>', text)
    write_json(asset_cache_path, cache)
    write_json(asset_map_path, asset_map)
    if kind == 'context':
        (target / 'design-context.md').write_text(text + '\n')
        screenshots = [c for c in response.get('content', []) if c.get('type') == 'image']
        if screenshots:
            (target / 'screenshot.png').write_bytes(base64.b64decode(screenshots[0]['data']))
        node['context_captured'] = True
        node['screenshot_captured'] = (target / 'screenshot.png').is_file()
        node['context_sparse'] = not bool(re.search(r'(export default|export function|function \w+\(|return \()', asset_source))
    if kind == 'assets':
        if export_info and export_info.get('url') in downloaded:
            record = downloaded[export_info['url']]
            source = DS / record['local_path']
            export_name = 'export' + source.suffix
            (target / export_name).write_bytes(source.read_bytes())
            node['export_file'] = export_name
            node['export_captured'] = True
        sanitized_payload = json.JSONDecoder().raw_decode(text.lstrip())[0]
        write_json(target / 'asset-export.json', sanitized_payload)
    node['captured_at'] = datetime.datetime.now(datetime.timezone.utc).isoformat()
    if os.environ.get('FIGMA_CAPTURE_SOURCE_FILE_KEY'):
        provenance = {'file_key': os.environ['FIGMA_CAPTURE_SOURCE_FILE_KEY'], 'node_id': node_id, 'operation': kind, 'captured_at': node['captured_at'], 'equivalence_artifact': 'docs/02-construction/preparation/100ms-uc03-figma-discovery/gmail-copy-equivalence.json'}
        node.setdefault('additional_capture_provenance', []).append(provenance)
    plan_asset_parts(manifest, node_id)
    node['status'] = 'complete' if all(node.get(k) for k in ['context_captured', 'screenshot_captured', 'export_captured']) and not any(node.get(k) for k in ['context_sparse', 'svg_assets_truncated', 'raw_images_truncated']) else 'partial-content'
    node['asset_capture_complete'] = bool(node.get('export_captured')) and not (node.get('svg_assets_truncated') or node.get('raw_images_truncated'))
    metadata = {k: node.get(k) for k in ['file_key', 'frame_name', 'type', 'width', 'height', 'captured_at', 'status', 'context_sparse', 'svg_assets_truncated', 'raw_images_truncated']}
    metadata.update({'dataset_version': manifest['dataset_version'], 'node_id': node_id, 'client_frameworks': 'react', 'client_languages': 'typescript,html,css', 'code_connect': 'default-enabled', 'capture_schema_version': '1.0'})
    if node.get('additional_capture_provenance'):
        metadata['additional_capture_provenance'] = node['additional_capture_provenance']
    write_json(target / 'metadata.json', metadata)
    write_json(DS / 'manifest.json', manifest)
    incoming.unlink()
    print(json.dumps({'node_id': node_id, 'kind': kind, 'status': node['status'], 'assets': len(downloaded), 'sparse': node.get('context_sparse'), 'svg_truncated': node.get('svg_assets_truncated')}, ensure_ascii=False))

if __name__ == '__main__':
    ingest(sys.argv[1], sys.argv[2], Path(sys.argv[3]))
