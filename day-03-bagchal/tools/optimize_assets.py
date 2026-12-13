#!/usr/bin/env python3
"""Turn the original artwork into the small image files the game loads.

DEV TOOL ONLY. It is not part of the shipped game, and the game does not need
Python or Pillow to run. It only needs to be run again if the artwork changes.

The original PNGs (about 20 MB) are NOT stored in this repo. Keep them somewhere
else and point this script at them:

    pip install pillow numpy
    python tools/optimize_assets.py /path/to/assets

It reads   pieces/tiger.png, pieces/goat.png,
           characters/raju.png, characters/baje.png,
           board/board-wood.png, board/corner-gold.png
and writes into src/img/ (override with --out):

    tiger.webp, goat.webp        256 px  round pieces, transparent corners
    raju.webp, baje.webp         512 px  round portraits, transparent corners
    board-wood.webp              1200 px square, no transparency
    corner-gold.webp             400 px  corner ornament, keeps its transparency
    brass-h.png, brass-v.png     tiny strips cut from the straight part of the ornament's
                                 double line; the board stretches them to join the corners
    favicon.png                  64 px   browser tab icon (the tiger piece)
    apple-touch-icon.png         180 px  home-screen icon (the tiger piece)
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "src" / "img"

# Pixels darker than this (in at least one colour channel) count as "not the white
# background" when looking for the circle. It is set low on purpose: the originals have
# a very faint grey shadow around the edge, and a higher value would count it as artwork.
NOT_WHITE_BELOW = 190

# How many pixels (of the original 1254 px image) to trim off the outer edge of the artwork,
# to remove the pale blend between the gold ring and the white background.
# The ring is about 40 px wide, so this is invisible.
EDGE_INSET = 2

# Where to cut the two brass strips out of the ornament picture, in pixels of the original
# 1266 x 1243 image. Each strip is a thin slice ACROSS the double line, taken from a stretch
# where the line is straight, AVERAGED along its length (the picture has a little noise and
# the lower line drifts about 3 px over 500 px, and averaging smooths both). Stretched along an edge, it continues the line with
# exactly the same colours, bevel and dark edges as the picture, so no join is visible.
# (x, y, width, height). These numbers were measured on the alpha channel; see docs/ASSETS.md.
STRIP_HORIZONTAL = (780, 50, 64, 100)  # across the two lines that run along the top edge
STRIP_VERTICAL = (76, 780, 100, 64)  # across the two lines that run down the left edge

# White margin (in original pixels) kept around the artwork before resizing.
MARGIN = 2

# How different from the corner colour a pixel may be and still count as background
# when flood-filling. Anything from about 30 to 90 gives the same result on these images.
FLOOD_TOLERANCE = 60


def find_circle(img):
    """Return (left, top, width, height) of the artwork on its white square.

    The artwork is MEANT to be a circle, but the originals are slightly stretched:
    about 2 to 3 percent wider than tall. We measure both sizes so round_crop can
    squeeze the picture back into a true circle.
    """
    rgb = np.array(img.convert("RGB"))
    not_white = rgb.min(axis=2) < NOT_WHITE_BELOW
    ys, xs = np.where(not_white)
    left, right, top, bottom = xs.min(), xs.max(), ys.min(), ys.max()
    width, height = right - left + 1, bottom - top + 1
    # More than a few percent off is not a stretched circle, it is something else
    # (for example a stray mark in the corner), so stop instead of cropping badly.
    if abs(width - height) > 0.06 * max(width, height):
        sys.exit(f"Circle looks wrong: bounding box is {width} x {height}")
    return int(left), int(top), int(width), int(height)


def remove_white_background(img):
    """Return an 8-bit mask (255 = artwork, 0 = background) for a picture on a white square.

    Only white that is connected to the outside counts as background. White INSIDE
    the artwork (a highlight, a tooth, a shirt) is kept, because the flood fill
    starts at the four corners and cannot reach it.
    """
    work = img.copy()
    marker = (255, 0, 255)  # a colour that is not in the artwork
    width, height = work.size
    for seed in [(0, 0), (width - 1, 0), (0, height - 1), (width - 1, height - 1)]:
        ImageDraw.floodfill(work, seed, marker, thresh=FLOOD_TOLERANCE)
    pixels = np.array(work)
    is_background = (pixels[:, :, 0] == 255) & (pixels[:, :, 1] == 0) & (pixels[:, :, 2] == 255)
    mask = Image.fromarray(np.where(is_background, 0, 255).astype("uint8"), "L")
    # Eat a couple of pixels off the edge: the outermost pixels are a blend of artwork
    # and white, and would show up as a pale rim.
    return mask.filter(ImageFilter.MinFilter(2 * EDGE_INSET + 1))


def round_crop(src_path, size):
    """Crop to the circle, make the background transparent, resize to size x size (RGBA)."""
    img = Image.open(src_path).convert("RGB")
    left, top, width, height = find_circle(img)

    # Crop the exact bounding box plus a small white margin, then resize to a SQUARE.
    # Because width and height are scaled separately, a slightly oval picture becomes round.
    box = (left - MARGIN, top - MARGIN, left + width + MARGIN, top + height + MARGIN)
    cropped = img.crop(box)
    print(f"    {src_path.name}: found {width} x {height}, stretch corrected by {100 * (width / height - 1):.1f}%")

    rgba = cropped.convert("RGBA")
    rgba.putalpha(remove_white_background(cropped))
    # Resize with "premultiplied" colours (colour already multiplied by transparency), so the
    # white of the removed background cannot bleed into the soft edge of the circle.
    return rgba.convert("RGBa").resize((size, size), Image.LANCZOS).convert("RGBA")


def brass_strip(original, box, across_is_vertical):
    """Cut a slice across a brass line and average it along the line. Returns a thin RGBA image.

    `box` is (x, y, width, height). If the line runs left to right (across_is_vertical),
    the picture is averaged over its width, giving one column that is 4 px wide.
    Colours are averaged "premultiplied" (colour times opacity), so the soft edge does
    not turn dark or pale.
    """
    x, y, w, h = box
    pixels = np.array(original.crop((x, y, x + w, y + h)).convert("RGBA"), dtype=np.float64)
    alpha = pixels[:, :, 3:4] / 255.0
    premultiplied = pixels[:, :, :3] * alpha
    along = 1 if across_is_vertical else 0  # the direction the line runs in
    mean_alpha = alpha.mean(axis=along)
    mean_color = premultiplied.mean(axis=along) / np.maximum(mean_alpha, 1e-6)
    strip = np.concatenate([mean_color, mean_alpha * 255.0], axis=1)  # shape (length, 4)
    strip = np.clip(strip.round(), 0, 255).astype("uint8")
    if across_is_vertical:
        strip = np.repeat(strip[:, None, :], 4, axis=1)  # tall and 4 px wide
    else:
        strip = np.repeat(strip[None, :, :], 4, axis=0)  # wide and 4 px tall
    return Image.fromarray(strip, "RGBA")


def save_webp(img, out_path, quality):
    img.save(out_path, "WEBP", quality=quality, method=6)
    print(f"  {out_path.name:24s} {img.size[0]}x{img.size[1]}  {out_path.stat().st_size / 1024:7.1f} KB")


def main():
    parser = argparse.ArgumentParser(description="Make the game's optimized images.")
    parser.add_argument("assets", type=Path, help="folder with the original pieces/, characters/ and board/ images")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="output folder (default: src/img)")
    args = parser.parse_args()

    for needed in ["pieces/tiger.png", "pieces/goat.png", "characters/raju.png",
                   "characters/baje.png", "board/board-wood.png", "board/corner-gold.png"]:
        if not (args.assets / needed).is_file():
            sys.exit(f"Missing {args.assets / needed}")
    args.out.mkdir(parents=True, exist_ok=True)

    print(f"Writing to {args.out}")

    # Pieces and portraits: both pieces are cropped to their own circle, so the two
    # rings end up exactly the same size even though the artwork is not identical.
    tiger = round_crop(args.assets / "pieces/tiger.png", 256)
    save_webp(tiger, args.out / "tiger.webp", 90)
    save_webp(round_crop(args.assets / "pieces/goat.png", 256), args.out / "goat.webp", 90)
    save_webp(round_crop(args.assets / "characters/raju.png", 512), args.out / "raju.webp", 85)
    save_webp(round_crop(args.assets / "characters/baje.png", 512), args.out / "baje.webp", 85)

    # Board wood: just smaller. Colour and contrast are adjusted in the game (a flat tint on top).
    wood = Image.open(args.assets / "board/board-wood.png").convert("RGB").resize((1200, 1200), Image.LANCZOS)
    save_webp(wood, args.out / "board-wood.webp", 80)

    # Corner ornament: keep the transparency. Resizing is done on "premultiplied" colours
    # (colour already multiplied by transparency), so the soft edges do not get a dark halo.
    corner = Image.open(args.assets / "board/corner-gold.png").convert("RGBA")
    height = round(400 * corner.size[1] / corner.size[0])
    corner = corner.convert("RGBa").resize((400, height), Image.LANCZOS).convert("RGBA")
    save_webp(corner, args.out / "corner-gold.webp", 90)

    # The two brass strips, cut from the ORIGINAL (not the shrunken) ornament. PNG, because
    # they are tiny and must keep their transparency exactly.
    original_corner = Image.open(args.assets / "board/corner-gold.png").convert("RGBA")
    for name, box, vertical in [("brass-h.png", STRIP_HORIZONTAL, True), ("brass-v.png", STRIP_VERTICAL, False)]:
        strip = brass_strip(original_corner, box, across_is_vertical=vertical)
        strip.save(args.out / name, "PNG", optimize=True)
        print(f"  {name:24s} {strip.size[0]}x{strip.size[1]}  {(args.out / name).stat().st_size / 1024:7.1f} KB")

    # Browser icons, made from the tiger piece. PNG, because every browser accepts it as an icon.
    for name, px in [("favicon.png", 64), ("apple-touch-icon.png", 180)]:
        icon = tiger.resize((px, px), Image.LANCZOS)
        icon.save(args.out / name, "PNG", optimize=True)
        print(f"  {name:24s} {px}x{px}  {(args.out / name).stat().st_size / 1024:7.1f} KB")

    total = sum(p.stat().st_size for p in args.out.iterdir() if p.is_file())
    print(f"Total: {total / 1024:.0f} KB")


if __name__ == "__main__":
    main()
