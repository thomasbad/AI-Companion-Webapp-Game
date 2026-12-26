#!/usr/bin/env python3
"""Help the installing agent place bust-jiggle centres accurately.

1) Grid sheets (agent reads coordinates off the labelled 0.05 grid):
   python3 scripts/calibrate-bust.py grid public/assets/hi/*.webp --out /tmp/bust-grid
2) After recording centres in config.json `bust_centers`, verify overlays:
   python3 scripts/calibrate-bust.py check config.json public/assets/hi --out /tmp/bust-check
Centres are [Lx, Ly, Rx, Ry] in image UV (0..1), one entry per variant name
(file stem, e.g. master, expr-happy, pose-side, outfit-01-pose-lean).
Requires Pillow (pip install pillow)."""
import argparse, json
from pathlib import Path
from PIL import Image, ImageDraw

def sheet(images, out, cols=4, w=320):
    rows = (len(images) + cols - 1) // cols
    h = int(w * 1.46)
    s = Image.new("RGB", (cols * w, rows * (h + 22)), "white")
    d = ImageDraw.Draw(s)
    for i, (label, im) in enumerate(images):
        x, y = (i % cols) * w, (i // cols) * (h + 22)
        s.paste(im.resize((w, h)), (x, y + 22)); d.text((x + 4, y + 4), label, fill="black")
    s.save(out, quality=88); print(out)

def grid(paths, outdir):
    outdir.mkdir(parents=True, exist_ok=True); items = []
    for p in paths:
        im = Image.open(p).convert("RGB"); W, H = im.size; d = ImageDraw.Draw(im)
        for i in range(21):
            x, y = W * i / 20, H * i / 20
            d.line([(x, 0), (x, H)], fill=(255, 0, 128), width=2)
            d.line([(0, y), (W, y)], fill=(255, 0, 128), width=2)
            d.text((x + 3, 3), f"{i/20:.2f}", fill=(255, 255, 0))
            d.text((3, y + 3), f"{i/20:.2f}", fill=(255, 255, 0))
        items.append((p.stem, im))
    for i in range(0, len(items), 12):
        sheet(items[i:i+12], outdir / f"bust-grid-{i//12+1}.jpg")

def check(config, assets, outdir):
    cfg = json.loads(Path(config).read_text(encoding="utf-8")); centers = cfg.get("bust_centers") or {}
    assert cfg.get("bust_jiggle_enabled") and centers.get("master"), "enable jiggle + master centre first"
    outdir.mkdir(parents=True, exist_ok=True); items = []; missing = []
    for name, vals in sorted(centers.items()):
        p = assets / f"{name}.webp"
        if not p.exists(): print("MISSING", p); missing.append(name); continue
        assert isinstance(vals, list) and len(vals) == 4 and all(
            isinstance(v, (int, float)) and 0 <= v <= 1 for v in vals), f"bad centre {name}: {vals}"
        im = Image.open(p).convert("RGB"); W, H = im.size; d = ImageDraw.Draw(im)
        for cx, cy, col in [(vals[0], vals[1], "red"), (vals[2], vals[3], "lime")]:
            x, y, r = cx * W, cy * H, W * .155
            d.ellipse([x-r, y-r*1.1, x+r, y+r*1.1], outline=col, width=6)
            d.line([(x-20, y), (x+20, y)], fill=col, width=5); d.line([(x, y-20), (x, y+20)], fill=col, width=5)
        items.append((name, im))
    for i in range(0, len(items), 12):
        sheet(items[i:i+12], outdir / f"bust-check-{i//12+1}.jpg")
    print(f"{len(items)} overlays; crosshairs must sit on each bust centre, ellipses cover bust only (not arms/background).")
    if missing:
        raise SystemExit(f"missing images for calibrated centres: {', '.join(missing)}")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("grid"); g.add_argument("images", nargs="+"); g.add_argument("--out", default="/tmp/bust-grid")
    c = sub.add_parser("check"); c.add_argument("config"); c.add_argument("assets"); c.add_argument("--out", default="/tmp/bust-check")
    a = ap.parse_args()
    if a.cmd == "grid": grid([Path(x) for x in a.images], Path(a.out))
    else: check(a.config, Path(a.assets), Path(a.out))
