"""Genera versiones WebP ligeras de las imágenes del sitio (no toca los PNG originales).

Uso (desde Web/website):  python scripts/optimize-images.py

- images/<ruta>.png          -> images/<ruta>.webp         (máx. 1600 px, vista completa)
- images/<ruta>.png          -> images/thumbs/<ruta>.webp  (máx. 640 px, miniatura de galería)
Solo regenera lo que falta o es más antiguo que su PNG. Requiere Pillow.
"""
from pathlib import Path

from PIL import Image

IMAGES = Path(__file__).resolve().parent.parent / "images"
THUMBS = IMAGES / "thumbs"
SKIP = {"logo.png"}  # solo lo usan los datos para Google


def export(src: Path, dst: Path, max_side: int, quality: int) -> None:
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im.thumbnail((max_side, max_side), Image.LANCZOS)
        im.save(dst, "WEBP", quality=quality, method=6)


total_png = total_full = total_thumb = count = 0
for png in sorted(IMAGES.rglob("*.png")):
    if png.name in SKIP:
        continue
    rel = png.relative_to(IMAGES).with_suffix(".webp")
    export(png, IMAGES / rel, 1600, 82)
    export(png, THUMBS / rel, 640, 78)
    count += 1
    total_png += png.stat().st_size
    total_full += (IMAGES / rel).stat().st_size
    total_thumb += (THUMBS / rel).stat().st_size

mb = lambda n: f"{n / 1048576:.1f} MB"
print(f"{count} imágenes · PNG {mb(total_png)} · WebP {mb(total_full)} · miniaturas {mb(total_thumb)}")
