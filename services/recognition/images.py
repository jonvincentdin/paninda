"""Bounded, metadata-free storage images; original uploads are never persisted."""
from io import BytesIO
import warnings
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = 24_000_000
MAX_UPLOAD = 6_000_000
MAX_SAVED = 160_000

def decode(data: bytes) -> Image.Image:
    if not data or len(data) > MAX_UPLOAD:
        raise ValueError("Photo must be smaller than 6 MB")
    with warnings.catch_warnings():
        warnings.simplefilter("error", Image.DecompressionBombWarning)
        with Image.open(BytesIO(data)) as source:
            if source.format not in ("JPEG", "PNG", "WEBP") or getattr(source, "n_frames", 1) != 1:
                raise ValueError("Choose a still JPEG, PNG or WebP photo")
            if source.width * source.height > Image.MAX_IMAGE_PIXELS:
                raise ValueError("Photo has too many pixels")
            oriented = ImageOps.exif_transpose(source).convert("RGBA")
            image = Image.new("RGB", oriented.size, "white")
            image.paste(oriented, mask=oriented.getchannel("A"))
            return image

def compress(data: bytes) -> tuple[bytes, Image.Image]:
    image = decode(data)
    image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
    while True:
        for quality in (72, 62, 52, 42):
            output = BytesIO()
            image.save(output, format="JPEG", quality=quality, optimize=True, progressive=True)
            if len(output.getvalue()) <= MAX_SAVED:
                saved = output.getvalue()
                # Recognition indexes exactly the compressed pixels that are stored.
                return saved, decode(saved)
        if max(image.size) <= 512:
            raise ValueError("Photo could not be compressed sufficiently")
        image.thumbnail((int(image.width * .8), int(image.height * .8)), Image.Resampling.LANCZOS)
