# DEMO DATA. Cuts square close-ups from each product photo so every demo product
# has at least three views of the same item. Needs Pillow.
# Run: python scripts/make-detail-photos.py, then node scripts/build-demo-data.mjs
from pathlib import Path
from PIL import Image

DIR = Path(__file__).resolve().parent.parent / "public" / "products"

# file: (x, y) of the part of the photo that shows the product
FOCUS = {
    "w-puffer-long": (.50, .50), "w-puffer-pink": (.73, .62), "w-dress-orange": (.52, .42),
    "w-jeans-1": (.50, .52), "w-tee-cream": (.53, .34), "m-jacket-navy": (.45, .45),
    "m-tee-black-1": (.50, .50), "m-tee-white-1": (.50, .48), "m-tee-camel": (.45, .46),
    "m-tee-pink": (.46, .55), "m-jeans": (.38, .50), "k-winter-jacket": (.50, .52),
    "k-set-summer": (.38, .55), "k-overalls": (.48, .58), "k-fleece": (.35, .55),
    "k-beanie": (.47, .58), "s-boots-tall": (.47, .68), "s-boots-patent": (.45, .55),
    "s-boots-suede": (.55, .62), "s-boots-black": (.50, .76), "s-canvas": (.47, .58),
    "b-yellow": (.55, .62), "b-brown": (.27, .55), "b-beige": (.55, .66),
    "b-backpack": (.43, .55), "w-scarf-knit": (.50, .55),
}
# Products with two photos of their own need only one close-up.
TWO_PHOTOS = {"w-jeans-1", "m-tee-black-1", "m-tee-white-1"}


def crop(im, fx, fy, share):
    side = round(min(im.size) * share)
    left = min(max(round(im.width * fx - side / 2), 0), im.width - side)
    top = min(max(round(im.height * fy - side / 2), 0), im.height - side)
    return im.crop((left, top, left + side, top + side))


for name, (fx, fy) in FOCUS.items():
    im = Image.open(DIR / f"{name}.jpg").convert("RGB")
    shares = [.6] if name in TWO_PHOTOS else [.75, .5]
    for n, share in enumerate(shares, 1):
        crop(im, fx, fy, share).save(DIR / f"{name}-d{n}.jpg", quality=86)
