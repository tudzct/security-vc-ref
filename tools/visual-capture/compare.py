"""RGB non-overlapping 8x8 SSIM; identical method to the RQ1 reference script."""
import hashlib
import json
import sys
import numpy as np
from PIL import Image

paths = sys.argv[1:]
if len(paths) != 2:
    raise SystemExit('Expected reference and runtime image')
reference, capture = [Image.open(p).convert('RGB') for p in paths]
capture_size = list(capture.size)
reference_size = list(reference.size)
if abs(reference.width / reference.height - capture.width / capture.height) > 0.002:
    raise SystemExit('Image aspect ratios differ')
resized = capture.size != reference.size
if resized:
    capture = capture.resize(reference.size, Image.Resampling.LANCZOS)
images = [np.asarray(image, dtype=np.float64) for image in (reference, capture)]
h, w, _ = images[0].shape
original_size = [w, h]
h, w = h - h % 8, w - w % 8
images = [image[:h, :w] for image in images]
a, b = [x.reshape(h//8, 8, w//8, 8, 3).transpose(0, 2, 4, 1, 3) for x in images]
ma, mb = a.mean(axis=(-2,-1)), b.mean(axis=(-2,-1))
da, db = a-ma[...,None,None], b-mb[...,None,None]
va, vb, cov = (da*da).mean(axis=(-2,-1)), (db*db).mean(axis=(-2,-1)), (da*db).mean(axis=(-2,-1))
c1, c2 = (0.01*255)**2, (0.03*255)**2
score = np.mean(((2*ma*mb+c1)*(2*cov+c2))/((ma*ma+mb*mb+c1)*(va+vb+c2)))
print(json.dumps({'reference_size':reference_size, 'runtime_size':capture_size, 'runtime_resized_lanczos':resized, 'compared_size':[w,h], 'excluded_right_pixels':original_size[0]-w, 'excluded_bottom_pixels':original_size[1]-h, 'ssim':float(score), 'capture_sha256':hashlib.sha256(open(paths[1],'rb').read()).hexdigest(), 'method':'mean RGB non-overlapping 8x8 SSIM blocks, population covariance; incomplete edge blocks excluded'}))
