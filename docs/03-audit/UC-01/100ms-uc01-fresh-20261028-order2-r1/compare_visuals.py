"""Measure retained browser renderings against the frozen native Figma exports."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
EVIDENCE = Path(__file__).resolve().parent
DATASET = ROOT / 'resource/figma-design-dataset/2026-10-27-100ms-uc01-001'
MANIFEST = json.loads((DATASET / 'manifest.json').read_text())
INVENTORY = json.loads((ROOT / 'docs/02-construction/implementation/UC-01/runs/100ms-uc01-fresh-20261028-order2-r1/visual-inventory.json').read_text())


def local_mean(values, size=7):
    pad = size // 2
    padded = np.pad(values, ((pad, pad), (pad, pad)), mode='reflect')
    sums = np.pad(padded, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    return (sums[size:, size:] - sums[:-size, size:] - sums[size:, :-size] + sums[:-size, :-size]) / (size * size)


def similarity(reference, actual):
    weights = np.array([.299, .587, .114])
    left, right = reference @ weights, actual @ weights
    mean_left, mean_right = local_mean(left), local_mean(right)
    variance_left = (local_mean(left * left) - mean_left ** 2) * 49 / 48
    variance_right = (local_mean(right * right) - mean_right ** 2) * 49 / 48
    covariance = (local_mean(left * right) - mean_left * mean_right) * 49 / 48
    scores = ((2 * mean_left * mean_right + 6.5025) * (2 * covariance + 58.5225)) / ((mean_left ** 2 + mean_right ** 2 + 6.5025) * (variance_left + variance_right + 58.5225))
    foreground = np.max(reference, axis=2) > 20
    return float(scores[3:-3, 3:-3].mean()), float(scores[foreground].mean()) if foreground.any() else None


units = {unit['capture_node_id']: unit for unit in INVENTORY['capture_units']}
observations = json.loads((EVIDENCE / 'visual-dom-lossless.json').read_text())
rows = []
for observation in observations:
    node_id = observation['frame']
    reference_path = DATASET / MANIFEST['nodes'][node_id]['snapshot_dir'] / 'export.png'
    render_path = EVIDENCE / (node_id.replace(':', '-') + '.png')
    reference = np.asarray(Image.open(reference_path).convert('RGB'), dtype=float)
    actual = np.asarray(Image.open(render_path).convert('RGB'), dtype=float)
    if reference.shape != actual.shape:
        raise ValueError(f'Native image dimensions differ for {node_id}: {reference.shape} vs {actual.shape}')
    score, foreground_score = similarity(reference, actual)
    expected = set(units[node_id]['expected_node_ids'])
    observed = {node['id'] for node in observation['nodes']}
    rows.append({
        'node_id': node_id, 'name': MANIFEST['nodes'][node_id]['frame_name'],
        'ssim': round(score, 6), 'foreground_ssim': round(foreground_score, 6) if foreground_score is not None else None,
        'reference': str(reference_path.relative_to(ROOT)), 'render': str(render_path.relative_to(ROOT)),
        'expected_node_count': len(expected), 'observed_node_count': len(observed),
        'missing_expected_node_ids': sorted(expected - observed), 'passed_similarity': score >= .90,
    })

report = {
    'metric': 'Luminance SSIM; uniform 7x7 windows; sample covariance; K1=.01, K2=.03, L=255; exclude 3px border',
    'threshold': .90, 'reference': 'Native export.png, not the scaled screenshot.png',
    'render_format': 'Lossless Chrome DevTools PNG at devicePixelRatio 1; no rescaling',
    'measurement_correction': 'Browser Use JPEG compression disproportionately degraded dense header text. Native lossless PNG removes that measurement artifact; the SSIM formula and .90 threshold are unchanged. Retain jpeg-comparison.json as diagnostic evidence.',
    'limitations': [
        'The dataset names Inter but supplies no font binary. The implementation freezes official Inter 3.19; see font-provenance.json for this visual inference.',
        'Browser font rasterization and color handling can differ from the Figma renderer.',
        '390x80 header components are cropped at native size from the minimum 160px browser viewport.',
        'Captured portraits are immutable dataset assets. No actual camera or microphone media is retained.',
    ],
    'frames': rows, 'mean_ssim': round(sum(row['ssim'] for row in rows) / len(rows), 6),
    'minimum_ssim': min(row['ssim'] for row in rows),
    'failed_nodes': [row['node_id'] for row in rows if not row['passed_similarity']],
}
(EVIDENCE / 'visual-comparison.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps({'mean_ssim': report['mean_ssim'], 'minimum_ssim': report['minimum_ssim'], 'failed_nodes': report['failed_nodes'], 'rows': [{key: row[key] for key in ['node_id', 'ssim', 'foreground_ssim', 'missing_expected_node_ids']} for row in rows]}, indent=2))
