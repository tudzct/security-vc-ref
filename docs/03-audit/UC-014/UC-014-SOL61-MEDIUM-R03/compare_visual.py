"""Measure unmasked MS-SSIM against the frozen reference, without modifying images."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument('runtime')
parser.add_argument('output')
args = parser.parse_args()
reference = 'resource/figma-design-dataset/2026-10-11-004/nodes/416-6052/export.png'
ref = Image.open(reference).convert('RGB').resize((1440, 1024), Image.Resampling.LANCZOS)
actual = Image.open(args.runtime).convert('RGB')
if actual.size != (1440, 1024):
    raise ValueError('Expected natural reference viewport 1440x1024')
a = np.dot(np.array(ref, dtype=float), [.299, .587, .114])
b = np.dot(np.array(actual, dtype=float), [.299, .587, .114])
w = np.exp(-np.arange(-5, 6) ** 2 / (2 * 1.5 ** 2))
w /= w.sum()

def blur(value):
    for axis in [0, 1]:
        pads = [(0, 0)] * 2
        pads[axis] = (5, 5)
        padded = np.pad(value, pads, mode='reflect')
        value = sum(weight * np.take(padded, range(i, i + value.shape[axis]), axis=axis) for i, weight in enumerate(w))
    return value

scores, contrasts = [], []
for level in range(5):
    ma, mb = blur(a), blur(b)
    va, vb, cov = blur(a * a) - ma * ma, blur(b * b) - mb * mb, blur(a * b) - ma * mb
    luminance = (2 * ma * mb + (0.01 * 255) ** 2) / (ma * ma + mb * mb + (0.01 * 255) ** 2)
    contrast = (2 * cov + (0.03 * 255) ** 2) / (va + vb + (0.03 * 255) ** 2)
    scores.append(float(np.mean(luminance * contrast)))
    contrasts.append(float(np.mean(contrast)))
    if level < 4:
        h, width = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2
        a = a[:h, :width].reshape(h // 2, 2, width // 2, 2).mean(axis=(1, 3))
        b = b[:h, :width].reshape(h // 2, 2, width // 2, 2).mean(axis=(1, 3))
weights = [.0448, .2856, .3001, .2363, .1333]
score = float(np.prod(np.maximum(contrasts[:4], 0) ** np.array(weights[:4])) * max(scores[4], 0) ** weights[4])
result = {'method': 'Five-scale MS-SSIM, luminance, Gaussian sigma 1.5, 11-pixel window, standard weights, K1=0.01 K2=0.03, 2x2 mean downsample',
          'viewport': [1440, 1024], 'reference': reference, 'runtime': args.runtime, 'masking': 'none',
          'ssim_by_scale': scores, 'ms_ssim': score, 'target': 0.90, 'passed': score >= 0.90,
          'limitations': ['UC-required extra controls differ from the raster reference.', 'Live amount/date/profile content differs from the artwork.', 'Chrome renders native date controls and fonts.']}
Path(args.output).write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps({'ms_ssim': score, 'passed': result['passed']}))
