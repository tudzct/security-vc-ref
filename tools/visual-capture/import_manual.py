"""Retain an existing researcher-provided image as audit evidence."""

import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path

from PIL import Image


REPO_ROOT = Path(__file__).resolve().parents[2]
AUDIT_ROOT = REPO_ROOT / "docs" / "03-audit"
FORMATS = {".png": "PNG", ".jpg": "JPEG", ".jpeg": "JPEG"}


def retain(source: Path, destination: Path) -> dict:
    destination = destination.resolve()
    if not destination.is_relative_to(AUDIT_ROOT.resolve()):
        raise ValueError("Destination must be inside docs/03-audit.")
    expected_format = FORMATS.get(destination.suffix.lower())
    if expected_format is None:
        raise ValueError("Destination must use .png, .jpg, or .jpeg.")

    contents = source.read_bytes()
    with Image.open(BytesIO(contents)) as capture:
        if capture.format != expected_format:
            raise ValueError("The image format does not match the destination extension.")
        width, height = capture.size
        capture.verify()
    with Image.open(BytesIO(contents)) as capture:
        capture.load()

    try:
        with destination.open("xb") as output:
            output.write(contents)
        result = "retained"
    except FileExistsError:
        if destination.read_bytes() != contents:
            raise ValueError("Destination already contains different evidence.") from None
        result = "already_retained"

    return {
        "result": result,
        "provenance": "researcher_provided_image",
        "file": destination.relative_to(REPO_ROOT).as_posix(),
        "sha256": hashlib.sha256(contents).hexdigest(),
        "image_pixels": {"width": width, "height": height},
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    try:
        receipt = retain(args.source, args.destination)
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        parser.exit(1, f"{error}\n")
    print(json.dumps(receipt))


if __name__ == "__main__":
    main()
