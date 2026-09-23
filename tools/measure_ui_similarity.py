from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def box_mean(values: np.ndarray, size: int = 11) -> np.ndarray:
    pad = size // 2
    padded = np.pad(values, ((pad, pad), (pad, pad)), mode="reflect")
    integral = np.pad(padded, ((1, 0), (1, 0)), mode="constant")
    integral = integral.cumsum(axis=0).cumsum(axis=1)
    return (
        integral[size:, size:]
        - integral[:-size, size:]
        - integral[size:, :-size]
        + integral[:-size, :-size]
    ) / float(size * size)


def main() -> None:
    reference_path = Path(sys.argv[1])
    actual_path = Path(sys.argv[2])
    reference = np.asarray(Image.open(reference_path).convert("L"), dtype=np.float64)
    actual = np.asarray(Image.open(actual_path).convert("L"), dtype=np.float64)
    if reference.shape != actual.shape:
        raise SystemExit(f"image shape mismatch: {reference.shape} != {actual.shape}")

    mu_ref = box_mean(reference)
    mu_actual = box_mean(actual)
    ref_sq = box_mean(reference * reference) - mu_ref * mu_ref
    actual_sq = box_mean(actual * actual) - mu_actual * mu_actual
    covariance = box_mean(reference * actual) - mu_ref * mu_actual
    c1 = (0.01 * 255.0) ** 2
    c2 = (0.03 * 255.0) ** 2
    numerator = (2.0 * mu_ref * mu_actual + c1) * (2.0 * covariance + c2)
    denominator = (mu_ref * mu_ref + mu_actual * mu_actual + c1) * (
        ref_sq + actual_sq + c2
    )
    ssim = float(np.mean(numerator / denominator))
    ref_mean = float(np.mean(reference))
    actual_mean = float(np.mean(actual))
    ref_variance = float(np.var(reference))
    actual_variance = float(np.var(actual))
    global_covariance = float(
        np.mean((reference - ref_mean) * (actual - actual_mean))
    )
    global_ssim = (
        (2.0 * ref_mean * actual_mean + c1)
        * (2.0 * global_covariance + c2)
        / (
            (ref_mean * ref_mean + actual_mean * actual_mean + c1)
            * (ref_variance + actual_variance + c2)
        )
    )
    mae = float(np.mean(np.abs(reference - actual)))
    rmse = float(np.sqrt(np.mean((reference - actual) ** 2)))
    print(
        json.dumps(
            {
                "reference": str(reference_path),
                "actual": str(actual_path),
                "width": int(reference.shape[1]),
                "height": int(reference.shape[0]),
                "method": "grayscale local SSIM, 11x11 uniform window, L=255",
                "ssim": round(ssim, 6),
                "global_ssim_method": "global grayscale structural similarity using luminance, variance, covariance and standard SSIM constants",
                "global_ssim": round(float(global_ssim), 6),
                "mae": round(mae, 6),
                "mae_similarity": round(1.0 - mae / 255.0, 6),
                "rmse": round(rmse, 6),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
