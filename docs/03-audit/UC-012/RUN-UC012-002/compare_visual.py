"""Deterministic full-frame RGB SSIM, uniform 7x7 windows, no masks."""
from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
reference = ROOT / 'resource/figma-design-dataset/2026-10-07-003/nodes/66-5609/export.png'
runtime = HERE / 'reference-visual.png'
a = np.asarray(Image.open(reference).convert('RGB').resize((1440, 1024), Image.Resampling.LANCZOS), dtype=np.float64)
b = np.asarray(Image.open(runtime).convert('RGB'), dtype=np.float64)

def average(x):
    integral = np.pad(x, ((1, 0), (1, 0), (0, 0))).cumsum(axis=0).cumsum(axis=1)
    return (integral[7:, 7:] - integral[:-7, 7:] - integral[7:, :-7] + integral[:-7, :-7]) / 49

mu_a, mu_b = average(a), average(b)
var_a = (average(a*a) - mu_a*mu_a) * 49/48
var_b = (average(b*b) - mu_b*mu_b) * 49/48
cov = (average(a*b) - mu_a*mu_b) * 49/48
c1, c2 = (0.01*255)**2, (0.03*255)**2
ssim = ((2*mu_a*mu_b+c1)*(2*cov+c2))/((mu_a*mu_a+mu_b*mu_b+c1)*(var_a+var_b+c2))
score = float(ssim.mean())
result = {'method': 'RGB SSIM; uniform 7x7 valid windows; sample covariance 49/48; K1=.01 K2=.03; L=255; arithmetic mean across all channels/windows',
    'viewport': {'width': 1440, 'height': 1024}, 'reference': reference.relative_to(ROOT).as_posix(),
    'reference_sha256': hashlib.sha256(reference.read_bytes()).hexdigest(),
    'runtime': runtime.relative_to(ROOT).as_posix(), 'runtime_sha256': hashlib.sha256(runtime.read_bytes()).hexdigest(),
    'reference_normalization': '2880x2048 export downsampled to its natural 1440x1024 CSS viewport using Pillow Lanczos.',
    'masks_or_exclusions': [], 'ssim': score, 'target': 0.90, 'passed': score >= 0.90,
    'limitations': ['Browser uses local Arial fallback because no font binary is supplied by the frozen snapshot.',
        'Required disabled Pay Now controls are present in runtime but absent in the frozen image.',
        'Reference-only browser response uses the frozen visual dates; API evidence is retained separately.']}
(HERE / 'visual-comparison.json').write_text(json.dumps(result, indent=2)+'\n', encoding='utf-8')
print(json.dumps(result, indent=2))
