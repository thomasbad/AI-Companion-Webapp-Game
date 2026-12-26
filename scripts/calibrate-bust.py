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
    # Closed-eye blink twins share the open image's bust position; they
    # are never calibrated separately and only clutter the grid sheets.
    paths = [p for p in paths if not p.stem.endswith("-closed")]
    if not paths:
        raise SystemExit("no open-eye images to grid (closed-eye twins are skipped)")
    stems = [p.stem for p in paths]
    if len(set(stems)) != len(stems):
        raise SystemExit(f"duplicate image stems in grid input: {sorted(s for s in set(stems) if stems.count(s) > 1)}")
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

VARIANTS = ["expr-happy", "expr-teasing", "expr-shy", "expr-pout", "expr-love",
            "expr-sleepy", "pose-lean", "pose-hair", "pose-kneel", "pose-side",
            "pose-lie", "pose-stretch"]

def expected_centers(cfg):
    outfits = cfg.get("outfits") or ["master"]
    plan = cfg.get("asset_plan") if isinstance(cfg.get("asset_plan"), dict) else {}
    full = not (plan.get("full_expressions_poses") is False
                or plan.get("expressions_and_poses") is False)
    expected = []
    for outfit in outfits:
        expected.append(outfit)
        if full:
            expected += [f"{outfit}-{v}" if outfit != "master" else v for v in VARIANTS]
    return expected

def check(config, assets, outdir):
    cfg = json.loads(Path(config).read_text(encoding="utf-8")); centers = cfg.get("bust_centers") or {}
    assert cfg.get("bust_jiggle_enabled") and centers.get("master"), "enable jiggle + master centre first"
    # Completeness: every outfit/variant the app can display needs its
    # own calibrated centre; a partial set silently falls back to the
    # master centre on other outfits (wrong position, visible warp).
    expected = expected_centers(cfg)
    missing_centers = [name for name in expected if name not in centers]
    if missing_centers:
        raise SystemExit(
            f"bust_centers incomplete: {len(missing_centers)} missing "
            f"(e.g. {', '.join(missing_centers[:8])}); calibrate every outfit/variant")
    closed = [name for name in centers if name.endswith("-closed")]
    if closed:
        raise SystemExit(f"bust_centers must not contain closed-eye twins: {', '.join(sorted(closed)[:8])}")
    extra = sorted(set(centers) - set(expected))
    if extra:
        print(f"warning: bust_centers has entries not in the asset plan: {', '.join(extra[:8])}")
    outdir.mkdir(parents=True, exist_ok=True); items = []; missing = []
    for name, vals in sorted(centers.items()):
        p = assets / f"{name}.webp"
        if not p.exists(): print("MISSING", p); missing.append(name); continue
        assert isinstance(vals, list) and len(vals) == 4 and all(
            isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v <= 1 for v in vals), f"bad centre {name}: {vals}"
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
